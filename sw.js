/* Cache de version complet : le shell et ses modules restent cohérents. */
const VERSION='4.3.0-beta.7',CACHE='petit-monde-v'+VERSION;
const scope=new URL(self.registration.scope);
const shell=new URL('index.html',scope).href;
const ASSETS=['index.html','manifest.webmanifest','icon.svg','graphic-library.js?v='+VERSION,'graphic-bridge.js?v='+VERSION].map(p=>new URL(p,scope).href);
const cached=new Set(ASSETS);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  for(const url of ASSETS){
   const response=await fetch(url,{cache:'reload'});
   if(!response.ok)throw Error('Fichier indisponible : '+url);
   if(url===shell&&!(await response.clone().text()).includes("const version28='"+VERSION+"'"))throw Error('Shell de version incompatible.');
   if(new URL(url).pathname.endsWith('.js')&&!(await response.clone().text()).startsWith('/* GIULIA_MODULE_VERSION:'+VERSION+' */'))throw Error('Module de version incompatible : '+url);
   await cache.put(url,response);
  }
  await self.skipWaiting();
 }catch(error){await caches.delete(CACHE);throw error}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('petit-monde-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='GET_VERSION')event.ports?.[0]?.postMessage({version:VERSION});
 if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(url.pathname===new URL('version.json',scope).pathname){event.respondWith(fetch(event.request,{cache:'no-store'}));return}
 if(event.request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===new URL(shell).pathname)){
  event.respondWith(caches.open(CACHE).then(async c=>(await c.match(shell))||fetch(event.request,{cache:'no-store'})));return;
 }
 if(cached.has(url.href))event.respondWith(caches.open(CACHE).then(async c=>(await c.match(url.href))||fetch(event.request,{cache:'no-store'})));
});
