import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const scripts = new Map();
export const root = fileURLToPath(new URL('../', import.meta.url));
export const sample = JSON.parse(readFileSync(join(root, 'tests/fixtures/synthetic-loan.json'), 'utf8'));

export function sandbox(t, directory = root) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  const migrate = name => sqlite.exec(readFileSync(join(directory, 'drizzle', name), 'utf8'));
  migrate('0005_icy_dark_phoenix.sql');
  const db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async first() { return statement.get(...args) ?? null; },
        async all() { return {results: statement.all(...args)}; },
        async run() { return {success:true, meta:statement.run(...args)}; },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const rows = [];
        for (const s of statements) rows.push(await s.all());
        sqlite.exec('COMMIT');
        return rows;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };

  // Only injected modules and local TypeScript. No host require, process, or network.
  const unexpected = [];
  t.after(() => assert.deepEqual(unexpected, [], 'unexpected outbound call or import'));
  const deny = name => { unexpected.push(name); throw Error('Offline test boundary'); };
  const deps = {'@/db': {getD1: () => db}, 'cloudflare:workers': {env:{}}};
  const modules = new Map();
  function load(name) {
    if (Object.hasOwn(deps, name)) return deps[name];
    if (!/^@\/(lib\/[\w-]+|app\/api\/legal\/memo\/route)$/.test(name)) return deny(name);
    if (modules.has(name)) return modules.get(name);
    const path = join(directory, name.slice(2) + '.ts');
    if (!scripts.has(path)) {
      const result = ts.transpileModule(readFileSync(path, 'utf8'), {compilerOptions:{
        module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, esModuleInterop:true,
      }});
      scripts.set(path, new vm.Script(result.outputText, {filename:path}));
    }
    const exports = {};
    modules.set(name, exports);
    scripts.get(path).runInNewContext({
      exports, require: id => load(id.replace(/^\.\//, '@/lib/')),
      console, Request, Response, Headers, URL, URLSearchParams, AbortController, AbortSignal,
      TextEncoder, TextDecoder, crypto, atob, btoa, Uint8Array, DataView, performance,
      fetch: (...args) => deps.transport ? deps.transport(...args) : deny('fetch'),
    });
    return exports;
  }
  const row = id => sqlite.prepare('SELECT * FROM management_memo_requests WHERE id=?').get(id);
  return {sqlite, migrate, deps, load, row, deny, restart:() => modules.clear()};
}
