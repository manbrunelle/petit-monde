// Optional OCR pack, served from the same origin. Never send photos over a network.
export const OCR_CACHE='notre-univers-ocr-v1';
export const OCR_FILES=['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm','fra.traineddata.gz'];
export const ocrURLs=(base=new URL('./ocr-assets/',import.meta.url))=>OCR_FILES.map(x=>new URL(x,base).href);
export async function installOCR({caches=globalThis.caches,fetch=globalThis.fetch,authorize=()=>false}={}){
 if(!authorize())throw Error('Accès parent requis');const urls=ocrURLs(),responses=[];
 for(const url of urls){if(!authorize())throw Error('Accès parent verrouillé');const r=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error'});if(!r.ok||r.type==='opaque'||r.headers.get('content-type')?.includes('text/html'))throw Error('Pack OCR non préparé');responses.push(r)}
 if(!authorize())throw Error('Accès parent verrouillé');const cache=await caches.open(OCR_CACHE);for(let i=0;i<urls.length;i++)await cache.put(urls[i],responses[i]);return true
}
export async function ocrReady(caches=globalThis.caches){if(!caches)return false;const c=await caches.open(OCR_CACHE);return (await Promise.all(ocrURLs().map(u=>c.match(u)))).every(Boolean)}
let loading=null,busy=false;
function loadScript(env,url){if(env.Tesseract?.createWorker)return Promise.resolve();if(!loading)loading=new Promise((ok,no)=>{const s=env.document.createElement('script');s.src=url;s.onload=ok;s.onerror=()=>{loading=null;no(Error('Pack OCR indisponible'))};env.document.head.append(s)});return loading}
export async function recognizeWithPack(blob,env=globalThis){
 if(busy)throw Error('Une reconnaissance est déjà en cours');busy=true;let worker=null,bitmap=null;try{
 if(!await ocrReady(env.caches)||!env.navigator?.serviceWorker?.controller)throw Error('Pack OCR hors ligne à préparer par un adulte.');if(!(blob instanceof Blob)||!['image/png','image/jpeg','image/webp'].includes(blob.type)||!blob.size||blob.size>8*1024*1024)throw Error('Photo invalide');
 const [script,workerPath,corePath]=ocrURLs(),langPath=new URL('./ocr-assets/',import.meta.url).href;await loadScript(env,script);
 bitmap=await env.createImageBitmap(blob);if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>24000000)throw Error('Photo trop grande');const ratio=Math.min(1,2400/Math.max(bitmap.width,bitmap.height)),canvas=env.document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();bitmap=null;
 worker=await env.Tesseract.createWorker('fra',1,{workerPath,corePath,langPath,workerBlobURL:false,cacheMethod:'none'});
 const result=await worker.recognize(canvas);return String(result?.data?.text||'').trim().slice(0,6000)
 }finally{bitmap?.close();try{await worker?.terminate()}finally{busy=false}}
}
