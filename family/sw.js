/* Notre Univers experimental offline shell; separate from Giulia. */
const VERSION='1.0.0-rc-prep.37',PREFIX='notre-univers-family-offline-',CACHE=PREFIX+VERSION+'-reserve.2';
const scope=new URL(self.registration.scope);
const assets=['index.html','famille-192.png','famille-512.png','famille-logo-192.png','famille-logo-512.png','immersive-world-preview.html','immersive-world-preview.mjs','immersive-world-engine.mjs','immersive-world-art.mjs','adventure-map-layout.mjs','illustrated-world.mjs','immersive-world-contract.mjs','immersive-world-pairing.mjs','immersive-world-link.mjs','immersive-world-presence.mjs','manifest.webmanifest','shell.mjs','candidate.mjs','core.mjs','profiles.mjs','pin-crypto.mjs','backup.mjs','recovery-bundle.mjs','legacy-stage.mjs','legacy-codec.mjs','legacy-craft.mjs','legacy-render.mjs','creation-editor.mjs','games.mjs','game-session.mjs','network.mjs','direct-link.mjs','room.mjs','connected-ui.mjs','extra-games.mjs','extra-ui.mjs','qr.mjs','qr-ui.mjs','more-games.mjs','private-view.mjs','solo.mjs','tournaments.mjs','bowling-classic.mjs','school.mjs','school-ui.mjs','explorer-journal.mjs','school-content.mjs','cycle-content.mjs','handwriting.mjs','media.mjs','media-ui.mjs','speech-local.mjs','rex-sounds.mjs','lesson-lab.mjs','media-enrich.mjs','bookmarks.mjs','ocr-offline.mjs','rex.mjs','rex-ui.mjs','collection.mjs','animal-catalog.mjs','animal-learning.mjs','animal-reserve.mjs','animal-photo-anaconda.jpg','animal-photo-arctic-fox.jpg','animal-photo-badger.jpg','animal-photo-bear.jpg','animal-photo-beaver.jpg','animal-photo-bee.jpg','animal-photo-blackbird.jpg','animal-photo-boar.jpg','animal-photo-butterfly.jpg','animal-photo-cat.jpg','animal-photo-cheetah.jpg','animal-photo-chicken.jpg','animal-photo-chimp.jpg','animal-photo-cow.jpg','animal-photo-dartfrog.jpg','animal-photo-deer.jpg','animal-photo-dog.jpg','animal-photo-donkey.jpg','animal-photo-dragonfly.jpg','animal-photo-duck.jpg','animal-photo-earthworm.jpg','animal-photo-elephant.jpg','animal-photo-fox.jpg','animal-photo-frog.jpg','animal-photo-giraffe.jpg','animal-photo-goat.jpg','animal-photo-gorilla.jpg','animal-photo-hedgehog.jpg','animal-photo-horse.jpg','animal-photo-hyena.jpg','animal-photo-jaguar.jpg','animal-photo-kingfisher.jpg','animal-photo-lion.jpg','animal-photo-muskox.jpg','animal-photo-newt.jpg','animal-photo-orangutan.jpg','animal-photo-ostrich.jpg','animal-photo-otter.jpg','animal-photo-owl.jpg','animal-photo-penguin.jpg','animal-photo-pig.jpg','animal-photo-polar-bear.jpg','animal-photo-rabbit.jpg','animal-photo-reindeer.jpg','animal-photo-rhino.jpg','animal-photo-seal.jpg','animal-photo-sheep.jpg','animal-photo-sloth.jpg','animal-photo-snail.jpg','animal-photo-snowy-owl.jpg','animal-photo-squirrel.jpg','animal-photo-toucan.jpg','animal-photo-turtle.jpg','animal-photo-walrus.jpg','animal-photo-wolf.jpg','animal-photo-zebra.jpg','animal-sound-blackbird.mp3','animal-sound-chicken.mp3','animal-sound-cow.mp3','animal-sound-dog.mp3','animal-sound-duck.mp3','animal-sound-fox.mp3','animal-sound-frog.mp3','animal-sound-horse.mp3','animal-sound-hyena.mp3','animal-sound-lion.mp3','animal-sound-owl.mp3','animal-sound-pig.mp3','animal-sound-sheep.mp3','animal-sound-toucan.mp3','animal-sound-wolf.mp3','dino-museum.mjs','dino-catalog.mjs','paleo-credits.mjs','paleo-1.mjs','paleo-2.mjs','paleo-3.mjs','paleo-4.mjs','paleo-5.mjs','paleo-6.mjs','paleo-7.mjs','paleo-8.mjs','paleo-9.mjs','paleo-10.mjs','paleo-11.mjs','paleo-12.mjs','paleo-13.mjs','paleo-14.mjs','paleo-15.mjs','paleo-16.mjs','paleo-17.mjs','discovery-lab.mjs','atlas.mjs','animation-studio.mjs','visits.mjs','adventures.mjs','village.mjs','home-life.mjs','discovery-labs.mjs','tactile-labs.mjs','garage.mjs','garage-workshop.mjs','fleet-models.mjs','fleet-workshop.mjs','drive-traffic.mjs','drive-cockpit.mjs','assembly-layout.mjs','sand-dig.mjs','fossil-game.mjs','route-trace.mjs','science-lab.mjs','family-graphics.mjs','family-graphics-ui.mjs','graphics-binding.mjs','graphics-production.mjs','sprite-player.mjs','graphics-inventory.json','adventure-coop.mjs','arcade.mjs','arcade-ui.mjs','../graphic-library.js','../icon.svg'].map(p=>new URL(p,scope).href);
const allowed=new Set(assets);
const ocr=new Set(['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm','fra.traineddata.gz'].map(p=>new URL('ocr-assets/'+p,scope).href));
// Reject login redirects, HTML masquerading as JS, and partial/error responses.
function validShellResponse(url,response){
 if(!response||response.status!==200||response.redirected||response.url!==url)return false;
 const mime=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase(),path=new URL(url).pathname;
 if(path.endsWith('.html'))return mime==='text/html';
 if(path.endsWith('.mjs')||path.endsWith('.js'))return ['text/javascript','application/javascript','application/ecmascript','text/ecmascript'].includes(mime);
 if(path.endsWith('.json'))return mime==='application/json';
 if(path.endsWith('.webmanifest'))return ['application/manifest+json','application/json'].includes(mime);
 if(path.endsWith('.png'))return mime==='image/png';
 if(path.endsWith('.jpg'))return mime==='image/jpeg';
 if(path.endsWith('.mp3'))return ['audio/mpeg','audio/mp3','audio/x-mp3'].includes(mime);
 if(path.endsWith('.svg'))return mime==='image/svg+xml';
 return false;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{for(const url of assets){const request=new Request(url,{cache:'reload',credentials:'same-origin',redirect:'error'}),response=await fetch(request);if(!validShellResponse(url,response))throw Error('Ressource hors connexion invalide : '+new URL(url).pathname);await cache.put(request,response)}}catch(e){await caches.delete(CACHE);throw e}
 // No skipWaiting: an active game must not be disrupted by a shell upgrade.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==scope.origin)return;
 if(ocr.has(u.href)){event.respondWith((async()=>{if(req.cache==='no-store')return fetch(req);return await (await caches.open('notre-univers-ocr-v1')).match(req)||new Response('Pack OCR indisponible',{status:503})})());return}
 const shell=new URL('index.html',scope).href;
 const root=req.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL(shell).pathname);
 const map=new URL('immersive-world-preview.html',scope);const embeddedMap=req.mode==='navigate'&&u.pathname===map.pathname&&u.searchParams.get('embedded')==='1';
 if(!root&&!embeddedMap&&!allowed.has(u.href))return;
 event.respondWith(caches.open(CACHE).then(async c=>(await c.match(root?shell:embeddedMap?map.href:req))||fetch(req)));
});


