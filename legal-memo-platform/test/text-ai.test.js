'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { textAiConfig, createTextAiClient } = require('../text-ai');
const { openAiError } = require('../openai-errors');

const env = { LEGAL_AI_PROVIDER: 'gemini', GEMINI_API_KEY: 'synthetic-gemini-key' };
const input = { instructions: 'لا تختلق مادة؛ اذكر نقص المصادر.', input: 'وقائع مصطنعة؛ لا توجد مصادر.', temperature: 0.1 };
function gemini(payload, status = 200, inspect = () => {}) {
  return createTextAiClient({ env, fetchImpl: async (url, init) => { inspect(url, init); return new Response(JSON.stringify(payload), { status }); } });
}
const completed = { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'نقص المصادر؛ المسودة تحتاج مراجعة.' }] } }] };

test('provider choice is explicit and never silently falls back to another key', () => {
  assert.equal(textAiConfig({ GEMINI_API_KEY: 'synthetic' }).provider, 'openai');
  for (const provider of ['gemini', 'meta', 'unknown']) {
    assert.equal(createTextAiClient({ env: { LEGAL_AI_PROVIDER: provider, OPENAI_API_KEY: 'synthetic' } }), null);
  }
});

test('Groq text generation uses its own key and keeps legal instructions and facts', async () => {
  const client = createTextAiClient({ env: { LEGAL_AI_PROVIDER: 'groq', GROQ_API_KEY: 'synthetic-groq' }, fetchImpl: async (url, init) => {
    assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(init.headers.Authorization, 'Bearer synthetic-groq');
    assert.equal(init.redirect, 'error');
    const body = JSON.parse(init.body);
    assert.equal(body.messages[0].content, input.instructions);
    assert.equal(body.messages[1].content, input.input);
    return Response.json({ choices: [{ finish_reason: 'stop', message: { content: 'نقص المصادر؛ المسودة تحتاج مراجعة.' } }] });
  } });
  assert.ok(client);
  assert.match((await client.responses.create(input)).output_text, /نقص المصادر/);
});

test('configured alternate is called once only after an explicit transient rejection', async () => {
  const urls = [];
  const client = createTextAiClient({ env: { LEGAL_AI_PROVIDER: 'groq', GROQ_API_KEY: 'synthetic-groq', LEGAL_AI_FALLBACK_PROVIDER: 'gemini', GEMINI_API_KEY: 'synthetic-gemini' }, fetchImpl: async url => {
    urls.push(url);
    if (url.includes('groq.com')) return Response.json({}, { status: 429 });
    return Response.json(completed);
  } });
  assert.ok(client);
  assert.match((await client.responses.create(input)).output_text, /نقص المصادر/);
  assert.equal(urls.length, 2);
  assert.match(urls[1], /^https:\/\/generativelanguage.googleapis.com\//);
});

test('Gemini preserves instructions, facts and missing-source warning; key is only in header', async () => {
  const client = gemini(completed, 200, (url, init) => {
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent');
    assert.equal(init.headers['x-goog-api-key'], env.GEMINI_API_KEY);
    assert.equal(init.redirect, 'error');
    assert.ok(init.signal instanceof AbortSignal);
    const body = JSON.parse(init.body);
    assert.equal(body.systemInstruction.parts[0].text, input.instructions);
    assert.equal(body.contents[0].parts[0].text, input.input);
    assert.equal(body.generationConfig.temperature, 0.1);
    assert.doesNotMatch(url + init.body, /synthetic-gemini-key/);
  });
  assert.equal((await client.responses.create(input)).output_text, completed.candidates[0].content.parts[0].text);
});

test('Gemini rejects blocked, truncated, absent, empty and malformed results', async () => {
  for (const payload of [
    { promptFeedback: { blockReason: 'SAFETY' } }, {},
    { candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: 'جزء غير مكتمل' }] } }] },
    { candidates: [{ finishReason: 'STOP', content: { parts: [] } }] },
    { candidates: [{ finishReason: 'STOP', content: { parts: [{ thought: true, text: 'private reasoning' }] } }] },
  ]) await assert.rejects(gemini(payload).responses.create(input), /ai_response_/);
  const malformed = createTextAiClient({ env, fetchImpl: async () => new Response('not JSON') });
  await assert.rejects(malformed.responses.create(input), /ai_response_invalid/);
});

