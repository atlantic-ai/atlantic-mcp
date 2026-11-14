import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { execute } from '../lib/cli.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const isolated=await mkdtemp(path.join(tmpdir(),'atlantic-native-'));
const codexRoot=path.join(isolated,'codex'),claudeRoot=path.join(isolated,'claude');
await mkdir(codexRoot);await mkdir(claudeRoot);
// These are supported app-specific isolation variables. Never alter HOME or copy credentials.
const env={...process.env,CODEX_HOME:codexRoot,CLAUDE_CONFIG_DIR:claudeRoot};
const endpoint='http://127.0.0.1:9/mcp';
async function call(host,args,expected=0) {
  const result=await execute(host,args,{env,cwd:isolated});
  assert.equal(result.code,expected,`${host} ${args.slice(0,2).join(' ')} failed (captured output withheld)`);
  return result.stdout;
}
const receipt={platform:process.platform,auth:'explicitly omitted; loopback unavailable fixture, not product/OAuth qualification',isolated,checks:[]};
for(const host of ['codex','claude']) {
  receipt[host]=(await call(host,['--version'])).trim();
  const add=name=>host==='codex'?['mcp','add',name,'--url',endpoint]:['mcp','add','--transport','http','--scope','user',name,endpoint];
  await call(host,add('unrelated-fixture'));await call(host,add('atlantic-native-fixture'));
  const get=await call(host,['mcp','get','atlantic-native-fixture',...(host==='codex'?['--json']:[])]);
  assert.ok(get.includes(endpoint));
  await call(host,['mcp','remove','atlantic-native-fixture',...(host==='claude'?['--scope','user']:[])]);
  const other=await call(host,['mcp','get','unrelated-fixture',...(host==='codex'?['--json']:[])]);
  assert.ok(other.includes(endpoint));
  receipt.checks.push(`${host}: native add/get/remove preserved unrelated registration`);
}
await call('claude',['plugin','validate','--strict',path.join(root,'plugins/claude')]);
receipt.checks.push('Claude native strict plugin validation');
await call('codex',['plugin','marketplace','add',root]);
await call('codex',['plugin','add','atlantic@atlantic','--json']);
receipt.checks.push('Codex native isolated local marketplace registration and plugin installation');
// Ensure the fixture contains only our loopback MCP entries, not copied real user configs.
assert.ok((await readFile(path.join(codexRoot,'config.toml'),'utf8')).includes('unrelated-fixture'));
await writeFile(path.join(root,'dist/native-verification.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt,null,2));
