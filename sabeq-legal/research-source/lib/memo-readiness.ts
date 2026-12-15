import { reviewConfig } from "./meta-memo-review";
import { textProviderConfig, compatibleTextResponse, type TextProviderEnvironment } from "./text-providers";
import { resolveTextEnvironment } from "./text-runtime";

// Synthetic checks only. Never send a client narrative during checkout.
export async function probeMemoEngines(env: TextProviderEnvironment, transport = fetch) {
  const runtime = await resolveTextEnvironment(env);
  const writer = textProviderConfig(runtime);
  const reviewer = reviewConfig(runtime);
  if (writer.provider !== "openai") throw Error("writer_unverified");
  const signal = AbortSignal.timeout(15000);
  const prompt = {instructions:"Reply with only OK", input:"Readiness test", store:false, max_output_tokens:256};
  const primary = await transport(writer.endpoint,{method:"POST",redirect:"error",signal,
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+writer.apiKey},
    body:JSON.stringify({...prompt,model:writer.model})});
  if (!primary.ok) throw Error("writer_unavailable");
  const result = await primary.json() as {status?:string;output?:Array<{content?:Array<{text?:string}>}>};
  if (result.status !== "completed" || !result.output?.some(item=>item.content?.some(part=>part.text?.trim()==="OK"))) throw Error("writer_incomplete");
  const secondary = await compatibleTextResponse({method:"POST",body:JSON.stringify(prompt),signal},reviewer,transport);
  if (!secondary.ok || (await secondary.json() as {output_text?:string}).output_text?.trim() !== "OK") throw Error("review_unavailable");
}
