import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { releaseUrl, verifiedDownload, replaceHelper } from '../lib/release.mjs';
import { run,ENDPOINT } from '../lib/cli.mjs';

test('release URL only allows immutable explicit numeric version', () => {
  assert.match(releaseUrl('0.1.0'), /download\/v0.1.0\/atlantic.mjs$/);
  for (const value of ['latest','../main','v0.1.0','1.2.3?token=x']) assert.throws(() => releaseUrl(value));
});
test('download rejects mismatched and missing pinned hashes before replacement', async () => {
  const fetcher=async () => new Response('code');
  await assert.rejects(verifiedDownload('0.1.0',undefined,fetcher),/sha256/i);
  await assert.rejects(verifiedDownload('0.1.0','a'.repeat(64),fetcher),/mismatch/);
  const hash=createHash('sha256').update('code').digest('hex');
  assert.equal((await verifiedDownload('0.1.0',hash,fetcher)).toString(),'code');
});
test('helper updates atomically and refuses source checkouts', async () => {
  const root=await mkdtemp(path.join(tmpdir(),'atlantic-release-test-')), file=path.join(root,'atlantic.mjs');
  await writeFile(file,'source checkout');
  await assert.rejects(replaceHelper(file,Buffer.from('new')),/Source checkout/);
  assert.equal(await readFile(file,'utf8'),'source checkout');
  await writeFile(file,'// ATLANTIC_SINGLE_FILE_RELEASE');
  await replaceHelper(file,Buffer.from('new'));
  assert.equal(await readFile(file,'utf8'),'new');
});
test('update refuses conflicting registered connection before download', async () => {
  let fetched=false;
  await assert.rejects(run(['update','--host','codex','--version','0.1.0','--sha256','a'.repeat(64)],{
    exec:async (_,args) => ({code:0,stdout:args[0]==='--version'?'codex-cli 0.167.2':JSON.stringify({transport:{type:'streamable_http',url:ENDPOINT+'/other'}})}),
    fetch:async () => { fetched=true; return new Response('bad'); }
  }),/--name/);
  assert.equal(fetched,false);
});
