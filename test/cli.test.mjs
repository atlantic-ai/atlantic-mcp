import test from 'node:test';
import assert from 'node:assert/strict';
import { run, execute, ENDPOINT } from '../lib/cli.mjs';

function fixture(initial = {}, versions = {}) {
  const state = structuredClone(initial), calls = [], logs = [];
  const exec = async (file, args, options = {}) => {
    calls.push({ file, args, options });
    if (args[0] === '--version') return { code: 0, stdout: versions[file] ?? (file === 'codex' ? 'codex-cli 0.167.2' : '2.1.323 (Claude Code)') };
    if (args[1] === 'get') {
      const entry = state[file]?.[args[2]];
      return entry ? { code: 0, stdout: file === 'codex' ? JSON.stringify({ transport: { type: 'streamable_http', url: entry.url } }) : `Scope: ${entry.scope ?? 'User'} config\nType: http\nURL: ${entry.url}\n` } : { code: 1, stderr: `No MCP server named '${args[2]}' found.` };
    }
    if (args[1] === 'add') {
      const name = file === 'codex' ? args[2] : args[6];
      state[file] ??= {};
      state[file][name] = { url: ENDPOINT, scope: args[5] };
    }
    if (args[1] === 'remove') delete state[file][args[2]];
    return { code: 0, stdout: '' };
  };
  return { state, calls, logs, io: { exec, log: s => logs.push(s), platform: 'darwin' } };
}

test('fresh both hosts: native configuration and OAuth without secrets', async () => {
  const f = fixture();
  await run(['setup', '--host', 'both'], f.io);
  assert.equal(f.state.codex.atlantic.url, ENDPOINT);
  assert.equal(f.state.claude.atlantic.url, ENDPOINT);
  assert.equal(f.calls.filter(c => c.args[1] === 'login').length, 2);
  assert.ok(f.calls.every(c => !c.options.shell));
});
test('duplicate setup preserves entries and can skip login explicitly', async () => {
  const f = fixture({ codex: { atlantic: { url: ENDPOINT }, other: { url: 'https://example.org' } } });
  await run(['setup', '--host', 'codex', '--no-login'], f.io);
  assert.equal(f.calls.filter(c => ['add', 'login'].includes(c.args[1])).length, 0);
  assert.equal(f.state.codex.other.url, 'https://example.org');
});
test('both hosts preflight before any mutation on conflict', async () => {
  const f = fixture({ claude: { atlantic: { url: 'https://unrelated.example/mcp' } } });
  await assert.rejects(run(['setup', '--host', 'both'], f.io), /--name/);
  assert.equal(f.calls.filter(c => c.args[1] === 'add').length, 0);
});
test('alternate name and Claude project scope use exact argument arrays', async () => {
  const f = fixture();
  await run(['setup', '--host', 'claude', '--name', 'atlantic-work', '--scope', 'project', '--no-login'], f.io);
  assert.deepEqual(f.calls.find(c => c.args[1] === 'add').args, ['mcp','add','--transport','http','--scope','project','atlantic-work',ENDPOINT]);
});
test('unsupported hosts and invalid names/scopes/options fail closed', async () => {
  for (const args of [['setup','--host','bad'],['setup','--name','x;whoami'],['setup','--scope','project'],['setup','--token','secret']]) {
    await assert.rejects(run(args, fixture().io));
  }
  await assert.rejects(run(['setup','--host','codex'], fixture({}, { codex: 'codex-cli 0.1.0' }).io), /upgrade/i);
});
test('uninstall refuses unrelated URL and never invokes logout on conflict', async () => {
  const f = fixture({ codex: { atlantic: { url: 'https://elsewhere.example/mcp' } } });
  await assert.rejects(run(['uninstall','--host','codex'], f.io), /--name/);
  assert.equal(f.calls.filter(c => ['remove','logout'].includes(c.args[1])).length, 0);
});
test('uninstall own entry logs out then removes; missing entry is idempotent', async () => {
  const f = fixture({ codex: { atlantic: { url: ENDPOINT }, other: { url: 'https://example.org' } } });
  await run(['uninstall','--host','codex'], f.io);
  await run(['uninstall','--host','codex'], f.io);
  assert.equal(f.state.codex.atlantic, undefined);
  assert.equal(f.state.codex.other.url, 'https://example.org');
  assert.deepEqual(f.calls.filter(c => ['logout','remove'].includes(c.args[1])).map(c => c.args[1]), ['logout','remove']);
});
test('uninstall keeps a host whose native logout fails, continues with the next one and reports it', async () => {
  const f = fixture({ codex: { atlantic: { url: ENDPOINT } }, claude: { atlantic: { url: ENDPOINT } } });
  const native = f.io.exec;
  f.io.exec = async (file, args, options) => file === 'codex' && args[1] === 'logout' ? { code: 1, stderr: 'SECRET keyring error' } : native(file, args, options);
  await assert.rejects(run(['uninstall'], f.io), e => /codex.*registration was kept/.test(e.message) && !e.message.includes('SECRET'));
  assert.equal(f.state.codex.atlantic.url, ENDPOINT);
  assert.equal(f.state.claude.atlantic, undefined);
});
test('native get errors do not become absence or leak captured output', async () => {
  const f = fixture();
  f.io.exec = async (file,args) => args[0] === '--version' ? { code:0,stdout:'codex-cli 0.167.2' } : { code:1,stderr:'SECRET invalid config' };
  await assert.rejects(run(['setup','--host','codex'], f.io), e => !e.message.includes('SECRET') && /inspect/.test(e.message));
});
test('input only opens exact trusted origin with encoded opaque ID', async () => {
  const f = fixture();
  await run(['input','ec7242c2-f28e-4d40-98ee-444ca38a42b6'], f.io);
  const open = f.calls.at(-1);
  assert.deepEqual(open.args, ['https://app.getatlantic.ai/mcp/input/ec7242c2-f28e-4d40-98ee-444ca38a42b6']);
  await assert.rejects(run(['input','https://evil.example'],f.io));
});
test('input shows the trusted link when no browser opener is installed', async () => {
  const io = { exec: async () => { throw new Error('Could not run xdg-open.'); }, log: () => {}, platform: 'linux' };
  await assert.rejects(run(['input','ec7242c2-f28e-4d40-98ee-444ca38a42b6'], io), /https:\/\/app\.getatlantic\.ai\/mcp\/input\/ec7242c2/);
});
test('background opener does not wait for a running browser but still reports early failure', async () => {
  const start = Date.now();
  assert.equal((await execute(process.execPath, ['-e','setTimeout(()=>{},4000)'], { background: 300 })).code, 0);
  assert.ok(Date.now() - start < 3500);
  assert.equal((await execute(process.execPath, ['-e','process.exit(3)'], { background: 10000 })).code, 3);
});
test('scope mismatch never removes or replaces another profile', async () => {
  const f = fixture({ claude: { atlantic: { url: ENDPOINT, scope:'Project' } } });
  await assert.rejects(run(['uninstall','--host','claude'],f.io),/scope/i);
});
