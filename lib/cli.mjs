import { spawn } from 'node:child_process';
import { verifiedDownload, replaceHelper } from './release.mjs';

export const ENDPOINT = 'https://api.getatlantic.ai/mcp';
export const VERSION = '0.1.1';
const MINIMUM = { codex: [0,167,2], claude:[2,1,323] };

// No shell, command construction, host credential file access, or raw config logging.
export function execute(file, args, options = {}) {
  return new Promise((resolve,reject) => {
    // Native Windows executables avoid cmd.exe and npm .cmd shims entirely.
    const executable=process.platform==='win32' && ['codex','claude'].includes(file)?`${file}.exe`:file;
    const child = spawn(executable,args,{ windowsHide:true, stdio: options.interactive ? 'inherit' : options.background ? 'ignore' : ['ignore','pipe','pipe'], detached:Boolean(options.background), ...options, shell:false });
    let stdout = '', stderr = '', size = 0;
    for (const [stream, collect] of [[child.stdout,s => { stdout += s; }],[child.stderr,s => { stderr += s; }]]) {
      stream?.on('data', chunk => { size += chunk.length; if (size > 1024*1024) child.kill(); else collect(chunk.toString()); });
    }
    // A background opener may stay alive as long as the browser: after the grace period leave it running.
    const timer = options.interactive ? undefined : options.background
      ? setTimeout(() => { child.unref(); resolve({ code:0,stdout,stderr }); },options.background)
      : setTimeout(() => child.kill(),30000);
    child.on('error',() => { clearTimeout(timer); reject(new Error(`Could not run ${file}. Install the supported native client and ensure it is on PATH.`)); });
    child.on('close',code => { clearTimeout(timer); resolve({ code,stdout,stderr }); });
  });
}
function parse(argv) {
  const o = { command: argv[0] ?? 'help', host:'both', name:'atlantic', scope:'user', login:true };
  const valued = new Set(['host','name','scope','version','sha256']);
  for (let i=1;i<argv.length;i++) {
    const arg=argv[i];
    if (arg === '--no-login') o.login=false;
    else if (arg.startsWith('--') && valued.has(arg.slice(2))) {
      if (!argv[i+1] || argv[i+1].startsWith('--')) throw new Error(`Missing value for ${arg}.`);
      if (o[`seen_${arg}`]) throw new Error(`Duplicate ${arg}.`);
      o[`seen_${arg}`]=true; o[arg.slice(2)]=argv[++i];
    } else if (o.command==='input' && !o.request && !arg.startsWith('--')) o.request=arg;
    else throw new Error(`Unknown option: ${arg.startsWith('--') ? arg : '(positional argument)'}.`);
  }
  if (!['both','codex','claude'].includes(o.host)) throw new Error('--host must be codex, claude, or both.');
  if (!/^[a-z][a-z0-9_-]{0,63}$/.test(o.name)) throw new Error('--name must use lowercase letters, numbers, underscores or hyphens.');
  if (!['user','local','project'].includes(o.scope)) throw new Error('Invalid --scope.');
  if (o.scope!=='user' && o.host!=='claude') throw new Error('Codex supports user scope here; use --host claude for local/project scope.');
  return o;
}
async function version(host,io) {
  const result=await io.exec(host,['--version']);
  const match=result.stdout?.match(/\b(\d+)\.(\d+)\.(\d+)\b/);
  if (result.code!==0 || !match) throw new Error(`Cannot determine ${host} version. Install or upgrade the native client.`);
  const v=match.slice(1).map(Number), min=MINIMUM[host];
  const comparison=v.reduce((result,part,i) => result || Math.sign(part-min[i]),0);
  if (comparison<0) throw new Error(`Upgrade ${host} to ${min.join('.')} or newer; found ${v.join('.')}.`);
  return v.join('.');
}
async function inspect(host,o,io) {
  const result=await io.exec(host,['mcp','get',o.name,...(host==='codex'?['--json']:[])]);
  if (result.code!==0) {
    if (/No MCP server named/.test(`${result.stdout ?? ''}\n${result.stderr ?? ''}`)) return null;
    throw new Error(`Cannot inspect ${host} configuration. Resolve the native client's configuration error before retrying.`);
  }
  let url, scope='user', type;
  if (host==='codex') {
    try { const data=JSON.parse(result.stdout); url=data.transport?.url; type=data.transport?.type; }
    catch { throw new Error('Cannot inspect Codex configuration JSON.'); }
  } else {
    url=result.stdout.match(/^\s*URL:\s*(\S+)\s*$/m)?.[1];
    scope=result.stdout.match(/^\s*Scope:\s*(User|Local|Project)\b/im)?.[1]?.toLowerCase();
    type=result.stdout.match(/^\s*Type:\s*(\S+)\s*$/m)?.[1];
  }
  if (url!==ENDPOINT || !['http','streamable_http'].includes(type)) throw new Error(`${host}: ${o.name} already belongs to another connection. Choose an explicit alternate --name; nothing was replaced.`);
  if (scope!==o.scope) throw new Error(`${host}: ${o.name} exists in a different scope. Use the matching --scope or an alternate --name.`);
  return { url,scope };
}
async function checked(host,args,io,interactive=false) {
  const result=await io.exec(host,args,{interactive});
  if (result.code!==0) throw new Error(`${host} ${args[1]} failed. Configuration may already be registered; retry setup after resolving the native client error.`);
}
export async function run(argv, overrides={}) {
  const io={ exec:execute, log:console.log, platform:process.platform, ...overrides };
  if (argv.length===1 && argv[0]==='--version') { io.log(VERSION); return; }
  const o=parse(argv);
  if (['help','--help','-h'].includes(o.command)) {
    io.log('Atlantic setup | doctor | uninstall [--host codex|claude|both] [--name atlantic] [--scope user|local|project]\nsetup [--no-login] registers without authentication when explicitly requested.\nAtlantic input REQUEST_ID opens secure browser input.\nAtlantic update --version X.Y.Z --sha256 TRUSTED_SHA256 updates the installed release helper.'); return;
  }
  if (o.command==='input') {
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(o.request ?? '')) throw new Error('input requires the UUID request ID returned by Atlantic; never pass a secret or file path.');
    const url=`https://app.getatlantic.ai/mcp/input/${encodeURIComponent(o.request)}`;
    let file,args,options;
    if (io.platform==='darwin') { file='open'; args=[url]; }
    else if (io.platform==='win32') { file='rundll32.exe'; args=['url.dll,FileProtocolHandler',url]; }
    else { file='xdg-open'; args=[url]; options={background:3000}; }
    const result=await io.exec(file,args,options).catch(() => ({code:1}));
    if (result.code!==0) throw new Error(`Open this trusted browser page to authenticate and provide input: ${url}`);
    io.log(`Opened secure Atlantic input. Authenticate in the browser; no host credentials or local files were read. If no page appeared, open ${url}`); return;
  }
  if (!['setup','doctor','uninstall','update'].includes(o.command)) throw new Error('Unknown command. Run atlantic help.');
  const hosts=o.host==='both'?['codex','claude']:[o.host], entries=[];
  // Preflight every selected host before mutating either one.
  for (const host of hosts) entries.push({host,version:await version(host,io),entry:await inspect(host,o,io)});
  if (o.command==='update') {
    const data=await verifiedDownload(o.version,o.sha256,io.fetch);
    await replaceHelper(io.target ?? process.argv[1],data);
    io.log(`Updated Atlantic helper to ${o.version}; native configuration and credentials preserved.`); return;
  }
  const failures=[];
  for (const {host,version:v,entry} of entries) {
    if (o.command==='doctor') { io.log(`${host} ${v}: ${entry?'Atlantic registration matches':'Atlantic is not registered'}. OAuth and product health must be verified through the native client.`); continue; }
    if (o.command==='uninstall') {
      if (entry) {
        // Logout needs the registration, so keep it when logout fails; the next host must still be processed.
        const attempt=args => io.exec(host,args).catch(() => ({code:1}));
        if ((await attempt(['mcp','logout',o.name])).code!==0) {
          failures.push(`${host}: native logout failed, so the registration was kept to allow credential cleanup.${host==='codex'?' Without a usable system keyring, set mcp_oauth_credentials_store = "file" in the Codex config.toml.':''} Resolve the native client error and retry uninstall.`); continue;
        }
        if ((await attempt(['mcp','remove',o.name,...(host==='claude'?['--scope',o.scope]:[])])).code!==0) {
          failures.push(`${host}: could not remove the registration. Resolve the native client error and retry uninstall.`); continue;
        }
      }
      io.log(`${host}: Atlantic registration ${entry?'removed':'already absent'}. Revoke the Atlantic grant in secure MCP settings to invalidate server access.`); continue;
    }
    if (!entry) await checked(host,host==='codex'?['mcp','add',o.name,'--url',ENDPOINT]:['mcp','add','--transport','http','--scope',o.scope,o.name,ENDPOINT],io,o.login && host==='codex');
    if (o.login) await checked(host,['mcp','login',o.name],io,true);
    io.log(`${host}: Atlantic registered${o.login?'; native sign-in completed':'; sign-in explicitly omitted'}. Start a new client session and ask Atlantic for atlantic_get_context.`);
  }
  if (failures.length) throw new Error(failures.join('\n'));
}
