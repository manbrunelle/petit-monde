import {createServer} from 'node:http';
import {readFile,mkdtemp,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {spawn} from 'node:child_process';
const base=resolve('family');
const server=createServer(async(req,res)=>{try{const p=resolve(base,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(base+'/'))throw Error('Invalid path');const data=await readFile(p);res.writeHead(200,{'Content-Type':extname(p)==='.mjs'?'text/javascript':'text/html'});res.end(data)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const temp=await mkdtemp(join(tmpdir(),'nu-browser-'));
let browser,ws;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=40000){const end=Date.now()+ms;let last;while(Date.now()<end){try{const r=await fn();if(r)return r}catch(e){last=e}await delay(100)}throw last||Error('Browser timeout')}
try{
 const candidates=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/opt/google/chrome/chrome'].filter(Boolean);let exe;
 for(const p of candidates)try{await access(p);exe=p;break}catch{}
 if(!exe)throw Error('Chromium/Chrome indisponible');
 browser=spawn(exe,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{stdio:'ignore'});
 const port=await wait(async()=>Number((await readFile(join(temp,'DevToolsActivePort'),'utf8')).split('\n')[0]));
 const target=await wait(async()=>{const a=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return a.find(x=>x.type==='page')});
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}))});
 await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/browser-link.test.html'});
 const result=await wait(async()=>{const r=await cdp('Runtime.evaluate',{expression:'({state:document.body?.dataset.result,log:document.querySelector("#report")?.textContent})',returnByValue:true});const v=r.result?.value;return v?.state==='success'||v?.state==='failure'?v:null},45000);
 console.log(result.log);if(result.state!=='success')throw Error('Échec WebRTC navigateur');
}finally{ws?.close();if(browser){browser.kill();await new Promise(r=>{browser.once('exit',r);setTimeout(r,1500)})}server.close();await rm(temp,{recursive:true,force:true}).catch(()=>{})}
