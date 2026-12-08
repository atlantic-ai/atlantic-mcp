import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const pkg=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const dist=path.join(root,'dist'); await mkdir(dist,{recursive:true});
const release=(await readFile(path.join(root,'lib/release.mjs'),'utf8')).replace(/\r\n/g,'\n');
const cli=(await readFile(path.join(root,'lib/cli.mjs'),'utf8')).replace(/\r\n/g,'\n').replace(/^import .* from '\.\/release\.mjs';\n/m,'');
const single=`#!/usr/bin/env node\n// ATLANTIC_SINGLE_FILE_RELEASE ${pkg.version}\n${release}\n${cli}\nrun(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});\n`;
await writeFile(path.join(dist,'atlantic.mjs'),single,{mode:0o755});

// Deterministic, stored ZIPs. No external archiver, dependencies, scripts or symlinks.
function crc32(bytes) {
  let c=0xffffffff;
  for(const b of bytes) { c^=b; for(let i=0;i<8;i++) c=(c>>>1)^((c&1)?0xedb88320:0); }
  return (c^0xffffffff)>>>0;
}
async function walk(dir,prefix='') {
  const files=[];
  for(const ent of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
    if(ent.isSymbolicLink()) throw new Error('Plugin package must not contain symlinks');
    const name=prefix+ent.name;
    if(ent.isDirectory()) files.push(...await walk(path.join(dir,ent.name),name+'/'));
    else files.push({name,data:await readFile(path.join(dir,ent.name))});
  }
  return files;
}
function zip(files) {
  const local=[],central=[];let offset=0;
  for(const {name,data} of files) {
    const n=Buffer.from(name), crc=crc32(data), header=Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50); header.writeUInt16LE(20,4);header.writeUInt16LE(0x800,6);header.writeUInt16LE(0x21,12);
    header.writeUInt32LE(crc,14);header.writeUInt32LE(data.length,18);header.writeUInt32LE(data.length,22);header.writeUInt16LE(n.length,26);
    local.push(header,n,data);
    const dir=Buffer.alloc(46);dir.writeUInt32LE(0x02014b50);dir.writeUInt16LE(20,4);dir.writeUInt16LE(20,6);dir.writeUInt16LE(0x800,8);dir.writeUInt16LE(0x21,14);
    dir.writeUInt32LE(crc,16);dir.writeUInt32LE(data.length,20);dir.writeUInt32LE(data.length,24);dir.writeUInt16LE(n.length,28);dir.writeUInt32LE(offset,42);central.push(dir,n);
    offset+=header.length+n.length+data.length;
  }
  const c=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(c.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,c,end]);
}
for(const host of ['codex','claude']) await writeFile(path.join(dist,`atlantic-${host}-${pkg.version}.zip`),zip(await walk(path.join(root,'plugins',host))));
for(const name of ['install.sh','install.ps1']) await writeFile(path.join(dist,name),await readFile(path.join(root,name)));
const names=['atlantic.mjs',`atlantic-codex-${pkg.version}.zip`,`atlantic-claude-${pkg.version}.zip`,'install.sh','install.ps1'];
const sums=[];
for(const name of names) sums.push(`${createHash('sha256').update(await readFile(path.join(dist,name))).digest('hex')}  ${name}`);
await writeFile(path.join(dist,'SHA256SUMS'),sums.join('\n')+'\n');
console.log(`Built ${names.length} release artifacts; SHA256SUMS describes integrity, not publisher signing.`);
