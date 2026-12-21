import {createServer} from 'node:http';
import {readFile,mkdtemp,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {spawn} from 'node:child_process';
const base=resolve('.');
const server=createServer(async(req,res)=>{try{const p=resolve(base,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(base+'/'))throw Error('Invalid path');const data=await readFile(p);res.writeHead(200,{'Content-Type':['.mjs','.js'].includes(extname(p))?'text/javascript':extname(p)==='.webmanifest'?'application/manifest+json':extname(p)==='.png'?'image/png':extname(p)==='.jpg'?'image/jpeg':extname(p)==='.mp3'?'audio/mpeg':extname(p)==='.svg'?'image/svg+xml':extname(p)==='.wasm'?'application/wasm':extname(p)==='.gz'?'application/octet-stream':extname(p)==='.json'?'application/json':'text/html'});res.end(data)}catch{res.writeHead(404);res.end()}});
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
 const url='http://127.0.0.1:'+server.address().port+'/family/index.html';
 await cdp('Page.navigate',{url});
 const evaluate=async(expression,awaitPromise=false)=>(await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise})).result?.value;
 await wait(async()=>await evaluate('location.pathname.endsWith("/family/index.html") && !!navigator.serviceWorker?.controller && !!document.querySelector("#main h1")'));
 const scope=await evaluate('navigator.serviceWorker.getRegistration().then(r=>r.scope)',true);
 if(!scope.endsWith('/family/'))throw Error('Scope familial incorrect');
 console.log('Scope familial indépendant');
 const cached=await evaluate('caches.keys().then(keys=>keys.some(k=>k.startsWith("notre-univers-family-offline-")))',true);
 if(!cached)throw Error('Cache familial absent');console.log('Cache hors connexion installé');
 const installed=await evaluate("(async()=>{const {installOCR,ocrReady}=await import('./ocr-offline.mjs');await installOCR({authorize:()=>true});return ocrReady()})()",true);if(!installed)throw Error('Pack OCR non installé');
 await cdp('Network.enable');
 await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 await cdp('Page.reload',{ignoreCache:false});
 await wait(async()=>await evaluate('document.readyState==="complete" && location.pathname.endsWith("/family/index.html") && navigator.onLine===false && document.querySelector("#main h1")?.textContent==="Configuration par un adulte"'));
 console.log('Interface familiale rechargée sans Internet');

 const recognized=await evaluate(`(async()=>{const {recognizeWithPack}=await import('./ocr-offline.mjs');const c=document.createElement('canvas');c.width=1000;c.height=220;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,1000,220);x.font='bold 70px Arial';x.fillStyle='black';x.fillText('Bonjour la mer',40,130);const blob=await new Promise(r=>c.toBlob(r,'image/png'));return recognizeWithPack(blob)})()`,true);
 if(typeof recognized!=='string'||!recognized.toLowerCase().includes('bonjour la mer'))throw Error('OCR français non reconnu : '+recognized);
 console.log('1 test OCR français réel hors connexion réussi');
}finally{ws?.close();if(browser){browser.kill();await new Promise(r=>{browser.once('exit',r);setTimeout(r,1500)})}server.close();await rm(temp,{recursive:true,force:true}).catch(()=>{})}
