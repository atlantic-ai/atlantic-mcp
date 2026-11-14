import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp,writeFile,readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { run,execute,ENDPOINT } from '../lib/cli.mjs';

test('real subprocess CLI stubs operate only on dedicated isolated config files',async () => {
  const root=await mkdtemp(path.join(tmpdir(),'atlantic-cli-stubs-')),stub=path.join(root,'native.mjs');
  const config=path.join(root,'config.json');
  await writeFile(config,JSON.stringify({codex:{other:{url:'https://unrelated.example'}},claude:{}}));
  await writeFile(stub,`import fs from 'node:fs';
const [file,host,...args]=process.argv.slice(2);const state=JSON.parse(fs.readFileSync(file,'utf8'));
if(args[0]==='--version'){console.log(host==='codex'?'codex-cli 0.167.2':'2.1.323');process.exit(0)}
const name=args[1]==='add'?(host==='codex'?args[2]:args[6]):args[2];
if(args[1]==='get'){const entry=state[host][name];if(!entry){console.error('No MCP server named missing');process.exit(1)}
 console.log(host==='codex'?JSON.stringify({transport:{type:'streamable_http',url:entry.url}}):'Scope: User config\\nType: http\\nURL: '+entry.url);}
if(args[1]==='add')state[host][name]={url:args.at(-1)};
if(args[1]==='remove')delete state[host][name];
fs.writeFileSync(file,JSON.stringify(state));`);
  const io={exec:(host,args)=>execute(process.execPath,[stub,config,host,...args]),log:()=>{}};
  await run(['setup','--host','both','--no-login'],io);
  await run(['setup','--host','both','--no-login'],io);
  const installed=JSON.parse(await readFile(config,'utf8'));
  assert.equal(installed.codex.atlantic.url,ENDPOINT);assert.equal(installed.claude.atlantic.url,ENDPOINT);
  await run(['uninstall','--host','both'],io);
  assert.deepEqual(JSON.parse(await readFile(config,'utf8')),{codex:{other:{url:'https://unrelated.example'}},claude:{}});
});
