import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp,writeFile,readFile,mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execute } from '../lib/cli.mjs';

test('Unix reviewed wrapper executes only a matching independently supplied hash', {skip:process.platform==='win32'},async () => {
  const root=await mkdtemp(path.join(tmpdir(),'atlantic-wrapper-')),bin=path.join(root,'bin');await mkdir(bin);
  const marker=path.join(root,'ran'),payload=`require('node:fs').writeFileSync(process.env.ATLANTIC_TEST_MARKER,'verified')`;
  const fixture=path.join(root,'fixture.cjs');await writeFile(fixture,payload);
  const hash=createHash('sha256').update(payload).digest('hex');
  // Curl fixture receives normal argument arrays; its only job is to copy local test bytes.
  await writeFile(path.join(bin,'curl'),`#!/bin/sh\nwhile [ "$#" -gt 0 ]; do\nif [ "$1" = '-o' ]; then shift; cp "$ATLANTIC_TEST_FIXTURE" "$1"; exit; fi\nshift\ndone\nexit 1\n`,{mode:0o755});
  const env={...process.env,PATH:bin+path.delimiter+process.env.PATH,ATLANTIC_INSTALL_DIR:path.join(root,'installed'),ATLANTIC_TEST_FIXTURE:fixture,ATLANTIC_TEST_MARKER:marker};
  const installer=fileURLToPath(new URL('../install.sh',import.meta.url));
  assert.notEqual((await execute('sh',[installer,'0.1.0','0'.repeat(64)],{env})).code,0);
  await assert.rejects(readFile(marker));
  // ESM payload is valid in the installed single-file extension.
  const esm=`import fs from 'node:fs'; fs.writeFileSync(process.env.ATLANTIC_TEST_MARKER,'verified');`;
  await writeFile(fixture,esm);const esmHash=createHash('sha256').update(esm).digest('hex');
  assert.equal((await execute('sh',[installer,'0.1.0',esmHash],{env})).code,0);
  assert.equal(await readFile(marker,'utf8'),'verified');
  assert.notEqual(hash,esmHash);
});