test('upstream rejection never exposes provider body or retries against another provider', async () => {
  let calls = 0;
  const client = gemini({ error: { message: 'private key and prompt' } }, 429, () => calls++);
  await assert.rejects(client.responses.create(input), error => error.status === 429 && !error.message.includes('private'));
  assert.equal(calls, 1);
  for (const provider of ['gemini', 'meta']) {
    assert.match(openAiError({ status: 401, code: `${provider}_request_failed` }).message, /مزود النص القانوني/);
    assert.doesNotMatch(openAiError({ status: 401, code: `${provider}_request_failed` }).message, /OpenAI/);
  }
});

test('file inputs never accidentally reach the text-only Gemini transport', async () => {
  await assert.rejects(gemini(completed).responses.create({ instructions: '', input: [{ type: 'input_file', file_id: 'synthetic' }] }), /unsupported_text_input/);
});

test('cancellation reaches Gemini fetch', async () => {
  const controller = new AbortController(); controller.abort();
  const client = createTextAiClient({ env, fetchImpl: async (_url, init) => { init.signal.throwIfAborted(); } });
  await assert.rejects(client.responses.create(input, { signal: controller.signal }), { name: 'AbortError' });
});

test('Meta uses the official server endpoint and disables response storage', async () => {
  let options, request;
  class Client { constructor(value) { options = value; this.responses = { create: async value => { request = value; return { output_text: 'مسودة', status: 'completed' }; } }; } }
  const client = createTextAiClient({ env: { LEGAL_AI_PROVIDER: 'meta', MODEL_API_KEY: 'synthetic-meta' }, OpenAI: Client });
  await client.responses.create({ ...input, store: true });
  assert.deepEqual(options, { apiKey: 'synthetic-meta', baseURL: 'https://api.meta.ai/v1' });
  assert.equal(request.model, 'muse-spark-1.3');
  assert.equal(request.store, false);
  assert.equal(request.input, input.input);
});

test('OpenAI keeps its model and rejects incomplete Responses', async () => {
  class Client { constructor() { this.responses = { create: async () => ({ status: 'incomplete', output_text: 'partial' }) }; } }
  const client = createTextAiClient({ env: { OPENAI_API_KEY: 'synthetic' }, OpenAI: Client });
  assert.equal(textAiConfig({}).model, 'gpt-4.1-mini');
  await assert.rejects(client.responses.create(input), /ai_response_incomplete/);
});

