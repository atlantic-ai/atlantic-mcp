import { createHash } from 'node:crypto';
import { readFile, writeFile, rename, unlink, lstat } from 'node:fs/promises';
import path from 'node:path';

export function releaseUrl(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('Use an explicit release --version X.Y.Z.');
  return `https://github.com/atlantic-ai/atlantic-mcp/releases/download/v${version}/atlantic.mjs`;
}
export async function verifiedDownload(version, sha256, fetcher = fetch) {
  if (!/^[a-fA-F0-9]{64}$/.test(sha256 ?? '')) throw new Error('Provide --sha256 from a trusted independent release receipt.');
  const response = await fetcher(releaseUrl(version), { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Release download failed (${response.status}).`);
  const reader = response.body.getReader();
  const chunks = []; let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 1024 * 1024) { await reader.cancel(); throw new Error('Release exceeds 1 MiB limit.'); }
    chunks.push(value);
  }
  const data = Buffer.concat(chunks);
  const actual = createHash('sha256').update(data).digest('hex');
  if (actual !== sha256.toLowerCase()) throw new Error('Release SHA256 mismatch; installed helper unchanged.');
  return data;
}
export async function replaceHelper(target, data) {
  const stat = await lstat(target);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('Update requires a regular installed helper file.');
  const old = await readFile(target, 'utf8');
  if (!old.includes('ATLANTIC_SINGLE_FILE_RELEASE')) throw new Error('Source checkout: use a verified release installer; update only replaces release helpers.');
  const staged = path.join(path.dirname(target), `.atlantic-${process.pid}-${Date.now()}.tmp`);
  try {
    await writeFile(staged, data, { flag:'wx', mode: stat.mode & 0o777 });
    await rename(staged,target);
  } finally { await unlink(staged).catch(() => {}); }
}
