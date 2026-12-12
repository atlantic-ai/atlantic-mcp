import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('native packages have matching identity, skill and supported remote transports',async () => {
  const json=async file=>JSON.parse(await readFile(new URL('../'+file,import.meta.url),'utf8'));
  const codex=await json('plugins/codex/plugin.json'),claude=await json('plugins/claude/.claude-plugin/plugin.json');
  assert.equal(codex.name,claude.name);assert.equal(codex.version,claude.version);
  assert.equal(claude.icon,'./.claude-plugin/icon.png');
  const mcp=await json('plugins/codex/mcp.json');
  assert.equal(mcp.mcpServers.atlantic.type,'streamable-http');
  const auth=mcp.mcpServers.atlantic.extensions['com.openai'].auth;
  assert.equal(auth.client.mode,'dcr');
  assert.equal(auth.authorizationUrl,'https://api.getatlantic.ai/mcp/oauth/auth');
  assert.equal(auth.tokenUrl,'https://api.getatlantic.ai/mcp/oauth/token');
  assert.equal(auth.registrationUrl,'https://api.getatlantic.ai/mcp/oauth/reg');
  assert.deepEqual(auth.baseScopes,['read','offline_access']);
  assert.deepEqual(auth.defaultScopes,['read','operate','manage','offline_access']);
  assert.equal((await json('plugins/claude/.mcp.json')).mcpServers.atlantic.type,'http');
  assert.equal(await readFile(new URL('../plugins/codex/skills/atlantic/SKILL.md',import.meta.url),'utf8'),await readFile(new URL('../plugins/claude/skills/atlantic/SKILL.md',import.meta.url),'utf8'));
});