test('gateway text routes and council share the provider, while files and audio retain their own client', () => {
  const source = fs.readFileSync(require.resolve('../gateway'), 'utf8');
  for (const route of ['assistant', 'draft-tools', 'memo']) {
    const start = source.indexOf(`app.post('/api/legal/${route}'`);
    assert.match(source.slice(start, source.indexOf('\n});', start)), /requireTextAi\(res\)/);
  }
  for (const route of ['transcribe', 'analyze-documents']) {
    const start = source.indexOf(`app.post('/api/legal/${route}'`);
    assert.match(source.slice(start, source.indexOf('\n});', start)), /requireAi\(res\)/);
  }
  assert.match(source, /runLegalCouncil\(\{ client, model: AI_MODEL/);
  assert.match(source, /detail: documentImageDetail\(DOCUMENT_MODEL\)/);
  assert.match(source, /store: false/);
  assert.match(source, /اقرأ كل صفحة وصورة قراءة بصرية كاملة/);
});

test('Heretic requires an explicit HTTPS authenticated endpoint and a model', () => {
  const base = { LEGAL_AI_PROVIDER: 'heretic', HERETIC_API_KEY: 'synthetic-heretic', HERETIC_MODEL: 'heretic-9b' };
  for (const extra of [{}, { HERETIC_CHAT_COMPLETIONS_URL: 'http://localhost:8080/v1/chat/completions' },
    { HERETIC_CHAT_COMPLETIONS_URL: 'https://private.example/v1/other' },
    { HERETIC_CHAT_COMPLETIONS_URL: 'https://user:pass@private.example/v1/chat/completions' }]) {
    assert.equal(createTextAiClient({ env: { ...base, ...extra } }), null);
  }
  assert.equal(textAiConfig({ ...base, HERETIC_CHAT_COMPLETIONS_URL: 'https://private.example/v1/chat/completions' }).configured, true);
});

test('Heretic text request preserves legal context and rejects incomplete output', async () => {
  const hereticEnv = {
    LEGAL_AI_PROVIDER: 'heretic',
    HERETIC_API_KEY: 'synthetic-heretic',
    HERETIC_MODEL: 'heretic-9b',
    HERETIC_CHAT_COMPLETIONS_URL: 'https://private.example/v1/chat/completions',
  };
  const client = createTextAiClient({ env: hereticEnv, fetchImpl: async (url, init) => {
    assert.equal(url, hereticEnv.HERETIC_CHAT_COMPLETIONS_URL);
    assert.equal(init.headers.Authorization, 'Bearer synthetic-heretic');
    assert.equal(init.redirect, 'error');
    assert.ok(init.signal instanceof AbortSignal);
    const request = JSON.parse(init.body);
    assert.equal(request.model, 'heretic-9b');
    assert.equal(request.messages[0].content, input.instructions);
    assert.equal(request.messages[1].content, input.input);
    assert.doesNotMatch(url + init.body, /synthetic-heretic/);
    return Response.json({ choices: [{ finish_reason: 'stop', message: { content: 'هذه مسودة وتحتاج مراجعة بشرية.' } }] });
  } });
  assert.match((await client.responses.create(input)).output_text, /مراجعة بشرية/);
  const truncated = createTextAiClient({ env: hereticEnv, fetchImpl: async () =>
    Response.json({ choices: [{ finish_reason: 'length', message: { content: 'partial' } }] }) });
  await assert.rejects(truncated.responses.create(input), /ai_response_incomplete/);
});

test('OpenRouter chains after Gemini fallback with data_collection=deny alongside existing providers', async () => {
  const urls = [];
  const client = createTextAiClient({
    env: {
      LEGAL_AI_PROVIDER: 'groq',
      GROQ_API_KEY: 'synthetic-groq',
      LEGAL_AI_FALLBACK_PROVIDER: 'gemini,openrouter',
      GEMINI_API_KEY: 'synthetic-gemini',
      OPENROUTER_API_KEY: 'synthetic-openrouter',
    },
    fetchImpl: async (url, init) => {
      urls.push(url);
      if (url.includes('groq.com')) return Response.json({}, { status: 429 });
      if (url.includes('generativelanguage.googleapis.com')) return Response.json({}, { status: 503 });
      assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
      assert.equal(init.headers.Authorization, 'Bearer synthetic-openrouter');
      assert.equal(init.headers['X-Title'], 'Sabeq Legal');
      const body = JSON.parse(init.body);
      assert.equal(body.model, 'meta-llama/llama-3.3-70b-instruct:free');
      assert.deepEqual(body.provider, { data_collection: 'deny' });
      assert.doesNotMatch(init.body, /synthetic-openrouter/);
      return Response.json({ choices: [{ finish_reason: 'stop', message: { content: 'مسودة مسندة عبر OpenRouter دون تدريب.' } }] });
    },
  });
  assert.ok(client);
  assert.match((await client.responses.create(input)).output_text, /OpenRouter/);
  assert.equal(urls.length, 3);
  assert.equal(urls[2], 'https://openrouter.ai/api/v1/chat/completions');
  assert.match(openAiError({ status: 401, code: 'openrouter_request_failed' }).message, /مزود النص القانوني/);
});
