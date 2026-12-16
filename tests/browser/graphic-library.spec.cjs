const {test,expect}=require('@playwright/test');
const {deflateRawSync,deflateSync}=require('node:zlib');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
require('../../graphic-library.js');const L=globalThis.GraphicLibrary;
const root=path.resolve(__dirname,'../..');
let server,origin,serveRoot=root,badModule=false;
function png(red=180){
 const chunk=(type,data)=>{const t=Buffer.from(type),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(L.crc32(Buffer.concat([t,data])));return Buffer.concat([len,t,data,crc])};
 const header=Buffer.alloc(13);header.writeUInt32BE(2,0);header.writeUInt32BE(2,4);header[8]=8;header[9]=6;
 const raw=Buffer.from([0,red,0,20,255,red,0,20,255,0,red,0,20,255,red,0,20,255]);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
function zip(entries,method=8){
 const local=[],central=[];let offset=0;
 for(const [name,data] of entries){
  const n=Buffer.from(name),compressed=method===8?deflateRawSync(data):data,crc=L.crc32(data);
  const a=Buffer.alloc(30),c=Buffer.alloc(46);a.writeUInt32LE(0x04034b50);a.writeUInt16LE(20,4);a.writeUInt16LE(method,8);a.writeUInt32LE(crc,14);a.writeUInt32LE(compressed.length,18);a.writeUInt32LE(data.length,22);a.writeUInt16LE(n.length,26);
  c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,6);c.writeUInt16LE(method,10);c.writeUInt32LE(crc,16);c.writeUInt32LE(compressed.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
  local.push(a,n,compressed);central.push(c,n);offset+=a.length+n.length+compressed.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,directory,end]);
}
test.beforeAll(async()=>{
 server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1'),relative=u.pathname==='/'?'index.html':u.pathname.slice(1),file=path.resolve(serveRoot,relative);
  if(!file.startsWith(serveRoot+path.sep)){res.writeHead(403);res.end();return}
  if(badModule&&u.pathname==='/graphic-bridge.js'){res.writeHead(200,{'Content-Type':'text/javascript'});res.end('/* GIULIA_MODULE_VERSION:4.3.0-beta.6 */');return}
  fs.readFile(file,(err,b)=>{if(err){res.writeHead(404);res.end();return}const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'})[ext]||'application/octet-stream');res.end(b)});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+server.address().port;
});
test.beforeEach(()=>{serveRoot=root;badModule=false});
test.afterAll(async()=>{if(server)await new Promise(r=>server.close(r))});
async function open(page){await page.goto(origin);await page.waitForFunction(()=>!!window.GraphicLibrary)}
async function install(page,buffer,pack=null){
 return page.evaluate(async({bytes,pack})=>GraphicLibrary.install(new File([new Uint8Array(bytes)],'test.zip',{type:'application/zip'}),pack),{bytes:[...buffer],pack});
}
async function size(page,pack,id){return page.evaluate(async({pack,id})=>(await GraphicLibrary.asset(pack,id))?.size??null,{pack,id})}
test('onze emplacements, accès parents et import via sélecteur',async({page})=>{
 await open(page);
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();
 await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();
 await expect(page.locator('.graphic-pack')).toHaveCount(11);
 const card=page.locator('.graphic-pack').filter({has:page.getByRole('heading',{name:'La ferme',exact:true})});
 const chooserPromise=page.waitForEvent('filechooser');await card.getByRole('button',{name:'Importer un ZIP'}).click();
 await (await chooserPromise).setFiles({name:'01_ferme.zip',mimeType:'application/zip',buffer:zip([['ferme_vache_adulte.png',png()]])});
 await expect(card).toContainText('1 ressources');
 await expect(page.getByRole('status')).toContainText('1 ressources enregistrées');
 expect(await size(page,'ferme','ferme_vache_adulte')).toBe(png().length);
});
test('global puis compléments : conservation des ressources et données locales',async({page})=>{
 await open(page);
 await page.evaluate(()=>{localStorage.setItem('test-preservation','profil-synthetique');return new Promise((ok,no)=>{const q=indexedDB.open('private-music',1);q.onupgradeneeded=()=>q.result.createObjectStore('tracks',{keyPath:'id',autoIncrement:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('tracks','readwrite');t.objectStore('tracks').put({id:9001,title:'audio de test',blob:new Blob(['demo'])});t.oncomplete=()=>{db.close();ok()};t.onerror=()=>no(t.error)};q.onerror=()=>no(q.error)})});
 const first=await install(page,zip([['ecole_rond.png',png()],['ferme_veau.png',png()]]));expect(first.installed).toHaveLength(2);
 await install(page,zip([['ferme_vache_adulte.png',png(10)]]),'ferme');
 expect(await size(page,'ferme','ferme_veau')).toBe(png().length);expect(await size(page,'ecole','ecole_rond')).toBe(png().length);
 expect(await page.evaluate(()=>localStorage.getItem('test-preservation'))).toBe('profil-synthetique');
 expect(await page.evaluate(()=>new Promise((ok,no)=>{const q=indexedDB.open('private-music',1);q.onsuccess=()=>{const d=q.result,t=d.transaction('tracks'),a=t.objectStore('tracks').get(9001);a.onsuccess=()=>ok(a.result.title);a.onerror=()=>no(a.error);t.oncomplete=()=>d.close()};q.onerror=()=>no(q.error)}))).toBe('audio de test');
 await page.reload();await page.waitForFunction(()=>!!window.GraphicLibrary);expect(await size(page,'ferme','ferme_vache_adulte')).toBe(png(10).length);
});
test('manifestes, erreur, ancien pack conservé',async({page})=>{
 await open(page);
 const manifest=Buffer.from(JSON.stringify({schemaVersion:1,pack:'marin',version:'1.0',assets:[{path:'animal.png',id:'marin_poulpe_adulte',width:2,height:2}]}));
 await install(page,zip([['manifest.json',manifest],['animal.png',png()]]));
 expect(await size(page,'marin','marin_poulpe_adulte')).toBe(png().length);
 await expect(install(page,zip([['marin_poulpe_adulte.png',Buffer.from('bad')]]),'marin')).rejects.toThrow(/Aucune nouvelle ressource/);
 expect(await size(page,'marin','marin_poulpe_adulte')).toBe(png().length);
 await expect(install(page,zip([['../danger.png',png()]]))).rejects.toThrow(/dangereux/);
});
test('reprise après interruption et verrou multi-onglets',async({page})=>{
 await open(page);await install(page,zip([['commun_etoile.png',png()]]),'commun');
 const stage='00000000-0000-4000-8000-000000000001';
 await page.evaluate(stage=>new Promise((ok,no)=>{const q=indexedDB.open('giulia-graphic-library-v1',1);q.onsuccess=()=>{const db=q.result,t=db.transaction(['staging','assets'],'readwrite');t.objectStore('staging').put({id:stage});t.objectStore('assets').put({key:stage+':orphan',blob:new Blob(['orphan'])});t.oncomplete=()=>{db.close();ok()};t.onerror=()=>no(t.error)};q.onerror=()=>no(q.error)}),stage);
 await install(page,zip([['commun_lune.png',png()]]),'commun');
 expect(await size(page,'commun','commun_etoile')).toBe(png().length);
 expect(await page.evaluate(stage=>new Promise((ok,no)=>{const q=indexedDB.open('giulia-graphic-library-v1',1);q.onsuccess=()=>{const d=q.result,t=d.transaction('assets'),a=t.objectStore('assets').get(stage+':orphan');a.onsuccess=()=>ok(a.result===undefined);a.onerror=()=>no(a.error);t.oncomplete=()=>d.close()};q.onerror=()=>no(q.error)}),stage)).toBe(true);
 const b=[...zip([['commun_soleil.png',png()]])];const lockMessage=await page.evaluate(bytes=>navigator.locks.request('giulia-graphic-library-write',async()=>{try{await GraphicLibrary.install(new File([new Uint8Array(bytes)],'x.zip'),'commun');return 'no error'}catch(e){return e.message}}),b);
 expect(lockMessage).toContain('autre onglet');
});
test('shell hors connexion et illustration locale après rechargement',async({page,context})=>{
 await open(page);await install(page,zip([['commun_etoile.png',png()]]),'commun');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.GraphicLibrary);
 expect(await size(page,'commun','commun_etoile')).toBe(png().length);
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();await expect(page.locator('.graphic-pack')).toHaveCount(11);
});

test('correspondance préfixée et rendu dans les anciens composants sans écraser les données',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GraphicBridge);
 await install(page,zip([['ferme_vache_adulte.png',png()],['marin_poulpe_adulte.png',png()],['ecole_forme_rond_rouge.png',png()]]));
 await page.evaluate(()=>{m.innerHTML=farmPic41(0)+img33(0)+schoolImage53('forme_rond_rouge','<span>Forme provisoire</span>')});
 await expect(page.locator('[data-graphic-resolved="ferme_vache_adulte"]')).toHaveCount(1);
 await expect(page.locator('[data-graphic-resolved="marin_poulpe_adulte"]')).toHaveCount(1);
 await expect(page.locator('[data-graphic-resolved="ecole_forme_rond_rouge"]')).toHaveCount(1);
 await page.waitForFunction(()=>[...m.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth===2));
 const result=await page.evaluate(async()=>{const r=await GraphicLibrary.resolve('ferme',['ferme_absent','ferme_vache_adulte']);return r.id});
 expect(result).toBe('ferme_vache_adulte');
 await page.evaluate(()=>{const url=URL.createObjectURL(new Blob(['ancien']));farmArt41['a1.jpg']=url;m.innerHTML=farmPic41(1);return url});
 await expect(page.locator('img[data-graphic-pack="ferme"]')).toHaveAttribute('src',/^blob:/);
 await expect(page.locator('[data-graphic-resolved]')).toHaveCount(0);
});

test('export ZIP réimportable, contrôle, restauration et suppression isolée',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_vache_adulte.png',png(10)],['ecole_rond.png',png(20)]]));
 const before=await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.asset('ferme','ferme_vache_adulte')).arrayBuffer())));
 await install(page,zip([['ferme_vache_adulte.png',png(180)],['ferme_veau.png',png(40)]]),'ferme');
 const changed=await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.asset('ferme','ferme_vache_adulte')).arrayBuffer())));expect(changed).not.toEqual(before);
 const check=await page.evaluate(()=>GraphicLibrary.verifyPack('ferme'));expect(check.verified).toHaveLength(2);expect(check.damaged).toHaveLength(0);
 const archive=await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.exportPack('ferme')).arrayBuffer())));
 await page.evaluate(()=>GraphicLibrary.restorePack('ferme'));
 expect(await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.asset('ferme','ferme_vache_adulte')).arrayBuffer())))).toEqual(before);
 expect(await size(page,'ferme','ferme_veau')).toBeNull();
 await page.evaluate(()=>GraphicLibrary.deletePack('ferme'));
 expect(await size(page,'ferme','ferme_vache_adulte')).toBeNull();expect(await size(page,'ecole','ecole_rond')).toBe(png(20).length);
 await install(page,Buffer.from(archive),'ferme');
 expect(await size(page,'ferme','ferme_veau')).toBe(png(40).length);
 expect(await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.asset('ferme','ferme_vache_adulte')).arrayBuffer())))).toEqual(changed);
});

test('doublons et diagnostic avec inventaire partiel',async({page})=>{
 await open(page);const bytes=zip([['ferme_vache_adulte.png',png()]]);
 const r=await install(page,bytes,'ferme');expect(r.associations.ferme.inventory).toBe('partiel');expect(r.associations.ferme.matchedResources).toContain('ferme_vache_adulte');
 const duplicate=await install(page,bytes,'ferme');expect(duplicate.installed).toHaveLength(0);expect(duplicate.duplicates).toHaveLength(1);
 const bad=[...zip([['ferme_veau.png',Buffer.from('bad')]])];const report=await page.evaluate(async bytes=>{try{await GraphicLibrary.install(new File([new Uint8Array(bytes)],'bad.zip'),'ferme');return null}catch(e){return e.report}},bad);
 expect(report.incompatible).toHaveLength(1);expect(report.error).toContain('Aucune nouvelle ressource');
 expect(await size(page,'ferme','ferme_vache_adulte')).toBe(png().length);
});
test('migration depuis main 4.2.0-beta.2 sur la même origine, sans perte des anciennes bases',async({page,context})=>{
 const baseline=path.join(root,'baseline-main');test.skip(!fs.existsSync(path.join(baseline,'index.html')),'Baseline main non présente dans le checkout local');
 serveRoot=baseline;await page.goto(origin);await page.waitForFunction(()=>typeof safeParents402==='function');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(async image=>{
  localStorage.setItem('childName','Profil de test');
  const data=new Blob([new Uint8Array(image)],{type:'image/png'});
  async function seed(dbName,store,key,value,params){return new Promise((ok,no)=>{const q=indexedDB.open(dbName,1);q.onupgradeneeded=()=>q.result.createObjectStore(store,params);q.onsuccess=()=>{const d=q.result,t=d.transaction(store,'readwrite'),s=t.objectStore(store);if(key===null)s.put(value);else s.put(value,key);t.oncomplete=()=>{d.close();ok()};t.onerror=()=>no(t.error)};q.onerror=()=>no(q.error)})}
  await seed('farm-pack41','art','pack',{'sprite0.png':data});
  await seed('sea-pack33','art','pack',{'a0.png':data});
  await seed('school-pack52','art','pack',{'forme_rond_rouge':data});
  await seed('private-music','tracks',null,{id:9123,title:'comptine de test',blob:new Blob(['demo'])},{keyPath:'id',autoIncrement:true});
 },[...png()]);
 serveRoot=root;
 await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();
 await expect(page.locator('#status403')).toContainText('4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();
 await page.waitForFunction(()=>!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const keys=await caches.keys();return keys.includes('petit-monde-v4.3.0-rc.4')&&!keys.includes('petit-monde-v4.2.0-beta.2')});
 await page.waitForFunction(()=>!!farmArt41['sprite0.png']&&!!art33['a0.png']&&!!schoolAssets52.forme_rond_rouge);
 const oldData=await page.evaluate(async()=>{
  async function get(dbName,store,key){return new Promise((ok,no)=>{const q=indexedDB.open(dbName,1);q.onsuccess=()=>{const d=q.result,t=d.transaction(store),a=t.objectStore(store).get(key);a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error);t.oncomplete=()=>d.close()};q.onerror=()=>no(q.error)})}
  return {name:localStorage.getItem('childName'),farm:Object.keys(await get('farm-pack41','art','pack')),sea:Object.keys(await get('sea-pack33','art','pack')),school:Object.keys(await get('school-pack52','art','pack')),music:(await get('private-music','tracks',9123)).title};
 });
 expect(oldData).toEqual({name:'Profil de test',farm:['sprite0.png'],sea:['a0.png'],school:['forme_rond_rouge'],music:'comptine de test'});
 await install(page,zip([['ferme_veau.png',png()]]),'ferme');
 await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.GraphicLibrary);
 expect(await size(page,'ferme','ferme_veau')).toBe(png().length);expect(await page.evaluate(()=>localStorage.getItem('childName'))).toBe('Profil de test');
});


test('SVG statique : import, rendu, export et réimport',async({page})=>{
 await open(page);
 const src=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="g"><stop offset="0%" stop-color="#ff0000"/><stop offset="100%" stop-color="#ffaa00"/></linearGradient></defs><rect width="64" height="64" rx="8" fill="url(#g)"/></svg>');
 const result=await install(page,zip([['commun_etoile.svg',src]]),'commun');
 expect(result.installed).toHaveLength(1);
 const info=await page.evaluate(async()=>{const blob=await GraphicLibrary.asset('commun','commun_etoile'),url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();return [blob.type,img.naturalWidth,img.naturalHeight]}finally{URL.revokeObjectURL(url)}});
 expect(info).toEqual(['image/svg+xml',64,64]);
 const exported=await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.exportPack('commun')).arrayBuffer())));
 await page.evaluate(()=>GraphicLibrary.deletePack('commun'));
 expect((await install(page,Buffer.from(exported),'commun')).installed).toHaveLength(1);
 expect(await size(page,'commun','commun_etoile')).toBe(src.length);
});
test('SVG malveillants ou non pris en charge : rejet sans perte',async({page})=>{
 await open(page);await install(page,zip([['commun_test.png',png()]]),'commun');
 const wrap=s=>'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">'+s+'</svg>';
 const bad=[
 wrap('<script>alert(1)</script>'),
 wrap('<rect width="10" height="10" onload="alert(1)"/>'),
 wrap('<image href="https://example.invalid/a.png"/>'),
 wrap('<foreignObject><p>test</p></foreignObject>'),
 wrap('<style>rect{fill:url(https://example.invalid/a)}</style>'),
 wrap('<rect width="10" height="10" fill="url(https://example.invalid/a)"/>'),
 wrap('<rect width="10" height="10" fill="url(&#35;absent)"/>'),
 wrap('<use href="#a"/>'),
 '<!DOCTYPE svg [<!ENTITY x "test">]>'+wrap('<title>&x;</title>'),
 '<?xml-stylesheet href="https://example.invalid/style.css"?>'+wrap('<rect/>'),
 '<svg xmlns="http://www.w3.org/2000/svg" width="9000" height="9000"><rect/></svg>',
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect/></svg>',
 wrap('<rect style="fill:red"/>'),
 wrap('<animate attributeName="x" values="0;1"/>')
 ];
 const result=await install(page,zip([...bad.map((s,i)=>['commun_bad'+i+'.svg',Buffer.from(s)]),['commun_ok.png',png(10)]]),'commun');
 expect(result.incompatible).toHaveLength(bad.length);
 expect(result.installed).toHaveLength(1);
 expect(await size(page,'commun','commun_test')).toBe(png().length);
 for(let i=0;i<bad.length;i++)expect(await size(page,'commun','commun_bad'+i)).toBeNull();
});


test('association manuelle inter-univers via espace parents, persistance et fallback',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_vache_adulte.png',png(10)]]),'ferme');
 await install(page,zip([['commun_illustration_test.png',png(220)]]),'commun');
 await page.evaluate(()=>safeParents402());
 await page.getByText('Bibliothèque graphique',{exact:true}).click();
 await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();
 const card=page.locator('.graphic-pack').filter({has:page.getByRole('heading',{name:'La ferme',exact:true})});
 await card.getByRole('button',{name:'Associer manuellement une illustration'}).click();
 await card.getByLabel('Emplacement dans le jeu').selectOption('a0');
 await card.getByLabel('Univers source').selectOption('commun');
 await card.getByLabel('Illustration',{exact:true}).selectOption('commun_illustration_test');
 await card.getByRole('button',{name:'Associer cette illustration'}).click();
 await expect(page.getByRole('status')).toContainText('Association enregistrée');
 const mapping=()=>page.evaluate(async()=>{const r=await GraphicLibrary.resolveSlot('ferme','a0',GraphicBridge.candidates('ferme','a0'));return {id:r?.id,pack:r?.pack,manual:r?.manual}});
 expect(await mapping()).toEqual({id:'commun_illustration_test',pack:'commun',manual:true});
 await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);expect(await mapping()).toEqual({id:'commun_illustration_test',pack:'commun',manual:true});
 await page.evaluate(()=>{show(farmPic41(0))});
 await expect(page.locator('[data-graphic-slot="a0"]')).toHaveAttribute('data-graphic-resolved','commun_illustration_test');
 await page.evaluate(()=>GraphicLibrary.deletePack('commun'));
 await expect(page.locator('[data-graphic-slot="a0"]')).toHaveAttribute('data-graphic-resolved','ferme_vache_adulte');
 expect(await mapping()).toEqual({id:'ferme_vache_adulte',pack:'ferme',manual:false});
 await install(page,zip([['commun_illustration_test.png',png(220)]]),'commun');
 await expect(page.locator('[data-graphic-slot="a0"]')).toHaveAttribute('data-graphic-resolved','commun_illustration_test');
 await page.evaluate(()=>GraphicLibrary.setMapping('ferme','a0',null,null));
 await expect(page.locator('[data-graphic-slot="a0"]')).toHaveAttribute('data-graphic-resolved','ferme_vache_adulte');
 expect(await page.evaluate(()=>GraphicLibrary.mappings())).toEqual([]);
});
test('association manuelle : rejet source inexistante et emplacement inconnu',async({page})=>{
 await open(page);
 const failures=await page.evaluate(async()=>{const errors=[];for(const args of [['ferme','invalid','commun','inconnu'],['ferme','a0','commun','inconnu']])try{await GraphicLibrary.setMapping(...args)}catch(e){errors.push(e.message)}return errors});
 expect(failures).toEqual(['Emplacement graphique inconnu.','Illustration indisponible.']);
 expect(await page.evaluate(()=>GraphicLibrary.mappings())).toEqual([]);
});

test('métadonnées : complément, alias déclaré, export et restauration',async({page})=>{
 await open(page);
 const json=j=>Buffer.from(JSON.stringify(j));
 await install(page,zip([['ferme_vache_adulte.png',png(10)],['ferme_planche.png',png(200)],['commun_autre.png',png(150)]]));
 const assoc={schemaVersion:1,pack:'ferme',associations:[{id:'a0',resourceId:'commun_autre',sourcePack:'commun'}]};
 const anim={schemaVersion:1,pack:'ferme',animations:[{id:'marche',resourceId:'ferme_planche',columns:2,rows:1,frames:2,frameDurationMs:120,trigger:'touch',loop:true}]};
 const result=await install(page,zip([['correspondance_activites.json',json(assoc)],['animations.json',json(anim)]]),'ferme');
 expect(result.metadataAccepted).toHaveLength(2);expect(result.animationsMissing).toHaveLength(0);
 const resolve=()=>page.evaluate(async()=>{const r=await GraphicLibrary.resolveSlot('ferme','a0',['ferme_vache_adulte']);return r?.id});
 expect(await resolve()).toBe('commun_autre');
 await page.evaluate(()=>GraphicLibrary.setMapping('ferme','a0','ferme','ferme_vache_adulte'));
 expect(await resolve()).toBe('ferme_vache_adulte');
 await page.evaluate(()=>GraphicLibrary.setMapping('ferme','a0',null,null));
 expect(await resolve()).toBe('commun_autre');
 const exported=await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.exportPack('ferme')).arrayBuffer())));
 await page.evaluate(()=>GraphicLibrary.restorePack('ferme'));expect(await resolve()).toBe('ferme_vache_adulte');
 await install(page,Buffer.from(exported),'ferme');expect(await resolve()).toBe('commun_autre');
 const meta=await page.evaluate(()=>GraphicLibrary.packMetadata('ferme'));expect(meta['animations.json']).toEqual(anim.animations);
});
test('métadonnées invalides et animation manquante : rapport sans perte',async({page})=>{
 await open(page);await install(page,zip([['ferme_vache_adulte.png',png()]]),'ferme');
 const bad=Buffer.from(JSON.stringify({schemaVersion:1,pack:'ferme',associations:[{id:'a0',resourceId:'../secret'}]}));
 const good=Buffer.from(JSON.stringify({schemaVersion:1,pack:'ferme',animations:[{id:'marche',resourceId:'ferme_absent',columns:2,rows:1,frames:2,frameDurationMs:100}]}));
 const report=await install(page,zip([['correspondance_activites.json',bad],['animations.json',good]]),'ferme');
 expect(report.metadataRejected).toHaveLength(1);expect(report.metadataAccepted).toHaveLength(1);
 expect(report.animationsMissing).toEqual([{pack:'ferme',id:'marche',resourceId:'ferme_absent'}]);
 expect(await size(page,'ferme','ferme_vache_adulte')).toBe(png().length);
});

test('moteur spritesheets : lecture unique, déclencheur et arrêt à la navigation',async({page})=>{
 await open(page);await page.emulateMedia({reducedMotion:'no-preference'});
 const metadata={schemaVersion:1,pack:'ferme',animations:[{id:'marche',resourceId:'ferme_planche',columns:2,rows:1,frames:2,frameDurationMs:80,trigger:'touch',loop:false}]};
 await install(page,zip([['ferme_planche.png',png(10)],['animations.json',Buffer.from(JSON.stringify(metadata))]]),'ferme');
 await page.evaluate(async()=>{show('<div id="animation-fixture"></div>');window.testAnimation=await GraphicLibrary.mountAnimation(document.querySelector('#animation-fixture'),'ferme','marche')});
 const canvas=page.locator('#animation-fixture canvas');
 await expect(canvas).toHaveAttribute('data-frame','0');
 await canvas.click();await expect(canvas).toHaveAttribute('data-frame','1');await expect(canvas).toHaveAttribute('data-playing','false');
 await page.evaluate(()=>{window.testAnimation.play();home()});
 await expect.poll(()=>page.evaluate(()=>GraphicLibrary.animationStats())).toEqual({mounted:0,playing:0});
});
test('aperçu parent, préférence de réduction et arrêt de boucle',async({page})=>{
 await open(page);await page.emulateMedia({reducedMotion:'no-preference'});
 const metadata={schemaVersion:1,pack:'ferme',animations:[{id:'marche',resourceId:'ferme_planche',columns:2,rows:1,frames:2,frameDurationMs:100,trigger:'loop',loop:true}]};
 await install(page,zip([['ferme_planche.png',png()],['animations.json',Buffer.from(JSON.stringify(metadata))]]),'ferme');
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();
 await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();
 const card=page.locator('.graphic-pack').filter({has:page.getByRole('heading',{name:'La ferme',exact:true})});
 await card.getByRole('button',{name:'Aperçu des animations'}).click();
 const canvas=card.locator('canvas');await expect(canvas).toHaveAttribute('data-playing','false');
 await card.getByRole('button',{name:'Lire l’animation'}).click();await expect(canvas).toHaveAttribute('data-playing','true');
 await page.getByLabel('Réduire les animations').check();await expect(canvas).toHaveAttribute('data-playing','false');await expect(canvas).toHaveAttribute('data-frame','0');
 await card.getByRole('button',{name:'Lire l’animation'}).click();await expect(canvas).toHaveAttribute('data-playing','false');
 await page.getByLabel('Réduire les animations').uncheck();
 await card.getByRole('button',{name:'Lire l’animation'}).click();await expect(canvas).toHaveAttribute('data-playing','true');
 await card.getByRole('button',{name:'Arrêter l’animation'}).click();await expect(canvas).toHaveAttribute('data-playing','false');
 await page.getByRole('button',{name:'Retour aux réglages'}).click();
 await expect.poll(()=>page.evaluate(()=>GraphicLibrary.animationStats())).toEqual({mounted:0,playing:0});
});

test('réimport associations : fusion atomique et source installée ultérieurement',async({page})=>{
 await open(page);await install(page,zip([['ferme_vache_adulte.png',png(10)]]),'ferme');
 const association={targetPack:'ferme',slot:'a0',sourcePack:'commun',sourceId:'commun_vache'};
 const data={schemaVersion:1,associations:[association]};
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();
 await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();
 const chooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Importer des associations manuelles'}).click();
 page.once('dialog',d=>d.accept());await (await chooser).setFiles({name:'associations.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 await expect(page.getByRole('status')).toContainText('1 associations importées, 1 sources manquantes.');
 const get=()=>page.evaluate(async()=>{const r=await GraphicLibrary.resolveSlot('ferme','a0',['ferme_vache_adulte']);return r?.id});
 expect(await get()).toBe('ferme_vache_adulte');
 await install(page,zip([['commun_vache.png',png(220)]]),'commun');expect(await get()).toBe('commun_vache');
 const invalid=await page.evaluate(async data=>{try{await GraphicLibrary.importMappings({...data,associations:[...data.associations,{...data.associations[0],slot:'invalid'}]});return null}catch(e){return e.message}},data);
 expect(invalid).toBe('Correspondance invalide.');expect(await page.evaluate(()=>GraphicLibrary.mappings())).toEqual([association]);
});

test('diagnostic actualisé : priorité, sources mutualisées et manquantes',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_vache_adulte.png',png(10)],['commun_autre.png',png(20)],['commun_non_utilise.png',png(30)]]));
 await page.evaluate(()=>GraphicLibrary.setMapping('ferme','a0','commun','commun_autre'));
 const diagnostic=()=>page.evaluate(()=>GraphicLibrary.associationReport());
 let d=await diagnostic(),slot=d.rows.find(x=>x.pack==='ferme'&&x.slot==='a0');
 expect(slot).toMatchObject({origin:'manuelle',sourcePack:'commun',sourceId:'commun_autre',shared:true});
 expect(d.unassigned).toContainEqual({pack:'commun',id:'commun_non_utilise',source:'commun_non_utilise.png'});
 await page.evaluate(()=>GraphicLibrary.deletePack('commun'));d=await diagnostic();slot=d.rows.find(x=>x.pack==='ferme'&&x.slot==='a0');
 expect(slot).toMatchObject({origin:'automatique',sourcePack:'ferme',sourceId:'ferme_vache_adulte',shared:false});
 expect(slot.pending).toContainEqual({origin:'manuelle',sourcePack:'commun',sourceId:'commun_autre',status:'absente'});
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();
 await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();await page.getByRole('button',{name:'Diagnostic des correspondances',exact:true}).click();
 await expect(page.locator('.graphic-diagnostic')).toContainText('registre des usages recensés');
 const farmSlots=Object.keys(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='ferme').slots).length;await expect(page.locator('.graphic-diagnostic')).toContainText('La ferme : 1/'+farmSlots+' associés');
 await expect(page.locator('.graphic-diagnostic')).toContainText('1 à vérifier');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Exporter le diagnostic CSV'}).click();expect((await download).suggestedFilename()).toBe('diagnostic-associations.csv');
});
test('nettoyage des versions orphelines : packs présents et restaurables conservés',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_vache_adulte.png',png(10)],['ecole_rond.png',png(20)]]));
 await install(page,zip([['ferme_vache_adulte.png',png(40)]]),'ferme');
 await install(page,zip([['ferme_vache_adulte.png',png(80)]]),'ferme');
 const keys=()=>page.evaluate(()=>new Promise((ok,no)=>{const q=indexedDB.open('giulia-graphic-library-v1',1);q.onsuccess=()=>{const d=q.result,t=d.transaction('assets'),a=t.objectStore('assets').getAllKeys();a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error);t.oncomplete=()=>d.close()};q.onerror=()=>no(q.error)}));
 expect(await keys()).toHaveLength(3);
 await page.evaluate(()=>GraphicLibrary.restorePack('ferme'));const bytes=await page.evaluate(async()=>Array.from(new Uint8Array(await (await GraphicLibrary.asset('ferme','ferme_vache_adulte')).arrayBuffer())));
 expect(bytes).toEqual([...png(40)]);
 expect(await size(page,'ecole','ecole_rond')).toBe(png(20).length);
 expect(await page.evaluate(()=>GraphicLibrary.cleanupAssets())).toBe(0);
});

test('nouveaux packs seuls : accès réel aux galeries ferme et mer depuis accueil',async({page})=>{
 await open(page);await install(page,zip([['ferme_vache_adulte.png',png(10)],['marin_poulpe_adulte.png',png(20)]]));
 await page.evaluate(()=>home());await page.getByRole('button',{name:'La ferme',exact:true}).click();
 await page.getByRole('button',{name:/Les animaux$/}).click();
 await expect(page.locator('[data-graphic-resolved="ferme_vache_adulte"]').first()).toBeVisible();
 await page.locator('.nav39').click();await expect(page.getByRole('button',{name:'Le potager'})).toBeVisible();
 await page.evaluate(()=>home());await page.getByRole('button',{name:'Le monde marin',exact:true}).click();
 await page.getByRole('button',{name:/Animaux marins$/}).click();
 await expect(page.locator('[data-graphic-resolved="marin_poulpe_adulte"]').first()).toBeVisible();
 await page.locator('.nav39').click();await expect(page.getByRole('button',{name:'Cherche et compte'})).toBeVisible();
});
test('non-régression : huit univers, véhicules accessibles, école et comptage ferme',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);
 for(const name of ['Mon atelier','Le monde marin','La ferme','La petite école','La musique','La maison','Les histoires','Le parc des jeux']){
  await page.evaluate(()=>home());await page.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('#m')).not.toBeEmpty();
 }
 await page.evaluate(()=>learn());await page.locator('[data-school="0"]').click();await expect(page.locator('[data-level]')).toHaveCount(0);
 await expect(page.locator('[data-answer]').first()).toBeVisible();
 const rules=await page.evaluate(()=>{let errors=[];for(let n=1;n<=5;n++)for(const g of scenes44)for(let i=0;i<10;i++){let p=countPlan47(g,n);const other=p.animals.filter(a=>a!==p.target);if(p.animals.length!==4*n||p.animals.filter(a=>a===p.target).length!==n||!adultCount47[p.target]||other.some(a=>!adultCount47[a]||family47(a)===family47(p.target))||new Set(other.map(family47)).size<3)errors.push({n,target:p.target})}return errors});
 expect(rules).toEqual([]);expect(errors).toEqual([]);
});

test('cache bêta : shell et modules versionnés disponibles hors connexion',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const data=await page.evaluate(async()=>{
  const keys=await caches.keys(),cache=await caches.open('petit-monde-v4.3.0-rc.4');
  return {keys,files:(await cache.keys()).map(x=>new URL(x.url).pathname+new URL(x.url).search),version:await new Promise(ok=>{const c=new MessageChannel();c.port1.onmessage=e=>{c.port1.close();ok(e.data.version)};navigator.serviceWorker.controller.postMessage({type:'GET_VERSION'},[c.port2])})};
 });
 expect(data.version).toBe('4.3.0-rc.4');expect(data.files).toContain('/graphic-library.js?v=4.3.0-rc.4');expect(data.files).toContain('/graphic-bridge.js?v=4.3.0-rc.4');
 await install(page,zip([['ferme_vache_adulte.png',png(10)]]),'ferme');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicLibrary&&!!window.GraphicBridge);
 expect(await size(page,'ferme','ferme_vache_adulte')).toBe(png(10).length);
 await page.evaluate(()=>{home()});await page.getByRole('button',{name:'La ferme',exact:true}).click();await page.getByRole('button',{name:/Les animaux$/}).click();
 await expect(page.locator('[data-graphic-resolved="ferme_vache_adulte"]').first()).toBeVisible();
});

test('galerie ferme : les 31 animaux restent accessibles sur quatre pages',async({page})=>{
 await open(page);await page.evaluate(()=>gallery41());
 const seen=[];
 for(let i=0;i<4;i++){const ids=await page.locator('[data-discover45]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.discover45)));seen.push(...ids);await page.locator('#next45').click()}
 expect(seen).toEqual(Array.from({length:31},(_,i)=>i));
 expect(await page.evaluate(()=>({names:names41.length,unique:new Set(names41).size,facts:facts41.length,complete:facts41.every(f=>f.length===5)}))).toEqual({names:31,unique:31,facts:31,complete:true});
 await page.locator('#prev45').click();await expect(page.locator('[data-discover45="30"]')).toBeVisible();
});

test('ferme : nourriture, eau et paniers des nouveaux packs',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_aliment_eau.png',png(10)],['ferme_panier_fruits.png',png(20)],['ferme_panier_legumes.png',png(30)]]),'ferme');
 const plans=await page.evaluate(()=>Array.from({length:100},(_,i)=>farmFoodPlanNext(i%2===0)));
 for(let i=0;i<plans.length;i++){const p=plans[i];expect(p.choices).toHaveLength(3);expect(new Set(p.choices).size).toBe(3);expect(p.choices.filter(x=>x===p.food)).toHaveLength(1);expect(p.food===10).toBe(i%2===0)}
 await page.evaluate(()=>feed41());await page.locator('#farmWaterNext').click();
 const water=page.getByRole('button',{name:'eau',exact:true});await expect(water.locator('[data-graphic-resolved="ferme_aliment_eau"]')).toBeVisible();
 await water.press('Enter');await page.locator('[data-target43="0"]').click();await expect(water).toBeHidden();
 await page.evaluate(()=>garden41());await page.locator('#gardenSortNext').click();
 await expect(page.locator('[data-graphic-resolved="ferme_panier_fruits"]')).toBeVisible();await expect(page.locator('[data-graphic-resolved="ferme_panier_legumes"]')).toBeVisible();
 const produce=page.locator('[data-item43]').first(),key=await produce.locator('img').getAttribute('data-graphic-slot'),correct=Number(key.slice(7))<10?0:1;
 await produce.press('Enter');await page.locator('[data-target43="'+(1-correct)+'"]').click();await expect(produce).toBeVisible();
 await page.locator('[data-target43="'+correct+'"]').click();await expect(produce).toBeHidden();
});

function cryWavNext(freq){
 const n=1600, b=Buffer.alloc(44+2*n);b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*n,40);
 for(let i=0;i<n;i++)b.writeInt16LE(Math.round(1000*Math.sin(2*Math.PI*freq*i/8000)),44+2*i);return b;
}
test('cris ferme : ZIP audio local, exclusions, niveaux exacts et lecture réelle',async({page})=>{
 await open(page);
 const entries=[['ferme_cri_vache.wav',cryWavNext(200)],['ferme_cri_mouton.wav',cryWavNext(300)],['ferme_cri_chevre.wav',cryWavNext(400)],['ferme_cri_chien.wav',cryWavNext(500)],['ferme_cri_chat.wav',cryWavNext(600)],['ferme_cri_cochon.wav',cryWavNext(600)]];
 const report=await install(page,zip(entries),'ferme');expect(report.installed).toHaveLength(6);
 const results=await page.evaluate(async()=>{const p=await farmCryPoolNext(),errors=[];for(let i=0;i<100;i++)for(const n of [2,3,4]){const plan=farmCryPlanNext(p,n);if(!plan||plan.choices.length!==n||!plan.choices.includes(plan.target)||plan.choices.filter(x=>[5,7].includes(x.id)).length>1||new Set(plan.choices.map(x=>x.hash)).size!==n)errors.push(n)}return {count:p.length,errors,insufficient:farmCryPlanNext(p.filter(x=>[5,7].includes(x.id)),2)}});
 expect(results).toEqual({count:6,errors:[],insufficient:null});
 await page.evaluate(()=>soundRound49(4));await expect(page.locator('[data-sound42]')).toHaveCount(4);await expect(page.locator('[data-sound42]').first()).toBeDisabled();
 await page.locator('#listen42').click();await expect(page.locator('#cryFeedbackNext')).toHaveText('Quel animal as-tu entendu ?');await expect(page.locator('[data-sound42]').first()).toBeEnabled();
 await page.evaluate(()=>fact41(0));await expect(page.locator('#cry45')).toBeVisible();await page.locator('#cry45').click();await page.evaluate(()=>home());expect(await page.evaluate(()=>farmAudio42===null)).toBe(true);
 await page.evaluate(()=>fact41(2));await expect(page.locator('#cry45')).toHaveCount(0);
});

test('potager : cycle complet, étapes dans l’ordre et illustrations ZIP',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_carotte_graine.png',png(10)],['ferme_carotte_pousse.png',png(20)],['ferme_outil_arrosoir.png',png(30)]]),'ferme');
 await page.evaluate(()=>garden41());await page.locator('#gardenGrowNext').click();await page.locator('[data-crop-next="carotte"]').click();
 const root=page.locator('#gardenCycleNext'),action=i=>root.locator('[data-garden-action="'+i+'"]');
 await expect(root).toHaveAttribute('data-stage','0');await expect(root.locator('[data-graphic-resolved="ferme_outil_arrosoir"]')).toBeVisible();
 await action(3).click();await expect(root).toHaveAttribute('data-stage','0');await expect(root.locator('#gardenMessageNext')).toContainText('Pas encore');
 await action(0).click();await expect(root).toHaveAttribute('data-stage','1');await expect(root.locator('[data-graphic-resolved="ferme_carotte_graine"]')).toBeVisible();
 await action(0).click();await expect(root).toHaveAttribute('data-stage','1');
 await action(1).click();await expect(root).toHaveAttribute('data-stage','2');await expect(root.locator('[data-graphic-resolved="ferme_carotte_pousse"]')).toBeVisible();
 await action(2).click();await expect(root).toHaveAttribute('data-stage','3');await action(3).click();await expect(root).toHaveAttribute('data-stage','4');
 await expect(root.locator('#gardenInstructionNext')).toContainText('Bravo');await expect(action(3)).toBeDisabled();
 await root.locator('#gardenChooseAgainNext').click();await page.locator('[data-crop-next="tomate"]').click();await expect(root).toHaveAttribute('data-stage','0');
});
test('potager : saisons, exemples et retour au menu',async({page})=>{
 await open(page);await page.evaluate(()=>garden41());await page.locator('#gardenSeasonNext').click();
 await page.locator('[data-garden-season="1"]').click();await expect(page.locator('#gardenSeasonResultNext')).toContainText('tomates');
 await page.locator('[data-garden-season="2"]').click();await expect(page.locator('#gardenSeasonResultNext')).toContainText('potirons');
 await page.locator('[data-garden-season="3"]').click();await expect(page.locator('#gardenSeasonResultNext')).toContainText('En hiver');
 await page.locator('#gardenSeasonBackNext').click();await expect(page.locator('#gardenSortNext')).toBeVisible();
});

test('familles : 14 fiches, vocabulaire exact, 31 animaux conservés et retour contextuel',async({page})=>{
 await open(page);await install(page,zip([['ferme_jument.png',png(10)],['ferme_etalon.png',png(20)],['ferme_vache_adulte.png',png(30)]]),'ferme');
 await page.evaluate(()=>home());await page.getByRole('button',{name:'La ferme',exact:true}).click();await page.getByRole('button',{name:/Les familles$/}).click();await page.locator('#imagier48').click();
 const seen=[];
 for(let i=0;i<14;i++){seen.push(await page.locator('[data-family-role="baby"] strong').textContent());await expect(page.locator('[data-family-role]')).toHaveCount(3);await page.locator('#next48').click()}
 expect(new Set(seen).size).toBe(14);expect(seen[0]).toBe('veau');expect(seen).toContain('poulain');expect(seen).toContain('oison');
 const data=await page.evaluate(()=>({families:farmFamiliesNext.length,animalIds:[...new Set(countFamilies47.flat())].length,young:farmFamiliesNext.map(f=>f.young),plans:Array.from({length:100},()=>familyPlanNext(3)).every(p=>p.choices.length===3&&new Set(p.choices).size===3&&p.choices.includes(p.target))}));
 expect(data.families).toBe(14);expect(data.animalIds).toBe(31);expect(new Set(data.young).size).toBe(14);expect(data.plans).toBe(true);
 await page.evaluate(()=>familyBookNext(6));await expect(page.locator('[data-graphic-resolved="ferme_jument"]')).toBeVisible();await expect(page.locator('[data-graphic-resolved="ferme_etalon"]')).toBeVisible();
 await page.locator('.nav39').click();await expect(page.locator('#rebuildNext')).toBeVisible();
});
test('familles : reconstituer une famille dans l’ordre sans compter les erreurs',async({page})=>{
 await open(page);await page.evaluate(()=>familyMenuNext());await page.locator('#rebuildNext').click();await page.locator('[data-family-choice="bovins"]').click();
 const root=page.locator('#familyRebuildNext');
 await expect(root).toHaveAttribute('data-stage','0');await expect(root.locator('[data-family-hear]')).toHaveCount(2);
 await root.locator('[data-family-hear="bovins"]').click();await expect(root).toHaveAttribute('data-stage','0');
 await root.locator('[data-family-answer]:not([data-family-answer="bovins"])').first().click();await expect(root).toHaveAttribute('data-stage','0');
 for(let i=1;i<=3;i++){await root.locator('[data-family-answer="bovins"]').click();await expect(root).toHaveAttribute('data-stage',String(i))}
 await expect(root.locator('#familyPromptNext')).toContainText('La famille est réunie');await expect(root.locator('.familyCorrectNext')).toHaveCount(3);await expect(root).toHaveAttribute('data-family-id','cochons',{timeout:5000});await expect(root).toHaveAttribute('data-stage','0');await page.locator('.nav39').click();await expect(page.locator('[data-family-choice]')).toHaveCount(14);
});
test('familles : associations existantes conservées et accès au sous-menu',async({page})=>{
 await open(page);await page.evaluate(()=>familyMenuNext());await page.locator('#match48').click();await expect(page.locator('[data-side48="0"]')).toHaveCount(2);
 const left=page.locator('[data-side48="0"]').first(),id=await left.getAttribute('data-pair48');
 await left.click();await page.locator('[data-side48="1"][data-pair48="'+id+'"]').click();await expect(left).toBeDisabled();await expect(page.locator('#lines48 line')).toHaveCount(1);
 await page.locator('#menu48').click();await expect(page.locator('#rebuildNext')).toBeVisible();
});

test('comptage ferme : 1 à 10, adultes et distracteurs répartis sans perte',async({page})=>{
 await open(page);
 const failures=await page.evaluate(()=>{
  const errors=[];
  for(let n=1;n<=10;n++)for(const g of scenes44)for(let k=0;k<15;k++){
   const p=countPlan47(g,n),pages=countPagesNext(p,n),items=pages.flat(),other=items.filter(x=>x.id!==p.target);
   if(items.length!==4*n||items.filter(x=>x.id===p.target).length!==n||new Set(items.map(x=>x.key)).size!==4*n||other.some(x=>!Object.hasOwn(adultCount47,x.id)||family47(x.id)===family47(p.target))||new Set(other.map(x=>family47(x.id))).size<3||pages.some(pg=>pg.length>12||pg.filter(x=>x.id===p.target).length*4!==pg.length))errors.push({n,k});
  }
  return errors;
 });expect(failures).toEqual([]);
 await page.evaluate(()=>count41());await expect(page.locator('#countRoundNext')).toHaveAttribute('data-total','1');
});
test('comptage ferme : dix animaux, erreurs sans pénalité, retour de zone et étoiles',async({page})=>{
 await open(page);await page.evaluate(()=>round44(10));
 const root=page.locator('#countRoundNext'),board=page.locator('#scene44');
 const target=await root.locator('.countTargetNext img').getAttribute('data-graphic-slot');const id=Number(target.slice(1));
 const correct=()=>board.locator('[data-animal44="'+id+'"]:not([disabled])');
 const wrong=board.locator('[data-animal44]:not([data-animal44="'+id+'"])').first();
 await wrong.click();await expect(root).toHaveAttribute('data-found','0');
 const first=correct().first();const key=await first.getAttribute('data-count-key');await first.click();await expect(root).toHaveAttribute('data-found','1');
 await page.locator('#countNextNext').click();await page.locator('#countPrevNext').click();
 await expect(board.locator('[data-count-key="'+key+'"]')).toBeDisabled();await expect(root).toHaveAttribute('data-found','1');
 for(let p=0;p<4;p++){
  while(await correct().count())await correct().first().click();
  if(p<3)await page.locator('#countNextNext').click();
 }
 await expect(root).toHaveAttribute('data-found','10');await expect(root.locator('#countStarsNext .filledNext')).toHaveCount(10);await expect(root.locator('#countAgainNext')).toBeVisible();
 await root.locator('#countBackNext').click();await expect(page.locator('#countRoundNext')).toHaveCount(0);
});

test('ferme simulations : accès au menu et collecte de cinq œufs sans double comptage',async({page})=>{
 await open(page);await install(page,zip([['ferme_oeuf.png',png(10)],['ferme_nid.png',png(20)],['ferme_panier_oeufs.png',png(30)]]),'ferme');
 await page.evaluate(()=>ferme3());await page.getByRole('button',{name:/Les activités de la ferme/}).click();await expect(page.locator('[data-farm-sim]')).toHaveCount(8);await page.locator('[data-farm-sim="eggs"]').click();
 const root=page.locator('#farmEggsNext');await expect(root.locator('[data-egg-nest]')).toHaveCount(8);await expect(root.locator('[data-graphic-resolved="ferme_panier_oeufs"]')).toBeVisible();
 for(let i=0;i<8;i++){const nest=root.locator('[data-egg-nest="'+i+'"]');if(await nest.isEnabled()){await nest.click();await expect(nest).toBeDisabled()}}
 await expect(root.locator('#eggCountNext')).toHaveText('5 / 5');await expect(root.locator('#eggFoundNext img')).toHaveCount(5);await expect(root.locator('#simAgainNext')).toBeVisible();await root.locator('#simBackNext').click();await expect(page.locator('[data-farm-sim]')).toHaveCount(8);
});
test('ferme simulations : traite, soins cheval et pain, écoute et ordre des gestes',async({page})=>{
 await open(page);await install(page,zip([['ferme_brosse.png',png(10)],['ferme_pain.png',png(20)]]),'ferme');
 for(const [id,n] of [['milk',4],['horse',4],['bread',5]]){
  await page.evaluate(()=>farmSimMenuNext());await page.locator('[data-farm-sim="'+id+'"]').click();
  const root=page.locator('#farmRoutineNext');await expect(root).toHaveAttribute('data-stage','0');
  await root.locator('[data-sim-hear="0"]').click();await expect(root).toHaveAttribute('data-stage','0');
  await root.locator('[data-sim-step]:not([data-sim-step="0"])').first().click();await expect(root).toHaveAttribute('data-stage','0');
  for(let i=0;i<n;i++){await root.locator('[data-sim-step="'+i+'"]').click();await expect(root).toHaveAttribute('data-stage',String(i+1))}
  await expect(root.locator('#simAgainNext')).toBeVisible();await expect(root.locator('[data-sim-step]')).toHaveCount(0);await root.locator('#simAgainNext').click();await expect(page.locator('[data-farm-sim]')).toHaveCount(8);
 }
});
test('ferme simulations : accessible avec l’ancien menu de la ferme',async({page})=>{
 await open(page);await page.evaluate(()=>{farmArt41['menu.jpg']='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';ferme3()});
 await expect(page.locator('#farmMenu41 .farmNewActivityNext')).toBeVisible();await page.locator('.farmNewActivityNext').click();await expect(page.locator('[data-farm-sim]')).toHaveCount(8);
});

test('ferme : abris et produits, six et cinq associations sans erreur comptabilisée',async({page})=>{
 await open(page);await install(page,zip([['ferme_poulailler.png',png(10)],['ferme_fromage.png',png(20)]]),'ferme');
 await page.evaluate(()=>farmPensNext());
 const pens=page.locator('#farmPensNext');
 for(let i=0;i<6;i++){
  const key=await pens.locator('#simAnimalNext img').getAttribute('data-graphic-slot');
  const id=await page.evaluate(a=>farmSheltersNext.find(x=>x.animals.includes(a)).id,Number(key.slice(1)));
  await pens.locator('[data-pen]:not([data-pen="'+id+'"])').first().click();await expect(pens).toHaveAttribute('data-stage',String(i));
  await pens.locator('[data-pen="'+id+'"]').click();await expect(pens).toHaveAttribute('data-stage',String(i+1));
 }
 await expect(pens.locator('#simAgainNext')).toBeVisible();
 await page.evaluate(()=>farmProductsNext());
 const products=page.locator('#farmProductsNext');
 for(let i=0;i<5;i++){
  const label=await products.locator('#simProductNext strong').textContent();
  const id=await page.evaluate(l=>farmProductPairsNext.find(x=>x.label===l).origin,label);
  await products.locator('[data-product-origin]:not([data-product-origin="'+id+'"])').first().click();await expect(products).toHaveAttribute('data-stage',String(i));
  await products.locator('[data-product-origin="'+id+'"]').click();await expect(products).toHaveAttribute('data-stage',String(i+1));
 }
 await expect(products.locator('#simAgainNext')).toBeVisible();
});
test('ferme : promenade et cachettes, fin explicite et trois animaux uniques',async({page})=>{
 await open(page);await install(page,zip([['ferme_tracteur.png',png(10)],['ferme_cachette_foin.png',png(20)]]),'ferme');
 await page.evaluate(()=>farmTractorNext());const tractor=page.locator('#farmTractorNext');
 await expect(tractor.locator('[data-graphic-resolved="ferme_tracteur"]')).toBeVisible();
 await expect(tractor).toContainText('seul un adulte autorisé conduit');
 for(let i=1;i<=3;i++){await tractor.locator('#tractorGoNext').click();await expect(tractor).toHaveAttribute('data-stage',String(i))}
 await expect(tractor.locator('#tractorGoNext')).toBeDisabled();await expect(tractor.locator('#simAgainNext')).toBeVisible();
 await page.evaluate(()=>farmHideNext());const hide=page.locator('#farmHideNext');await expect(hide.locator('[data-hide]')).toHaveCount(6);
 for(let i=0;i<6;i++){const b=hide.locator('[data-hide="'+i+'"]');if(await b.isEnabled()){await b.click();await expect(b).toBeDisabled()}}
 await expect(hide.locator('#hideCountNext')).toHaveText('3 / 3');await expect(hide.locator('[data-hide] img[data-graphic-slot^="a"]')).toHaveCount(3);await expect(hide.locator('#simAgainNext')).toBeVisible();
 await hide.locator('#simBackNext').click();await expect(page.locator('[data-farm-sim]')).toHaveCount(8);
});

test('ferme : décors locaux, remplacement et retour au fond historique',async({page})=>{
 await open(page);
 await page.evaluate(()=>{farmArt41['d2.jpg']='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';gardenSortNext()});
 const board=page.locator('#play43');const before=await board.evaluate(e=>e.style.backgroundImage);expect(before).toContain('data:image/gif');
 await install(page,zip([['ferme_decor_potager.png',png(10)]]),'ferme');
 await expect(board).toHaveAttribute('data-graphic-resolved','ferme_decor_potager');expect(await board.evaluate(e=>e.style.backgroundImage)).toContain('blob:');
 await page.evaluate(()=>GraphicLibrary.deletePack('ferme'));
 await expect(board).not.toHaveAttribute('data-graphic-resolved','ferme_decor_potager');expect(await board.evaluate(e=>e.style.backgroundImage)).toBe(before);
});
test('ferme : animation du potager déclenchée par le geste et libérée à la sortie',async({page})=>{
 await open(page);
 const meta={schemaVersion:1,pack:'ferme',animations:[{id:'ferme_carotte_planter',resourceId:'ferme_planche_test',columns:2,rows:1,frames:2,frameDurationMs:500,trigger:'action',loop:false}]};
 await install(page,zip([['animations.json',Buffer.from(JSON.stringify(meta))],['ferme_planche_test.png',png(10)],['ferme_decor_potager.png',png(20)]]),'ferme');
 await page.evaluate(()=>gardenGrowNext('carotte'));
 const root=page.locator('#gardenCycleNext');await expect(root.locator('#gardenPlotNext')).toHaveAttribute('data-graphic-resolved','ferme_decor_potager');
 await root.locator('[data-garden-action="0"]').click();await expect(root.locator('.farmMotionNext canvas')).toBeVisible();
 await expect(root.locator('.farmMotionNext canvas')).toHaveAttribute('data-playing','true');
 await page.evaluate(()=>gardenMenuNext());await expect.poll(()=>page.evaluate(()=>GraphicLibrary.animationStats().mounted)).toBe(0);
});

test('ferme : décor du nouveau menu sans perdre les accès aux activités',async({page})=>{
 await open(page);await install(page,zip([['ferme_menu.png',png(10)]]),'ferme');
 await page.evaluate(()=>ferme3());const grid=page.locator('.farmMenuDecorNext');await expect(grid).toHaveAttribute('data-graphic-resolved','ferme_menu');
 await expect(grid.getByRole('button')).toHaveCount(7);
 await grid.getByRole('button',{name:/Les activités de la ferme/}).click();await expect(page.locator('[data-farm-sim]')).toHaveCount(8);
});

test('audit ferme : image de secours remplacée par une ressource locale sans réimport',async({page})=>{
 await open(page);await page.evaluate(()=>gallery41(0));
 const img=page.locator('[data-discover45="0"] img');await expect(img).toHaveAttribute('src',/^data:image\/svg/);
 await install(page,zip([['ferme_vache_adulte.png',png(10)]]),'ferme');
 await expect(img).toHaveAttribute('data-graphic-resolved','ferme_vache_adulte');
 await page.evaluate(()=>GraphicLibrary.deletePack('ferme'));await expect(img).toHaveAttribute('src',/^data:image\/svg/);
 await page.evaluate(()=>fact41(11));await expect(page.locator('#discovery45')).toContainText('même adulte');
});
test('audit bibliothèque : enregistrement distinct des associations et animations non déclarées',async({page})=>{
 await open(page);await install(page,zip([['commun_test.png',png(1)]]),'commun');
 await install(page,zip([['ferme_vache_adulte.png',png(10)]]),'ferme');
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();
 const card=page.locator('.graphic-pack').filter({has:page.getByRole('heading',{name:'La ferme',exact:true})});
 await expect(card).toContainText('Pack enregistré sur cet appareil');await expect(card).toContainText('emplacements à vérifier');await expect(card).toContainText('Aucune animation déclarée');
});

test('migration bêta 1 vers le candidat : 32 + 148 ressources WebP et associations conservées hors ligne',async({page,context})=>{
 const baseline=path.join(root,'baseline-beta1');test.skip(!fs.existsSync(path.join(baseline,'index.html')),'Baseline bêta 1 absente');
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.1');
 const webp=Buffer.from(await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');g.fillStyle='rgba(100,160,50,.5)';g.fillRect(0,0,8,8);const b=await new Promise(ok=>c.toBlob(ok,'image/webp',.85));if(b.type!=='image/webp')throw Error('WebP indisponible');return Array.from(new Uint8Array(await b.arrayBuffer()))}));
 const common=[['commun_test.webp',webp],...Array.from({length:31},(_,i)=>['commun_fixture_'+i+'.webp',webp])];
 const farm=[['ferme_vache_adulte.webp',webp],['ferme_carotte_graine.webp',webp],...Array.from({length:146},(_,i)=>['ferme_fixture_'+i+'.webp',webp])];
 expect((await install(page,zip(common),'commun')).installed).toHaveLength(32);
 expect((await install(page,zip(farm),'ferme')).installed).toHaveLength(148);
 await page.evaluate(async()=>{localStorage.setItem('childName','Profil migration');GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_test')});
 const before=await page.evaluate(async()=>({common:(await GraphicLibrary.verifyPack('commun')).verified.sort(),farm:(await GraphicLibrary.verifyPack('ferme')).verified.sort(),mapping:GraphicLibrary.mappings(),name:localStorage.getItem('childName'),motion:localStorage.getItem('giulia-reduce-motion-v1')}));
 expect(before.common).toHaveLength(32);expect(before.farm).toHaveLength(148);expect(before.mapping).toHaveLength(1);
 serveRoot=root;
 await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();
 await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-rc.4')&&!k.includes('petit-monde-v4.3.0-beta.1')});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);
 const after=await page.evaluate(async()=>({common:(await GraphicLibrary.verifyPack('commun')).verified.sort(),farm:(await GraphicLibrary.verifyPack('ferme')).verified.sort(),mapping:GraphicLibrary.mappings(),name:localStorage.getItem('childName'),motion:localStorage.getItem('giulia-reduce-motion-v1')}));
 expect(after).toEqual(before);
 await page.evaluate(()=>gardenGrowNext('carotte'));await page.locator('[data-garden-action="0"]').click();await expect(page.locator('[data-graphic-resolved="ferme_carotte_graine"]')).toBeVisible();
 await page.evaluate(()=>gallery41(0));await expect(page.locator('[data-discover45="0"] img')).toHaveAttribute('data-graphic-resolved','commun_test');
});

test('école : dix couleurs, huit formes et jeux historiques conservés',async({page})=>{
 await open(page);await install(page,zip([['ecole_forme_coeur_bleu.png',png(10)],['ecole_forme_rond_rose.png',png(20)]]),'ecole');
 await page.evaluate(()=>learn());await expect(page.locator('[data-school]')).toHaveCount(8);await page.locator('#schoolWorkshopNext').click();
 await page.locator('#schoolPaletteNext').click();await expect(page.locator('[data-school-book]')).toHaveCount(10);await expect(page.locator('[data-graphic-resolved="ecole_forme_rond_rose"]')).toBeVisible();
 await page.locator('[data-school-book="9"]').click();await expect(page.locator('#schoolBookLabelNext')).toHaveText('blanc');
 await page.locator('#schoolReturnNext').click();await page.locator('#schoolShapeBookNext').click();await expect(page.locator('[data-school-book]')).toHaveCount(8);await expect(page.locator('[data-graphic-resolved="ecole_forme_coeur_bleu"]')).toBeVisible();
 const rules=await page.evaluate(()=>{let errors=[];for(let i=0;i<100;i++)for(const mode of [0,1])for(const l of [1,2,3]){const p=schoolQuestion42(mode,l);if(p.options.length!==l+1||!p.options.includes(p.target)||new Set(p.options).size!==l+1)errors.push(i)}return errors});expect(rules).toEqual([]);
});
test('école : tri de six objets par couleur puis par forme, sans double comptage',async({page})=>{
 await open(page);
 for(const kind of ['color','shape']){
  await page.evaluate(k=>schoolSortNext(k),kind);
  const items=page.locator('[data-school-item]'),bins=page.locator('[data-school-bin]');await expect(items).toHaveCount(6);await expect(bins).toHaveCount(3);
  for(let i=0;i<6;i++){
   const item=items.nth(i),group=Number((await item.getAttribute('data-school-item')).split('-')[0]);await item.click();
   await bins.nth((group+1)%3).click();await expect(page.locator('#schoolSortProgressNext')).toHaveText(i+' / 6');
   await bins.nth(group).click();await expect(item).toBeDisabled();await expect(page.locator('#schoolSortProgressNext')).toHaveText((i+1)+' / 6');
  }
  await expect(page.locator('#schoolSortAgainNext')).toBeVisible();await page.locator('#schoolReturnNext').click();await expect(page.locator('#schoolPaletteNext')).toBeVisible();
 }
});

test('école : mélanges de peinture, nuances et retour atelier',async({page})=>{
 await open(page);await page.evaluate(()=>schoolWorkshopMenuNext());await page.locator('#schoolMixNext').click();
 await expect(page.locator('#schoolMixDoNext')).toBeDisabled();
 for(const [a,b,result] of [['rouge','jaune','orange'],['jaune','bleu','vert'],['bleu','rouge','violet'],['blanc','rouge','rose'],['blanc','noir','gris']]){
  await page.locator('#schoolMixResetNext').click();
  await page.locator('[data-paint-next="'+a+'"]').click();await page.locator('[data-paint-next="'+b+'"]').click();await page.locator('#schoolMixDoNext').click();
  await expect(page.locator('#schoolMixBowlNext strong')).toHaveText(result);
 }
 await page.locator('#schoolReturnNext').click();await page.locator('#schoolShadeNext').click();
 const line=page.locator('#schoolShadeLineNext');await page.locator('[data-shade-next="3"]').click();await expect(line).toHaveAttribute('data-stage','0');
 for(let i=0;i<4;i++){await page.locator('[data-shade-next="'+i+'"]').click();await expect(line).toHaveAttribute('data-stage',String(i+1))}
 await expect(page.locator('#schoolShadeAgainNext')).toBeVisible();
});
test('école : encastrement sans erreur comptabilisée et modèle reproduit',async({page})=>{
 await open(page);await page.evaluate(()=>schoolFitNext());const pieces=page.locator('[data-fit-piece]');
 for(let i=0;i<4;i++){
  const piece=pieces.nth(i),shape=await piece.getAttribute('data-fit-piece');await piece.click();
  const wrong=page.locator('[data-fit-slot]:not([data-fit-slot="'+shape+'"]):not([disabled])').first();if(await wrong.count())await wrong.click();
  await expect(piece).toBeEnabled();await page.locator('[data-fit-slot="'+shape+'"]').click();await expect(piece).toBeDisabled();
 }
 await expect(page.locator('#schoolFitFeedbackNext')).toHaveText('4 / 4');await expect(page.locator('#schoolFitAgainNext')).toBeVisible();
 await page.locator('#schoolReturnNext').click();await page.locator('#schoolModelNext').click();const ref=page.locator('#schoolModelRefNext'),built=page.locator('#schoolModelBuiltNext');
 for(let i=0;i<4;i++){
  const key=await ref.locator(':scope > span').nth(i).getAttribute('data-graphic-slot');
  const match=page.locator('[data-model-piece]').filter({has:page.locator('[data-graphic-slot="'+key+'"]')});
  await expect(match).toHaveCount(1);await match.click();await expect(built).toHaveAttribute('data-stage',String(i+1));
 }
 await expect(page.locator('#schoolModelAgainNext')).toBeVisible();
});

test('école : huit tracés, geste guidé continu, reprise et remise à zéro',async({page})=>{
 await open(page);await page.evaluate(()=>schoolTraceMenuNext());await expect(page.locator('[data-trace-shape]')).toHaveCount(8);
 await page.locator('[data-trace-shape="square"]').click();const board=page.locator('#schoolTraceBoardNext');await board.scrollIntoViewIfNeeded();
 const points=await page.evaluate(()=>{const g=document.querySelector('#schoolTraceGuideNext'),s=document.querySelector('#schoolTraceBoardNext'),length=g.getTotalLength(),segments=Number(s.dataset.segments);return Array.from({length:segments+1},(_,i)=>{const p=g.getPointAtLength(length*i/segments),q=new DOMPoint(p.x,p.y).matrixTransform(s.getScreenCTM());return {x:q.x,y:q.y}})});
 await page.mouse.move(points[0].x,points[0].y);await page.mouse.down();
 for(const p of points.slice(1,Math.floor(points.length/2)))await page.mouse.move(p.x,p.y);
 await page.mouse.up();const mid=Number(await board.getAttribute('data-progress'));expect(mid).toBeGreaterThan(0);expect(mid).toBeLessThan(points.length-1);
 await page.mouse.move(points[mid].x,points[mid].y);await page.mouse.down();for(const p of points.slice(mid+1))await page.mouse.move(p.x,p.y);await page.mouse.up();
 await expect(page.locator('#schoolTraceProgressNext')).toHaveText('100 %');await expect(page.locator('#schoolTraceAssistNext')).toBeDisabled();
 await page.locator('#schoolTraceRepeatNext').click();await expect(page.locator('#schoolTraceProgressNext')).toHaveText('0 %');await page.locator('#schoolTraceAssistNext').click();expect(Number(await board.getAttribute('data-progress'))).toBeGreaterThan(0);
 await page.locator('#schoolTraceBackNext').click();await expect(page.locator('[data-trace-shape]')).toHaveCount(8);
});
test('école : six solides, ressources importées et cinq objets associés',async({page})=>{
 await open(page);await install(page,zip([['ecole_solide_cube.png',png(10)],['ecole_objet_solide_cube.png',png(20)]]),'ecole');
 await page.evaluate(()=>schoolSolidMenuNext());await expect(page.locator('[data-solid-book]')).toHaveCount(6);
 await expect(page.locator('[data-graphic-resolved="ecole_solide_cube"]')).toBeVisible();await page.locator('[data-solid-book="cube"]').click();await expect(page.locator('#schoolSolidInfoNext')).toContainText('six faces carrées');
 await page.locator('#schoolSolidQuizNext').click();const root=page.locator('#schoolRoot42');
 for(let i=0;i<5;i++){
  const label=await page.locator('#schoolSolidObjectNext strong').textContent();const id=await page.evaluate(s=>schoolSolidsNext.find(x=>x.object===s).id,label);
  await page.locator('[data-solid-choice]:not([data-solid-choice="'+id+'"])').first().click();await expect(root).toHaveAttribute('data-round',String(i));
  await page.locator('[data-solid-choice="'+id+'"]').click();await expect(root).toHaveAttribute('data-round',String(i+1));
 }
 await expect(page.locator('#schoolSolidAgainNext')).toBeVisible();
});

test('école nombres : imagier complet 0 à 20, quantités exactes et fichier local',async({page})=>{
 await open(page);await install(page,zip([['ecole_chiffre_0.png',png(10)],['ecole_chiffre_20.png',png(20)]]),'ecole');
 await page.evaluate(()=>learn());await page.locator('#schoolNumbersNext').click();await page.locator('#numberBookNext').click();const root=page.locator('#schoolRoot42');
 await expect(root.locator('[data-graphic-resolved="ecole_chiffre_0"]')).toBeVisible();await expect(root.locator('#numberPrevNext')).toBeDisabled();
 for(let n=0;n<=20;n++){await expect(root).toHaveAttribute('data-number',String(n));await expect(root.locator('[data-number-token]')).toHaveCount(n);if(n<20)await root.locator('#numberNextNext').click()}
 await expect(root.locator('#numberNextNext')).toBeDisabled();await expect(root.locator('[data-graphic-resolved="ecole_chiffre_20"]')).toBeVisible();
});
test('école nombres : compter vingt objets uniques et reconnaître zéro',async({page})=>{
 await open(page);await page.evaluate(()=>schoolCountObjectsNext(2,20));const root=page.locator('#schoolRoot42'),objects=root.locator('[data-count-token]');
 await expect(objects).toHaveCount(20);
 for(let i=0;i<20;i++){await objects.nth(i).click();await expect(objects.nth(i)).toBeDisabled()}
 await expect(root.locator('#numberCountProgressNext')).toHaveText('20 objets comptés');
 await root.locator('[data-number-answer]:not([data-number-answer="20"])').first().click();await expect(root.locator('#numberAgainNext')).toHaveCount(0);await root.locator('[data-number-answer="20"]').click();await expect(root.locator('#numberAgainNext')).toBeVisible();
 await page.evaluate(()=>schoolCountObjectsNext(0,0));await expect(root.locator('[data-count-token]')).toHaveCount(0);await root.locator('[data-number-answer="0"]').click();await expect(root.locator('#numberFeedbackNext')).toContainText('zéro');
});
test('école nombres : panier réversible, ordre croissant et plans valides',async({page})=>{
 await open(page);await page.evaluate(()=>schoolBasketNext(2,19));const root=page.locator('#schoolRoot42'),add=root.locator('#numberAddNext'),remove=root.locator('#numberRemoveNext'),validate=root.locator('#numberValidateNext');
 await expect(remove).toBeDisabled();await validate.click();await expect(root.locator('#numberFeedbackNext')).toContainText('manque');
 for(let i=0;i<20;i++)await add.click();await expect(add).toBeDisabled();await expect(root.locator('#numberBasketCountNext')).toHaveText('20 / 19');await validate.click();await expect(root.locator('#numberFeedbackNext')).toContainText('trop');
 await remove.click();await validate.click();await expect(root.locator('#numberAgainNext')).toBeVisible();await expect(add).toBeDisabled();await expect(root.locator('[data-number-token]')).toHaveCount(19);
 await page.evaluate(()=>schoolBasketNext(0,0));await root.locator('#numberValidateNext').click();await expect(root.locator('#numberAgainNext')).toBeVisible();
 await page.evaluate(()=>schoolNumberOrderNext(2));const values=(await root.locator('[data-order-number]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.orderNumber)))).sort((a,b)=>a-b);
 await root.locator('[data-order-number="'+values[1]+'"]').click();await expect(root.locator('#numberOrderLineNext')).toHaveAttribute('data-stage','0');
 for(let i=0;i<values.length;i++){await root.locator('[data-order-number="'+values[i]+'"]').click();await expect(root.locator('#numberOrderLineNext')).toHaveAttribute('data-stage',String(i+1))}
 await expect(root.locator('#numberAgainNext')).toBeVisible();
 const rules=await page.evaluate(()=>{let errors=0;for(let i=0;i<500;i++)for(let level=0;level<3;level++){let p=schoolNumberPlanNext(level),o=schoolOrderPlanNext(level);if(p.n<0||p.n>p.hi||!p.options.includes(p.n)||new Set(p.options).size!==3||o.sequence.some((n,j)=>n<0||n>p.hi||(j>0&&n!==o.sequence[j-1]+1))||new Set(o.options).size!==o.sequence.length)errors++}return errors});expect(rules).toBe(0);
});

test('école maths : comparaisons gauche, droite et égalité avec zéro et vingt',async({page})=>{
 await open(page);
 for(const p of [{a:0,b:0,answer:'equal'},{a:20,b:0,answer:'left'},{a:0,b:20,answer:'right'},{a:10,b:10,answer:'equal'}]){
  await page.evaluate(p=>schoolCompareNext(2,p),p);
  await expect(page.locator('[data-compare-side="a"] [data-number-token]')).toHaveCount(p.a);
  await expect(page.locator('[data-compare-side="b"] [data-number-token]')).toHaveCount(p.b);
  await page.locator('[data-compare-answer]:not([data-compare-answer="'+p.answer+'"])').first().click();await expect(page.locator('#numberAgainNext')).toHaveCount(0);
  await page.locator('[data-compare-answer="'+p.answer+'"]').click();await expect(page.locator('#numberAgainNext')).toBeVisible();
 }
});
test('école maths : boulier vingt perles, gestes réversibles et zéro',async({page})=>{
 await open(page);await page.evaluate(()=>schoolAbacusNext(2,19));
 const board=page.locator('#abacusBoardNext');await expect(board.locator('[data-abacus-bead]')).toHaveCount(20);await expect(page.locator('#abacusRemoveNext')).toBeDisabled();
 await board.locator('[data-abacus-bead="20"]').click();await expect(board).toHaveAttribute('data-count','20');await expect(board.locator('[aria-pressed=true]')).toHaveCount(20);await expect(page.locator('#abacusAddNext')).toBeDisabled();
 await page.locator('#abacusCheckNext').click();await expect(page.locator('#numberAgainNext')).toHaveCount(0);
 await page.locator('#abacusRemoveNext').click();await expect(board).toHaveAttribute('data-count','19');await page.locator('#abacusCheckNext').click();await expect(page.locator('#numberAgainNext')).toBeVisible();
 await page.evaluate(()=>schoolAbacusNext(0,0));await page.locator('#abacusCheckNext').click();await expect(page.locator('#numberAgainNext')).toBeVisible();
});
test('école maths : additions et soustractions manipulées, zéro et plans valides',async({page})=>{
 await open(page);
 for(const p of [{kind:'add',a:9,b:3,answer:12,options:[11,12,13]},{kind:'subtract',a:4,b:4,answer:0,options:[0,1,2]},{kind:'add',a:0,b:0,answer:0,options:[0,1,2]}]){
  await page.evaluate(p=>schoolArithmeticNext(p.kind,2,p),p);const objects=page.locator('#arithmeticObjectsNext'),step=page.locator('#arithmeticStepNext'),undo=page.locator('#arithmeticUndoNext');
  await expect(objects.locator('[data-number-token]')).toHaveCount(p.a);await expect(undo).toBeDisabled();
  if(p.b){await expect(page.locator('[data-arithmetic-answer]').first()).toBeDisabled();await step.click();await undo.click();await expect(objects).toHaveAttribute('data-count',String(p.a));for(let i=0;i<p.b;i++)await step.click()}
  await expect(objects.locator('[data-number-token]')).toHaveCount(p.answer);await expect(step).toBeDisabled();
  await page.locator('[data-arithmetic-answer]:not([data-arithmetic-answer="'+p.answer+'"])').first().click();await expect(page.locator('#numberAgainNext')).toHaveCount(0);
  await page.locator('[data-arithmetic-answer="'+p.answer+'"]').click();await expect(page.locator('#numberAgainNext')).toBeVisible();
 }
 const errors=await page.evaluate(()=>{let e=0;for(let i=0;i<500;i++)for(let level=0;level<3;level++){let hi=schoolNumberRangesNext[level][1],q=schoolComparePlanNext(level);if(q.a<0||q.b<0||q.a>hi||q.b>hi||q.answer!==(q.a===q.b?'equal':q.a>q.b?'left':'right'))e++;for(const kind of ['add','subtract']){let p=schoolArithmeticPlanNext(kind,level);if(p.answer<0||p.answer>hi||p.answer!==(kind==='add'?p.a+p.b:p.a-p.b)||new Set(p.options).size!==3||!p.options.includes(p.answer))e++}}return e});expect(errors).toBe(0);
});

test('école : dix chiffres à tracer, quatre en deux traits et retour au menu',async({page})=>{
 await open(page);await page.evaluate(()=>schoolNumberMenuNext());await page.locator('#numberTraceNext').click();await expect(page.locator('[data-digit-trace]')).toHaveCount(10);
 await page.locator('[data-digit-trace="4"]').click();await expect(page.locator('#digitNextStroke')).toBeDisabled();
 async function trace(){const assist=page.locator('#schoolTraceAssistNext');for(let i=0;i<200;i++){if(await assist.isDisabled())break;await assist.click()}await expect(page.locator('#schoolTraceProgressNext')).toHaveText('100 %')}
 await trace();await expect(page.locator('#digitNextStroke')).toBeEnabled();await page.locator('#digitNextStroke').click();await expect(page.locator('#schoolTraceProgressNext')).toHaveText('0 %');await trace();
 await page.locator('#schoolTraceRepeatNext').click();await expect(page.locator('#schoolTraceProgressNext')).toHaveText('0 %');await page.locator('#schoolTraceBackNext').click();await expect(page.locator('[data-digit-trace]')).toHaveCount(10);
});
test('école : grandeurs, quatre tailles et balance réversible',async({page})=>{
 await open(page);await page.evaluate(()=>learn());await page.locator('#schoolLogicNext').click();await page.locator('#logicSizeNext').click();
 const line=page.locator('#sizeOrderLineNext');await page.locator('[data-size-order="4"]').click();await expect(line).toHaveAttribute('data-stage','0');
 for(let n=1;n<=4;n++){await page.locator('[data-size-order="'+n+'"]').click();await expect(line).toHaveAttribute('data-stage',String(n))}
 await expect(page.locator('#numberAgainNext')).toBeVisible();await page.locator('#schoolReturnNext').click();
 await page.evaluate(()=>schoolBalanceNext(3));const beam=page.locator('#logicBeamNext');await expect(beam).toHaveAttribute('data-state','left');await expect(page.locator('#logicMassRemoveNext')).toBeDisabled();
 for(let n=0;n<4;n++)await page.locator('#logicMassAddNext').click();
 await expect(beam).toHaveAttribute('data-state','right');await page.locator('#logicBalanceCheckNext').click();await expect(page.locator('#numberAgainNext')).toHaveCount(0);
 await page.locator('#logicMassRemoveNext').click();await expect(beam).toHaveAttribute('data-state','equal');await page.locator('#logicBalanceCheckNext').click();await expect(page.locator('#numberAgainNext')).toBeVisible();await expect(page.locator('#logicMassAddNext')).toBeDisabled();
});

test('école logique : six associations et quatre intrus, explications et suite volontaire',async({page})=>{
 await open(page);await install(page,zip([['ecole_logique_crayon.png',png(10)]]),'ecole');
 for(const kind of ['pairs','odd']){
  await page.evaluate(k=>schoolEverydayQuizNext(k),kind);
  const root=page.locator('#schoolRoot42'),next=root.locator('#everydayContinueNext'),feedback=root.locator('#everydayFeedbackNext');
  for(let i=0;i<(kind==='pairs'?6:4);i++){
   const prompt=await root.locator('#everydayPromptNext').textContent();
   const data=await page.evaluate(({kind,prompt})=>{if(kind==='odd'){const x=schoolOddDataNext.find(y=>y.prompt===prompt);return {answer:x.answer,note:x.note}}const x=schoolLogicPairDataNext.find(y=>prompt==='Quel objet va avec '+schoolEverydayNext[y[0]][0].toLowerCase()+' ?');return {answer:x[1],note:x[3]}},{kind,prompt});
   await expect(next).toBeDisabled();await root.locator('[data-everyday-choice]:not([data-everyday-choice="'+data.answer+'"])').first().click();await expect(next).toBeDisabled();
   await root.locator('[data-everyday-choice="'+data.answer+'"]').click();await expect(feedback).toHaveText(data.note);await expect(root).toHaveAttribute('data-round',String(i));await next.click();
  }
  await expect(root.locator('#numberAgainNext')).toBeVisible();
 }
});
test('école logique : suites à deux ou trois symboles, répétitions et tri à deux critères',async({page})=>{
 await open(page);
 for(const level of [0,1,2]){
  await page.evaluate(l=>schoolSequenceBuildNext(l),level);const root=page.locator('#schoolRoot42'),line=root.locator('#logicSequenceBuiltNext');
  const keys=await root.locator('#logicSequenceRefNext > span').evaluateAll(nodes=>nodes.map(n=>n.dataset.graphicSlot));
  for(let i=0;i<keys.length/2;i++){
   const match=root.locator('[data-sequence-piece]').filter({has:page.locator('[data-graphic-slot="'+keys[i]+'"]')});
   await expect(match).toHaveCount(1);await match.click();await expect(line).toHaveAttribute('data-stage',String(i+1));
  }
  await expect(root.locator('#numberAgainNext')).toBeVisible();
 }
 await page.evaluate(()=>schoolDoubleSortNext());const root=page.locator('#schoolRoot42'),items=root.locator('[data-double-item]');
 await expect(items).toHaveCount(8);await expect(root.locator('[data-double-bin]')).toHaveCount(4);
 for(let i=0;i<8;i++){
  const item=items.nth(i),id=Number((await item.getAttribute('data-double-item')).split('-')[0]);await item.click();
  await root.locator('[data-double-bin="'+(id^1)+'"]').click();await expect(root.locator('#doubleSortProgressNext')).toHaveText(i+' / 8');
  await root.locator('[data-double-bin="'+id+'"]').click();await expect(item).toBeDisabled();await expect(root.locator('#doubleSortProgressNext')).toHaveText((i+1)+' / 8');
 }
 await expect(root.locator('#numberAgainNext')).toBeVisible();
});

test('école alphabet : 26 lettres, illustrations locales, majuscules et minuscules',async({page})=>{
 await open(page);await install(page,zip([['ecole_lettre_a_majuscule.png',png(10)],['ecole_alphabet_abricot.png',png(20)]]),'ecole');
 await page.evaluate(()=>learn());await page.locator('#schoolLanguageNext').click();await page.locator('#letterBookNext').click();
 await expect(page.locator('[data-letter-book]')).toHaveCount(26);await page.locator('[data-letter-book="0"]').click();
 const root=page.locator('#schoolRoot42');await expect(root.locator('#letterPrevNext')).toBeDisabled();await expect(root.locator('[data-graphic-resolved="ecole_lettre_a_majuscule"]')).toBeVisible();await expect(root.locator('[data-graphic-resolved="ecole_alphabet_abricot"]')).toBeVisible();
 for(const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){await expect(root).toHaveAttribute('data-letter',l);if(l!=='Z')await root.locator('#letterForwardNext').click()}await expect(root.locator('#letterForwardNext')).toBeDisabled();
 for(const round of [0,1]){
  await page.evaluate(r=>schoolLetterPairGameNext(r,{target:'B',options:['D','B','P']}),round);
  await root.locator('[data-letter-pair="D"]').click();await expect(root.locator('#numberAgainNext')).toHaveCount(0);await root.locator('[data-letter-pair="B"]').click();await expect(root.locator('#numberAgainNext')).toBeVisible();
 }
 await page.evaluate(()=>schoolInitialGameNext({target:'H',options:['A','H','E']}));await expect(root.locator('#letterInitialWordNext strong')).toHaveText('hibou');await root.locator('[data-initial-choice="H"]').click();await expect(root.locator('#letterFeedbackNext')).toContainText('commence par la lettre H');
});
test('école prénom : donnée locale, accents, séparateurs, répétitions et validation',async({page})=>{
 await open(page);
 await page.evaluate(()=>{localStorage.removeItem('childName');schoolNameGameNext()});await expect(page.locator('#schoolRoot42')).toContainText('Demande à un parent');
 await page.evaluate(()=>{localStorage.setItem('childName','Anna-Éva');schoolNameGameNext()});
 const root=page.locator('#schoolRoot42'),built=root.locator('#nameBuiltNext');await expect(root.locator('#nameModelNext')).toHaveText('ANNA-ÉVA');await expect(root.locator('[data-name-tile]')).toHaveCount(7);
 await root.locator('[data-name-tile]').filter({hasText:/^N$/}).first().click();await expect(built).toHaveAttribute('data-stage','0');
 for(const [i,l] of Array.from('ANNAÉVA').entries()){const tile=root.locator('[data-name-tile]:not([disabled])').filter({hasText:new RegExp('^'+l+'$')}).first();await tile.click();await expect(built).toHaveAttribute('data-stage',String(i+1))}
 await expect(built).toHaveText('ANNA-ÉVA');await expect(root.locator('#numberAgainNext')).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('childName'))).toBe('Anna-Éva');
 await page.evaluate(()=>{localStorage.setItem('childName','<img src=x onerror=alert(1)>');schoolNameGameNext()});await expect(root).toContainText('Demande à un parent');await expect(root.locator('img')).toHaveCount(0);
 const rules=await page.evaluate(()=>{let errors=0;for(let i=0;i<1000;i++){const p=schoolLetterPlanNext();if(p.options.length!==3||!p.options.includes(p.target)||new Set(p.options).size!==3||!schoolAlphabetNext.includes(p.target))errors++}return errors});expect(rules).toBe(0);
});

test('école : 26 capitales guidées, plusieurs traits et accès au jeu des initiales',async({page})=>{
 await open(page);await page.evaluate(()=>schoolLanguageMenuNext());await page.locator('#letterInitialNext').click();await expect(page.locator('[data-initial-choice]')).toHaveCount(3);
 await page.evaluate(()=>schoolCapitalMenuNext());await expect(page.locator('[data-capital-trace]')).toHaveCount(26);
 const valid=await page.evaluate(()=>schoolAlphabetNext.every(l=>Array.isArray(schoolCapitalPathsNext[l])&&schoolCapitalPathsNext[l].length>0));expect(valid).toBe(true);
 await page.locator('[data-capital-trace="H"]').click();
 for(let part=0;part<3;part++){
  await expect(page.locator('[data-trace-previous]')).toHaveCount(part);
  const assist=page.locator('#schoolTraceAssistNext');for(let i=0;i<200;i++){if(await assist.isDisabled())break;await assist.click()}await expect(page.locator('#schoolTraceProgressNext')).toHaveText('100 %');
  if(part<2){await expect(page.locator('#capitalNextStroke')).toBeEnabled();await page.locator('#capitalNextStroke').click();await expect(page.locator('#schoolTraceProgressNext')).toHaveText('0 %')}
 }
 await page.locator('#schoolTraceBackNext').click();await expect(page.locator('[data-capital-trace]')).toHaveCount(26);
});
test('école langage : sons initiaux et rimes, écoute et explications avant la suite',async({page})=>{
 await open(page);await install(page,zip([['ecole_langage_chat.png',png(10)]]),'ecole');
 for(const kind of ['sound','rhyme']){
  await page.evaluate(k=>schoolOralQuizNext(k),kind);
  for(let i=0;i<(kind==='sound'?6:4);i++){
   const word=await page.locator('#oralExampleNext small').textContent();const p=await page.evaluate(({kind,word})=>(kind==='rhyme'?schoolRhymeDataNext:schoolListeningDataNext).find(x=>x.word===word),{kind,word});
   await page.locator('#oralListenNext').click();await page.locator('[data-oral-listen="'+p.answer+'"]').click();await expect(page.locator('#oralContinueNext')).toBeDisabled();
   await page.locator('[data-oral-choice="'+p.others[0]+'"]').click();await expect(page.locator('#oralContinueNext')).toBeDisabled();
   await page.locator('[data-oral-choice="'+p.answer+'"]').click();await expect(page.locator('#oralFeedbackNext')).toHaveText(p.note);await page.locator('#oralContinueNext').click();
  }
  await expect(page.locator('#numberAgainNext')).toBeVisible();
 }
});
test('école langage : syllabes, frappes réversibles et mots de une à trois syllabes',async({page})=>{
 await open(page);
 for(const [word,n] of [['chat',1],['ballon',2],['chocolat',3]]){
  await page.evaluate(w=>schoolSyllableNext(w),word);await expect(page.locator('#syllableWordNext strong')).toHaveText(word);
  await page.locator('#syllableCheckNext').click();await expect(page.locator('#numberAgainNext')).toHaveCount(0);await expect(page.locator('#syllableUndoNext')).toBeDisabled();
  for(let i=0;i<n+1;i++)await page.locator('#syllableTapNext').click();await page.locator('#syllableUndoNext').click();await expect(page.locator('#syllableDotsNext')).toHaveAttribute('data-count',String(n));
  await page.locator('#syllableCheckNext').click();await expect(page.locator('#numberAgainNext')).toBeVisible();await expect(page.locator('#syllableTapNext')).toBeDisabled();
 }
});

test('école : six imagiers, 36 mots et reconnaissance des images',async({page})=>{
 await open(page);await install(page,zip([['ecole_imagier_chat.png',png(10)]]),'ecole');
 await page.evaluate(()=>schoolLanguageMenuNext());await page.locator('#letterThemesNext').click();await expect(page.locator('[data-theme-book]')).toHaveCount(6);
 for(const id of ['animaux','aliments','maison','ecole','vetements','transports']){
  await page.locator('[data-theme-book="'+id+'"]').click();await expect(page.locator('[data-theme-word]')).toHaveCount(6);
  if(id==='animaux'){await expect(page.locator('[data-graphic-resolved="ecole_imagier_chat"]')).toBeVisible();await page.locator('[data-theme-word="chat"]').click();await expect(page.locator('#themeWordLabelNext')).toHaveText('Le chat')}
  await page.locator('#schoolReturnNext').click();
 }
 await page.locator('[data-theme-book="animaux"]').click();await page.locator('#themeQuizNext').click();
 for(let i=0;i<6;i++){
  const prompt=await page.locator('#themePromptNext').textContent();const id=await page.evaluate(p=>schoolThemesNext[0].items.find(x=>'Retrouve : '+x[1].toLowerCase()+'.'===p)[0],prompt);
  await page.locator('[data-theme-choice]:not([data-theme-choice="'+id+'"])').first().click();await expect(page.locator('#themeContinueNext')).toBeDisabled();
  await page.locator('[data-theme-choice="'+id+'"]').click();await expect(page.locator('#themeContinueNext')).toBeEnabled();await page.locator('#themeContinueNext').click();
 }
 await expect(page.locator('#numberAgainNext')).toBeVisible();
});
test('école émotions : six ressentis, explications et respect des autres réactions',async({page})=>{
 await open(page);await page.evaluate(()=>schoolEmotionBookNext());await expect(page.locator('[data-emotion-book]')).toHaveCount(6);
 await page.locator('[data-emotion-book="peur"]').click();await expect(page.locator('#emotionNoteNext')).toContainText('adulte de confiance');
 await page.locator('#emotionQuizNext').click();
 for(let i=0;i<6;i++){
  const scene=await page.locator('#emotionSceneNext').textContent();const id=await page.evaluate(s=>schoolEmotionsNext.find(x=>x.scene===s).id,scene);
  await page.locator('[data-emotion-choice]:not([data-emotion-choice="'+id+'"])').first().click();await expect(page.locator('#emotionFeedbackNext')).toContainText('plusieurs choses');await expect(page.locator('#emotionContinueNext')).toBeDisabled();
  await page.locator('[data-emotion-choice="'+id+'"]').click();await expect(page.locator('#emotionContinueNext')).toBeEnabled();await page.locator('#emotionContinueNext').click();
 }
 await expect(page.locator('#numberAgainNext')).toBeVisible();
});
test('école phrases : six modèles, deux ou trois groupes de mots, écoute et ordre',async({page})=>{
 await open(page);
 for(const [id,n] of [['chat_dort',2],['chien_court',2],['lapin_carotte',3],['enfant_livre',3],['oiseau_chante',2],['enfant_plante',3]]){
  await page.evaluate(x=>schoolPhraseGameNext(x),id);const line=page.locator('#phraseBuiltNext');await expect(page.locator('[data-phrase-part]')).toHaveCount(n);
  await page.locator('#phraseListenNext').click();await page.locator('[data-phrase-part="1"]').click();await expect(line).toHaveAttribute('data-stage','0');
  for(let i=0;i<n;i++){await page.locator('[data-phrase-listen="'+i+'"]').click();await page.locator('[data-phrase-part="'+i+'"]').click();await expect(line).toHaveAttribute('data-stage',String(i+1))}
  await expect(page.locator('#numberAgainNext')).toBeVisible();
 }
 const errors=await page.evaluate(()=>{let e=0;for(let i=0;i<1000;i++){const p=schoolPhrasePlanNext();if(p.order.length!==p.parts.length||new Set(p.order).size!==p.parts.length||p.order.some(n=>n<0||n>=p.parts.length))e++}return e});expect(errors).toBe(0);
});

test('école temps : calendrier local, transitions de semaine et année, jours et mois',async({page})=>{
 await open(page);await page.evaluate(()=>learn());await page.locator('#schoolTimeNext').click();await page.locator('#timeCalendarNext').click();
 const info=await page.evaluate(()=>schoolDateInfoNext());await expect(page.locator('#calendarDateNext')).toHaveText(info.today+' '+info.date+' '+info.monthName+' '+info.year);await expect(page.locator('[aria-current="date"]')).toHaveText(info.today);
 const boundaries=await page.evaluate(()=>[schoolDateInfoNext(new Date(2026,11,13,12)),schoolDateInfoNext(new Date(2027,0,1,12))]);expect(boundaries[0]).toMatchObject({today:'dimanche',tomorrow:'lundi',yesterday:'samedi'});expect(boundaries[1]).toMatchObject({today:'vendredi',monthName:'janvier',year:2027});
 await page.locator('#schoolReturnNext').click();
 for(const [id,n] of [['timeDaysNext',7],['timeMonthsNext',12]]){
  await page.locator('#'+id).click();await expect(page.locator('[data-time-word]')).toHaveCount(n);await page.locator('#timeOrderNext').click();const line=page.locator('#timeOrderLineNext');
  await page.locator('[data-time-choice="1"]').click();await expect(line).toHaveAttribute('data-stage','0');
  for(let i=0;i<n;i++){await page.locator('[data-time-choice="'+i+'"]').click();await expect(line).toHaveAttribute('data-stage',String(i+1))}
  await expect(page.locator('#numberAgainNext')).toBeVisible();await page.locator('#schoolReturnNext').click();await page.locator('#schoolReturnNext').click();
 }
});
test('école temps : cycle des saisons, météo observée et choix multiples réversibles',async({page})=>{
 await open(page);await install(page,zip([['ecole_temps_saison_ete.png',png(10)]]),'ecole');
 await page.evaluate(()=>schoolSeasonBookNext());await expect(page.locator('[data-time-season]')).toHaveCount(4);await expect(page.locator('[data-graphic-resolved="ecole_temps_saison_ete"]')).toBeVisible();
 await page.locator('#seasonOrderNext').click();const line=page.locator('#seasonLineNext');await page.locator('[data-season-order="3"]').click();await expect(line).toHaveAttribute('data-stage','0');
 for(let i=0;i<4;i++){await page.locator('[data-season-order="'+i+'"]').click();await expect(line).toHaveAttribute('data-stage',String(i+1))}
 await expect(page.locator('#timeFeedbackNext')).toContainText('recommence au printemps');
 await page.evaluate(()=>schoolWeatherGameNext());await expect(page.locator('[data-weather-choice]')).toHaveCount(6);
 await page.locator('[data-weather-choice="soleil"]').click();await page.locator('[data-weather-choice="vent"]').click();await expect(page.locator('[data-weather-choice][aria-pressed=true]')).toHaveCount(2);
 await page.locator('[data-weather-choice="soleil"]').click();await expect(page.locator('[data-weather-choice][aria-pressed=true]')).toHaveCount(1);await expect(page.locator('#weatherSummaryNext')).toContainText('vent');
 await page.locator('#weatherResetNext').click();await expect(page.locator('[data-weather-choice][aria-pressed=true]')).toHaveCount(0);
});
test('école temps : deux routines à reconstruire sans imposer une habitude familiale',async({page})=>{
 await open(page);await page.evaluate(()=>schoolRoutineMenuNext());await expect(page.locator('[data-routine-kind]')).toHaveCount(2);await expect(page.locator('#schoolRoot42')).toContainText('Chaque famille peut avoir une routine différente');
 for(const id of ['matin','soir']){
  await page.locator('[data-routine-kind="'+id+'"]').click();const line=page.locator('#routineBuiltNext');await page.locator('#routineListenNext').click();await expect(page.locator('[data-routine-step]')).toHaveCount(4);
  await page.locator('[data-routine-step="2"]').click();await expect(line).toHaveAttribute('data-stage','0');
  for(let i=0;i<4;i++){await page.locator('[data-routine-step="'+i+'"]').click();await expect(line).toHaveAttribute('data-stage',String(i+1))}
  await expect(page.locator('#numberAgainNext')).toBeVisible();await page.locator('#schoolReturnNext').click();
 }
});

test('école espace : huit positions, consignes et réponses sans pénalité',async({page})=>{
 await open(page);await page.evaluate(()=>schoolTimeMenuNext());await page.locator('#timeSpaceNext').click();await expect(page.locator('[data-space-book]')).toHaveCount(8);
 await page.locator('[data-space-book="derriere"]').click();await expect(page.locator('#spaceNoteNext')).toContainText('cache une partie du ballon');
 for(const pair of [['dessus','dessous'],['dedans','dehors'],['gauche','droite'],['devant','derriere']]){
  for(const target of pair){
   await page.evaluate(p=>schoolSpaceQuizNext(p),{target,options:pair});
   await expect(page.locator('[data-space-choice]')).toHaveCount(2);
   await page.locator('[data-space-choice]:not([data-space-choice="'+target+'"])').click();await expect(page.locator('#numberAgainNext')).toHaveCount(0);
   await page.locator('[data-space-choice="'+target+'"]').click();await expect(page.locator('#numberAgainNext')).toBeVisible();
  }
 }
});
test('école parcours : déplacement, mauvaise flèche, reprise, arrivée et plans valides',async({page})=>{
 await open(page);await install(page,zip([['ecole_temps_parcours_personnage.png',png(10)]]),'ecole');
 await page.evaluate(()=>schoolTimeMenuNext());await page.locator('#timeRouteNext').click();await expect(page.locator('[data-route-level]')).toHaveCount(3);
 const p={size:3,start:{x:0,y:0},path:[{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:2,y:1}],moves:['right','down','right'],goal:{x:2,y:1}};
 await page.evaluate(p=>schoolRouteGameNext(1,p),p);const board=page.locator('#routeBoardNext');await expect(board.locator('[data-route-cell]')).toHaveCount(9);await expect(board.locator('[data-graphic-resolved="ecole_temps_parcours_personnage"]')).toBeVisible();
 await page.locator('[data-route-move="left"]').click();await expect(board).toHaveAttribute('data-stage','0');
 await page.locator('[data-route-move="right"]').click();await expect(board).toHaveAttribute('data-stage','1');await page.locator('#routeResetNext').click();await expect(board).toHaveAttribute('data-stage','0');
 for(let i=0;i<p.moves.length;i++){await page.locator('[data-route-move="'+p.moves[i]+'"]').click();await expect(board).toHaveAttribute('data-stage',String(i+1));await expect(board.locator('[data-route-character]')).toHaveAttribute('data-route-cell',p.path[i+1].x+','+p.path[i+1].y)}
 await expect(board.locator('[data-route-character][data-route-goal]')).toHaveCount(1);await expect(page.locator('#numberAgainNext')).toBeVisible();
 const errors=await page.evaluate(()=>{let e=0;for(let i=0;i<1000;i++)for(let level=0;level<3;level++){const p=schoolRoutePlanNext(level);if(p.moves.length!==[2,3,5][level]||p.path.length!==p.moves.length+1||new Set(p.path.map(x=>x.x+','+x.y)).size!==p.path.length||p.path.some(x=>x.x<0||x.y<0||x.x>=p.size||x.y>=p.size))e++;for(let j=0;j<p.moves.length;j++){const d=schoolRouteDirectionsNext[p.moves[j]];if(p.path[j+1].x-p.path[j].x!==d.dx||p.path[j+1].y-p.path[j].y!==d.dy)e++}}return e});expect(errors).toBe(0);
});

test('audit école : registre des ressources identique à la documentation',async({page})=>{
 await open(page);const known=await page.evaluate(()=>GraphicBridge.knownGroups('ecole'));
 const declared=JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='ecole').slots;
 expect(known).toEqual(declared);
});
test('audit école : retours visibles et navigation contextuelle depuis les menus',async({page})=>{
 await open(page);await page.evaluate(()=>learn());
 for(const id of ['schoolWorkshopNext','schoolNumbersNext','schoolLogicNext','schoolLanguageNext','schoolTimeNext']){
  await page.locator('#'+id).click();await expect(page.locator('#schoolReturnNext')).toBeVisible();
  await page.locator('#schoolRoot42 .nav39, #m .nav39').first().click();await expect(page.locator('#'+id)).toBeVisible();
 }
 await page.locator('#schoolTimeNext').click();await page.locator('#timeDaysNext').click();await page.locator('#timeOrderNext').click();
 await expect(page.locator('#schoolReturnNext')).toBeVisible();await page.locator('#m .nav39').click();await expect(page.locator('#timeOrderNext')).toBeVisible();
 await page.locator('#schoolReturnNext').click();await expect(page.locator('#timeDaysNext')).toBeVisible();
});
test('audit école : écrans accessibles, illustrations de secours, contrôle des débordements',async({page})=>{
 await open(page);
 for(const viewport of [{width:800,height:450},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  for(const screen of ['learn()','schoolWorkshopMenuNext()','schoolNumberBookNext(20)','schoolDoubleSortNext()','schoolLanguageMenuNext()','schoolLetterMenuNext()','schoolEmotionBookNext()','schoolTimeMenuNext()','schoolRouteGameNext(2)']){
   await page.evaluate(screen=>{switch(screen){case 'learn()':learn();break;case 'schoolWorkshopMenuNext()':schoolWorkshopMenuNext();break;case 'schoolNumberBookNext(20)':schoolNumberBookNext(20);break;case 'schoolDoubleSortNext()':schoolDoubleSortNext();break;case 'schoolLanguageMenuNext()':schoolLanguageMenuNext();break;case 'schoolLetterMenuNext()':schoolLetterMenuNext();break;case 'schoolEmotionBookNext()':schoolEmotionBookNext();break;case 'schoolTimeMenuNext()':schoolTimeMenuNext();break;case 'schoolRouteGameNext(2)':schoolRouteGameNext(2);break}},screen);
   await expect(page.locator('#schoolRoot42 h2')).toBeVisible();
   const layout=await page.locator('#schoolRoot42').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,buttons:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled).length,broken:[...el.querySelectorAll('img')].filter(x=>x.complete&&x.naturalWidth===0).length}));
   expect(layout.scroll,screen+' '+viewport.width).toBeLessThanOrEqual(layout.width+2);expect(layout.buttons).toBeGreaterThan(0);expect(layout.broken).toBe(0);
  }
 }
});

test('migration bêta 2 vers bêta 7 : packs locaux, préférences et école hors ligne',async({page,context})=>{
 const baseline=path.join(root,'baseline-beta2');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.2');
 const webp=Buffer.from(await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');g.fillStyle='rgba(100,160,50,.5)';g.fillRect(0,0,8,8);const b=await new Promise(ok=>c.toBlob(ok,'image/webp',.85));if(b.type!=='image/webp')throw Error('WebP indisponible');return Array.from(new Uint8Array(await b.arrayBuffer()))}));
 const common=[['commun_test.webp',webp],...Array.from({length:31},(_,i)=>['commun_fixture_'+i+'.webp',webp])];
 const farm=[['ferme_vache_adulte.webp',webp],['ferme_carotte_graine.webp',webp],...Array.from({length:146},(_,i)=>['ferme_fixture_'+i+'.webp',webp])];
 const school=[['ecole_forme_rond_rouge.webp',webp],['ecole_lettre_a_majuscule.webp',webp],['ecole_chiffre_20.webp',webp],['ecole_temps_parcours_personnage.webp',webp]];
 expect((await install(page,zip(common),'commun')).installed).toHaveLength(32);expect((await install(page,zip(farm),'ferme')).installed).toHaveLength(148);expect((await install(page,zip(school),'ecole')).installed).toHaveLength(4);
 await page.evaluate(async()=>{localStorage.setItem('childName','Profil test');GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_test')});
 const snapshot=async()=>page.evaluate(async()=>({common:(await GraphicLibrary.verifyPack('commun')).verified.sort(),farm:(await GraphicLibrary.verifyPack('ferme')).verified.sort(),school:(await GraphicLibrary.verifyPack('ecole')).verified.sort(),mapping:GraphicLibrary.mappings(),name:localStorage.getItem('childName'),motion:localStorage.getItem('giulia-reduce-motion-v1')}));
 const before=await snapshot();expect(before.common).toHaveLength(32);expect(before.farm).toHaveLength(148);expect(before.school).toHaveLength(4);expect(before.mapping).toHaveLength(1);
 serveRoot=root;await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-rc.4')&&!k.includes('petit-monde-v4.3.0-beta.2')});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);expect(await snapshot()).toEqual(before);
 await page.evaluate(()=>learn());await page.locator('#schoolLanguageNext').click();await page.locator('#letterBookNext').click();await page.locator('[data-letter-book="0"]').click();await expect(page.locator('[data-graphic-resolved="ecole_lettre_a_majuscule"]')).toBeVisible();
 await page.evaluate(()=>schoolNumberBookNext(20));await expect(page.locator('[data-graphic-resolved="ecole_chiffre_20"]')).toBeVisible();await expect(page.locator('[data-number-token]')).toHaveCount(20);
 await page.evaluate(()=>schoolRouteGameNext(0));await expect(page.locator('[data-graphic-resolved="ecole_temps_parcours_personnage"]')).toBeVisible();
 await page.evaluate(()=>gallery41(0));await expect(page.locator('[data-discover45="0"] img')).toHaveAttribute('data-graphic-resolved','commun_test');
});

test('marin : huit familles, 25 espèces et illustration locale',async({page})=>{
 await open(page);await install(page,zip([['marin_poulpe_adulte.png',png()]]),'marin');
 await page.evaluate(()=>mer3());await page.locator('#marineDiscoveryNext').click();await page.locator('#marineFamiliesNext').click();
 await expect(page.locator('[data-marine-group]')).toHaveCount(8);
 await page.locator('[data-marine-group="2"]').click();await expect(page.locator('[data-marine-fact]')).toHaveCount(4);await expect(page.locator('[data-marine-fact="0"] [data-graphic-resolved="marin_poulpe_adulte"]')).toBeVisible();
 await page.locator('.marineBackNext').click();await page.locator('#marineGroupQuizNext').click();await expect(page.locator('[data-marine-choice]')).toHaveCount(3);
 const counts=await page.evaluate(()=>{const ids=marineGroupsNext.flatMap(g=>g[2]);let bad=0;for(let i=0;i<3000;i++){const p=marinePlanNext('group'),g=marineGroupsNext.find(g=>g[2].includes(p.id));if(new Set(p.choices).size!==3||p.choices[p.answer]!==g[0])bad++}return {ids:ids.length,unique:new Set(ids).size,bad}});
 expect(counts).toEqual({ids:25,unique:25,bad:0});
});
test('marin : respiration, correction douce, réponse unique et retour',async({page})=>{
 await open(page);await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineBreathingNext').click();await page.locator('#marineBreathQuizNext').click();
 await page.evaluate(()=>marineQuizNext('breath',{id:1,choices:['De l’air','Des branchies'],answer:0}));
 await page.locator('[data-marine-choice="1"]').click();await expect(page.locator('#marineFeedbackNext')).toHaveText('Essaie une autre réponse.');await expect(page.locator('#marineAnotherNext')).toBeHidden();
 await page.locator('[data-marine-choice="0"]').click();await expect(page.locator('#marineFeedbackNext')).toContainText('Bravo');await expect(page.locator('#marineAnotherNext')).toBeVisible();
 await expect(page.locator('[data-marine-choice]:disabled')).toHaveCount(2);
 await page.locator('.marineBackNext').click();await expect(page.locator('#marineBreathQuizNext')).toBeVisible();
 const bad=await page.evaluate(()=>{let n=0;for(let i=0;i<3000;i++){const p=marinePlanNext('breath');if(p.answer!==(marineAirNext.includes(p.id)?0:1)||[6,7,23].includes(p.id))n++}return n});expect(bad).toBe(0);
});

test('marin : six habitats, cinq aliments, ressources locales et explications',async({page})=>{
 await open(page);await install(page,zip([['marin_habitat_rochers.png',png()],['marin_aliment_crustaces.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineHabitatsNext').click();await expect(page.locator('[data-marine-env]')).toHaveCount(6);
 await expect(page.locator('[data-graphic-resolved="marin_habitat_rochers"]')).toBeVisible();
 await page.locator('[data-marine-env="0"]').click();await expect(page.locator('[data-marine-env-animal]')).toHaveCount(3);
 await page.locator('.marineBackNext').click();await page.locator('.marineBackNext').click();await page.locator('#marineFoodNext').click();await expect(page.locator('[data-marine-env]')).toHaveCount(5);
 await expect(page.locator('[data-graphic-resolved="marin_aliment_crustaces"]')).toBeVisible();
 await page.locator('#marineEnvPlayNext').click();await expect(page.locator('[data-marine-env-choice]')).toHaveCount(3);
 await page.evaluate(()=>marineEnvironmentGameNext('food',{fact:marineFoodFactsNext[3],choices:[marineFoodsNext[0],marineFoodsNext[1],marineFoodsNext[2]],answer:1}));
 await page.locator('[data-marine-env-choice="0"]').click();await expect(page.locator('#marineEnvAnotherNext')).toBeHidden();
 await page.locator('[data-marine-env-choice="1"]').click();await expect(page.locator('#marineEnvFeedbackNext')).toContainText('Bravo');await expect(page.locator('#marineEnvAnotherNext')).toBeVisible();
 await expect(page.locator('[data-marine-env-choice]:disabled')).toHaveCount(3);
 await page.locator('.marineBackNext').click();await expect(page.locator('#marineEnvPlayNext')).toBeVisible();
});
test('marin : plans habitats et aliments valides et registre graphique concordant',async({page})=>{
 await open(page);const result=await page.evaluate(()=>{let bad=0;const covered={food:new Set(),habitat:new Set()};for(const mode of ['food','habitat'])for(let i=0;i<3000;i++){const p=marineEnvironmentPlanNext(mode);covered[mode].add(p.fact[0]);if(p.choices[p.answer]?.id!==p.fact[1]||new Set(p.choices.map(x=>x.id)).size!==3)bad++}return {bad,food:covered.food.size,habitat:covered.habitat.size,slots:GraphicBridge.aliases.marin}});
 const declared=JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots;
 expect(result.bad).toBe(0);expect(result.food).toBe(9);expect(result.habitat).toBe(8);expect(result.slots).toEqual(declared);
});

test('marin Méditerranée : huit fiches, fichier exact du loup et jeu de reconnaissance',async({page})=>{
 await open(page);await install(page,zip([['marin_loup_mer.png',png()],['marin_dorade.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineMediterraneanNext').click();await expect(page.locator('[data-marine-med]')).toHaveCount(8);
 await expect(page.locator('[data-marine-med="7"] [data-graphic-resolved="marin_loup_mer"]')).toBeVisible();
 await page.locator('[data-marine-med="0"]').click();await expect(page.locator('#marineLearnNext h2')).toHaveText('Dorade royale');await expect(page.locator('[data-graphic-resolved="marin_dorade"]')).toBeVisible();
 await page.locator('#marineMedAnotherNext').click();await expect(page.locator('#marineLearnNext h2')).toHaveText('Sar commun');
 await page.locator('.marineBackNext').click();await page.locator('#marineMedQuizNext').click();await expect(page.locator('[data-marine-new-choice]')).toHaveCount(3);
 await page.evaluate(()=>marineMedGameNext({target:7,choices:[0,7,3],answer:1}));await page.locator('[data-marine-new-choice="0"]').click();await expect(page.locator('#marineNewAnotherNext')).toBeHidden();await page.locator('[data-marine-new-choice="1"]').click();await expect(page.locator('#marineNewFeedbackNext')).toContainText('Bravo');await expect(page.locator('#marineNewAnotherNext')).toBeVisible();
});
test('marin bébés : quinze associations, trois pages, deux images et quiz',async({page})=>{
 await open(page);await install(page,zip([['marin_poulpe_adulte.png',png()],['marin_bebe_poulpe.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineBabiesNext').click();await page.locator('#marineBabyBookNext').click();
 await expect(page.locator('[data-marine-baby]')).toHaveCount(5);await expect(page.locator('#marineBabyPrevNext')).toBeDisabled();
 await page.locator('[data-marine-baby="0"]').click();await expect(page.locator('[data-graphic-resolved="marin_poulpe_adulte"]')).toBeVisible();await expect(page.locator('[data-graphic-resolved="marin_bebe_poulpe"]')).toBeVisible();
 await page.locator('.marineBackNext').click();await page.locator('#marineBabyPageNext').click();await expect(page.locator('[data-marine-baby="5"]')).toBeVisible();await page.locator('#marineBabyPageNext').click();await expect(page.locator('[data-marine-baby="14"]')).toBeVisible();await expect(page.locator('#marineBabyPageNext')).toBeDisabled();
 await page.locator('.marineBackNext').click();await page.locator('#marineBabyQuizNext').click();await page.evaluate(()=>marineBabyGameNext({target:0,choices:[1,0,2],answer:1}));
 await page.locator('[data-marine-new-choice="1"]').click();await expect(page.locator('#marineNewFeedbackNext')).toContainText('œufs');await expect(page.locator('[data-marine-new-choice]:disabled')).toHaveCount(3);
});
test('marin croissance : trois cycles, ordre exact, recommencer et plans valides',async({page})=>{
 await open(page);await page.evaluate(()=>marineBabyMenuNext());await page.locator('#marineBirthNext').click();await expect(page.locator('[data-marine-growth]')).toHaveCount(3);
 for(let i=0;i<3;i++){await page.locator('[data-marine-growth="'+i+'"]').click();await page.locator('[data-marine-stage="2"]').click();await expect(page.locator('#marineGrowthProgressNext')).toHaveText('0 / 3');for(let s=0;s<3;s++)await page.locator('[data-marine-stage="'+s+'"]').click();await expect(page.locator('#marineGrowthProgressNext')).toHaveText('3 / 3');await expect(page.locator('#marineGrowthLineNext span')).toHaveCount(3);await page.locator('#marineGrowthRestartNext').click();await expect(page.locator('#marineGrowthProgressNext')).toHaveText('0 / 3');await page.locator('.marineBackNext').click()}
 const v=await page.evaluate(()=>{let bad=0;const m=new Set(),b=new Set();for(let i=0;i<3000;i++)for(const [p,set] of [[marineMedPlanNext(),m],[marineBabyPlanNext(),b]]){set.add(p.target);if(p.choices[p.answer]!==p.target||new Set(p.choices).size!==3)bad++}return {bad,med:m.size,babies:b.size,slots:GraphicBridge.aliases.marin}});
 expect(v.bad).toBe(0);expect(v.med).toBe(8);expect(v.babies).toBe(15);expect(v.slots).toEqual(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots);
});

test('marin comptage : quinze tableaux, quantités 1–10, zones et anti-recomptage',async({page})=>{
 await open(page);await page.evaluate(()=>levels33());await expect(page.locator('[data-marine-count-level]')).toHaveCount(15);
 await page.locator('[data-marine-count-level="0"]').click();await expect(page.locator('[data-marine-quantity]')).toHaveCount(10);
 await page.locator('[data-marine-quantity="10"]').click();await expect(page.locator('#marineCountScoreNext')).toHaveText('0 / 10');
 await page.evaluate(()=>marineCountGameNext(0,10,{level:0,n:10,target:groups33[0][0],zones:[Array.from({length:5},(_,uid)=>({uid,id:groups33[0][0]})).concat([{uid:10,id:groups33[0][1]}]),Array.from({length:5},(_,i)=>({uid:i+5,id:groups33[0][0]}))]}));
 await page.locator('[data-marine-token="10"]').click();await expect(page.locator('#marineCountScoreNext')).toHaveText('0 / 10');
 await page.locator('[data-marine-token="0"]').click();await expect(page.locator('#marineCountScoreNext')).toHaveText('1 / 10');
 await page.locator('#marineZoneNextNext').click();await page.locator('#marineZonePrevNext').click();await expect(page.locator('[data-marine-token="0"]')).toBeDisabled();
 for(let i=1;i<5;i++)await page.locator('[data-marine-token="'+i+'"]').click();
 await page.locator('#marineCountHelpNext').click();await expect(page.locator('#marineZoneNumberNext')).toHaveText('Zone 2 / 2');await expect(page.locator('.marineHintNext')).toHaveCount(1);
 for(let i=5;i<10;i++)await page.locator('[data-marine-token="'+i+'"]').click();
 await expect(page.locator('#marineCountScoreNext')).toHaveText('10 / 10');await expect(page.locator('#marineCountFinishNext')).toBeVisible();await expect(page.locator('#marineCountMoreNext')).toBeDisabled();
 await page.locator('#marineCountOtherNext').click();await page.locator('#marineClassicCountNext').click();await expect(page.locator('#levels33 button')).toHaveCount(15);
});
test('marin décors : quinze fonds, pagination et raccordement local',async({page})=>{
 await open(page);await install(page,zip([['marin_decor_rochers.png',png()],['marin_decor_port_sete.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineDecorNext').click();await expect(page.locator('[data-marine-decor]')).toHaveCount(5);
 await page.locator('[data-marine-decor="2"]').click();await expect(page.locator('#marineDecorViewNext')).toHaveAttribute('data-graphic-resolved','marin_decor_rochers');
 await page.locator('.marineBackNext').click();await page.locator('#marineDecorPageNext').click();await page.locator('#marineDecorPageNext').click();await expect(page.locator('[data-marine-decor="14"]')).toBeVisible();
 await page.locator('[data-marine-decor="10"]').click();await expect(page.locator('#marineDecorViewNext')).toHaveAttribute('data-graphic-resolved','marin_decor_port_sete');
});
test('marin camouflage : six cachettes, indice, découverte et changement animal',async({page})=>{
 await open(page);await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineCamouflageNext').click();await expect(page.locator('[data-marine-camo-level]')).toHaveCount(3);
 await page.evaluate(()=>marineCamouflageGameNext(0,{level:0,position:4}));await expect(page.locator('[data-marine-hide]')).toHaveCount(6);
 await page.locator('[data-marine-hide="0"]').click();await expect(page.locator('#marineCamoFinishNext')).toBeHidden();
 await page.locator('#marineCamoHintNext').click();await expect(page.locator('[data-marine-hide="4"]')).toHaveClass(/marineHintNext/);
 await page.locator('[data-marine-hide="4"]').click();await expect(page.locator('#marineCamoFinishNext')).toBeVisible();await expect(page.locator('#marineCamoFeedbackNext')).toContainText('texture');await expect(page.locator('[data-marine-hide]:disabled')).toHaveCount(6);
 await page.locator('#marineCamoAnotherNext').click();await expect(page.locator('#marineLearnNext h2')).toContainText('seiche');await expect(page.locator('#marineCamoFinishNext')).toBeHidden();
});
test('marin : 9000 plans de comptage et camouflage et registre des décors',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,total=0,camo=0;for(let l=0;l<15;l++)for(let n=1;n<=10;n++)for(let k=0;k<40;k++){const p=marineCountPlanNext(l,n),all=p.zones.flat();total++;if(all.filter(v=>v.id===p.target).length!==n||new Set(all.map(v=>v.uid)).size!==all.length||new Set(all.map(v=>v.id)).size<3||p.zones.some(z=>z.length>10)||all.some(v=>!groups33[l].includes(v.id)))bad++}for(let l=0;l<3;l++)for(let k=0;k<1000;k++){const p=marineCamouflagePlanNext(l);camo++;if(p.position<0||p.position>5)bad++}return {bad,total,camo,decors:marineDecorDataNext.length,slots:GraphicBridge.aliases.marin}});
 expect(r.bad).toBe(0);expect(r.total).toBe(6000);expect(r.camo).toBe(3000);expect(r.decors).toBe(15);expect(r.slots).toEqual(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots);
});

test('marin nettoyage : nature préservée, déchets dangereux signalés, fond propre',async({page})=>{
 await open(page);await install(page,zip([['marin_bouteille_plastique.png',png()],['marin_decor_fond_propre.png',png()],['marin_decor_fond_pollue.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineProtectNext').click();await page.locator('#marineCleanNext').click();await expect(page.locator('[data-marine-clean-level]')).toHaveCount(3);
 await page.evaluate(()=>marineCleanGameNext(4,{n:4,items:[{kind:'waste',id:3,uid:0},{kind:'waste',id:0,uid:1},{kind:'waste',id:12,uid:2},{kind:'waste',id:5,uid:3},{kind:'nature',id:0,uid:4},{kind:'nature',id:4,uid:5},{kind:'nature',id:5,uid:6}]}));
 await expect(page.locator('#marineCleanBoardNext')).toHaveAttribute('data-graphic-resolved','marin_decor_fond_pollue');
 await expect(page.locator('[data-marine-clean-uid="1"] [data-graphic-resolved="marin_bouteille_plastique"]')).toBeVisible();
 await page.locator('[data-marine-clean-uid="4"]').click();await expect(page.locator('#marineCleanCollectNext')).toBeDisabled();await expect(page.locator('#marineCleanScoreNext')).toHaveText('0 / 4');
 await page.locator('[data-marine-clean-uid="0"]').click();await page.locator('#marineCleanCollectNext').click();await expect(page.locator('#marineCleanFeedbackNext')).toContainText('Préviens un adulte');await expect(page.locator('#marineCleanScoreNext')).toHaveText('0 / 4');
 await page.locator('#marineCleanSignalNext').click();await expect(page.locator('#marineCleanScoreNext')).toHaveText('1 / 4');await expect(page.locator('[data-marine-clean-uid="0"]')).toHaveCount(0);
 await page.locator('[data-marine-clean-uid="1"]').click();await page.locator('#marineCleanCollectNext').click();
 await page.locator('[data-marine-clean-uid="2"]').click();await page.locator('#marineCleanSignalNext').click();
 await page.locator('[data-marine-clean-uid="3"]').click();await page.locator('#marineCleanSignalNext').click();
 await expect(page.locator('#marineCleanScoreNext')).toHaveText('4 / 4');await expect(page.locator('[data-marine-clean-kind="nature"]')).toHaveCount(3);await expect(page.locator('[data-marine-clean-kind="waste"]')).toHaveCount(0);await expect(page.locator('#marineCleanFinishNext')).toBeVisible();await expect(page.locator('#marineCleanBoardNext')).toHaveAttribute('data-graphic-resolved','marin_decor_fond_propre');
});
test('marin tri : quinze objets, quatre destinations, aucune double validation',async({page})=>{
 await open(page);await install(page,zip([['marin_bac_jaune.png',png()]]),'marin');
 await page.evaluate(()=>marineProtectMenuNext());await page.locator('#marineSortNext').click();await page.locator('#marineSortFullNext').click();await expect(page.locator('[data-marine-bin]')).toHaveCount(4);await expect(page.locator('[data-graphic-resolved="marin_bac_jaune"]')).toBeVisible();
 await page.evaluate(()=>marineSortGameNext(15,Array.from({length:15},(_,i)=>i)));
 const expected=await page.evaluate(()=>marineWasteNext.map(d=>d[3]));
 for(let i=0;i<15;i++){if(i===0){await page.locator('[data-marine-bin="gris"]').click();await expect(page.locator('#marineSortScoreNext')).toHaveText('0 / 15')}
 await page.locator('[data-marine-bin="'+expected[i]+'"]').click();await expect(page.locator('#marineSortScoreNext')).toHaveText((i+1)+' / 15');await expect(page.locator('[data-marine-bin]:disabled')).toHaveCount(4);if(i<14)await page.locator('#marineSortAnotherNext').click()}
 await expect(page.locator('#marineSortReplayNext')).toBeVisible();await page.locator('#marineSortReplayNext').click();await expect(page.locator('#marineSortScoreNext')).toHaveText('0 / 15');
});
test('marin écogestes : cinq situations, sécurité et explications',async({page})=>{
 await open(page);await page.evaluate(()=>marineProtectMenuNext());await page.locator('#marineGoodGesturesNext').click();
 const expected=await page.evaluate(()=>marineGesturesNext.map(d=>d[2]));
 for(let i=0;i<5;i++){await page.locator('[data-marine-gesture="'+(1-expected[i])+'"]').click();await expect(page.locator('#marineGestureAnotherNext')).toBeHidden();await page.locator('[data-marine-gesture="'+expected[i]+'"]').click();await expect(page.locator('#marineGestureFeedbackNext')).toContainText('Bravo');await page.locator('#marineGestureAnotherNext').click()}
 await expect(page.locator('#marineCleanNext')).toBeVisible();
});
test('marin protection : dix mille plans valides et registre des ressources',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,clean=0,sort=0;for(let k=0;k<2000;k++){for(const n of [4,6,8]){const p=marineCleanPlanNext(n),w=p.items.filter(v=>v.kind==='waste');clean++;if(w.length!==n||p.items.length!==n+3||new Set(p.items.map(v=>v.uid)).size!==n+3||new Set(w.map(v=>v.id)).size!==n||!w.some(v=>marineWasteNext[v.id][4])||!w.some(v=>!marineWasteNext[v.id][4]))bad++}for(const n of [6,15]){const p=marineSortPlanNext(n);sort++;if(p.length!==n||new Set(p).size!==n||new Set(p.map(i=>marineWasteNext[i][3])).size!==4)bad++}}return {bad,clean,sort,slots:GraphicBridge.aliases.marin}});
 expect(r.bad).toBe(0);expect(r.clean).toBe(6000);expect(r.sort).toBe(4000);expect(r.slots).toEqual(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots);
});

test('marin pêche : treize équipements, menu et illustrations locales',async({page})=>{
 await open(page);await install(page,zip([['marin_gilet_sauvetage.png',png()],['marin_menu_peche_papa.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineFishingNext').click();await expect(page.locator('[data-graphic-resolved="marin_menu_peche_papa"]')).toBeVisible();
 await page.locator('#marineGearNext').click();await expect(page.locator('[data-marine-gear]')).toHaveCount(5);
 await page.locator('[data-marine-gear="1"]').click();await expect(page.locator('[data-graphic-resolved="marin_gilet_sauvetage"]')).toBeVisible();
 await page.locator('.marineBackNext').click();await page.locator('#marineGearPageNext').click();await expect(page.locator('[data-marine-gear]')).toHaveCount(5);await page.locator('#marineGearPageNext').click();await expect(page.locator('[data-marine-gear]')).toHaveCount(3);await expect(page.locator('#marineGearPageNext')).toBeDisabled();
});
test('marin pêche : sécurité et journée de six étapes',async({page})=>{
 await open(page);await page.evaluate(()=>marineFishingMenuNext());await page.locator('#marineFishingSafetyNext').click();
 const expected=await page.evaluate(()=>marineFishingSafetyNext.map(d=>d[2]));
 for(let i=0;i<4;i++){await page.locator('[data-marine-fish-safe="'+(expected[i]===0?1:0)+'"]').click();await expect(page.locator('#marineFishSafeNext')).toBeHidden();await page.locator('[data-marine-fish-safe="'+expected[i]+'"]').click();await expect(page.locator('#marineFishSafeFeedbackNext')).toContainText('Bravo');await page.locator('#marineFishSafeNext').click()}
 await page.locator('#marineFishingDayNext').click();await page.locator('#marineFishStoryNext').click();await expect(page.locator('#marineFishStoryPrevNext')).toBeDisabled();for(let i=0;i<6;i++)await page.locator('#marineFishStoryMoreNext').click();
 await page.locator('#marineFishOrderNext').click();await page.locator('[data-marine-fish-step="5"]').click();await expect(page.locator('#marineFishOrderScoreNext')).toHaveText('0 / 6');
 for(let i=0;i<6;i++)await page.locator('[data-marine-fish-step="'+i+'"]').click();await expect(page.locator('#marineFishOrderScoreNext')).toHaveText('6 / 6');await expect(page.locator('#marineFishOrderLineNext span')).toHaveCount(6);
});
test('marin pêche : panier réversible, quantité exacte, validation unique',async({page})=>{
 await open(page);await page.evaluate(()=>marineFishingMenuNext());await page.locator('#marineFishingBasketNext').click();await expect(page.locator('[data-marine-basket-n]')).toHaveCount(3);
 await page.evaluate(()=>marineFishingBasketGameNext(3,{n:3,target:0,items:[{id:0,uid:0},{id:1,uid:1},{id:0,uid:2},{id:0,uid:3},{id:2,uid:4},{id:3,uid:5}]}));
 await page.locator('[data-marine-basket-uid="1"]').click();await expect(page.locator('#marineFishBasketScoreNext')).toHaveText('0 / 3');
 await page.locator('[data-marine-basket-uid="0"]').click();await expect(page.locator('#marineFishBasketScoreNext')).toHaveText('1 / 3');await page.locator('[data-marine-basket-uid="0"]').click();await expect(page.locator('#marineFishBasketScoreNext')).toHaveText('0 / 3');
 for(const i of [0,2,3])await page.locator('[data-marine-basket-uid="'+i+'"]').click();
 await expect(page.locator('#marineFishBasketDoneNext')).toBeEnabled();await page.locator('#marineFishBasketDoneNext').click();await expect(page.locator('#marineFishBasketFeedbackNext')).toContainText('Bravo');await expect(page.locator('[data-marine-basket-uid]:disabled')).toHaveCount(6);
 await page.locator('#marineFishBasketReplayNext').click();await expect(page.locator('#marineFishBasketScoreNext')).toHaveText('0 / 3');
});
test('marin pêche : 8000 plans valides et registre des équipements',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,baskets=0,orders=0;for(let k=0;k<2000;k++){const a=marineFishingOrderPlanNext();orders++;if(a.length!==6||new Set(a).size!==6||a.some(i=>i<0||i>5))bad++;for(const n of [2,3,5]){const p=marineFishingBasketPlanNext(n);baskets++;if(p.items.filter(v=>v.id===p.target).length!==n||new Set(p.items.map(v=>v.uid)).size!==n+3||p.items.some(v=>marineMedNext[v.id][0]==='langouste'))bad++}}return {bad,baskets,orders,slots:GraphicBridge.aliases.marin}});
 expect(r.bad).toBe(0);expect(r.baskets).toBe(6000);expect(r.orders).toBe(2000);expect(r.slots).toEqual(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots);
});

test('marin photo : sept groupes, 48 découvertes, sélection et sauvegarde sans doublon',async({page})=>{
 await open(page);await install(page,zip([['marin_carnet_exploration.png',png()],['marin_appareil_photo_etanche.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await page.locator('#marineDiscoveryNext').click();await expect(page.locator('#marineDiscoveryCountNext')).toHaveText('0 / 48');
 await expect(page.locator('[data-graphic-resolved="marin_carnet_exploration"]').first()).toBeVisible();await page.locator('#marinePhotoNext').click();await expect(page.locator('[data-marine-photo-scene]')).toHaveCount(7);
 await page.evaluate(()=>marinePhotoGameNext(0,{scene:0,target:'adult_2',items:marinePhotoScenesNext[0][2]}));
 await expect(page.locator('#marineShutterNext')).toBeDisabled();await page.locator('[data-marine-photo-key="adult_4"]').click();await page.locator('#marineShutterNext').click();await expect(page.locator('#marinePhotoResultNext')).toBeHidden();
 await page.locator('[data-marine-photo-key="adult_2"]').click();await page.locator('#marineShutterNext').click();await expect(page.locator('#marinePhotoResultNext')).toBeVisible();await expect(page.locator('#marinePhotoFeedbackNext')).toContainText('nouvelle découverte');
 await expect(page.locator('#marineShutterNext')).toBeDisabled();await page.locator('#marinePhotoAlbumNext').click();await expect(page.locator('[data-marine-album-key="adult_2"]')).toBeEnabled();await expect(page.locator('[data-marine-album-key="adult_0"]')).toBeDisabled();
 await page.locator('[data-marine-album-key="adult_2"]').click();await expect(page.locator('#marineAlbumSayNext')).toBeVisible();
 await page.evaluate(()=>marinePhotoGameNext(0,{scene:0,target:'adult_2',items:marinePhotoScenesNext[0][2]}));await page.locator('[data-marine-photo-key="adult_2"]').click();await page.locator('#marineShutterNext').click();await expect(page.locator('#marinePhotoFeedbackNext')).toContainText('déjà');
 await page.reload();await page.evaluate(()=>marineDiscoveryMenuNext());await expect(page.locator('#marineDiscoveryCountNext')).toHaveText('1 / 48');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem(marineDiscoveryKeyNext)))).toEqual(['adult_2']);
});
test('marin carnet : catégories, pagination et données invalides filtrées',async({page})=>{
 await open(page);await page.evaluate(()=>{localStorage.setItem(marineDiscoveryKeyNext,JSON.stringify(['baby_14','med_7','unknown','adult_0','adult_0',5,'__proto__']));marineAlbumNext('baby',2)});
 await expect(page.locator('[data-marine-album-key="baby_14"]')).toBeEnabled();await expect(page.locator('#marineAlbumMoreNext')).toBeDisabled();await page.locator('[data-marine-album-tab="med"]').click();await expect(page.locator('#marineAlbumPrevNext')).toBeDisabled();await page.locator('#marineAlbumMoreNext').click();await expect(page.locator('[data-marine-album-key="med_7"]')).toBeEnabled();
 expect(await page.evaluate(()=>marineDiscoveryReadNext().size)).toBe(3);expect(await page.evaluate(()=>marineDiscoverySaveNext('unknown'))).toEqual({ok:false,added:false});
 await page.evaluate(()=>marineDiscoveryMenuNext());await expect(page.locator('#marineDiscoveryCountNext')).toHaveText('3 / 48');
});
test('marin photo : 7000 plans valides, priorité aux découvertes et registre',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,total=0;const covered=marinePhotoScenesNext.flatMap(s=>s[2]);if(covered.length!==marinePhotoCatalogueNext.length||new Set(covered).size!==covered.length||covered.some(k=>!Object.hasOwn(marinePhotoByKeyNext,k)))bad++;for(let scene=0;scene<7;scene++)for(let k=0;k<1000;k++){const keys=marinePhotoScenesNext[scene][2],found=shuffle(keys).slice(0,k%(keys.length+1)),p=marinePhotoPlanNext(scene,found);total++;if(p.items.length!==keys.length||new Set(p.items).size!==keys.length||!p.items.includes(p.target)||p.items.some(v=>!keys.includes(v))||(found.length<keys.length&&found.includes(p.target)))bad++}return {bad,total,entries:covered.length,slots:GraphicBridge.aliases.marin}});
 expect(r.bad).toBe(0);expect(r.total).toBe(7000);expect(r.entries).toBe(48);expect(r.slots).toEqual(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots);
});
test('marin carnet : stockage bloqué, sauvegarde limitée à la session',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('stockage bloqué')};try{return {result:marineDiscoverySaveNext('adult_1'),session:marineDiscoverySessionNext.has('adult_1'),flag:marineDiscoveryStorageOkNext}}finally{Storage.prototype.setItem=original}});expect(r).toEqual({result:{ok:false,added:true},session:true,flag:false});
});

test('audit marin : menus illustrés, noms exacts et ressources mutualisées',async({page})=>{
 await open(page);await install(page,zip([['marin_etoile_mer.png',png()],['marin_menu_bebes.png',png()],['marin_krill.png',png()],['marin_decor_rochers.png',png()]]),'marin');
 await page.evaluate(()=>marineLearnMenuNext());await expect(page.locator('#marineBabiesNext [data-graphic-resolved="marin_menu_bebes"]')).toBeVisible();
 await page.evaluate(()=>marineGroupDetailNext(6));await expect(page.locator('[data-graphic-resolved="marin_etoile_mer"]')).toBeVisible();
 await page.evaluate(()=>marineEnvironmentBookNext('food'));await expect(page.locator('[data-graphic-resolved="marin_krill"]')).toBeVisible();await page.locator('#marineSupplementNext').click();await expect(page.locator('[data-marine-supplement]')).toHaveCount(7);
 await page.evaluate(()=>marineDiscoveryMenuNext());await page.locator('#marineObservationNext').click();await expect(page.locator('[data-marine-observe]')).toHaveCount(5);
 const actual=await page.evaluate(()=>GraphicBridge.aliases.marin);const declared=JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='marin').slots;expect(actual).toEqual(declared);
});
test('audit marin : tous les menus, retours contextuels et ergonomie portrait/paysage',async({page})=>{
 await open(page);
 for(const viewport of [{width:800,height:450},{width:390,height:844}]){
  await page.setViewportSize(viewport);await page.evaluate(()=>marineLearnMenuNext());
  for(const id of ['marineFamiliesNext','marineBreathingNext','marineHabitatsNext','marineFoodNext','marineMediterraneanNext','marineBabiesNext','marineDecorNext','marineCamouflageNext','marineProtectNext','marineFishingNext','marineDiscoveryNext','marineShapesNext','marineMotionNext']){
   await page.locator('#'+id).click();await expect(page.locator('.marineBackNext')).toBeVisible();const layout=await page.locator('#marineLearnNext').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,buttons:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled).length,broken:[...el.querySelectorAll('img')].filter(x=>x.complete&&x.naturalWidth===0).length}));expect(layout.scroll,id).toBeLessThanOrEqual(layout.width+2);expect(layout.buttons).toBeGreaterThan(0);expect(layout.broken).toBe(0);
   await page.locator('.marineBackNext').click();await expect(page.locator('#'+id)).toBeVisible();
  }
 }
});
test('audit marin : carnet et illustrations locales hors connexion après rechargement',async({page,context})=>{
 await open(page);await install(page,zip([['marin_poulpe_adulte.png',png()],['marin_bebe_poulpe.png',png()],['marin_decor_rochers.png',png()]]),'marin');await page.evaluate(()=>{marineDiscoverySaveNext('adult_0');marineDiscoverySaveNext('baby_0')});
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);await page.evaluate(()=>marineAlbumNext('adult',0));
 await expect(page.locator('[data-marine-album-key="adult_0"] [data-graphic-resolved="marin_poulpe_adulte"]')).toBeVisible();await page.locator('[data-marine-album-tab="baby"]').click();await expect(page.locator('[data-marine-album-key="baby_0"] [data-graphic-resolved="marin_bebe_poulpe"]')).toBeVisible();
 await page.evaluate(()=>marineDecorDetailNext(2));await expect(page.locator('#marineDecorViewNext')).toHaveAttribute('data-graphic-resolved','marin_decor_rochers');
});

test('audit marin : trois SVG statiques, variantes de mouvement et perle',async({page})=>{
 await open(page);const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="20" fill="#33aaff"/></svg>');
 const entries=['poisson_raye','poisson_rond','poisson_long'].map(k=>['marin_'+k+'.svg',svg]).concat(['perle','poulpe_propulsion','coquillage_ouvert','meduse_contractee'].map(k=>['marin_'+k+'.png',png()]));
 expect((await install(page,zip(entries),'marin')).installed).toHaveLength(7);
 await page.evaluate(()=>marineShapeGameNext({target:1,choices:[2,0,1]}));await expect(page.locator('[data-graphic-resolved="marin_poisson_rond"]').first()).toBeVisible();
 await page.locator('[data-marine-new-choice="2"]').click();await expect(page.locator('#marineNewFeedbackNext')).toContainText('Bravo');
 for(let i=0;i<3;i++){await page.evaluate(i=>marineMotionDetailNext(i),i);await page.locator('#marineMotionToggleNext').click();const key=['poulpe_propulsion','meduse_contractee','coquillage_ouvert'][i];await expect(page.locator('#marineMotionArtNext [data-graphic-resolved="marin_'+key+'"]')).toBeVisible();if(i===2)await expect(page.locator('[data-graphic-resolved="marin_perle"]')).toBeVisible();await page.locator('#marineMotionToggleNext').click();await expect(page.locator('#marineMotionToggleNext')).toHaveText('Observer l’autre état')}
});
test('migration bêta 3 vers bêta 7 : quatre packs, associations, préférences et carnet hors ligne',async({page,context})=>{
 const baseline=path.join(root,'baseline-beta3');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.3');
 const webp=Buffer.from(await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');g.fillStyle='rgba(100,160,50,.5)';g.fillRect(0,0,8,8);const b=await new Promise(ok=>c.toBlob(ok,'image/webp',.85));return Array.from(new Uint8Array(await b.arrayBuffer()))}));
 const packs={commun:[['commun_test.webp',webp],...Array.from({length:31},(_,i)=>['commun_fixture_'+i+'.webp',webp])],ferme:[['ferme_vache_adulte.webp',webp],...Array.from({length:147},(_,i)=>['ferme_fixture_'+i+'.webp',webp])],ecole:[['ecole_forme_rond_rouge.webp',webp],['ecole_lettre_a_majuscule.webp',webp],['ecole_chiffre_20.webp',webp],['ecole_temps_parcours_personnage.webp',webp]],marin:[['marin_poulpe_adulte.webp',webp],['marin_bebe_poulpe.webp',webp],['marin_decor_rochers.webp',webp],['marin_dorade.webp',webp]]};
 for(const [pack,entries] of Object.entries(packs))expect((await install(page,zip(entries),pack)).installed).toHaveLength(entries.length);
 await page.evaluate(async()=>{localStorage.setItem('childName','Profil test');GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_test')});
 const snapshot=async()=>page.evaluate(async()=>({common:(await GraphicLibrary.verifyPack('commun')).verified.sort(),farm:(await GraphicLibrary.verifyPack('ferme')).verified.sort(),school:(await GraphicLibrary.verifyPack('ecole')).verified.sort(),marine:(await GraphicLibrary.verifyPack('marin')).verified.sort(),mapping:GraphicLibrary.mappings(),name:localStorage.getItem('childName'),motion:localStorage.getItem('giulia-reduce-motion-v1')}));
 const before=await snapshot();expect(before.common).toHaveLength(32);expect(before.farm).toHaveLength(148);expect(before.school).toHaveLength(4);expect(before.marine).toHaveLength(4);expect(before.mapping).toHaveLength(1);
 serveRoot=root;await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-rc.4')&&!k.includes('petit-monde-v4.3.0-beta.3')});
 await page.evaluate(()=>{marineDiscoverySaveNext('adult_0');marineDiscoverySaveNext('baby_0')});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);expect(await snapshot()).toEqual(before);
 await page.evaluate(()=>marineAlbumNext('adult',0));await expect(page.locator('[data-marine-album-key="adult_0"] [data-graphic-resolved="marin_poulpe_adulte"]')).toBeVisible();await page.locator('[data-marine-album-tab="baby"]').click();await expect(page.locator('[data-marine-album-key="baby_0"] [data-graphic-resolved="marin_bebe_poulpe"]')).toBeVisible();
 await page.evaluate(()=>marineDecorDetailNext(2));await expect(page.locator('#marineDecorViewNext')).toHaveAttribute('data-graphic-resolved','marin_decor_rochers');
 await page.evaluate(()=>schoolNumberBookNext(20));await expect(page.locator('[data-graphic-resolved="ecole_chiffre_20"]')).toBeVisible();
 await page.evaluate(()=>gallery41(0));await expect(page.locator('[data-discover45="0"] img')).toHaveAttribute('data-graphic-resolved','commun_test');
});

test('maison : entrée depuis accueil, cuisine, véhicules et ressources locales',async({page})=>{
 await open(page);await install(page,zip([['maison_menu_cuisine.png',png()],['maison_decor_cuisine.png',png()],['maison_fouet.png',png()]]),'maison');
 await page.evaluate(()=>home());await page.getByRole('button',{name:'La maison',exact:true}).click();
 await expect(page.locator('#houseVehiclesNext')).toBeVisible();await expect(page.locator('#houseKitchenNext [data-graphic-resolved="maison_menu_cuisine"]')).toBeVisible();await page.locator('#houseKitchenNext').click();
 await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_cuisine');await page.locator('#houseUtensilsNext').click();
 await expect(page.locator('[data-house-item="fouet"] [data-graphic-resolved="maison_fouet"]')).toBeVisible();await page.locator('[data-house-item="fouet"]').click();await expect(page.locator('#houseItemNoteNext')).toContainText('mélanger');await page.locator('#houseItemMoreNext').click();await expect(page.locator('[data-house-item]')).toHaveCount(5);
 await page.locator('.houseBackNext').click();await page.locator('.houseBackNext').click();await page.locator('#houseVehiclesNext').click();await expect(page.locator('#houseRootNext')).toHaveCount(0);
});
test('maison : ingrédients mutualisés, quatre recettes et choix réversibles',async({page})=>{
 await open(page);await install(page,zip([['ferme_pomme.png',png()],['ferme_sac_farine.png',png()]]),'ferme');
 await page.evaluate(()=>houseRecipeMenuNext());await expect(page.locator('[data-house-recipe]')).toHaveCount(4);await page.locator('[data-house-recipe="0"]').click();
 await expect(page.locator('[data-house-ingredient="farine"] [data-graphic-resolved="ferme_sac_farine"]')).toBeVisible();
 await page.evaluate(()=>houseRecipeSelectNext(0,{targets:houseRecipeDataNext[0].ingredients,items:[...houseRecipeDataNext[0].ingredients,'pomme','lait','pain']}));
 await page.locator('[data-house-ingredient="pomme"]').click();await expect(page.locator('#houseRecipeScoreNext')).toHaveText('0 / 6');await page.locator('[data-house-ingredient="farine"]').click();await page.locator('[data-house-ingredient="farine"]').click();await expect(page.locator('#houseRecipeScoreNext')).toHaveText('0 / 6');
 for(const k of ['farine','oeuf','sucre','beurre','chocolat','levure'])await page.locator('[data-house-ingredient="'+k+'"]').click();await expect(page.locator('#houseRecipeBeginNext')).toBeEnabled();await page.locator('#houseRecipeBeginNext').click();
 for(let i=0;i<6;i++)await page.locator('#houseStepNext').click();await expect(page.locator('[data-house-recipe]')).toHaveCount(4);
});
test('maison : 4000 plans de recettes et registre graphique',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,total=0;for(let i=0;i<4;i++)for(let j=0;j<1000;j++){const p=houseRecipePlanNext(i);total++;if(new Set(p.items).size!==p.items.length||p.items.length!==p.targets.length+3||p.targets.some(k=>!p.items.includes(k)||!houseItemByKeyNext[k]))bad++}return {bad,total,slots:GraphicBridge.aliases.maison}});expect(r.bad).toBe(0);expect(r.total).toBe(4000);expect(r.slots).toEqual(Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='maison').slots).filter(([id])=>id!=='coffre_jouets_vide')));
});

test('maison table : trois personnes, douze places, erreurs et images locales',async({page})=>{
 await open(page);await install(page,zip([['maison_assiette.png',png()],['maison_serviette.png',png()]]),'maison');await install(page,zip([['ecole_cuillere.png',png()]]),'ecole');
 await page.evaluate(()=>houseKitchenMenuNext());await page.locator('#houseTableNext').click();await expect(page.locator('[data-house-table-n]')).toHaveCount(3);await page.locator('[data-house-table-n="3"]').click();await expect(page.locator('[data-house-table-slot]')).toHaveCount(12);
 await expect(page.locator('[data-house-table-item="cuillere"] [data-graphic-resolved="ecole_cuillere"]')).toBeVisible();
 await page.locator('[data-house-table-slot="0_assiette"]').click();await expect(page.locator('#houseTableScoreNext')).toHaveText('0 / 12');await page.locator('[data-house-table-item="poele"]').click();await page.locator('[data-house-table-slot="0_assiette"]').click();await expect(page.locator('#houseTableScoreNext')).toHaveText('0 / 12');
 for(let i=0;i<3;i++)for(const k of ['assiette','verre','cuillere','serviette']){await page.locator('[data-house-table-item="'+k+'"]').click();await page.locator('[data-house-table-slot="'+i+'_'+k+'"]').click()}
 await expect(page.locator('#houseTableScoreNext')).toHaveText('12 / 12');await expect(page.locator('[data-house-table-slot]:disabled')).toHaveCount(12);await expect(page.locator('#houseTableReplayNext')).toBeVisible();await page.locator('#houseTableReplayNext').click();await expect(page.locator('#houseTableScoreNext')).toHaveText('0 / 12');
});
test('maison vaisselle : quatre objets, ordre laver rincer sécher, reprise',async({page})=>{
 await open(page);await install(page,zip([['maison_eponge.png',png()],['maison_gobelet.png',png()],['maison_chiffon.png',png()]]),'maison');
 await page.evaluate(()=>houseKitchenMenuNext());await page.locator('#houseWashNext').click();await expect(page.locator('[data-house-wash-item]')).toHaveCount(4);await expect(page.locator('[data-house-wash-action="wash"] [data-graphic-resolved="maison_eponge"]')).toBeVisible();
 await expect(page.locator('[data-house-wash-action="wash"]')).toBeDisabled();await page.locator('[data-house-wash-item="assiette"]').click();await page.locator('[data-house-wash-action="dry"]').click();await expect(page.locator('#houseWashFeedbackNext')).toContainText('Laver');await expect(page.locator('#houseWashScoreNext')).toHaveText('0 / 4');
 for(const k of ['assiette','verre','saladier','cuillere']){await page.locator('[data-house-wash-item="'+k+'"]').click();for(const a of ['wash','rinse','dry'])await page.locator('[data-house-wash-action="'+a+'"]').click();await expect(page.locator('[data-house-wash-item="'+k+'"]')).toBeDisabled()}
 await expect(page.locator('#houseWashScoreNext')).toHaveText('4 / 4');await expect(page.locator('#houseWashReplayNext')).toBeVisible();await page.locator('#houseWashReplayNext').click();await expect(page.locator('#houseWashScoreNext')).toHaveText('0 / 4');
});
test('maison pesée : trois ingrédients, tare, ajouts et retraits, poids exact',async({page})=>{
 await open(page);await install(page,zip([['ecole_balance.png',png()]]),'ecole');
 await page.evaluate(()=>houseKitchenMenuNext());await page.locator('#houseWeighNext').click();await expect(page.locator('[data-house-weigh-ingredient]')).toHaveCount(3);await expect(page.locator('[data-house-weigh-target]')).toHaveCount(5);await page.locator('[data-house-weigh-ingredient="sucre"]').click();await page.locator('[data-house-weigh-target="150"]').click();await expect(page.locator('#houseRootNext h2')).toContainText('sucre');await expect(page.locator('[data-graphic-resolved="ecole_balance"]')).toBeVisible();
 await expect(page.locator('#houseWeighDisplayNext')).toHaveText('100 g');await expect(page.locator('#houseWeighAddNext')).toBeDisabled();await page.locator('#houseWeighTareNext').click();await expect(page.locator('#houseWeighDisplayNext')).toHaveText('0 g');await expect(page.locator('#houseWeighRemoveNext')).toBeDisabled();
 await page.locator('#houseWeighCheckNext').click();await expect(page.locator('#houseWeighFeedbackNext')).toContainText('Ajoute');for(let i=0;i<4;i++)await page.locator('#houseWeighAddNext').click();await expect(page.locator('#houseWeighDisplayNext')).toHaveText('200 g');await page.locator('#houseWeighCheckNext').click();await expect(page.locator('#houseWeighFeedbackNext')).toContainText('Enlève');await page.locator('#houseWeighRemoveNext').click();await page.locator('#houseWeighCheckNext').click();await expect(page.locator('#houseWeighDisplayNext')).toHaveText('150 g');await expect(page.locator('#houseWeighReplayNext')).toBeVisible();await expect(page.locator('#houseWeighAddNext')).toBeDisabled();
});
test('maison courses : liste, choix réversible, retour panier, caisse et jetons',async({page})=>{
 await open(page);await install(page,zip([['maison_menu_courses.png',png()],['maison_decor_caisse.png',png()],['maison_caisse_enregistreuse.png',png()],['maison_panier_courses_plein.png',png()]]),'maison');
 await page.evaluate(()=>houseMenuNext());await page.locator('#houseShopNext').click();await expect(page.locator('[data-house-shop-n]')).toHaveCount(2);
 await page.evaluate(()=>houseShopGameNext(3,{n:3,targets:['pomme','yaourt','lait'],items:['pomme','yaourt','lait','pain','sucre','chocolat']}));
 await page.locator('[data-house-shop-item="pain"]').click();await expect(page.locator('#houseShopScoreNext')).toHaveText('0 / 3');await page.locator('[data-house-shop-item="pomme"]').click();await page.locator('[data-house-shop-item="pomme"]').click();await expect(page.locator('#houseShopScoreNext')).toHaveText('0 / 3');
 for(const k of ['pomme','yaourt','lait'])await page.locator('[data-house-shop-item="'+k+'"]').click();await expect(page.locator('#houseShopBasketNext [data-graphic-resolved="maison_panier_courses_plein"]')).toBeVisible();await page.locator('#houseShopCheckoutNext').click();await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_caisse');
 await page.locator('.houseBackNext').click();await expect(page.locator('#houseShopScoreNext')).toHaveText('3 / 3');await page.locator('#houseShopCheckoutNext').click();await expect(page.locator('#housePayAddNext')).toBeDisabled();
 for(const k of ['pomme','yaourt','lait'])await page.locator('[data-house-scan="'+k+'"]').click();await expect(page.locator('#houseScanScoreNext')).toHaveText('3 / 3 produits');await expect(page.locator('[data-house-scan]:disabled')).toHaveCount(3);
 await page.locator('#housePayCheckNext').click();await expect(page.locator('#housePayFeedbackNext')).toContainText('manque');for(let i=0;i<4;i++)await page.locator('#housePayAddNext').click();await page.locator('#housePayCheckNext').click();await expect(page.locator('#housePayFeedbackNext')).toContainText('trop');await page.locator('#housePayRemoveNext').click();await page.locator('#housePayCheckNext').click();await expect(page.locator('#housePayFinishNext')).toBeVisible();await expect(page.locator('#housePayAddNext')).toBeDisabled();
});
test('maison lot 2 : 10000 plans valides et registre des ressources',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,table=0,shop=0;for(let i=0;i<2000;i++){for(const n of [1,2,3]){const p=houseTablePlanNext(n);table++;if(p.places.length!==n||p.places.some(v=>v.items.length!==4||new Set(v.items).size!==4)||new Set(p.choices).size!==6)bad++}for(const n of [3,5]){const p=houseShopPlanNext(n);shop++;if(p.targets.length!==n||new Set(p.items).size!==n+3||p.targets.some(k=>!p.items.includes(k)||!houseItemByKeyNext[k]))bad++}}return {bad,table,shop,slots:GraphicBridge.aliases.maison}});expect(r.bad).toBe(0);expect(r.table).toBe(6000);expect(r.shop).toBe(4000);expect(r.slots).toEqual(Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='maison').slots).filter(([id])=>id!=='coffre_jouets_vide')));
});

test('maison bébé : imagier, images locales, cinq bons gestes',async({page})=>{
 await open(page);await install(page,zip([['maison_menu_bebe.png',png()],['maison_decor_chambre_bebe.png',png()],['maison_bebe_eveille.png',png()]]),'maison');
 await page.evaluate(()=>houseMenuNext());await page.locator('#houseBabyNext').click();await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_chambre_bebe');await page.locator('#houseCareBookNext').click();await expect(page.locator('[data-house-care-art]')).toHaveCount(6);await expect(page.locator('[data-house-care-art="bebe_eveille"] [data-graphic-resolved="maison_bebe_eveille"]')).toBeVisible();await page.locator('[data-house-care-art="bebe_eveille"]').click();await expect(page.locator('#houseCareWordNext')).toHaveText('Bébé éveillé');await page.locator('#houseCareMoreNext').click();await page.locator('#houseCareMoreNext').click();await expect(page.locator('[data-house-care-art]')).toHaveCount(4);await expect(page.locator('#houseCareMoreNext')).toBeDisabled();await page.locator('.houseBackNext').click();await page.locator('#houseCareQuizNext').click();
 const answers=await page.evaluate(()=>houseCareChoicesNext.baby.map(d=>d[3]));for(const answer of answers){await page.locator('[data-house-care-answer="'+(1-answer)+'"]').click();await expect(page.locator('#houseCareNextNext')).toBeHidden();await page.locator('[data-house-care-answer="'+answer+'"]').click();await expect(page.locator('#houseCareFeedbackNext')).toContainText('Bravo');await expect(page.locator('[data-house-care-answer]:disabled')).toHaveCount(2);await page.locator('#houseCareNextNext').click()}
 await expect(page.locator('#houseCareQuizNext')).toBeVisible();
});
test('maison Arlo : imagier, six bons gestes et repas en quatre étapes',async({page})=>{
 await open(page);await install(page,zip([['maison_menu_arlo.png',png()],['maison_arlo_endormi.png',png()],['maison_gamelle_pleine.png',png()]]),'maison');await page.evaluate(()=>houseMenuNext());await page.locator('#houseArloNext').click();await page.locator('#houseCareBookNext').click();await expect(page.locator('[data-house-care-art="arlo_endormi"] [data-graphic-resolved="maison_arlo_endormi"]')).toBeVisible();await page.locator('#houseCareMoreNext').click();await page.locator('#houseCareMoreNext').click();await expect(page.locator('[data-house-care-art]')).toHaveCount(2);await page.locator('.houseBackNext').click();await page.locator('#houseCareQuizNext').click();const answers=await page.evaluate(()=>houseCareChoicesNext.dog.map(d=>d[3]));expect(answers).toHaveLength(6);for(const answer of answers){await page.locator('[data-house-care-answer="'+answer+'"]').click();await expect(page.locator('#houseCareFeedbackNext')).toContainText('Bravo');await page.locator('#houseCareNextNext').click()}await page.locator('#houseCareOrderNext').click();await expect(page.locator('[data-house-care-step="1"] [data-graphic-resolved="maison_gamelle_pleine"]')).toBeVisible();await page.locator('[data-house-care-step="3"]').click();await expect(page.locator('#houseCareSequenceScoreNext')).toHaveText('0 / 4');for(let i=0;i<4;i++)await page.locator('[data-house-care-step="'+i+'"]').click();await expect(page.locator('#houseCareSequenceScoreNext')).toHaveText('4 / 4');await expect(page.locator('[data-house-care-step]:disabled')).toHaveCount(4);await page.locator('#houseCareReplayNext').click();await expect(page.locator('#houseCareSequenceScoreNext')).toHaveText('0 / 4');
});
test('maison hygiène : lavage des mains, cinq étapes et ressources mutualisées',async({page})=>{
 await open(page);await install(page,zip([['maison_mains_savonneuses.png',png()],['maison_decor_salle_bain.png',png()]]),'maison');await install(page,zip([['ecole_logique_brosse.png',png()]]),'ecole');await page.evaluate(()=>houseMenuNext());await page.locator('#houseHygieneNext').click();await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_salle_bain');await page.locator('#houseCareBookNext').click();await page.locator('#houseCareMoreNext').click();await page.locator('#houseCareMoreNext').click();await expect(page.locator('[data-house-care-art="brosse_dents"] [data-graphic-resolved="ecole_logique_brosse"]')).toBeVisible();await page.locator('.houseBackNext').click();await page.locator('#houseCareOrderNext').click();await expect(page.locator('[data-house-care-step="2"] [data-graphic-resolved="maison_mains_savonneuses"]')).toBeVisible();await page.locator('[data-house-care-step="4"]').click();await expect(page.locator('#houseCareSequenceScoreNext')).toHaveText('0 / 5');for(let i=0;i<5;i++)await page.locator('[data-house-care-step="'+i+'"]').click();await expect(page.locator('#houseCareSequenceScoreNext')).toHaveText('5 / 5');await expect(page.locator('[data-house-care-step]:disabled')).toHaveCount(5);
});
test('maison soins : 19000 plans, catalogue complet et registre',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,choices=0,orders=0;for(let i=0;i<1000;i++)for(const kind of ['baby','dog','hygiene']){let p=houseCareSequencePlanNext(kind);orders++;if(p.length!==houseCareSequencesNext[kind].length||new Set(p).size!==p.length||p.some(x=>x<0||x>=p.length))bad++;for(let j=0;j<houseCareChoicesNext[kind].length;j++){let v=houseCareChoicePlanNext(kind,j);choices++;if(v.order.length!==2||new Set(v.order).size!==2||!v.order.includes(v.answer))bad++}}return {bad,choices,orders,missing:Object.values(houseCareCataloguesNext).flat().filter(k=>!houseItemByKeyNext[k]),slots:GraphicBridge.aliases.maison}});expect(r.bad).toBe(0);expect(r.choices).toBe(16000);expect(r.orders).toBe(3000);expect(r.missing).toEqual([]);expect(r.slots).toEqual(Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='maison').slots).filter(([id])=>id!=='coffre_jouets_vide')));
});

test('maison ménage : six missions et imagier du linge',async({page})=>{
 await open(page);await install(page,zip([['maison_aspirateur.png',png()],['maison_pince_linge.png',png()],['maison_decor_buanderie.png',png()]]),'maison');
 await page.evaluate(()=>houseMenuNext());await page.locator('#houseCleaningNext').click();await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_buanderie');await page.locator('#houseLaundryBookNext').click();await expect(page.locator('[data-house-laundry-word]')).toHaveCount(5);await page.locator('#houseLaundryBookMoreNext').click();await expect(page.locator('[data-house-laundry-word="pince_linge"] [data-graphic-resolved="maison_pince_linge"]')).toBeVisible();await page.locator('.houseBackNext').click();
 await page.evaluate(()=>houseCleanGameNext([0,1,2,3,4,5]));const keys=await page.evaluate(()=>houseCleanTasksNext.map(d=>d[2]));
 for(const k of keys){const wrong=page.locator('[data-house-clean-choice]:not([data-house-clean-choice="'+k+'"])').first();await wrong.click();await expect(page.locator('#houseCleanMoreNext')).toBeHidden();await page.locator('[data-house-clean-choice="'+k+'"]').click();await expect(page.locator('#houseCleanFeedbackNext')).toContainText('Bravo');await page.locator('#houseCleanMoreNext').click()}
 await expect(page.locator('#houseLaundryNext')).toBeVisible();
});
test('maison linge : sept étapes, pliage et rangement des quatre vêtements',async({page})=>{
 await open(page);await page.evaluate(()=>houseCleaningMenuNext());await page.locator('#houseLaundryNext').click();await expect(page.locator('[data-house-home-step]')).toHaveCount(7);await page.locator('[data-house-home-step="6"]').click();await expect(page.locator('#houseHomeOrderScoreNext')).toHaveText('0 / 7');
 for(let i=0;i<7;i++)await page.locator('[data-house-home-step="'+i+'"]').click();await expect(page.locator('#houseHomeOrderScoreNext')).toHaveText('7 / 7');await expect(page.locator('[data-house-home-step]:disabled')).toHaveCount(7);await page.locator('.houseBackNext').click();await page.locator('#houseFoldNext').click();await page.locator('[data-house-fold-item="0"]').click();await page.locator('#houseFoldStoreNext').click();await expect(page.locator('#houseFoldFeedbackNext')).toContainText('Plie');
 for(let i=0;i<4;i++){await page.locator('[data-house-fold-item="'+i+'"]').click();await page.locator('#houseFoldActionNext').click();await page.locator('#houseFoldStoreNext').click()}
 await expect(page.locator('#houseFoldScoreNext')).toHaveText('4 / 4');await expect(page.locator('#houseFoldReplayNext')).toBeVisible();await page.locator('#houseFoldReplayNext').click();await expect(page.locator('#houseFoldScoreNext')).toHaveText('0 / 4');
});
test('maison rangement : trois pièces, objets uniques et lit illustré',async({page})=>{
 await open(page);await install(page,zip([['maison_lit_defait.png',png()],['maison_lit_fait.png',png()]]),'maison');await page.evaluate(()=>houseMenuNext());await page.locator('#houseTidyNext').click();await expect(page.locator('[data-house-tidy-room]')).toHaveCount(3);
 for(let i=0;i<3;i++){await page.locator('[data-house-tidy-room="'+i+'"]').click();const plan=await page.evaluate(i=>houseTidyRoomsNext[i].items,i);for(let j=0;j<plan.length;j++){await page.locator('[data-house-tidy-item="'+j+'"]').click();if(j===0){await page.locator('[data-house-tidy-bin]:not([data-house-tidy-bin="'+plan[j][1]+'"])').first().click();await expect(page.locator('#houseTidyScoreNext')).toHaveText('0 / '+plan.length)}await page.locator('[data-house-tidy-bin="'+plan[j][1]+'"]').click()}await expect(page.locator('#houseTidyScoreNext')).toHaveText(plan.length+' / '+plan.length);await expect(page.locator('#houseTidyReplayNext')).toBeVisible();await page.locator('.houseBackNext').click()}
 await page.locator('#houseBedNext').click();await expect(page.locator('[data-graphic-resolved="maison_lit_defait"]')).toBeVisible();await page.locator('[data-house-bed-item="couverture"]').click();await expect(page.locator('#houseBedReplayNext')).toBeHidden();await page.locator('[data-house-bed-item="oreiller"]').click();await page.locator('[data-house-bed-item="couverture"]').click();await expect(page.locator('[data-graphic-resolved="maison_lit_fait"]')).toBeVisible();
});
test('maison routines : matin et soir, ordre volontaire, jour et nuit',async({page})=>{
 await open(page);await page.evaluate(()=>houseMenuNext());await page.locator('#houseRoutineNext').click();for(const id of ['houseMorningNext','houseEveningNext']){await page.locator('#'+id).click();await expect(page.locator('#houseRootNext')).toContainText('Chaque famille');await page.locator('[data-house-home-step="5"]').click();await expect(page.locator('#houseHomeOrderScoreNext')).toHaveText('0 / 6');for(let i=0;i<6;i++)await page.locator('[data-house-home-step="'+i+'"]').click();await expect(page.locator('#houseHomeOrderScoreNext')).toHaveText('6 / 6');await page.locator('.houseBackNext').click()}
 await page.locator('#houseRoutineObserveNext').click();await expect(page.locator('#houseDayNightTextNext')).toContainText('matin');await page.locator('#houseDayNightSwitchNext').click();await expect(page.locator('#houseDayNightTextNext')).toContainText('soir');await page.locator('#houseDayNightSwitchNext').click();await expect(page.locator('#houseDayNightTextNext')).toContainText('matin');
});
test('maison lot 4 : 7000 plans et registre du ménage',async({page})=>{
 await open(page);const r=await page.evaluate(()=>{let bad=0,total=0;for(let i=0;i<1000;i++){const c=houseCleanPlanNext();total++;if(c.length!==6||new Set(c).size!==6)bad++;for(const k of ['laundry','morning','evening']){const p=houseHomeSequencePlanNext(k);total++;if(p.length!==houseHomeSequencesNext[k].steps.length||new Set(p).size!==p.length||p.some(x=>x<0||x>=p.length))bad++}for(let j=0;j<3;j++){const p=houseTidyPlanNext(j);total++;if(p.items.length!==houseTidyRoomsNext[j].items.length||new Set(p.items.map(v=>v.id)).size!==p.items.length||p.items.some(v=>!p.bins.includes(v.bin)))bad++}}return {bad,total,slots:GraphicBridge.aliases.maison}});expect(r.bad).toBe(0);expect(r.total).toBe(7000);expect(r.slots).toEqual(Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='maison').slots).filter(([id])=>id!=='coffre_jouets_vide')));
});

test('maison jardin : cinq gestes, tomate, saisons et ressources locales',async({page})=>{
 await open(page);await install(page,zip([['maison_menu_jardin.png',png()],['maison_pot_fleurs.png',png()],['maison_decor_terrasse.png',png()]]),'maison');await install(page,zip([['ferme_culture_tomate_adulte.png',png()]]),'ferme');
 await page.evaluate(()=>houseMenuNext());await page.locator('#houseGardenNext').click();await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_terrasse');await page.locator('#housePlantNext').click();await expect(page.locator('#housePlantArtNext [data-graphic-resolved="maison_pot_fleurs"]')).toBeVisible();
 const keys=await page.evaluate(()=>houseGardenStagesNext.map(d=>d[2]));for(let i=0;i<keys.length;i++){if(i===4)await expect(page.locator('#housePlantArtNext [data-graphic-resolved="ferme_culture_tomate_adulte"]')).toBeVisible();await page.locator('[data-house-plant-choice]:not([data-house-plant-choice="'+keys[i]+'"])').first().click();await expect(page.locator('#housePlantScoreNext')).toHaveText(i+' / 5');await page.locator('[data-house-plant-choice="'+keys[i]+'"]').click()}
 await expect(page.locator('#housePlantScoreNext')).toHaveText('5 / 5');await expect(page.locator('#housePlantReplayNext')).toBeVisible();await page.locator('.houseBackNext').click();await page.evaluate(()=>houseSeasonGameNext('garden',[0,1,2,3]));for(const k of ['printemps','ete','automne','hiver']){await page.locator('[data-house-season="'+k+'"]').click();await expect(page.locator('#houseSeasonFeedbackNext')).toContainText('Bravo');await page.locator('#houseSeasonMoreNext').click()}await expect(page.locator('#housePlantNext')).toBeVisible();
});
test('maison valise : deux listes, sélection réversible et fermeture',async({page})=>{
 await open(page);await install(page,zip([['maison_valise_ouverte.png',png()],['maison_valise_fermee.png',png()]]),'maison');
 await page.evaluate(()=>houseMenuNext());await page.locator('#houseSuitcaseNext').click();await expect(page.locator('[data-house-trip]')).toHaveCount(2);
 for(let i=0;i<2;i++){await page.locator('[data-house-trip="'+i+'"]').click();const d=await page.evaluate(i=>houseSuitcaseDataNext[i],i);await expect(page.locator('[data-graphic-resolved="maison_valise_ouverte"]')).toBeVisible();await page.locator('[data-house-suitcase-item="'+d.other[0]+'"]').click();await expect(page.locator('#houseSuitcaseScoreNext')).toHaveText('0 / '+d.keys.length);await page.locator('[data-house-suitcase-item="'+d.keys[0]+'"]').click();await page.locator('[data-house-suitcase-item="'+d.keys[0]+'"]').click();await expect(page.locator('#houseSuitcaseScoreNext')).toHaveText('0 / '+d.keys.length);for(const k of d.keys)await page.locator('[data-house-suitcase-item="'+k+'"]').click();await page.locator('#houseSuitcaseCloseNext').click();await expect(page.locator('[data-graphic-resolved="maison_valise_fermee"]')).toBeVisible();await expect(page.locator('#houseSuitcaseReplayNext')).toBeVisible();await page.locator('.houseBackNext').click()}
});
test('maison fêtes : quantités réversibles, anniversaire et sapin',async({page})=>{
 await open(page);await page.evaluate(()=>housePartyMenuNext());await page.locator('#houseBirthdayNext').click();await expect(page.locator('[data-house-birthday-n]')).toHaveCount(6);await page.locator('[data-house-birthday-n="3"]').click();await page.locator('#houseBirthdayCheckNext').click();await expect(page.locator('#houseBirthdayFeedbackNext')).toContainText('Ajoute');for(let i=0;i<4;i++)await page.locator('#houseBirthdayAddNext').click();await page.locator('#houseBirthdayCheckNext').click();await expect(page.locator('#houseBirthdayFeedbackNext')).toContainText('Enlève');await page.locator('#houseBirthdayRemoveNext').click();await page.locator('#houseBirthdayCheckNext').click();await expect(page.locator('#houseBirthdayScoreNext')).toHaveText('3 / 3');await expect(page.locator('#houseBirthdayReplayNext')).toBeVisible();await page.locator('.houseBackNext').click();await page.locator('.houseBackNext').click();await page.locator('#houseChristmasNext').click();
 await page.locator('#houseChristmasCheckNext').click();await expect(page.locator('#houseChristmasReplayNext')).toBeHidden();for(let i=0;i<5;i++)await page.locator('[data-house-tree-add="boule_noel"]').click();await page.locator('[data-house-tree-remove="boule_noel"]').click();await page.locator('[data-house-tree-add="guirlande_noel"]').click();await page.locator('#houseChristmasCheckNext').click();await expect(page.locator('#houseChristmasScoreNext')).toHaveText('4 / 4 boules, 1 / 1 guirlande');await expect(page.locator('#houseChristmasReplayNext')).toBeVisible();
});
test('maison : appareils et paiements imaginaires, 6000 plans et registre complet',async({page})=>{
 await open(page);await install(page,zip([['maison_four_ouvert.png',png()],['maison_carte_bancaire.png',png()]]),'maison');
 await page.evaluate(()=>houseKitchenMenuNext());await page.locator('#houseAppliancesNext').click();await expect(page.locator('[data-house-appliance="four_ouvert"] [data-graphic-resolved="maison_four_ouvert"]')).toBeVisible();await page.locator('[data-house-appliance="four_ouvert"]').click();await expect(page.locator('#houseApplianceNoteNext')).toContainText('adulte');await page.evaluate(()=>houseShopMenuNext());await page.locator('#houseMoneyBookNext').click();await expect(page.locator('[data-house-money="carte_bancaire"] [data-graphic-resolved="maison_carte_bancaire"]')).toBeVisible();await page.locator('[data-house-money="carte_bancaire"]').click();await expect(page.locator('#houseMoneyNoteNext')).toContainText('imaginaires');
 const r=await page.evaluate(()=>{let bad=0,total=0;for(let i=0;i<2000;i++){for(let j=0;j<2;j++){const p=houseSuitcasePlanNext(j);total++;if(new Set(p.items).size!==p.items.length||p.targets.some(k=>!p.items.includes(k)))bad++}const p=houseSeasonPlanNext();total++;if(p.length!==4||new Set(p).size!==4||p.some(x=>x<0||x>3))bad++}return {bad,total,slots:GraphicBridge.aliases.maison}});expect(r.bad).toBe(0);expect(r.total).toBe(6000);expect(Object.keys(r.slots)).toHaveLength(146);const registered=JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs.find(p=>p.id==='maison').slots;for(const [id,candidates] of Object.entries(r.slots))expect(registered[id]).toEqual(candidates);expect(registered.coffre_jouets_vide).toContain('maison_coffre_jouets_vide');
});

test('audit maison : onze menus, retours contextuels, consignes vocales et deux formats',async({page})=>{
 await open(page);await page.evaluate(()=>{window.houseAuditSpoken=[];say=t=>window.houseAuditSpoken.push(String(t))});
 const ids=['houseKitchenNext','houseShopNext','houseBabyNext','houseArloNext','houseHygieneNext','houseCleaningNext','houseTidyNext','houseRoutineNext','houseGardenNext','houseSuitcaseNext','housePartyNext'];
 for(const viewport of [{width:800,height:450},{width:390,height:844}]){
  await page.setViewportSize(viewport);await page.evaluate(()=>houseMenuNext());
  for(const id of ids){await page.locator('#'+id).click();await expect(page.locator('.houseBackNext')).toBeVisible();await expect(page.locator('.houseInstructionNext')).toBeVisible();
   const layout=await page.locator('#houseRootNext').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,minHeight:Math.min(...[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled).map(b=>b.getBoundingClientRect().height)),broken:[...el.querySelectorAll('img')].filter(x=>x.complete&&x.naturalWidth===0).length}));
   expect(layout.scroll,id).toBeLessThanOrEqual(layout.width+2);expect(layout.minHeight,id).toBeGreaterThanOrEqual(44);expect(layout.broken).toBe(0);
   await page.locator('.houseInstructionNext').click();expect(await page.evaluate(()=>window.houseAuditSpoken.at(-1))).not.toBe('');
   await page.locator('.nav39').click();await expect(page.locator('#'+id)).toBeVisible();
  }
 }
 await page.locator('#houseVehiclesNext').click();await expect(page.locator('#houseRootNext')).toHaveCount(0);
});
test('audit maison : ressources exactes mutualisées et fonctionnement hors connexion',async({page,context})=>{
 await open(page);
 await install(page,zip([['maison_menu_jardin.png',png()],['maison_decor_terrasse.png',png()],['maison_pot_fleurs.png',png()],['maison_valise_ouverte.png',png()]]),'maison');
 await install(page,zip([['ferme_graines.png',png()],['ferme_tomate_croissance.png',png()],['ferme_tomate_fruits.png',png()]]),'ferme');
 await install(page,zip([['ecole_brosse_dents.png',png()],['ecole_dentifrice.png',png()],['ecole_chaussure.png',png()],['ecole_chaussette.png',png()]]),'ecole');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);
 await page.evaluate(()=>houseGardenMenuNext());await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_terrasse');await page.locator('#housePlantNext').click();
 await page.locator('[data-house-plant-choice="terreau"]').click();await expect(page.locator('[data-house-plant-choice="graines"] [data-graphic-resolved="ferme_graines"]')).toBeVisible();await page.locator('[data-house-plant-choice="graines"]').click();await page.locator('[data-house-plant-choice="arrosoir"]').click();await expect(page.locator('#housePlantArtNext [data-graphic-resolved="ferme_tomate_croissance"]')).toBeVisible();await page.locator('[data-house-plant-choice="pot_fleurs"]').click();await expect(page.locator('#housePlantArtNext [data-graphic-resolved="ferme_tomate_fruits"]')).toBeVisible();
 await page.evaluate(()=>houseCareBookNext('hygiene',2));await expect(page.locator('[data-house-care-art="brosse_dents"] [data-graphic-resolved="ecole_brosse_dents"]')).toBeVisible();await expect(page.locator('[data-house-care-art="dentifrice"] [data-graphic-resolved="ecole_dentifrice"]')).toBeVisible();
 await page.evaluate(()=>houseSuitcaseGameNext(0));await expect(page.locator('#houseSuitcaseArtNext [data-graphic-resolved="maison_valise_ouverte"]')).toBeVisible();await expect(page.locator('[data-house-suitcase-item="chaussure"] [data-graphic-resolved="ecole_chaussure"]')).toBeVisible();
});
test('audit maison : catalogue, registre et inventaire vocal unique',async({page})=>{
 await open(page);const r=await page.evaluate(()=>({house:GraphicBridge.knownGroups('maison'),school:GraphicBridge.knownGroups('ecole'),farm:GraphicBridge.knownGroups('ferme'),missing:Object.values(houseCareCataloguesNext).flat().filter(k=>!houseItemByKeyNext[k])}));const req=JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs;for(const [key,id] of [['house','maison'],['school','ecole'],['farm','ferme']])expect(r[key]).toEqual(req.find(p=>p.id===id).slots);expect(Object.keys(r.house)).toHaveLength(147);expect(r.missing).toEqual([]);
 const rows=fs.readFileSync(path.join(root,'VOICE_RECORDINGS.csv'),'utf8').split(/\r?\n/).filter(l=>l.startsWith('"maison_'));expect(rows.filter(l=>l.endsWith('"a_enregistrer"'))).toHaveLength(453);expect(rows.filter(l=>l.endsWith('"dynamique_tts"'))).toHaveLength(10);expect(new Set(rows.map(l=>l.split(',')[0])).size).toBe(rows.length);
});

test('migration bêta 4 vers bêta 7 : cinq packs, associations, préférences et carnet hors ligne',async({page,context})=>{
 const baseline=path.join(root,'baseline-beta4');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.4');
 const webp=Buffer.from(await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');g.fillStyle='rgba(100,160,50,.5)';g.fillRect(0,0,8,8);const b=await new Promise(ok=>c.toBlob(ok,'image/webp',.85));return Array.from(new Uint8Array(await b.arrayBuffer()))}));
 const packs={maison:[["maison_decor_cuisine.webp",webp],["maison_fouet.webp",webp]],commun:[['commun_test.webp',webp],...Array.from({length:31},(_,i)=>['commun_fixture_'+i+'.webp',webp])],ferme:[['ferme_vache_adulte.webp',webp],...Array.from({length:147},(_,i)=>['ferme_fixture_'+i+'.webp',webp])],ecole:[['ecole_forme_rond_rouge.webp',webp],['ecole_lettre_a_majuscule.webp',webp],['ecole_chiffre_20.webp',webp],['ecole_temps_parcours_personnage.webp',webp]],marin:[['marin_poulpe_adulte.webp',webp],['marin_bebe_poulpe.webp',webp],['marin_decor_rochers.webp',webp],['marin_dorade.webp',webp]]};
 for(const [pack,entries] of Object.entries(packs))expect((await install(page,zip(entries),pack)).installed).toHaveLength(entries.length);
 await page.evaluate(async()=>{localStorage.setItem('childName','Profil test');GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_test')});
 await page.evaluate(()=>{marineDiscoverySaveNext('adult_0');marineDiscoverySaveNext('baby_0')});
 const snapshot=async()=>page.evaluate(async()=>({house:(await GraphicLibrary.verifyPack('maison')).verified.sort(),common:(await GraphicLibrary.verifyPack('commun')).verified.sort(),farm:(await GraphicLibrary.verifyPack('ferme')).verified.sort(),school:(await GraphicLibrary.verifyPack('ecole')).verified.sort(),marine:(await GraphicLibrary.verifyPack('marin')).verified.sort(),mapping:GraphicLibrary.mappings(),name:localStorage.getItem('childName'),motion:localStorage.getItem('giulia-reduce-motion-v1')}));
 const before=await snapshot();expect(before.house).toHaveLength(2);expect(before.common).toHaveLength(32);expect(before.farm).toHaveLength(148);expect(before.school).toHaveLength(4);expect(before.marine).toHaveLength(4);expect(before.mapping).toHaveLength(1);
 serveRoot=root;await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-rc.4')&&!k.includes('petit-monde-v4.3.0-beta.4')});

 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);expect(await snapshot()).toEqual(before);
 await page.evaluate(()=>marineAlbumNext('adult',0));await expect(page.locator('[data-marine-album-key="adult_0"] [data-graphic-resolved="marin_poulpe_adulte"]')).toBeVisible();await page.locator('[data-marine-album-tab="baby"]').click();await expect(page.locator('[data-marine-album-key="baby_0"] [data-graphic-resolved="marin_bebe_poulpe"]')).toBeVisible();
 await page.evaluate(()=>marineDecorDetailNext(2));await expect(page.locator('#marineDecorViewNext')).toHaveAttribute('data-graphic-resolved','marin_decor_rochers');
 await page.evaluate(()=>schoolNumberBookNext(20));await expect(page.locator('[data-graphic-resolved="ecole_chiffre_20"]')).toBeVisible();
 await page.evaluate(()=>houseKitchenMenuNext());
 await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_cuisine');
 await page.locator('#houseUtensilsNext').click();
 await expect(page.locator('[data-house-item="fouet"] [data-graphic-resolved="maison_fouet"]')).toBeVisible();
 await page.evaluate(()=>gallery41(0));await expect(page.locator('[data-discover45="0"] img')).toHaveAttribute('data-graphic-resolved','commun_test');
});

test('Atelier : dessin miroir tactile, gomme et historique',async({browser})=>{
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:820}});
 try{
 const page=await context.newPage();await open(page);await page.evaluate(()=>home());
 const tap=name=>page.getByRole('button',{name,exact:true}).tap();
 await tap('Mon atelier');await tap('Dessin miroir');
 const c=page.locator('#studioG canvas');await expect(page.locator('.artStripG button')).toHaveCount(20);
 const pixels=()=>c.evaluate(el=>[225,675].map(x=>[...el.getContext('2d').getImageData(x,300,1,1).data]));
 const white=[[255,255,255,255],[255,255,255,255]];
 await c.scrollIntoViewIfNeeded();const r=await c.boundingBox();
 const dot=()=>c.tap({position:{x:r.width/4,y:r.height/2}});
 await dot();const result=await pixels();expect(result[0]).toEqual([228,54,73,255]);expect(result[1]).toEqual(result[0]);
 await tap('Gomme');await dot();expect(await pixels()).toEqual(white);
 await tap('↶ Annuler');expect(await pixels()).toEqual(result);
 await tap('↷ Rétablir');expect(await pixels()).toEqual(white);
 await tap('↶ Annuler');await tap('Effacer');await tap('↶ Annuler');expect(await pixels()).toEqual(result);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }finally{await context.close()}
});
test('Atelier : carnet hors ligne et conservation du dessin classique',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const old=await page.evaluate(()=>{const url=document.createElement('canvas').toDataURL();localStorage.setItem('drawing',url);atelier3();return url});
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await click('Dessin libre');await page.locator('#studioG canvas').click();await click('Garder');await expect(page.locator('#studioG [role=status]')).toContainText('dans le carnet');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);await page.evaluate(()=>atelier3());
 await click('Mon carnet');await click('Dessin 1');
 await expect.poll(()=>page.locator('#studioG canvas').evaluate(c=>c.getContext('2d').getImageData(450,300,1,1).data[1])).toBe(54);
 await click('Garder');await expect(page.locator('#studioG [role=status]')).toContainText('dans le carnet');await click('Mon carnet');
 await expect(page.locator('#studioG .artGridG img')).toHaveCount(3);expect(await page.evaluate(()=>localStorage.getItem('drawing'))).toBe(old)
});
test('Atelier : 24 gommettes avec et sans pack',async({page})=>{
 await open(page);await install(page,zip([['atelier_gommette_requin.png',png()]]),'atelier');
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Gommettes',exact:true}).click();
 await expect(page.locator('.artStripG button')).toHaveCount(24);
 await expect(page.locator('[data-graphic-resolved="atelier_gommette_requin"] img')).toBeVisible();
 await expect(page.locator('#studioG .artStripG [aria-label="chien"]')).toHaveText('🐶');await page.locator('#studioG .artStripG [aria-label="chien"]').click();
 const c=page.locator('#studioG canvas'),image=()=>c.evaluate(el=>el.toDataURL());const initial=await image();await c.click();expect(await image()).not.toBe(initial);
 await page.getByRole('button',{name:'Retour',exact:true}).click();await expect(page.getByText('Coloriages magiques',{exact:false})).toBeVisible()
});

test('Coloriages : tous les modèles et leurs zones sont accessibles à la souris',async({page})=>{
 await open(page);await page.evaluate(()=>atelier3());
 await page.getByRole('button',{name:'Coloriages magiques',exact:true}).click();
 const models=page.locator('[data-motif]');await expect(models).toHaveCount(12);
 for(let i=0;i<12;i++){
 await models.nth(i).click();const zones=page.locator('[data-paint-zone]');
 expect(await zones.count()).toBeGreaterThanOrEqual(5);
 await page.locator('.paintSheetG svg').scrollIntoViewIfNeeded();
 const points=await zones.evaluateAll(nodes=>nodes.map(n=>{
 const b=n.getBoundingClientRect();
 for(let j=1;j<20;j++)for(let k=1;k<20;k++){
 const x=Math.floor(b.x+b.width*k/20),y=Math.floor(b.y+b.height*j/20);
 if([[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(([u,v])=>n.contains(document.elementFromPoint(x+u,y+v))))return [x,y]
 }
 return n.getAttribute('aria-label')
 }));
 for(const [j,p] of points.entries()){
 expect(Array.isArray(p),i+' / '+p).toBe(true);await page.mouse.click(...p);
 await expect(zones.nth(j)).toHaveAttribute('fill','#e43649')
 }
 await expect(page.locator('#studioG [role=status]')).toContainText('Toutes les zones');
 await page.getByRole('button',{name:'Autre dessin',exact:true}).click()
 }
});
test('Coloriages : toucher, recolorer, effacer et annuler sur écran étroit',async({browser})=>{
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:840}});
 try{const page=await context.newPage();await open(page);await page.evaluate(()=>atelier3());
 const tap=name=>page.getByRole('button',{name,exact:true}).tap();
 await tap('Coloriages magiques');await tap('Arlo');await expect(page.locator('[data-paint]')).toHaveCount(20);
 const nose=page.locator('[aria-label="truffe"]');
 await tap('marron');await nose.tap();await expect(nose).toHaveAttribute('fill','#905231');
 await tap('bleu');await nose.tap();await expect(nose).toHaveAttribute('fill','#2474e2');
 await tap('↶ Annuler');await expect(nose).toHaveAttribute('fill','#905231');
 await tap('↷ Rétablir');await tap('Effacer');await expect(nose).toHaveAttribute('fill','#ffffff');
 await tap('↶ Annuler');await expect(nose).toHaveAttribute('fill','#2474e2');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }finally{await context.close()}
});
test('Coloriages : reprendre les zones hors ligne sans écraser l’original',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await page.evaluate(()=>atelier3());await click('Coloriages magiques');await click('La maison');await click('rose');
 const door=page.locator('[aria-label="porte"]');await door.click();await click('Garder');
 await expect(page.locator('#studioG [role=status]')).toContainText('dans le carnet');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);
 await page.evaluate(()=>atelier3());await click('Mon carnet');await click('La maison');
 await expect(door).toHaveAttribute('fill','#f45b9d');await click('vert');await door.press('Enter');await click('Garder');
 await expect(page.locator('#studioG [role=status]')).toContainText('dans le carnet');await click('Mon carnet');
 const cards=page.locator('.artCardG');await expect(cards).toHaveCount(2);
 await cards.first().click();await expect(door).toHaveAttribute('fill','#49b849');await click('Mon carnet');
 await cards.last().click();await expect(door).toHaveAttribute('fill','#f45b9d')
});

async function studioTraceOpen(page){
 await page.evaluate(()=>atelier3());
 await page.getByRole('button',{name:'Je trace',exact:true}).click()
}
test('Atelier tracés : les 54 modèles et chaque trait se terminent dans l’ordre',async({page})=>{
 await open(page);
 for(const [group,expected] of [10,8,10,26].entries()){
 await studioTraceOpen(page);
 const count=await page.evaluate(({group,expected})=>{
 const tap=name=>{const b=[...document.querySelectorAll('#studioG button')].find(x=>x.textContent===name);if(!b||b.disabled)throw Error(name);b.click()};
 document.querySelector('[data-trace-group="'+group+'"]').click();
 const n=document.querySelectorAll('[data-trace-item]').length;
 if(n!==expected)return n;
 for(let i=0;i<n;i++){
 document.querySelector('[data-trace-item="'+i+'"]').click();
 const board=document.querySelector('#trailG'),paths=[...board.querySelectorAll('[data-ink-g]')];
 if(paths.some(p=>!(p.getTotalLength()>100)))throw Error('trait vide');
 if(group===2&&i===4&&paths.length!==2)throw Error('chiffre 4');
 if(group===3&&paths.length!==schoolCapitalPathsNext[String.fromCharCode(65+i)].length)throw Error('lettre');
 for(let k=0;k<paths.length*10;k++){tap('Avancer d’un pas');if(+board.dataset.step!==(k+1)*10)throw Error('progression')}
 if(!document.querySelector('#studioG [role=status]').textContent.includes('terminé'))throw Error('fin');
 tap('Choisir un modèle')
 }
 return n
 },{group,expected});expect(count).toBe(expected)
 }
});
test('Atelier tracés : départ, reprise et geste continu sur téléphone',async({browser})=>{
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:840}});
 try{
 const page=await context.newPage();await open(page);await studioTraceOpen(page);
 await page.locator('[data-trace-group="0"]').tap();await page.locator('[data-trace-item="0"]').tap();
 const board=page.locator('#trailG');await board.scrollIntoViewIfNeeded();
 const r=await board.boundingBox(),x=u=>r.x+u*r.width/300,y=r.y+r.height/2;
 await page.touchscreen.tap(x(265),y);await expect(board).toHaveAttribute('data-step','0');
 const drag=async(a,b)=>{await page.mouse.move(x(a),y);await page.mouse.down();await page.mouse.move(x(b),y,{steps:10});await page.mouse.up()};
 await drag(35,150);const partial=Number(await board.getAttribute('data-step'));expect(partial).toBeGreaterThan(40);expect(partial).toBeLessThan(60);
 await drag(150,265);await expect(board).toHaveAttribute('data-step','100');
 await page.getByRole('button',{name:'Recommencer',exact:true}).tap();await expect(board).toHaveAttribute('data-step','0');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }finally{await context.close()}
});
test('Atelier tracés : prénom du profil avec lettre répétée et accent',async({page})=>{
 await open(page);await page.evaluate(()=>localStorage.setItem('childName','Éléa'));await studioTraceOpen(page);
 await page.getByRole('button',{name:/Mon prénom/}).click();
 await expect(page.locator('.traceNameG')).toHaveText('ELEA');
 for(let i=0;i<4;i++){
 await expect(page.locator('.traceNameG mark')).toHaveText('ELEA'[i]);
 await page.evaluate(()=>{const b=[...document.querySelectorAll('.traceControlsG button')].find(x=>x.textContent==='Avancer d’un pas');for(let j=0;j<40&&!b.disabled;j++)b.click()});
 await page.getByRole('button',{name:i===3?'Finir mon prénom':'Lettre suivante',exact:true}).click()
 }
 await expect(page.locator('[data-trace-group]')).toHaveCount(4)
});
test('Atelier tracés : carnet hors ligne au milieu du deuxième trait du 4',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await studioTraceOpen(page);await page.locator('[data-trace-group="2"]').click();await page.locator('[data-trace-item="4"]').click();
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 for(let i=0;i<13;i++)await click('Avancer d’un pas');
 await click('Garder');await expect(page.locator('#studioG [role=status]')).toContainText('dans le carnet');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);await page.evaluate(()=>atelier3());await click('Mon carnet');await click('Tracé · 4');
 await expect(page.locator('#trailG')).toHaveAttribute('data-step','130');await expect(page.locator('.traceCountG')).toHaveText('Trait 2 sur 2');
 await click('Avancer d’un pas');await expect(page.locator('#trailG')).toHaveAttribute('data-step','140')
});

for(const [shape,title] of [[0,'rond'],[5,'ovale']]){
 test('Atelier tracés : geste tactile complet sur le '+title,async({page,context})=>{
 page.setDefaultTimeout(5000);
 await open(page);await studioTraceOpen(page);
 await page.locator('[data-trace-group="1"]').click();
 await page.locator('[data-trace-item="'+shape+'"]').click();
 const board=page.locator('#trailG');await board.scrollIntoViewIfNeeded();
 const points=await board.evaluate(b=>{
 const path=b.querySelector('[data-ink-g]'),length=path.getTotalLength();
 if(length<640||length>730)throw Error('courbe incomplète '+length);
 return Array.from({length:41},(_,i)=>{const p=path.getPointAtLength(i*length/40).matrixTransform(path.getScreenCTM());return {x:p.x,y:p.y}})
 });
 const client=await context.newCDPSession(page);
 await client.send('Emulation.setTouchEmulationEnabled',{enabled:true});
 const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
 await send('touchStart',[points[0]]);await send('touchEnd',[]);await expect(board).toHaveAttribute('data-step','0');
 await send('touchStart',[points[0]]);
 for(const p of points.slice(1))await send('touchMove',[p]);
 await send('touchEnd',[]);await expect(board).toHaveAttribute('data-step','100');
 await client.detach()
 })
}

test('Packs école : catalogue, mutualisation, SVG local recolorable et priorité manuelle',async({page})=>{
 await open(page);
 const drawing=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" color="#FF0000" role="img" aria-label="Rond" width="512" height="512" viewBox="0 0 512 512"><defs><circle id="r" cx="256" cy="256" r="205"/></defs><g fill="currentColor"><use xlink:href="#r"/></g></svg>');
 const json=x=>Buffer.from(JSON.stringify(x));
 const ressources={ferme_ane:'mutualisees/ferme_ane.webp',ecole_forme_rond:'ecole_forme_rond.svg',ecole_decor_classe:'ecole_decor_classe.png'};
 ressources.ferme_ane='mutualisees/ferme_ane.png';
 await install(page,zip([['ferme_ane.png',png(13)]]),'ferme');
 await install(page,zip([['ecole_decor_classe.png',png(120)],['ecole_chaussure.png',png(101)]]),'ecole');
 await page.evaluate(()=>schoolLetterBookNext(0));
 await expect(page.locator('.schoolPackWord')).toBeVisible();
 expect(await page.evaluate(async()=>(await GraphicLibrary.associationReport()).rows.find(x=>x.pack==='ecole'&&x.slot==='mot_a'))).toMatchObject({sourcePack:'ferme',shared:true});
 const r=await install(page,zip([['manifest.json',json({univers:2,ressources})],['animations.json',json({ecole_forme_rond:'Déplacement par code'})],['correspondance_activites.json',json({Alphabet:['ferme_ane']})],['correspondance_anciens_fichiers.json',json({'ferme_ane.png':{ancien:['ane.png','ane2.png']}})],[ressources.ferme_ane,png(110)],[ressources.ecole_forme_rond,drawing],[ressources.ecole_decor_classe,png(120)]]),'ecole');
 expect(r.incompatible).toEqual([]);expect(r.installed).toHaveLength(2);expect(r.duplicates).toContain("ecole_decor_classe.png");expect((await page.evaluate(()=>GraphicLibrary.verifyPack("ecole"))).verified).toHaveLength(4);expect(r.metadataRejected).toEqual([]);expect(r.catalogActivities).toBe(1);
 expect(await page.evaluate(async()=>{const l=GraphicLibrary;return (await l.resolve('ferme',['ferme_ane'])).metadata.hash!==(await l.resolve('ecole',['ferme_ane'])).metadata.hash})).toBe(true);
 await page.evaluate(()=>schoolLetterBookNext(0));await expect(page.locator('.schoolPackWord')).toBeVisible();await expect(page.locator('.schoolPackWord')).toContainText('Âne');
 await page.evaluate(()=>{m.innerHTML=['bleu','vert'].map(k=>schoolImage53('forme_rond_'+k,'?')).join('')});
 const images=page.locator('[data-graphic-resolved="ecole_forme_rond"] img');await expect(images).toHaveCount(2);
 expect(await images.evaluateAll(nodes=>Promise.all(nodes.map(async n=>{await n.decode();const c=document.createElement('canvas'),g=c.getContext('2d');g.drawImage(n,0,0,20,20);return [...g.getImageData(10,10,1,1).data]})))).toEqual([[40,125,224,255],[50,170,101,255]]);
 await page.evaluate(async()=>{await GraphicLibrary.setMapping('ecole','forme_rond_bleu','ferme','ferme_ane');m.innerHTML=schoolImage53('forme_rond_bleu','?')});
 await expect(page.locator('[data-graphic-resolved="ferme_ane"]')).toHaveCount(1)
});
test('Packs : refus des références SVG externes ou récursives et import PNG du poisson',async({page})=>{
 await open(page);
 const invalid=await page.evaluate(()=>['https://example.invalid/a.svg#r','#loop','#missing'].map(h=>{
 try{GraphicLibrary.validateSVG(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32"><defs><g id="loop"><use xlink:href="'+h+'"/></g></defs></svg>'));return false}catch{return true}
 }));expect(invalid).toEqual([true,true,true]);
 const fish=Buffer.from('<svg><image xlink:href="data:image/png;base64,'+png().toString('base64')+'"/></svg>');
 const result=await install(page,zip([['manifest.json',Buffer.from(JSON.stringify({univers:3,ressources:{marin_poisson_rond:'marin_poisson_rond.svg'}}))],['marin_poisson_rond.svg',fish]]),'marin');
 expect(result.installed).toHaveLength(1);expect(await page.evaluate(async()=>(await GraphicLibrary.resolve('marin',['marin_poisson_rond'])).blob.type)).toBe('image/png')
});
test('Packs : associations réelles sur les inventaires WebP, sans inventer les absents',async({page})=>{
 await open(page);
 const sets=[["ferme_taureau","ferme_vache","ferme_veau","ferme_belier","ferme_brebis","ferme_agneau","ferme_bouc","ferme_chevre","ferme_chevreau","ferme_etalon","ferme_jument","ferme_poulain","ferme_ane","ferme_anesse","ferme_anon","ferme_poney","ferme_verrat","ferme_truie","ferme_porcelet","ferme_sanglier","ferme_laie","ferme_marcassin","ferme_coq","ferme_poule","ferme_poussin","ferme_dindon","ferme_dinde","ferme_dindonneau","ferme_canard","ferme_cane","ferme_caneton","ferme_jars","ferme_oie","ferme_oison","ferme_chat","ferme_chatte","ferme_chaton","ferme_chien","ferme_chienne","ferme_chiot","ferme_lapin","ferme_lapine","ferme_lapereau","ferme_decor_ferme_principale","ferme_decor_prairie","ferme_decor_cour","ferme_decor_etable","ferme_decor_bergerie","ferme_decor_chevrerie","ferme_decor_ecurie","ferme_decor_poulailler","ferme_decor_mare","ferme_decor_porcherie","ferme_decor_grange","ferme_decor_potager","ferme_decor_verger","ferme_decor_champ","ferme_foin","ferme_herbe","ferme_graines","ferme_mais","ferme_ble","ferme_avoine","ferme_croquettes","ferme_eau","ferme_granules","ferme_mangeoire","ferme_abreuvoir","ferme_seau_vide","ferme_pomme","ferme_poire","ferme_fraise","ferme_cerise","ferme_peche","ferme_raisin","ferme_banane","ferme_orange","ferme_citron","ferme_melon","ferme_pasteque","ferme_tomate","ferme_courgette","ferme_aubergine","ferme_poivron","ferme_concombre","ferme_citrouille","ferme_carotte","ferme_pomme_de_terre","ferme_salade","ferme_brocoli","ferme_chou_fleur","ferme_radis","ferme_petit_pois","ferme_graine","ferme_terre","ferme_trou_terre","ferme_pousse","ferme_arrosoir","ferme_pelle","ferme_rateau","ferme_brouette","ferme_tomate_croissance","ferme_tomate_fleurie","ferme_tomate_fruits","ferme_tomate_recoltee","ferme_fraisier_croissance","ferme_fraisier_fleuri","ferme_fraisier_fruits","ferme_fraisier_recolte","ferme_panier_vide","ferme_panier_fruits","ferme_panier_legumes","ferme_oeuf","ferme_oeuf_fissure","ferme_oeuf_ouvert","ferme_nid","ferme_panier_oeufs","ferme_seau_lait","ferme_bouteille_lait","ferme_brosse","ferme_fourche","ferme_balai","ferme_paille","ferme_barriere_ouverte","ferme_barriere_fermee","ferme_tracteur","ferme_remorque","ferme_sac_farine","ferme_pate_pain","ferme_pain","ferme_fromage","ferme_vache_tete_baissee","ferme_cheval_repos","ferme_chat_endormi","ferme_lapin_endormi","ferme_poule_couve","ferme_poussin_eclosion","ferme_vache_traite","ferme_cheval_boueux","ferme_menu_decouverte","ferme_menu_alimentation","ferme_menu_potager","ferme_menu_familles","ferme_menu_comptage","ferme_menu_cris","ferme_menu_oeufs","ferme_menu_soins","ferme_menu_travaux"],["ecole_decor_classe","ecole_decor_couleurs","ecole_decor_formes","ecole_decor_chiffres","ecole_decor_lecture","ecole_decor_graphisme","ecole_decor_bibliotheque","ecole_decor_jeux","ecole_decor_emotions","ecole_decor_cour","ecole_decor_motricite","ecole_forme_rond","ecole_forme_carre","ecole_forme_triangle","ecole_forme_rectangle","ecole_forme_etoile","ecole_forme_coeur","ecole_forme_losange","ecole_forme_ovale","ecole_ballon","ecole_cube","ecole_crayon","ecole_pot_peinture","ecole_voiture","ecole_anneau","ecole_toupie","ecole_fleur","ecole_tee_shirt","ecole_chiffre_0","ecole_chiffre_1","ecole_chiffre_2","ecole_chiffre_3","ecole_chiffre_4","ecole_chiffre_5","ecole_chiffre_6","ecole_chiffre_7","ecole_chiffre_8","ecole_chiffre_9","ecole_boulier","ecole_jeton","ecole_boite_ouverte","ecole_boite_fermee","ecole_balance","ecole_tableau","ecole_ourson","ecole_poupee","ecole_chaussure","ecole_chaussette","ecole_cle","ecole_serrure","ecole_brosse_dents","ecole_dentifrice","ecole_bol_vide","ecole_cuillere","ecole_igloo","ecole_koala","ecole_ukulele","ecole_wagon","ecole_yak","ecole_zebre","ferme_ane","ferme_banane","ferme_chat","marin_dauphin","marin_etoile_mer","ferme_fraise","ferme_graine","marin_hippocampe","ferme_jument","ferme_lapin","ferme_mais","ferme_nid","ferme_orange","ferme_pomme","parc_quilles","ferme_raisin","ferme_salade","ferme_tomate","ferme_vache","musique_xylophone","ecole_soleil","ecole_pluie","ecole_neige","ecole_vent","ecole_orage","ecole_parapluie","ecole_matin","ecole_midi","ecole_soir","ecole_nuit","ecole_printemps","ecole_ete","ecole_automne","ecole_hiver","ecole_calendrier","ecole_horloge","ecole_cartable_vide","ecole_maison_miniature","ecole_arbre","ecole_pont","ecole_tunnel","ecole_escalier","ecole_joie","ecole_tristesse","ecole_colere","ecole_peur","ecole_surprise","ecole_degout","ecole_fatigue","ecole_calme","ecole_fierte","ecole_timidite","ecole_corps_face","ecole_corps_dos","ecole_visage","ecole_main","ecole_pied","ecole_partage_jouet","ecole_tour_de_role","ecole_chaise","ecole_table","ecole_bureau","ecole_etagere","ecole_casiers","ecole_tapis","ecole_coffre_jouets_ouvert","ecole_coffre_jouets_ferme","ecole_chevalet","ecole_ardoise","ecole_boite_rangement","ecole_menu_couleurs","ecole_menu_formes","ecole_menu_chiffres","ecole_menu_grandeurs","ecole_menu_associations","ecole_menu_intrus","ecole_menu_suites","ecole_menu_tri","ecole_menu_alphabet","ecole_menu_graphisme","ecole_menu_temps","ecole_menu_espace","ecole_menu_langage","ecole_menu_emotions"],["marin_poulpe","marin_dauphin","marin_requin","marin_tortue_marine","marin_poisson_clown","marin_hippocampe","marin_etoile_mer","marin_meduse","marin_crabe","marin_raie","marin_homard","marin_crevette","marin_calmar","marin_seiche","marin_murene","marin_baleine","marin_phoque","marin_manchot","marin_morse","marin_narval","marin_poisson_globe","marin_marlin","marin_sardine","marin_oursin","marin_coquille_saint_jacques","marin_dorade","marin_sar","marin_rouget","marin_pageot","marin_pagre","marin_saupe","marin_langouste","marin_loup_mer","marin_bebe_poulpe","marin_bebe_dauphin","marin_bebe_requin","marin_bebe_tortue","marin_bebe_poisson_clown","marin_bebe_hippocampe","marin_jeune_meduse","marin_jeune_crabe","marin_jeune_raie","marin_jeune_homard","marin_jeune_calmar","marin_baleineau","marin_bebe_phoque","marin_poussin_manchot","marin_bebe_morse","marin_decor_recif","marin_decor_sable","marin_decor_rochers","marin_decor_posidonie","marin_decor_grotte","marin_decor_surface","marin_decor_haute_mer","marin_decor_banquise","marin_decor_mediterranee","marin_decor_etang_thau","marin_decor_port_sete","marin_decor_plage","marin_decor_nurserie","marin_decor_fond_propre","marin_decor_fond_pollue","marin_petit_poisson","marin_moule","marin_palourde","marin_algue","marin_posidonie","marin_krill","marin_plancton","marin_coquillage","marin_galet","marin_corail","marin_bouteille_plastique","marin_sac_plastique","marin_canette","marin_bouteille_verre","marin_gobelet","marin_paille","marin_emballage","marin_conserve","marin_carton","marin_papier","marin_bouchon","marin_pneu","marin_filet_abandonne","marin_corde","marin_barquette","marin_bac_jaune","marin_bac_vert","marin_bac_gris","marin_epuisette","marin_poisson_raye","marin_poisson_rond","marin_poisson_long","marin_bateau_peche","marin_gilet_sauvetage","marin_bottes","marin_casquette","marin_filet_range","marin_filet_deploye","marin_caisse_vide","marin_caisse_pleine","marin_glaciere","marin_panier_poisson","marin_table_preparation","marin_vehicule_livraison","marin_quai","marin_perle","marin_carnet_exploration","marin_masque","marin_palmes","marin_bouteille_plongee","marin_appareil_photo_etanche","marin_poulpe_propulsion","marin_coquillage_ouvert","marin_meduse_contractee","marin_menu_decouverte","marin_menu_bebes","marin_menu_alimentation","marin_menu_habitats","marin_menu_comptage","marin_menu_protection","marin_menu_peche_papa","marin_menu_exploration"]];
 const summary=await page.evaluate(sets=>sets.map((list,i)=>GraphicBridge.summary(['ferme','ecole','marin'][i],Object.fromEntries(list.map(id=>[id,true])))),sets);
 expect(summary.map(s=>s.knownSlots-s.missingKnownSlots.length)).toEqual([195,258,135]);expect(summary[2].missingKnownSlots).toEqual(['habitat_anemone'])
});

test('migration bêta 5 vers bêta 7 : six packs et dessin classique, associations, préférences et carnet hors ligne',async({page,context})=>{
 const baseline=path.join(root,'baseline-beta5');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.5');
 const webp=Buffer.from(await page.evaluate(async()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const g=c.getContext('2d');g.fillStyle='rgba(100,160,50,.5)';g.fillRect(0,0,8,8);const b=await new Promise(ok=>c.toBlob(ok,'image/webp',.85));return Array.from(new Uint8Array(await b.arrayBuffer()))}));
 const packs={atelier:[['atelier_gommette_requin.webp',webp],['atelier_decor_atelier.webp',webp]],maison:[["maison_decor_cuisine.webp",webp],["maison_fouet.webp",webp]],commun:[['commun_test.webp',webp],...Array.from({length:31},(_,i)=>['commun_fixture_'+i+'.webp',webp])],ferme:[['ferme_vache_adulte.webp',webp],...Array.from({length:147},(_,i)=>['ferme_fixture_'+i+'.webp',webp])],ecole:[['ecole_forme_rond_rouge.webp',webp],['ecole_lettre_a_majuscule.webp',webp],['ecole_chiffre_20.webp',webp],['ecole_temps_parcours_personnage.webp',webp]],marin:[['marin_poulpe_adulte.webp',webp],['marin_bebe_poulpe.webp',webp],['marin_decor_rochers.webp',webp],['marin_dorade.webp',webp]]};
 for(const [pack,entries] of Object.entries(packs))expect((await install(page,zip(entries),pack)).installed).toHaveLength(entries.length);
 await page.evaluate(async()=>{localStorage.setItem('drawing',document.createElement('canvas').toDataURL());localStorage.setItem('childName','Profil test');GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_test')});
 await page.evaluate(()=>{marineDiscoverySaveNext('adult_0');marineDiscoverySaveNext('baby_0')});
 const snapshot=async()=>page.evaluate(async()=>({drawing:localStorage.getItem('drawing'),atelier:(await GraphicLibrary.verifyPack('atelier')).verified.sort(),house:(await GraphicLibrary.verifyPack('maison')).verified.sort(),common:(await GraphicLibrary.verifyPack('commun')).verified.sort(),farm:(await GraphicLibrary.verifyPack('ferme')).verified.sort(),school:(await GraphicLibrary.verifyPack('ecole')).verified.sort(),marine:(await GraphicLibrary.verifyPack('marin')).verified.sort(),mapping:GraphicLibrary.mappings(),name:localStorage.getItem('childName'),motion:localStorage.getItem('giulia-reduce-motion-v1')}));
 const before=await snapshot();expect(before.atelier).toHaveLength(2);expect(before.drawing).toMatch(/^data:image/);expect(before.house).toHaveLength(2);expect(before.common).toHaveLength(32);expect(before.farm).toHaveLength(148);expect(before.school).toHaveLength(4);expect(before.marine).toHaveLength(4);expect(before.mapping).toHaveLength(1);
 serveRoot=root;await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-rc.4')&&!k.includes('petit-monde-v4.3.0-beta.5')});

 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);expect(await snapshot()).toEqual(before);
 await page.evaluate(()=>marineAlbumNext('adult',0));await expect(page.locator('[data-marine-album-key="adult_0"] [data-graphic-resolved="marin_poulpe_adulte"]')).toBeVisible();await page.locator('[data-marine-album-tab="baby"]').click();await expect(page.locator('[data-marine-album-key="baby_0"] [data-graphic-resolved="marin_bebe_poulpe"]')).toBeVisible();
 await page.evaluate(()=>marineDecorDetailNext(2));await expect(page.locator('#marineDecorViewNext')).toHaveAttribute('data-graphic-resolved','marin_decor_rochers');
 await page.evaluate(()=>schoolNumberBookNext(20));await expect(page.locator('[data-graphic-resolved="ecole_chiffre_20"]')).toBeVisible();
 await page.evaluate(()=>houseKitchenMenuNext());
 await expect(page.locator('#houseRootNext')).toHaveAttribute('data-graphic-resolved','maison_decor_cuisine');
 await page.locator('#houseUtensilsNext').click();
 await expect(page.locator('[data-house-item="fouet"] [data-graphic-resolved="maison_fouet"]')).toBeVisible();
 await page.evaluate(()=>atelier3());
 await expect(page.locator('#studioG')).toHaveAttribute('data-graphic-resolved','atelier_decor_atelier');
 await page.getByRole('button',{name:'Mon carnet',exact:true}).click();
 await expect(page.locator('#studioG .artGridG img')).toHaveAttribute('src',before.drawing);
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Gommettes',exact:true}).click();
 await expect(page.locator('[data-graphic-resolved="atelier_gommette_requin"] img')).toBeVisible();
 await page.evaluate(()=>gallery41(0));await expect(page.locator('[data-discover45="0"] img')).toHaveAttribute('data-graphic-resolved','commun_test');
});

test('Audit Atelier : les 177 textes prononcés figurent dans le registre vocal',async({page})=>{
 await open(page);
 const lines=fs.readFileSync(path.join(root,'VOICE_RECORDINGS.csv'),'utf8').split(/\r?\n/).filter(x=>x.startsWith('"atelier_'));
 const expected=lines.map(l=>JSON.parse('['+l+']')[2]);
 expect(new Set(expected).size).toBe(177);
 const actual=await page.evaluate(()=>{
 const spoken=new Set(),words=[];
 say=t=>{words.push(t);spoken.add(t)};
 function press(label){const b=[...document.querySelectorAll('#studioG button')].find(x=>x.textContent.endsWith(label));if(!b)throw Error(label);b.click()}
 atelier3();press('Dessin libre');press('Écouter');
 for(const b of document.querySelectorAll('.artStripG button'))b.click();
 press('Gomme');press('Écouter');if(words.at(-1)!=='Passe ton doigt pour gommer.')throw Error('consigne gomme');
 press('Gommettes');press('Écouter');for(const b of document.querySelectorAll('.artStripG button'))b.click();
 atelier3();press('Dessin miroir');press('Écouter');
 atelier3();press('Coloriages magiques');
 for(let i=0;i<12;i++){document.querySelectorAll('[data-motif]')[i].click();press('Écouter');press('Autre dessin')}
 for(let g=0;g<4;g++){
 atelier3();press('Je trace');document.querySelector('[data-trace-group="'+g+'"]').click();
 const n=document.querySelectorAll('[data-trace-item]').length;
 for(let i=0;i<n;i++){
 document.querySelector('[data-trace-item="'+i+'"]').click();press('Écouter');
 const steps=Number(document.querySelector('#trailG').dataset.total)/10;
 for(let j=0;j<steps;j++)press('Avancer d’un pas');
 press('Écouter');press('Choisir un modèle')
 }}
 return [...spoken]
 });
 expect(actual.filter(x=>!expected.includes(x))).toEqual([]);expect(actual.length).toBe(170)
});
test('Audit Atelier : 12 créations par page, accès aux plus anciennes et retour',async({page})=>{
 await open(page);await page.evaluate(()=>atelier3());
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await click('Coloriages magiques');await click('Arlo');
 for(let i=0;i<13;i++){await click('Garder');await expect(page.getByRole('button',{name:'Garder',exact:true})).toBeEnabled()}
 await click('Mon carnet');await expect(page.locator('.artCardG')).toHaveCount(12);
 await click('Plus anciens');await expect(page.locator('.artCardG')).toHaveCount(1);
 await click('Plus récents');await expect(page.locator('.artCardG')).toHaveCount(12);
 await click('Retour');await expect(page.locator('#studioG h2')).toHaveText('Mon atelier')
});
test('Audit Atelier : portrait et paysage, six entrées et boutons accessibles',async({page})=>{
 await open(page);
 for(const [width,height] of [[360,740],[768,1024],[1024,768]]){
 await page.setViewportSize({width,height});
 for(const name of ['Dessin libre','Dessin miroir','Gommettes','Coloriages magiques','Je trace','Mon carnet']){
 await page.evaluate(()=>atelier3());for(const title of ['Dessin libre','Dessin miroir','Gommettes','Coloriages magiques','Je trace','Mon carnet','Mes loisirs créatifs','Mon atelier libre'])await expect(page.locator('#studioG .artGridG').getByRole('button',{name:title,exact:true})).toBeVisible();
 await page.getByRole('button',{name,exact:true}).click();
 if(name==='Mon carnet')await expect(page.locator('#studioG [role=status]')).not.toBeEmpty();
 const bad=await page.evaluate(()=>[...document.querySelectorAll('#studioG button')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.offsetWidth<44||!(b.textContent.trim()||b.getAttribute('aria-label')))).map(b=>b.outerHTML.slice(0,90)));
 expect(bad).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 }
});

test('Bêta 7 : catalogue atelier, SVG avec zones inertes et import complémentaire',async({page})=>{
 await open(page);
 const json=x=>Buffer.from(JSON.stringify(x));
 const valid=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect data-zone="corps" x="1" y="1" width="30" height="30" fill="#ffffff"/><circle data-region="2" cx="16" cy="16" r="4"/></svg>');
 await install(page,zip([['atelier_craie.png',png(13)]]),'atelier');
 const before=await page.evaluate(async()=>(await GraphicLibrary.resolve('atelier',['atelier_craie'])).metadata.hash);
 const r=await install(page,zip([['manifest.json',json({univers:5,ressources:{atelier_coloriage_test:'atelier_coloriage_test.svg'}})],['atelier_coloriage_test.svg',valid]]),'atelier');
 expect(r.incompatible).toEqual([]);expect(r.warnings).not.toContain('Manifeste non reconnu : manifest.json');
 expect((await page.evaluate(()=>GraphicLibrary.verifyPack('atelier'))).verified).toEqual(expect.arrayContaining(['atelier_craie','atelier_coloriage_test']));
 expect(await page.evaluate(async()=>(await GraphicLibrary.resolve('atelier',['atelier_craie'])).metadata.hash)).toBe(before);
 expect(await page.evaluate(()=>['onclick="alert(1)"','style="fill:red"','data-zone="url(https://example.invalid)"','data-surprise="x"'].map(attr=>{
  try{GraphicLibrary.validateSVG(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect '+attr+' width="30" height="30"/></svg>'));return false}catch{return true}
 }))).toEqual([true,true,true,true]);
});

test('Bêta 7 : variantes de secours et mutualisation explicite sans confusion',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_chat.png',png(13)]]),'ferme');
 await install(page,zip([['atelier_decor_dessin.png',png(70)]]),'atelier');
 const d=await page.evaluate(()=>GraphicLibrary.associationReport());
 const row=(p,s)=>d.rows.find(x=>x.pack===p&&x.slot===s);
 expect(row('ecole','lettre_a_majuscule')).toMatchObject({dynamic:true,sourceId:null});
 expect(row('ecole','chiffre_0')).toMatchObject({dynamic:true});
 expect(row('ecole','forme_rond_bleu')).toMatchObject({dynamic:true});
 expect(row('ecole','imagier_chat')).toMatchObject({sourcePack:'ferme',sourceId:'ferme_chat',shared:true});
 expect(row('atelier','gommette_chat')).toMatchObject({sourcePack:'ferme',sourceId:'ferme_chat',shared:true});
 expect(row('atelier','decor_atelier')).toMatchObject({sourceId:'atelier_decor_dessin'});
 expect(row('atelier','coloriage_chat')).toMatchObject({state:'manquante dans la nouvelle bibliothèque'});
 expect(d.rows.filter(x=>x.pack==='atelier'&&x.slot.startsWith('coloriage_'))).toHaveLength(60);
 expect(d.summary.find(x=>x.pack==='ecole').generated).toBeGreaterThan(100);
});
test('Bêta 7 : coloriage SVG du pack, toucher, annulation et carnet local',async({page})=>{
 await open(page);
 const drawing=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><g data-zone="corps"><rect x="5" y="5" width="40" height="40" fill="#ffffff"/></g><circle data-region="2" cx="70" cy="70" r="20" fill="#ffffff"/></svg>');
 const r=await install(page,zip([['atelier_coloriage_chat.svg',drawing]]),'atelier');expect(r.incompatible).toEqual([]);
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Coloriages magiques',exact:true}).click();
 await page.getByRole('button',{name:'Pack · chat',exact:true}).click();
 const zones=page.locator('.paintSheetG [data-paint-zone]');await expect(zones).toHaveCount(2);
 await page.getByRole('button',{name:'rouge',exact:true}).click();await zones.nth(0).locator('rect').click();
 await expect(zones.nth(0).locator('rect')).toHaveAttribute('fill','#e43649');
 await expect(zones.nth(1)).toHaveAttribute('fill','#ffffff');
 await page.getByRole('button',{name:'↶ Annuler',exact:true}).click();await expect(zones.nth(0).locator('rect')).toHaveAttribute('fill','#ffffff');
 await page.getByRole('button',{name:'↷ Rétablir',exact:true}).click();await expect(zones.nth(0).locator('rect')).toHaveAttribute('fill','#e43649');
 await page.getByRole('button',{name:'Garder',exact:true}).click();await expect(page.getByRole('status')).toContainText('Ton coloriage est dans le carnet');
 await page.getByRole('button',{name:'Mon carnet',exact:true}).click();await page.getByRole('button',{name:'Pack · chat',exact:true}).click();
 await expect(page.locator('.paintSheetG rect')).toHaveAttribute('fill','#e43649');
});

test('Bêta 7 : catalogue français, référence déclarée et instruments installés',async({page})=>{
 await open(page);
 const json=x=>Buffer.from(JSON.stringify(x));
 await install(page,zip([['ferme_chien.png',png(13)]]),'ferme');
 const r=await install(page,zip([['manifest.json',json({univers:'06',fichiers:[{id:'musique_piano',fichier:'musique_piano.png',largeur:2,hauteur:2},'musique_xylophone.png']})],['musique_piano.png',png(19)],['musique_xylophone.png',png(30)]]),'musique');
 expect(r.incompatible).toEqual([]);expect(r.manifestAccepted).toHaveLength(1);
 const h=await install(page,zip([['manifest.json',json({pack:'histoires',ressources:['histoires_menu_promenade.png']})],['references_mutualisees.json',json({menu_chien_aventurier:['ferme_chien']})],['histoires_menu_promenade.png',png(80)]]),'histoires');
 expect(h.metadataRejected).toEqual([]);expect(h.metadataAccepted).toHaveLength(1);
 await page.evaluate(()=>musique3());await expect(page.locator('[data-graphic-resolved="musique_piano"]')).toBeVisible();
 await page.getByRole('button',{name:'Les instruments'}).click();await expect(page.locator('[data-instrument]')).toHaveCount(16);await expect(page.locator('[data-instrument="piano"] [data-graphic-resolved="musique_piano"]')).toBeVisible();
 await page.evaluate(()=>stories());await expect(page.locator('[data-graphic-resolved="ferme_chien"]')).toBeVisible();
 const d=await page.evaluate(()=>GraphicLibrary.associationReport());
 expect(d.rows.find(x=>x.pack==='histoires'&&x.slot==='menu_chien_aventurier')).toMatchObject({origin:'mutualisation déclarée',shared:true});
});
test('Bêta 7 : memory conserve le secret des cartes et utilise les animaux mutualisés',async({page})=>{
 await open(page);await install(page,zip([['marin_poulpe.png',png(20)],['marin_dauphin.png',png(40)],['marin_requin.png',png(60)]]),'marin');
 await page.evaluate(()=>memory());const cards=page.locator('#cards button');await expect(cards).toHaveCount(6);
 await expect(page.getByRole('button',{name:'Carte cachée'})).toHaveCount(6);
 await cards.first().click();await expect(cards.first().locator('[data-graphic-resolved]')).toBeVisible();
 await expect(page.getByRole('button',{name:'Carte cachée'})).toHaveCount(5);
});

test('Bêta 7 : mutualisation des variantes canoniques et diagnostic sans faux positifs',async({page})=>{
 await open(page);
 await install(page,zip([['ferme_chat_adulte.png',png(10)],['ferme_fruit_poire.png',png(11)]]),'ferme');
 await install(page,zip([['ecole_forme_rond.png',png(20)]]),'ecole');
 await install(page,zip([['marin_poulpe_adulte.png',png(30)]]),'marin');
 const d=await page.evaluate(()=>GraphicLibrary.associationReport());
 const row=(p,s)=>d.rows.find(x=>x.pack===p&&x.slot===s);
 expect(row('ecole','imagier_chat')).toMatchObject({sourcePack:'ferme',sourceId:'ferme_chat_adulte'});
 expect(row('ecole','imagier_poire')).toMatchObject({sourcePack:'ferme',sourceId:'ferme_fruit_poire'});
 expect(row('parc','memory_poulpe')).toMatchObject({sourcePack:'marin',sourceId:'marin_poulpe_adulte'});
 expect(row('ecole','forme_rond_bleu')).toMatchObject({dynamic:true,sourceId:null});
 expect(await page.evaluate(()=>GraphicLibrary.resolveSlot('ecole','forme_rond_bleu',GraphicBridge.candidates('ecole','forme_rond_bleu')))).toBeNull();
});
test('migration réelle bêta 6 vers bêta 7 : onze packs, historiques, données et jeux hors connexion',async({page,context})=>{
 test.setTimeout(120000);
 const baseline=path.join(root,'baseline-beta6');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.6');
 const packs={
 commun:['commun_menu_musique','commun_test'],ferme:['ferme_chat_adulte','ferme_vache_adulte'],
 ecole:['ecole_lettre_a_majuscule','ecole_chiffre_20'],marin:['marin_poulpe_adulte','marin_bebe_poulpe'],
 maison:['maison_decor_cuisine','maison_fouet'],atelier:['atelier_decor_atelier','atelier_gommette_requin'],
 musique:['musique_piano','musique_xylophone'],histoires:['histoires_menu_promenade','histoires_menu_petit_requin'],
 parc:['parc_menu_memory','parc_menu_puzzles'],parents:['parents_icone_bibliotheque','parents_icone_application'],
 saison:['saison_printemps','saison_hiver']};
 let color=1;
 for(const [pack,ids] of Object.entries(packs)){
  const r=await install(page,zip(ids.map(id=>[id+'.png',png(color++)])),pack);expect(r.installed).toHaveLength(ids.length);
 }
 // Create an older restorable pack revision and a declared association.
 const manifest=Buffer.from(JSON.stringify({schemaVersion:1,pack:'ferme',version:'migration-test',assets:[{path:'ferme_vache_adulte.png',id:'ferme_vache_adulte'}]}));
 const associations=Buffer.from(JSON.stringify({schemaVersion:1,pack:'ferme',associations:[{id:'a0',resourceId:'ferme_vache_adulte'}]}));
 await install(page,zip([['manifest.json',manifest],['correspondance_activites.json',associations],['ferme_vache_adulte.png',png(199)]]),'ferme');
 const rejected=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect data-zone="corps" x="5" y="5" width="90" height="90" fill="#ffffff"/></svg>');
 // The actual beta 6 refused these SVG; simulate a complementary ZIP containing an accepted image as well.
 const initial=await install(page,zip([['atelier_craie.png',png(66)],['atelier_coloriage_chat.svg',rejected]]),'atelier');
 expect(initial.incompatible.some(x=>x.path==='atelier_coloriage_chat.svg')).toBe(true);
 await page.evaluate(async()=>{
  localStorage.setItem('childName','Profil migration');
  localStorage.setItem('pin','1234');
  localStorage.setItem('role:chien','Chien test');
  localStorage.setItem('voice36','voix-test');
  localStorage.setItem('drawing',document.createElement('canvas').toDataURL());
  GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_test');
  marineDiscoverySaveNext('adult_0');marineDiscoverySaveNext('baby_0');
  await musicOp('readwrite',o=>o.put({id:9001,title:'Audio local de test',blob:new Blob(['audio-fixture'],{type:'audio/mpeg'}),kind:'audio'}));
  await new Promise((ok,no)=>{const q=indexedDB.open('giulia-atelier-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('pictures',{autoIncrement:true});q.onsuccess=()=>{const d=q.result,t=d.transaction('pictures','readwrite');t.objectStore('pictures').add(localStorage.getItem('drawing'));t.oncomplete=()=>{d.close();ok()};t.onerror=()=>no(t.error)};q.onerror=()=>no(q.error)});
 });
 const snapshot=()=>page.evaluate(async()=>{
  const read=(name,store)=>new Promise((ok,no)=>{const q=indexedDB.open(name,1);q.onsuccess=()=>{const d=q.result,t=d.transaction(store),a=t.objectStore(store).getAll();a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error);t.oncomplete=()=>d.close()};q.onerror=()=>no(q.error)});
  const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()))).map(n=>n.toString(16).padStart(2,'0')).join('');
  const records=await read('giulia-graphic-library-v1','packs');
  const assets=await read('giulia-graphic-library-v1','assets');
  const files=await Promise.all(assets.map(async x=>({key:x.key,hash:await digest(x.blob),type:x.blob.type})));
  const music=await read('private-music','tracks');
  return {records,files:files.sort((a,b)=>a.key.localeCompare(b.key)),music:await Promise.all(music.map(async x=>({id:x.id,title:x.title,hash:await digest(x.blob)}))),pictures:await read('giulia-atelier-v1','pictures'),settings:Object.fromEntries(['childName','pin','role:chien','voice36','drawing','giulia-reduce-motion-v1','marine_discoveries_v1','giulia-graphic-mappings-v1'].map(k=>[k,localStorage.getItem(k)]))};
 });
 const before=await snapshot();expect(before.records).toHaveLength(11);expect(before.records.find(p=>p.id==='ferme').previous).toBeTruthy();expect(before.music).toHaveLength(1);expect(before.pictures).toHaveLength(1);
 serveRoot=root;await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-rc.4')&&!k.includes('petit-monde-v4.3.0-beta.6')});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);
 expect(await snapshot()).toEqual(before);
 for(const pack of Object.keys(packs)){const r=await page.evaluate(p=>GraphicLibrary.verifyPack(p),pack);expect(r.missing).toEqual([]);expect(r.damaged).toEqual([])}
 await page.evaluate(()=>musique3());await expect(page.locator('[data-graphic-resolved="musique_piano"]')).toBeVisible();
 await page.evaluate(()=>stories());await expect(page.locator('[data-graphic-resolved="histoires_menu_promenade"]')).toBeVisible();
 await page.evaluate(()=>parc3());for(const title of ['Memory','Memory évolutif'])await expect(page.getByRole('button',{name:title,exact:true}).locator('[data-graphic-resolved="parc_menu_memory"]')).toBeVisible();
 await page.evaluate(()=>schoolNumberBookNext(20));await expect(page.locator('[data-graphic-resolved="ecole_chiffre_20"]')).toBeVisible();
 await page.evaluate(()=>atelier3());await expect(page.locator('#studioG')).toHaveAttribute('data-graphic-resolved','atelier_decor_atelier');
 const added=await install(page,zip([['atelier_coloriage_chat.svg',rejected],['atelier_craie.png',png(66)]]),'atelier');
 expect(added.incompatible).toEqual([]);expect(added.installed).toHaveLength(1);expect(added.duplicates).toHaveLength(1);
 const after=await snapshot();expect(after.records.filter(p=>p.id!=='atelier')).toEqual(before.records.filter(p=>p.id!=='atelier'));expect(after.music).toEqual(before.music);expect(after.pictures).toEqual(before.pictures);expect(after.settings).toEqual(before.settings);
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Coloriages magiques',exact:true}).click();
 await page.getByRole('button',{name:'Pack · chat',exact:true}).click();await expect(page.locator('.paintSheetG [data-paint-zone]')).toHaveCount(1);
 await page.getByRole('button',{name:'rouge',exact:true}).click();await page.locator('.paintSheetG rect').click();await expect(page.locator('.paintSheetG rect')).toHaveAttribute('fill','#e43649');
});

test('audit bêta 7 : SVG zones exclues, IDs et références isolés du DOM',async({page})=>{
 await open(page);
 const info=await page.evaluate(()=>{
  const src='<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><defs><linearGradient id=" g "><stop offset="0%" stop-color="#fff"/></linearGradient><rect data-paint-zone="faux" width="5" height="5"/></defs><g data-zone="corps"><rect width="40" height="40" fill=" url(#g) "/><g data-colorable="false"><circle cx="20" cy="20" r="5" fill="#222"/></g></g></svg>';
  const bytes=new TextEncoder().encode(src),a=GraphicLibrary.coloringModel(bytes),b=GraphicLibrary.coloringModel(bytes);
  const grad=a.svg.querySelector('linearGradient'),rect=a.regions[0].shapes[0].node;
  return {zones:a.regions.length,shapes:a.regions[0].shapes.length,fill:rect.getAttribute('fill'),id:grad.id,distinct:grad.id!==b.svg.querySelector('linearGradient').id,remaining:a.svg.querySelectorAll('[data-paint-zone],[data-zone],[data-colorable]').length,excluded:a.svg.querySelector('circle').getAttribute('fill')};
 });
 expect(info.zones).toBe(1);expect(info.shapes).toBe(1);expect(info.fill).toBe('url(#'+info.id+')');expect(info.distinct).toBe(true);expect(info.remaining).toBe(0);expect(info.excluded).toBe('#222');
});
test('audit bêta 7 : un commentaire currentColor ne rend pas une forme recolorable',async({page})=>{
 await open(page);
 const drawing=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><!-- currentColor --><circle cx="16" cy="16" r="12" fill="#ff0000"/></svg>');
 await install(page,zip([['ecole_forme_rond.svg',drawing]]),'ecole');
 const row=await page.evaluate(async()=>(await GraphicLibrary.associationReport()).rows.find(x=>x.pack==='ecole'&&x.slot==='forme_rond_bleu'));
 expect(row).toMatchObject({dynamic:true,sourceId:null});
 expect(await page.evaluate(()=>GraphicLibrary.resolveSlot('ecole','forme_rond_bleu',GraphicBridge.candidates('ecole','forme_rond_bleu')))).toBeNull();
});
test('audit bêta 7 : mise à jour incohérente refusée, bêta 6 et données utilisables hors ligne',async({page,context})=>{
 test.setTimeout(90000);
 const baseline=path.join(root,'baseline-beta6');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await install(page,zip([['ferme_chat_adulte.png',png(13)]]),'ferme');
 await page.evaluate(()=>localStorage.setItem('childName','Test mise à jour interrompue'));
 serveRoot=root;badModule=true;
 const state=await page.evaluate(async()=>{
  const reg=await navigator.serviceWorker.getRegistration();
  const result=new Promise((ok,no)=>{
   const timeout=setTimeout(()=>no(Error('Installation incohérente non terminée')),30000);
   reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(!worker)return;
    const watch=()=>{if(['redundant','activated'].includes(worker.state)){clearTimeout(timeout);ok(worker.state)}};
    worker.addEventListener('statechange',watch);watch();
   },{once:true});
  });
  await reg.update();return result;
 });
 expect(state).toBe('redundant');
 await page.waitForFunction(async()=>{const k=await caches.keys();return k.includes('petit-monde-v4.3.0-beta.6')&&!k.includes('petit-monde-v4.3.0-rc.4')});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicLibrary);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.6');expect(await size(page,'ferme','ferme_chat_adulte')).toBe(png(13).length);
 expect(await page.evaluate(()=>localStorage.getItem('childName'))).toBe('Test mise à jour interrompue');
 badModule=false;await context.setOffline(false);
 await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');
 await page.getByRole('button',{name:'Installer la mise à jour'}).click();await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GraphicLibrary);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);
 expect(await size(page,'ferme','ferme_chat_adulte')).toBe(png(13).length);
 expect(await page.evaluate(()=>localStorage.getItem('childName'))).toBe('Test mise à jour interrompue');
});

test('Bêta 7 : deux structures des coloriages du véritable ZIP atelier',async({page})=>{
 await open(page);
 const legacy=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 100 100"><rect width="100" height="100" fill="white" pointer-events="none"/><g stroke="black" stroke-width="1.85"><path d="M10 10 L80 10 L80 80 Z" fill="white" id="zone_1"/><ellipse cx="50" cy="50" rx="5" ry="5" fill="white" id="zone_2"/></g></svg>');
 const region=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect id="region_01" data-region="region_01" class="region" width="500" height="500" fill="#ffffff"/><path d="M 0 0 L 50 50" fill="none" stroke="#181818" pointer-events="none"/></svg>');
 const r=await install(page,zip([['atelier_coloriage_arbre.svg',legacy],['atelier_coloriage_bougies.svg',region]]),'atelier');
 expect(r.incompatible).toEqual([]);expect(r.installed).toHaveLength(2);
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Coloriages magiques',exact:true}).click();
 await page.getByRole('button',{name:'Pack · arbre',exact:true}).click();await expect(page.locator('.paintSheetG [data-paint-zone]')).toHaveCount(2);
 await page.getByRole('button',{name:'rouge',exact:true}).click();const target=page.locator('.paintSheetG [data-paint-zone]').first();
 const point=await target.evaluate(n=>{const p=n.ownerSVGElement.createSVGPoint();p.x=65;p.y=25;const screen=p.matrixTransform(n.getScreenCTM());return {x:screen.x,y:screen.y}});
 await page.mouse.click(point.x,point.y);await expect(page.locator('.paintSheetG [data-paint-zone]').first()).toHaveAttribute('fill','#e43649');
 await expect(page.locator('.paintSheetG rect')).toHaveAttribute('fill','white');
 await page.getByRole('button',{name:'Autre dessin',exact:true}).click();await page.getByRole('button',{name:'Pack · bougies',exact:true}).click();
 await expect(page.locator('.paintSheetG [data-paint-zone]')).toHaveCount(1);await expect(page.locator('.paintSheetG .region')).toHaveCount(0);
});

test('Bêta 7 : couleurs hexadécimales majuscules des icônes parents sans ouverture des références',async({page})=>{
 await open(page);
 const wrap=(paint)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect x="4" y="4" width="56" height="56" fill="'+paint+'" stroke="#473A64" stroke-width="2"/></svg>');
 const r=await install(page,zip([['parents_archive_zip.svg',wrap('#FFD478')],['parents_bouclier.svg',wrap('#a1B2c3')],['parents_bad_external.svg',wrap('url(https://example.invalid/a)')],['parents_bad_hex.svg',wrap('#GGD478')]]),'parents');
 expect(r.installed.map(x=>x.id).sort()).toEqual(['parents_archive_zip','parents_bouclier']);
 expect(r.incompatible).toHaveLength(2);expect(r.incompatible.every(x=>x.reason.includes('couleur ou référence interdite'))).toBe(true);
 expect((await page.evaluate(()=>GraphicLibrary.verifyPack('parents'))).verified.sort()).toEqual(['parents_archive_zip','parents_bouclier']);
});

test('Musique : accueil, comptines et trois instruments tactiles sans toucher aux chansons',async({browser})=>{
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:840}});
 try{
 const page=await context.newPage();await open(page);
 const tap=name=>page.getByRole('button',{name,exact:true}).tap();
 await page.evaluate(()=>home());await tap('La musique');for(const title of ['Mon piano','Mon xylophone','Mes cloches','Mes comptines','Mes mélodies','Les instruments','Je reproduis le rythme','Danse avec le clown','Mon petit orchestre','Les sons doux','Les nuances musicales'])await expect(page.getByRole('button',{name:title,exact:true})).toBeVisible();
 await tap('Mes comptines');await expect(page.getByText('Mes chansons musicales',{exact:false})).toBeVisible();await tap('Retour');
 for(const name of ['Mon piano','Mon xylophone','Mes cloches']){
  await tap(name);await expect(page.locator('[data-key-g]')).toHaveCount(8);
  await tap('Do');await tap('Mi');await tap('Do aigu');
  await expect(page.locator('.musicLineG span')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await tap('Enlever une note');await expect(page.locator('.musicLineG span')).toHaveCount(2);
  await tap('Nouvelle mélodie');await expect(page.locator('.musicLineG span')).toHaveCount(0);await tap('Retour')
 }
 }finally{await context.close()}
});
test('Musique : création, réécoute hors ligne, limite de 16 et arrêt des sons',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await page.evaluate(()=>{window.pitches=[];const old=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){window.pitches.push(this.frequency.value);return old.apply(this,args)};musique3()});
 await click('Mon piano');await click('Do');await click('Sol');
 const pitches=await page.evaluate(()=>window.pitches);expect(pitches[0]).toBeCloseTo(261.63,1);expect(pitches[3]).toBeCloseTo(392,1);
 await click('Garder');await expect(page.locator('#musicRoomG [role=status]')).toContainText('gardée');
 await page.evaluate(()=>{for(let i=0;i<18;i++)document.querySelector('[data-key-g="2"]').click()});
 await expect(page.locator('.musicLineG span')).toHaveCount(16);await click('Réécouter');await click('Arrêter');await expect(page.locator('#musicRoomG')).toHaveAttribute('data-playing','false');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicBridge);await page.evaluate(()=>musique3());await click('Mes mélodies');
 await page.locator('.musicGridG button').click();await expect(page.locator('.musicLineG span')).toHaveText(['Do','Sol']);await click('Réécouter');await expect(page.locator('#musicRoomG')).toHaveAttribute('data-playing','true');await expect(page.locator('#musicRoomG')).toHaveAttribute('data-playing','false')
});
test('Musique : écho progressif et nouvel essai sans pénalité',async({page})=>{
 await open(page);await page.evaluate(()=>musique3());
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await click('Le jeu de l’écho');
 await page.evaluate(()=>{window.musicalPitches=[];const start=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){window.musicalPitches.push(this.frequency.value);return start.apply(this,args)}});
 for(let size=2;size<=4;size++){
 await expect(page.locator('.musicLineG span')).toHaveCount(size);
 await page.evaluate(()=>{window.musicalPitches=[];window.listened=[];new MutationObserver(records=>{for(const key of new Set(records.map(r=>r.target)))if(key.classList.contains('isOnG'))window.listened.push(key.dataset.keyG)}).observe(document.querySelector('.musicKeysG'),{subtree:true,attributes:true,attributeFilter:['class']})});
 await click('Écouter');await expect(page.locator('#musicRoomG [role=status]')).toHaveText('À toi de jouer !');
 const notes=await page.evaluate(()=>window.listened.slice());expect(notes.length).toBe(size);
 const pitches=await page.evaluate(()=>window.musicalPitches.slice());expect(pitches.length).toBe(size*2);
 notes.forEach((note,i)=>expect(pitches[i*2]).toBeCloseTo(({0:261.63,2:329.63,4:392})[note],1));
 const key=n=>page.locator('[data-key-g="'+n+'"]');await key(notes[0]==='0'?'2':'0').click();
 await expect(page.locator('#musicRoomG [role=status]')).toContainText('Essaie');
 for(const note of notes)await key(note).click();
 await expect(page.locator('#musicRoomG [role=status]')).toContainText('Bravo');
 if(size<4)await click('Encore')
 }
});
test('Musique : pack graphique facultatif et sortie pendant la lecture',async({page})=>{
 await open(page);await install(page,zip([['musique_piano.png',png()],['musique_decor_salle_musique.png',png()]]),'musique');
 await page.evaluate(()=>musique3());await expect(page.locator('[data-graphic-resolved="musique_piano"] img')).toBeVisible();
 await expect(page.locator('#musicRoomG')).toHaveAttribute('data-graphic-resolved','musique_decor_salle_musique');
 await page.getByRole('button',{name:'Mon piano',exact:true}).click();
 await page.evaluate(()=>{window.started=0;const old=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){window.started++;return old.apply(this,args)};
 const b=document.querySelector('[data-key-g]');b.click();b.click();b.click()});
 await page.getByRole('button',{name:'Réécouter',exact:true}).click();await page.getByRole('button',{name:'Accueil',exact:true}).click();
 const atExit=await page.evaluate(()=>window.started);await page.waitForTimeout(650);expect(await page.evaluate(()=>window.started)).toBe(atExit);await expect(page.locator('#musicRoomG')).toHaveCount(0)
});

test('Musique : favoris privés et conservation des 32 fichiers hors connexion',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(async()=>{for(let i=1;i<=32;i++)await musicOp('readwrite',o=>o.put({id:i,title:'Chanson '+String(i).padStart(2,'0'),blob:new Blob(['fixture-'+i],{type:'audio/mpeg'}),kind:'audio'}));await privateSongs()});
 await expect(page.locator('#privateList .music8Track')).toHaveCount(32);
 await page.getByRole('button',{name:'Ajouter aux favoris : Chanson 03',exact:true}).click();
 await page.getByRole('button',{name:'Ajouter aux favoris : Chanson 11',exact:true}).click();
 await page.getByRole('button',{name:'Mes favoris',exact:true}).click();await expect(page.locator('#privateList .music8Track')).toHaveCount(2);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicLibrary);await page.evaluate(()=>privateSongs());
 await page.getByRole('button',{name:'Mes favoris',exact:true}).click();await expect(page.locator('#privateList .music8Track')).toHaveCount(2);
 await page.getByRole('button',{name:'Retirer des favoris : Chanson 03',exact:true}).click();await expect(page.locator('#privateList .music8Track')).toHaveCount(1);
 const result=await page.evaluate(async()=>{const t=await musicOp('readonly',o=>o.getAll());return Promise.all(t.map(async x=>({id:x.id,title:x.title,bytes:await x.blob.text()})))});
 expect(result).toEqual(Array.from({length:32},(_,i)=>({id:i+1,title:'Chanson '+String(i+1).padStart(2,'0'),bytes:'fixture-'+(i+1)})));
});
test('Musique : lecture à la suite et aléatoire sans répétition, arrêt à la navigation',async({page})=>{
 await open(page);
 await page.evaluate(async()=>{for(let i=1;i<=3;i++)await musicOp('readwrite',o=>o.put({id:i,title:'Piste '+i,blob:new Blob(['test-'+i],{type:'audio/mpeg'}),kind:'audio'}));await privateSongs()});
 await page.getByRole('button',{name:'À la suite',exact:true}).click();
 await page.locator('#privateList .tile').filter({hasText:'Piste 1'}).click();await expect(page.locator('#trackTitle')).toHaveText('Piste 1');
 await page.evaluate(()=>musicAudio.dispatchEvent(new Event('ended')));await expect(page.locator('#trackTitle')).toHaveText('Piste 2');
 await page.getByRole('button',{name:'Suivante',exact:true}).click();await expect(page.locator('#trackTitle')).toHaveText('Piste 3');
 await page.evaluate(()=>musicAudio.dispatchEvent(new Event('ended')));await expect(page.locator('#music8Position')).toHaveText('Liste terminée.');
 await page.evaluate(()=>privateSongs());await page.getByRole('button',{name:'Aléatoire',exact:true}).click();await page.locator('#privateList .tile').filter({hasText:'Piste 1'}).click();
 const seen=[];for(let i=0;i<3;i++){seen.push(await page.locator('#trackTitle').textContent());await page.evaluate(()=>musicAudio.dispatchEvent(new Event('ended')))}
 expect(new Set(seen)).toEqual(new Set(['Piste 1','Piste 2','Piste 3']));await expect(page.locator('#music8Position')).toHaveText('Liste terminée.');
 await page.evaluate(()=>{window.oldMusic8=musicAudio;home();window.oldMusic8.dispatchEvent(new Event('ended'))});expect(await page.evaluate(()=>musicAudio===null)).toBe(true);await expect(page.locator('#trackTitle')).toHaveCount(0);
});

test('Diagnostic tablette : associations exactes, priorité locale et manuelle, solides générés',async({page})=>{
 await open(page);
 const pairs=[["ferme","culture_carotte_recolte","ferme_carotte"],["ferme","culture_radis_recolte","ferme_radis"],["ecole","balance_masse","ecole_jeton"],["ecole","langage_trois","ecole_chiffre_3"],["ecole","temps_routine_dents","ecole_brosse_dents"],["atelier","gommette_papillon","atelier_papillon"],["histoires","menu_promenade","histoires_decor_foret"],["parc","menu_le_meme","parc_menu_observation"],["ferme","food8","marin_petit_poisson"],["ferme","outil_soleil","ecole_soleil"],["ferme","simulation_mains_propres","maison_mains_propres"],["ferme","simulation_four_pain","maison_four_ferme"],["ferme","simulation_cachette_arbre","ecole_arbre"],["ferme","simulation_cachette_buisson","parc_buisson"],["ecole","objet_solide_sphere","maison_balle"],["ecole","objet_solide_cylindre","marin_conserve"],["ecole","logique_papier","atelier_papier_colore"],["ecole","logique_train","parc_train"],["ecole","logique_chien","ferme_chien"],["ecole","logique_chapeau","saison_chapeau_soleil"],["ecole","logique_livre","histoires_livre_ouvert"],["ecole","alphabet_escargot","atelier_coloriage_escargot"],["ecole","alphabet_mouton","ferme_brebis"],["ecole","alphabet_nuage","commun_nuage"],["ecole","alphabet_tortue","marin_tortue_marine"],["ecole","alphabet_velo","histoires_velo"],["ecole","alphabet_yaourt","maison_yaourt"],["ecole","langage_chapeau","saison_chapeau_soleil"],["ecole","langage_chocolat","maison_chocolat"],["ecole","langage_chien","ferme_chien"],["ecole","langage_bateau","marin_bateau_peche"],["ecole","langage_mouton","ferme_brebis"],["ecole","langage_lune","histoires_lune"],["ecole","langage_livre","histoires_livre_ouvert"],["ecole","langage_tortue","marin_tortue_marine"],["ecole","langage_velo","histoires_velo"],["ecole","langage_gateau","maison_gateau_anniversaire"],["ecole","langage_cadeau","commun_cadeau_ferme"],["ecole","langage_escargot","atelier_coloriage_escargot"],["ecole","imagier_chien","ferme_chien"],["ecole","imagier_tortue","marin_tortue_marine"],["ecole","imagier_mouton","ferme_brebis"],["ecole","imagier_lit","maison_lit_fait"],["ecole","imagier_lampe","maison_lampe_allumee"],["ecole","imagier_livre","histoires_livre_ouvert"],["ecole","imagier_ciseaux","atelier_ciseaux_enfant"],["ecole","imagier_pinceau","atelier_pinceau"],["ecole","imagier_chapeau","saison_chapeau_soleil"],["ecole","imagier_pantalon","histoires_pantalon"],["ecole","imagier_train","parc_train"],["ecole","imagier_velo","histoires_velo"],["ecole","imagier_bateau","marin_bateau_peche"],["ecole","phrase_chat_dort_1","ferme_chat"],["ecole","phrase_chat_dort_2","ferme_chat_endormi"],["ecole","phrase_chien_court_1","ferme_chien"],["ecole","phrase_lapin_carotte_1","ferme_lapin"],["ecole","phrase_lapin_carotte_3","ferme_carotte"],["ecole","phrase_enfant_livre_3","histoires_livre_ouvert"],["ecole","phrase_oiseau_chante_2","musique_notes"],["ecole","phrase_enfant_plante_2","ferme_arrosoir"],["ecole","temps_meteo_nuages","commun_nuage"],["ecole","temps_routine_reveil","maison_reveil"],["ecole","temps_routine_petit_dejeuner","maison_boite_cereales"],["ecole","temps_routine_diner","maison_assiette"],["ecole","temps_routine_histoire","histoires_livre_ouvert"],["ecole","temps_routine_coucher","histoires_lune"],["atelier","gommette_soleil","ecole_soleil"],["atelier","gommette_etoile","commun_etoile_doree"],["atelier","gommette_coeur","commun_coeur"],["atelier","gommette_fleur","ecole_fleur"],["atelier","gommette_arc_en_ciel","commun_arc_en_ciel"],["atelier","gommette_poisson","marin_petit_poisson"],["atelier","gommette_tortue","marin_tortue_marine"],["atelier","gommette_cheval","ferme_etalon"],["atelier","gommette_voiture","ecole_voiture"],["atelier","gommette_velo","histoires_velo"],["atelier","gommette_bateau","marin_bateau_peche"],["atelier","gommette_ballon","commun_ballon"],["histoires","menu_chiots_sauveteurs","ferme_chiot"],["parc","menu_bulles","commun_bulle"]];
 const assets=new Map();for(const [pack,slot,id] of pairs){const p=id.split('_')[0];if(!assets.has(p))assets.set(p,new Set());assets.get(p).add(id)}
 // Synthetic PNGs named like verified tablet resources; no personal images in CI.
 for(const [pack,names] of assets)await install(page,zip([...names].map((id,i)=>[id+'.png',png((i+15)%240)])),pack);
 const report=await page.evaluate(()=>GraphicLibrary.associationReport());
 for(const [pack,slot,id] of pairs){const row=report.rows.find(r=>r.pack===pack&&r.slot===slot);expect(row,pack+'/'+slot).toMatchObject({sourceId:id,sourcePack:id.split('_')[0],state:'associée'});}
 for(const slot of ["solide_sphere","solide_cylindre","solide_cone","solide_pave","solide_pyramide"])expect(report.rows.find(r=>r.pack==='ecole'&&r.slot===slot)).toMatchObject({dynamic:true,sourceId:null});
 await install(page,zip([['ecole_imagier_chien.png',png(97)]]),'ecole');
 let hit=await page.evaluate(()=>GraphicLibrary.resolveSlot('ecole','imagier_chien',GraphicBridge.candidates('ecole','imagier_chien')));expect(hit.id).toBe('ecole_imagier_chien');
 await page.evaluate(()=>GraphicLibrary.setMapping('ecole','imagier_chien','ferme','ferme_chien'));
 hit=await page.evaluate(()=>GraphicLibrary.resolveSlot('ecole','imagier_chien',GraphicBridge.candidates('ecole','imagier_chien')));expect(hit.id).toBe('ferme_chien');expect(hit.manual).toBe(true);
 expect(report.rows.find(r=>r.pack==='marin'&&r.slot==='habitat_anemone').sourceId).toBeNull();
});
test('Diagnostic tablette : images des menus atelier, fonds carnet et accueil réellement montés',async({page})=>{
 await open(page);
 const arts=["atelier_menu_dessin","atelier_menu_gommettes","atelier_menu_coloriages","atelier_menu_graphisme","atelier_menu_galerie","atelier_decor_galerie","atelier_decor_peinture","atelier_papillon"];
 await install(page,zip(arts.map((id,i)=>[id+'.png',png(30+i)])),'atelier');
 await install(page,zip([['commun_decor_menu_principal.png',png(84)]]),'commun');
 await page.evaluate(()=>home());await expect(page.locator('#world3[data-graphic-resolved="commun_decor_menu_principal"]')).toBeVisible();
 await page.evaluate(()=>atelier3());
 for(const id of ['menu_dessin','menu_gommettes','menu_coloriages','menu_graphisme','menu_galerie','papillon'])await expect(page.locator('.artMenuArtNext [data-graphic-resolved="atelier_'+id+'"]')).toBeVisible();
 await page.getByRole('button',{name:'Mon carnet',exact:true}).click();
 await expect(page.locator('[data-graphic-kind="background"][data-graphic-resolved="atelier_decor_galerie"]')).toBeVisible();
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Coloriages magiques',exact:true}).click();
 await expect(page.locator('[data-graphic-kind="background"][data-graphic-resolved="atelier_decor_peinture"]')).toBeVisible();
});

test('Diagnostic tablette lot 2 : les 29 ressources saisonnières ont un usage réel dans l’imagier',async({page})=>{
 await open(page);
 const themes=[{"key":"printemps","decor":"decor_printemps","items":["arbre_fleuri","jonquille","tulipe"]},{"key":"ete","decor":"decor_ete","items":["glace","chapeau_soleil","lunettes_soleil","parasol","pelle_plage"]},{"key":"automne","decor":"decor_automne","items":["arbre_automnal","champignon","feuille_jaune","feuille_rouge","marron"]},{"key":"hiver","decor":null,"items":["bonhomme_neige","gants","luge","skis"]},{"key":"fetes","decor":"decor_anniversaire","items":["chapeau_fete","guirlande_fete","chaussette_noel","pere_noel","renne"]},{"key":"sorties","decor":null,"items":["bateau_aviron","rames","sac_voyage"]}];
 const ids=themes.flatMap(c=>[...(c.decor?[c.decor]:[]),...c.items]);expect(new Set(ids).size).toBe(29);
 await install(page,zip(ids.map((id,i)=>['saison_'+id+'.png',png(10+i)])),'saison');
 await page.evaluate(()=>schoolSeasonBookNext());await page.locator('#seasonLocalBookNext').click();
 for(const c of themes){
  await page.locator('[data-season-group="'+c.key+'"]').click();
  for(const id of c.items)await expect(page.locator('[data-season-local="'+id+'"] [data-graphic-resolved="saison_'+id+'"]')).toBeVisible();
  if(c.decor)await expect(page.locator('[data-graphic-kind="background"][data-graphic-resolved="saison_'+c.decor+'"]')).toBeVisible();
  await page.locator('[data-season-local]').first().click();await expect(page.locator('.seasonLocalNext [role=status]')).not.toBeEmpty();
  await page.locator('#schoolReturnNext').click();
 }
 const report=await page.evaluate(()=>GraphicLibrary.associationReport());
 expect(report.rows.filter(r=>r.pack==='saison'&&r.sourceId)).toHaveLength(29);
});
test('Diagnostic tablette lot 2 : jetons identiques et balance distincte, ourson, boîte et vêtements',async({page})=>{
 await open(page);
 await install(page,zip(['jeton','balance','boite_fermee','ourson'].map((id,i)=>['ecole_'+id+'.png',png(20+i)])),'ecole');
 await install(page,zip([['histoires_tenue_jour.png',png(41)],['histoires_giulia.png',png(42)]]),'histoires');
 await install(page,zip([['ferme_barriere_fermee.png',png(43)],['ferme_pousse.png',png(45)]]),'ferme');
 await install(page,zip([['ecole_menu_suites.png',png(44)]]),'ecole');
 const report=await page.evaluate(()=>GraphicLibrary.associationReport());
 for(const [pack,slot,id] of [['ecole','balance_masse','ecole_jeton'],['ecole','balance','ecole_balance'],['ecole','objet_solide_pave','ecole_boite_fermee'],['ecole','temps_parcours_personnage','ecole_ourson'],['ecole','temps_routine_habillage','histoires_tenue_jour'],['ecole','phrase_enfant_livre_1','histoires_giulia'],['ecole','phrase_enfant_plante_1','histoires_giulia'],['ecole','phrase_enfant_plante_3','ferme_pousse'],['ecole','logique_plante','ferme_pousse'],['ferme','simulation_enclos','ferme_barriere_fermee'],['parc','menu_suites_logiques','ecole_menu_suites']])expect(report.rows.find(r=>r.pack===pack&&r.slot===slot)?.sourceId,pack+'/'+slot).toBe(id);
 await page.evaluate(()=>schoolBalanceNext(2));
 await expect(page.locator('#logicLeftNext [data-graphic-resolved="ecole_jeton"]')).toHaveCount(2);
 await expect(page.locator('.schoolMenuLocalIconNext [data-graphic-resolved="ecole_balance"]')).toBeVisible();
 await page.locator('#logicMassAddNext').click();await page.locator('#logicMassAddNext').click();await page.locator('#logicBalanceCheckNext').click();await expect(page.locator('#logicBeamNext')).toHaveAttribute('data-state','equal');
});

test('Diagnostic lot 3 : bibliothèque illustrée, lecture complète, question et favoris locaux',async({page})=>{
 await open(page);
 const slots=["menu_interactives","menu_animaux","menu_aventures","menu_famille","menu_soir","menu_favoris","decor_bibliotheque_magique","coffre_histoires","marque_page","couverture_aventure","decor_foret","giulia_marche","arthur","giulia","arthur_assis","giulia_joyeuse","arthur_bras_leves","couverture_emotions","giulia_surprise","giulia_triste","couverture_ferme","couverture_grands_parents","decor_grands_parents","livre_ouvert","giulia_assise","giulia_bras_leves","couverture_montagne","decor_montagne","bonnet","echarpe","couverture_neige","decor_neige","tenue_hiver","couverture_noel","decor_noel","giulia_endormie","couverture_paniers_maman","maman_manon","couverture_partage","livre_ferme","couverture_peur_noir","pyjama","lune","veilleuse","etoiles","couverture_rentree","tenue_jour","couverture_velo","velo","casque_velo"];
 await install(page,zip(slots.map((id,i)=>['histoires_'+id+'.png',png(i+10)])),'histoires');
 await page.evaluate(()=>stories());await page.locator('#storyIllustratedEntryNext').click();
 await expect(page.locator('[data-story-id]')).toHaveCount(12);
 for(const id of ["aventure","emotions","ferme","grands_parents","montagne","neige","noel","paniers_maman","partage","peur_noir","rentree","velo"])await expect(page.locator('[data-story-id="'+id+'"] [data-graphic-resolved="histoires_couverture_'+id+'"]')).toBeVisible();
 await page.locator('[data-story-id="peur_noir"]').click();
 await expect(page.locator('#storyReaderNext [data-graphic-resolved="histoires_pyjama"]')).toBeVisible();
 await page.getByRole('button',{name:'Ajouter aux favoris',exact:true}).click();
 await page.getByRole('button',{name:'Suivante',exact:true}).click();
 await expect(page.locator('#storyReaderNext [data-graphic-resolved="histoires_veilleuse"]')).toBeVisible();
 await page.getByRole('button',{name:'Suivante',exact:true}).click();
 await expect(page.locator('#storyReaderNext [data-graphic-resolved="histoires_giulia_endormie"]')).toBeVisible();
 await page.getByRole('button',{name:'Petite question',exact:true}).click();
 await page.locator('[data-story-answer="1"]').click();await expect(page.locator('#storyQuestionNext [role=status]')).toContainText('essayer encore');
 await page.locator('[data-story-answer="0"]').click();await expect(page.locator('#storyQuestionNext [role=status]')).toContainText('Bravo');
 await page.getByRole('button',{name:'Choisir une autre histoire'}).click();await page.locator('[data-story-group="favoris"]').click();
 await expect(page.locator('[data-story-id]')).toHaveCount(1);await expect(page.locator('[data-story-id="peur_noir"]')).toBeVisible();
});
test('Diagnostic lot 3 : parc, huit objets, mouvements et construction en images',async({page})=>{
 await open(page);const slots=["menu_observation","menu_motricite","menu_construction","decor_jardin_magique","decor_motricite","decor_construction","blocs","tour","pyramide","bateau_jouet","cerceau","jumelles","loupe","moulin_vent","panier_basket","quilles","train","bras_leves","accroupi","etirement","toucher_pieds","un_pied","marche_animale","sauter","danser"];
 await install(page,zip(slots.map((id,i)=>['parc_'+id+'.png',png(i+20)])),'parc');
 await page.evaluate(()=>parc3());await page.getByRole('button',{name:'Cherche et trouve',exact:true}).click();
 for(let i=0;i<8;i++){const target=await page.locator('#parkObservationNext').getAttribute('data-observation-target');const b=page.locator('[data-observation-choice="'+target+'"]');await expect(b.locator('[data-graphic-resolved="parc_'+target+'"]')).toBeVisible();await b.click()}
 await expect(page.locator('#parkObservationNext')).toContainText('retrouvé les huit objets');
 await page.evaluate(()=>parc3());await page.getByRole('button',{name:'Je bouge doucement',exact:true}).click();
 for(const id of ["bras_leves","accroupi","etirement","toucher_pieds","un_pied","marche_animale","sauter","danser"]){await expect(page.locator('#parkMovementNext [data-graphic-resolved="parc_'+id+'"]')).toBeVisible();await page.getByRole('button',{name:'Passer au mouvement suivant'}).click()}
 await page.evaluate(()=>parc3());await page.getByRole('button',{name:'Construire une tour',exact:true}).click();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'Ajouter un bloc',exact:true}).click();
 await expect(page.locator('#parkConstructionNext .illustratedSceneNext [data-graphic-resolved="parc_blocs"]')).toHaveCount(3);
 await page.getByRole('button',{name:'Vérifier',exact:true}).click();await expect(page.locator('#parkConstructionNext [role=status]')).toContainText('Bravo');
 await expect(page.locator('#parkConstructionNext .illustratedSceneNext [data-graphic-resolved="parc_tour"]')).toBeVisible();
});
test('Diagnostic lot 3 : rythme en images et danse sans caméra',async({page})=>{
 await open(page);const slots=["menu_rythmes","menu_danse","decor_scene","metronome","baguettes","decor_danse","clown_bras_leves","clown_bras_ecartes","clown_danse"];
 await install(page,zip(slots.map((id,i)=>['musique_'+id+'.png',png(i+30)])),'musique');
 await page.evaluate(()=>musique3());await page.getByRole('button',{name:'Je reproduis le rythme',exact:true}).click();
 await expect(page.locator('#musicRhythmNext [data-graphic-resolved="musique_metronome"]')).toBeVisible();
 await page.getByRole('button',{name:'Écouter le modèle'}).click();await expect(page.getByRole('button',{name:'Frapper un battement'})).toBeEnabled();
 await page.getByRole('button',{name:'Frapper un battement'}).click();await page.getByRole('button',{name:'Frapper un battement'}).click();
 await page.getByRole('button',{name:'Vérifier',exact:true}).click();await expect(page.locator('#musicRhythmNext [role=status]')).toContainText('Bravo');
 await page.evaluate(()=>musique3());await page.getByRole('button',{name:'Danse avec le clown',exact:true}).click();
 for(const id of ['clown_bras_leves','clown_bras_ecartes','clown_danse']){await expect(page.locator('#musicDanceNext [data-graphic-resolved="musique_'+id+'"]')).toBeVisible();await page.getByRole('button',{name:'Mouvement suivant'}).click()}
});

test('Diagnostic lot 4 : puzzles 2 à 20 pièces avec illustration locale',async({page})=>{
 await open(page);await install(page,zip([['parc_decor_prairie.png',png(74)],['parc_decor_puzzles.png',png(75)]]),'parc');
 await page.evaluate(()=>parc3());await page.evaluate(()=>{const r=document.querySelector('#m');for(let i=0;i<18;i++)adaptiveRoundNext('park-puzzle',r).right()});await page.getByRole('button',{name:'Puzzles progressifs'}).click();await expect(page.locator('[data-puzzle-level]')).toHaveCount(0);await page.locator('[data-puzzle-picture="decor_prairie"]').click();
 const root=page.locator('#puzzleProgressNext');await expect(root).toHaveAttribute('data-puzzle-total','20');await expect(page.locator('#puzzlePiecesNext [data-piece]')).toHaveCount(20);
 await expect(page.locator('#puzzlePiecesNext [data-piece]').first()).toHaveCSS('background-image',/blob:/);
 for(let i=0;i<20;i++){await page.locator('[data-piece="'+i+'"]').click();await page.locator('[data-target="'+i+'"]').click()}
 await expect(root).toHaveAttribute('data-puzzle-placed','20');await expect(root.getByRole('status')).toContainText('terminé');
 await page.evaluate(()=>{const r=document.querySelector('#m');for(let i=0;i<12;i++)adaptiveRoundNext('park-puzzle',r).wrong()});await root.getByRole('button',{name:'Un autre puzzle'}).click();await page.locator('[data-puzzle-picture="decor_prairie"]').click();await expect(page.locator('#puzzleProgressNext')).toHaveAttribute('data-puzzle-total','2');
});
test('Diagnostic lot 4 : memory évolutif et cartes masquées',async({page})=>{
 await open(page);await install(page,zip([['parc_dos_carte.png',png(90)],['parc_train.png',png(91)]]),'parc');
 await page.evaluate(()=>parc3());await page.evaluate(()=>{const r=document.querySelector('#m');for(let i=0;i<18;i++)adaptiveRoundNext('park-memory',r).right()});await page.getByRole('button',{name:'Memory évolutif'}).click();
 const root=page.locator('#memoryProgressNext'),cards=root.locator('.progressiveMemoryNext button');await expect(cards).toHaveCount(16);await expect(cards.first().locator('[data-graphic-resolved="parc_dos_carte"]')).toBeVisible();await expect(root.locator('[data-revealed="true"]')).toHaveCount(0);
 await cards.first().click();await expect(root.locator('[data-revealed="true"]')).toHaveCount(1);await expect(cards.first()).not.toHaveAttribute('aria-label','Carte cachée');
 await page.locator('.nav39').click();await page.evaluate(()=>{const r=document.querySelector('#m');for(let i=0;i<12;i++)adaptiveRoundNext('park-memory',r).wrong()});await page.getByRole('button',{name:'Memory évolutif'}).click();await expect(root.locator('.progressiveMemoryNext button')).toHaveCount(4);
});
test('Diagnostic lot 4 : labyrinthe, murs et arrivée accessibles',async({page})=>{
 await open(page);await install(page,zip([['parc_depart.png',png(70)],['parc_arrivee.png',png(71)],['parc_rocher.png',png(72)],['parc_buisson.png',png(73)]]),'parc');
 await page.evaluate(()=>parc3());await page.getByRole('button',{name:'Les labyrinthes',exact:true}).click();await expect(page.locator('#mazeGameNext')).toHaveAttribute('data-adaptive-level','0');
 const root=page.locator('#mazeGameNext');await expect(root).toHaveAttribute('data-maze-position','0,0');await expect(root.locator('[data-maze-here] [data-graphic-resolved="parc_depart"]')).toBeVisible();
 await root.locator('[data-maze-move="1,0"]').click();await root.locator('[data-maze-move="0,1"]').click();await expect(root).toHaveAttribute('data-maze-position','1,0');await expect(root.getByRole('status')).toContainText('fermé');
 await root.locator('[data-maze-move="1,0"]').click();await root.locator('[data-maze-move="0,1"]').click();await root.locator('[data-maze-move="0,1"]').click();await expect(root.getByRole('status')).toContainText('arrivée');
});
test('Diagnostic lot 4 : orchestre, choix bornés et arrêt du son',async({page})=>{
 await open(page);await install(page,zip(['menu_orchestre','pupitre','microphone','rideau','projecteur','enceinte','piano','triangle','cloches','tambour'].map((id,i)=>['musique_'+id+'.png',png(20+i)])),'musique');
 await page.evaluate(()=>musique3());await page.getByRole('button',{name:'Mon petit orchestre',exact:true}).click();const root=page.locator('#orchestraNext');
 await expect(root.locator('[data-graphic-resolved="musique_pupitre"]')).toBeVisible();
 for(const id of ['piano','triangle','cloches','tambour'])await root.locator('[data-orchestra-instrument="'+id+'"]').click();
 await expect(root).toHaveAttribute('data-orchestra-selected','3');await root.getByRole('button',{name:'Rapide',exact:true}).click();await root.getByRole('button',{name:'Un peu plus fort'}).click();
 await root.getByRole('button',{name:'Jouer ensemble'}).click();await expect(root).toHaveAttribute('data-orchestra-playing','true');await root.getByRole('button',{name:'Arrêter',exact:true}).click();await expect(root).toHaveAttribute('data-orchestra-playing','false');
});

test('Diagnostic lot 5 : manipulation des anneaux et panier, ordre exact',async({page})=>{
 await open(page);await install(page,zip(['cerceau','cachette','cadre_carte','menu_manipulation','panier_basket','panneau_direction'].map((id,i)=>['parc_'+id+'.png',png(10+i)])),'parc');
 await page.evaluate(()=>parc3());await page.getByRole('button',{name:'Mes jeux de manipulation',exact:true}).click();
 await page.getByRole('button',{name:'Les anneaux',exact:true}).click();
 await page.locator('[data-ring="2"]').click();await page.getByRole('button',{name:'Poser l’anneau'}).click();await expect(page.locator('#ringsNext')).toHaveAttribute('data-rings-placed','0');
 for(let i=0;i<3;i++){await page.locator('[data-ring="'+i+'"]').click();await page.getByRole('button',{name:'Poser l’anneau'}).click()}
 await expect(page.locator('#ringsNext')).toHaveAttribute('data-rings-placed','3');await page.locator('.nav39').click();
 await page.getByRole('button',{name:'La balle dans le panier'}).click();for(let i=0;i<3;i++){await page.getByRole('button',{name:'Prendre le ballon'}).click();await page.getByRole('button',{name:'Mettre dans le panier'}).click()}await expect(page.locator('#basketGameNext')).toHaveAttribute('data-basket-count','3');
});
test('Diagnostic lot 5 : nuances sonores, comparaison de fréquences et accessoires du clown',async({page})=>{
 await open(page);await install(page,zip(['chapeau_clown','nez_rouge','chaussures_clown','visage_souriant'].map((id,i)=>['musique_'+id+'.png',png(20+i)])),'musique');
 await page.evaluate(()=>{window.testPitches=[];const old=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){window.testPitches.push(this.frequency.value);return old.apply(this,args)};musique3()});
 await page.getByRole('button',{name:'Les nuances musicales',exact:true}).click();await page.getByRole('button',{name:'Grave ou aigu ?',exact:true}).click();
 const root=page.locator('#soundCompareNext');await expect(root.locator('[data-sound-answer="0"]')).toBeDisabled();
 for(let i=0;i<2;i++){await root.locator('[data-listen="'+i+'"]').click();await expect(root.locator('[data-listen="'+i+'"]')).toBeEnabled()}
 const pitches=await page.evaluate(()=>window.testPitches);expect(pitches.slice(-2).sort((a,b)=>a-b)).toEqual([220,660]);
 await root.locator('[data-sound-answer="'+(pitches.at(-2)===660?0:1)+'"]').click();await expect(root.getByRole('status')).toContainText('Bravo');
 await page.locator('.nav39').click();await page.getByRole('button',{name:'Habille le clown'}).click();
 for(const id of ['chapeau_clown','nez_rouge','chaussures_clown']){const b=page.locator('[data-clown-item="'+id+'"]');await expect(b.locator('[data-graphic-resolved="musique_'+id+'"]')).toBeVisible();await b.click()}await expect(page.locator('#clownDressNext')).toHaveAttribute('data-clown-items','3');
});
test('Diagnostic lot 5 : histoires à choix et noms de famille locaux',async({page})=>{
 await open(page);await install(page,zip(['mamie_cilou','papa_enzo','tenue_pluie','tenue_plage'].map((id,i)=>['histoires_'+id+'.png',png(30+i)])),'histoires');
 await page.evaluate(()=>{localStorage.setItem('role:mamie 1','Mamie test');stories()});
 await page.getByRole('button',{name:'À toi de choisir la suite',exact:true}).click();await page.getByRole('button',{name:'Une journée avec la famille',exact:true}).click();
 const b=page.locator('[data-family-role="mamie 1"]');await expect(b).toContainText('Mamie test');await expect(b.locator('[data-graphic-resolved="histoires_mamie_cilou"]')).toBeVisible();await b.click();
 await page.getByRole('button',{name:'Faire un dessin',exact:true}).click();await expect(page.locator('#familyChoiceNext')).toHaveAttribute('data-story-stage','draw');await expect(page.locator('#familyChoiceNext')).toContainText('Mamie test');
 await page.getByRole('button',{name:'Une autre aventure'}).click();await page.getByRole('button',{name:'La promenade au bord de l’eau'}).click();await page.getByRole('button',{name:'De la pluie'}).click();await expect(page.locator('#waterChoiceNext')).toHaveAttribute('data-story-stage','rain');await expect(page.locator('#waterChoiceNext [data-graphic-resolved="histoires_tenue_pluie"]')).toBeVisible();
});

test('Diagnostic lot 6 : mosaïque, annulation et création modifiable dans le carnet',async({page})=>{
 await open(page);await install(page,zip([['atelier_menu_loisirs.png',png(10)],['atelier_mosaique.png',png(11)],['atelier_decor_loisirs.png',png(12)]]),'atelier');
 await page.evaluate(()=>atelier3());await page.locator('#craftEntryNext').click();await page.locator('[data-craft-mode="mosaic"]').click();
 const root=page.locator('#craftEditorNext');await expect(root.locator('[data-craft-cell]')).toHaveCount(36);
 await root.locator('[data-craft-value="rouge"]').click();await root.locator('[data-craft-cell="0"]').click();await root.locator('[data-craft-value="bleu"]').click();await root.locator('[data-craft-cell="1"]').click();
 await expect(root).toHaveAttribute('data-craft-filled','2');await root.getByRole('button',{name:'Annuler',exact:true}).click();await expect(root).toHaveAttribute('data-craft-filled','1');await root.getByRole('button',{name:'Rétablir',exact:true}).click();await expect(root).toHaveAttribute('data-craft-filled','2');
 await root.getByRole('button',{name:'Garder la création'}).click();await expect(root.getByRole('status')).toContainText('dans le carnet');
 await root.getByRole('button',{name:'Mon carnet',exact:true}).click();await page.getByRole('button',{name:/Mes mosaïques · Dessin/}).click();await expect(root).toHaveAttribute('data-craft-filled','2');await expect(root.locator('[data-craft-cell="1"]')).toHaveAttribute('aria-label','Case 2 : bleu');
});
test('Diagnostic lot 6 : collage et carte, ressources réelles raccordées',async({page})=>{
 await open(page);await install(page,zip(['papier_colore','plume','papillon','carte_vierge','tampon','coccinelle','colle','gomme'].map((id,i)=>['atelier_'+id+'.png',png(20+i)])),'atelier');
 await page.evaluate(()=>atelier3());await page.locator('#craftEntryNext').click();await page.locator('[data-craft-mode="collage"]').click();const root=page.locator('#craftEditorNext');
 await root.locator('[data-craft-value="plume"]').click();await root.locator('[data-craft-cell="0"]').click();await expect(root.locator('[data-craft-cell="0"] [data-graphic-resolved="atelier_plume"]')).toBeVisible();
 await root.locator('[data-craft-value="erase"]').click();await root.locator('[data-craft-cell="0"]').click();await expect(root).toHaveAttribute('data-craft-filled','0');
 await page.locator('.nav39').click();await page.locator('[data-craft-mode="card"]').click();await root.locator('[data-craft-value="tampon"]').click();await root.locator('[data-craft-cell="2"]').click();await expect(root.locator('[data-craft-cell="2"] [data-graphic-resolved="atelier_tampon"]')).toBeVisible();
});
test('Diagnostic lot 6 : perles et habillage, modèle et vêtements locaux',async({page})=>{
 await open(page);await install(page,zip([['atelier_personnage_base.png',png(41)],['atelier_perle_fil.png',png(42)]]),'atelier');await install(page,zip([['histoires_tenue_pluie.png',png(43)]]),'histoires');
 await page.evaluate(()=>atelier3());await page.locator('#craftEntryNext').click();await page.locator('[data-craft-mode="beads"]').click();const root=page.locator('#craftEditorNext');
 for(let i=0;i<8;i++){await root.locator('[data-craft-value="'+(i%2?'jaune':'rouge')+'"]').click();await root.locator('[data-craft-cell="'+i+'"]').click()}
 await root.getByRole('button',{name:'Vérifier le modèle'}).click();await expect(root.getByRole('status')).toContainText('Bravo');
 await page.locator('.nav39').click();await page.locator('[data-craft-mode="dress"]').click();await expect(root.locator('.craftDressBaseNext [data-graphic-resolved="atelier_personnage_base"]')).toBeVisible();await root.locator('[data-craft-value="tenue_pluie"]').click();await root.locator('[data-craft-cell="0"]').click();await expect(root.locator('[data-craft-cell="0"] [data-graphic-resolved="histoires_tenue_pluie"]')).toBeVisible();
 expect(await page.evaluate(()=>GiuliaCraft.valid({type:'craft-v1',mode:'dress',values:['<script>',null,null]}))).toBe(false);
});

test('Diagnostic lot 7 : gommettes libres, vrai déplacement tactile, annulation et PNG',async({page})=>{
 await open(page);await install(page,zip([['atelier_papillon.png',png(74)],['atelier_papier_colore.png',png(75)]]),'atelier');
 await page.evaluate(()=>atelier3());await page.locator('#freeCraftEntryNext').click();await page.locator('[data-free-craft-mode="stickers"]').click();
 const root=page.locator('#freeCraftEditorNext'),c=root.locator('canvas');await root.locator('[data-free-value="gommette_papillon"]').click();
 await c.scrollIntoViewIfNeeded();const b=await c.boundingBox(),x=b.x+b.width*.28,y=b.y+b.height*.33;
 expect(await c.evaluate((el,p)=>document.elementFromPoint(p.x,p.y)===el,{x,y})).toBe(true);
 const session=await page.context().newCDPSession(page);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect(root).toHaveAttribute('data-free-craft-count','1');
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+b.width*.3,y:y+b.height*.2}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect(root.getByRole('status')).toContainText('déplacée');
 await root.getByRole('button',{name:'Annuler',exact:true}).click();await expect(root).toHaveAttribute('data-free-craft-count','1');
 await root.getByRole('button',{name:'Garder la création'}).click();await expect(root.getByRole('status')).toContainText('dans le carnet');
 const d=page.waitForEvent('download');await root.getByRole('button',{name:'Exporter en PNG'}).click();const download=await d;expect(download.suggestedFilename()).toBe('giulia-stickers.png');expect(fs.readFileSync(await download.path()).subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));
 await root.getByRole('button',{name:'Mon carnet',exact:true}).click();await page.getByRole('button',{name:/Mes gommettes libres · Dessin/}).click();await expect(root).toHaveAttribute('data-free-craft-count','1');await session.detach()
});
test('Diagnostic lot 7 : sable tactile, limites du modèle et export',async({page})=>{
 await open(page);await page.evaluate(()=>atelier3());await page.locator('#freeCraftEntryNext').click();await page.locator('[data-free-craft-mode="sand"]').click();
 const root=page.locator('#freeCraftEditorNext'),c=root.locator('canvas');await c.scrollIntoViewIfNeeded();const b=await c.boundingBox();await page.mouse.move(b.x+b.width*.2,b.y+b.height*.4);await page.mouse.down();await page.mouse.move(b.x+b.width*.7,b.y+b.height*.6,{steps:10});await page.mouse.up();
 await expect(root).toHaveAttribute('data-free-craft-count','1');await root.getByRole('button',{name:'Annuler',exact:true}).click();await expect(root).toHaveAttribute('data-free-craft-count','0');await root.getByRole('button',{name:'Rétablir',exact:true}).click();await expect(root).toHaveAttribute('data-free-craft-count','1');
 expect(await page.evaluate(()=>GiuliaCraft.valid({type:'craft-free-v1',mode:'sand',values:[{color:'rouge',width:20,points:[[1,2],[-1,3]]}]}))).toBe(false);
 const d=page.waitForEvent('download');await root.getByRole('button',{name:'Exporter en PNG'}).click();expect((await d).suggestedFilename()).toBe('giulia-sand.png')
});
test('Diagnostic lot 7 : palette vers feuille et export des cinq ateliers précédents',async({page})=>{
 await open(page);await page.evaluate(()=>atelier3());await page.locator('#freeCraftEntryNext').click();await page.locator('[data-free-craft-mode="collage"]').click();const root=page.locator('#freeCraftEditorNext'),button=root.locator('[data-free-value="plume"]'),c=root.locator('canvas');await c.scrollIntoViewIfNeeded();await button.scrollIntoViewIfNeeded();const a=await button.boundingBox(),b=await c.boundingBox();
 expect(await button.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);
 expect(await c.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el})).toBe(true);
 await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5,{steps:8});await page.mouse.up();await expect(root).toHaveAttribute('data-free-craft-count','1');
 await page.evaluate(()=>atelier3());await page.locator('#craftEntryNext').click();await page.locator('[data-craft-mode="mosaic"]').click();await page.locator('[data-craft-cell="0"]').click();const d=page.waitForEvent('download');await page.getByRole('button',{name:'Exporter en PNG'}).click();const download=await d;expect(download.suggestedFilename()).toBe('giulia-mosaic.png');expect(fs.readFileSync(await download.path()).subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));
});

 test('Diagnostic lot 8 : palette paginée, sélection et retour sur la première page',async({page})=>{
 await open(page);await page.evaluate(()=>atelier3());await page.locator('#freeCraftEntryNext').click();await page.locator('[data-free-craft-mode="stickers"]').click();
 const root=page.locator('#freeCraftEditorNext');await expect(root.locator('[data-free-value="gommette_soleil"]')).toBeVisible();await expect(root.locator('[data-free-value="gommette_poisson"]')).toBeHidden();
 await root.getByRole('button',{name:'Images suivantes'}).click();await expect(root.locator('[data-free-value="gommette_poisson"]')).toBeVisible();await root.locator('[data-free-value="gommette_poisson"]').click();await root.getByRole('button',{name:'Poser au centre'}).click();await expect(root).toHaveAttribute('data-free-craft-count','1');
 await root.getByRole('button',{name:'Images précédentes'}).click();await expect(root.locator('[data-free-value="gommette_soleil"]')).toBeVisible();await expect(root.getByRole('button',{name:'Images précédentes'})).toBeDisabled();
 });

test('Diagnostic lot 9 : coucher sans quiz, progression manuelle et fin tranquille',async({page})=>{
 await open(page);await install(page,zip(['lune','etoiles','giulia_endormie','giulia_assise'].map((id,i)=>['histoires_'+id+'.png',png(90+i)])),'histoires');
 await page.evaluate(()=>stories());await page.getByRole('button',{name:'Le temps du coucher',exact:true}).click();
 await expect(page.locator('#bedtimeMenuNext')).toHaveClass(/bedtimeNext/);await page.getByRole('button',{name:'Le secret de la petite lune',exact:true}).click();
 const root=page.locator('#bedtimeReaderNext');await expect(root).toHaveAttribute('data-bedtime-page','0');await expect(root.locator('[data-graphic-resolved="histoires_lune"]')).toBeVisible();
 await root.getByRole('button',{name:'Écouter doucement'}).click();await root.getByRole('button',{name:'Arrêter la lecture'}).click();
 await root.getByRole('button',{name:'Suivante'}).click();await expect(root).toHaveAttribute('data-bedtime-page','1');
 await root.getByRole('button',{name:'Précédente'}).click();await expect(root).toHaveAttribute('data-bedtime-page','0');
 await root.getByRole('button',{name:'Suivante'}).click();await root.getByRole('button',{name:'Suivante'}).click();
 await expect(root.locator('[data-graphic-resolved="histoires_giulia_endormie"]')).toBeVisible();await root.getByRole('button',{name:'Bonne nuit',exact:true}).click();await expect(page.locator('#bedtimeEndNext')).toContainText('L’histoire est terminée');await expect(page.locator('#storyQuestionNext')).toHaveCount(0);
});
test('Diagnostic lot 9 : embranchements réversibles, autre chemin et redémarrage',async({page})=>{
 await open(page);await page.evaluate(()=>stories());await page.getByRole('button',{name:'Mes aventures à choix',exact:true}).click();await page.getByRole('button',{name:'Une rencontre en forêt',exact:true}).click();
 const root=page.locator('#adventureChoiceNext');await root.getByRole('button',{name:'Écouter les oiseaux',exact:true}).click();await expect(root).toHaveAttribute('data-adventure-node','1');
 await root.getByRole('button',{name:'Revenir au choix précédent'}).click();await expect(root).toHaveAttribute('data-adventure-node','0');
 await root.getByRole('button',{name:'Regarder les arbres',exact:true}).click();await expect(root).toHaveAttribute('data-adventure-node','2');
 await root.getByRole('button',{name:'Raconter ta découverte'}).click();await expect(root).toHaveAttribute('data-adventure-node','3');await root.getByRole('button',{name:'Recommencer'}).click();await expect(root).toHaveAttribute('data-adventure-node','0');
});
test('Diagnostic lot 9 : listes musicales privées, ordre, persistance hors ligne et suppression sans perte',async({page,context})=>{
 await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(async()=>{for(let i=1;i<=3;i++)await musicOp('readwrite',o=>o.put({id:i,title:'Piste '+i,blob:new Blob(['test-'+i],{type:'audio/mpeg'}),kind:'audio'}));await privateSongs()});
 await page.getByRole('button',{name:'Gérer mes listes',exact:true}).click();await page.getByRole('button',{name:'Créer une liste',exact:true}).click();
 const editor=page.locator('#musicListEditorNext');await editor.getByRole('textbox',{name:'Nom de la liste'}).fill('Mes chansons du soir');await editor.getByRole('button',{name:'＋ Piste 1',exact:true}).click();await editor.getByRole('button',{name:'＋ Piste 3',exact:true}).click();await editor.getByRole('button',{name:'Monter Piste 3',exact:true}).click();await editor.getByRole('button',{name:'Enregistrer la liste'}).click();
 await expect(page.locator('#privateList .tile')).toHaveText([/Piste 3$/,/Piste 1$/]);await page.getByRole('button',{name:'À la suite',exact:true}).click();await page.locator('#privateList .tile').first().click();await expect(page.locator('#trackTitle')).toHaveText('Piste 3');await page.getByRole('button',{name:'Suivante',exact:true}).click();await expect(page.locator('#trackTitle')).toHaveText('Piste 1');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicLibrary);await page.evaluate(()=>privateSongs());await page.getByRole('button',{name:'Mes chansons du soir',exact:true}).click();await expect(page.locator('#privateList .tile')).toHaveText([/Piste 3$/,/Piste 1$/]);
 await page.getByRole('button',{name:'Gérer mes listes',exact:true}).click();await editor.getByRole('button',{name:'Modifier Mes chansons du soir',exact:true}).click();await editor.getByRole('button',{name:'Supprimer la liste',exact:true}).click();await editor.getByRole('button',{name:'Confirmer la suppression',exact:true}).click();await expect(page.locator('#privateList .tile')).toHaveCount(3);
 expect(await page.evaluate(async()=>Promise.all((await musicOp('readonly',o=>o.getAll())).map(t=>t.blob.text())))).toEqual(['test-1','test-2','test-3']);
});

async function unlockParentNext(page,pin='1234'){
 await page.evaluate(()=>parents());const overlay=page.locator('#pinOverlay');await expect(overlay).toBeVisible();for(const n of pin)await overlay.locator('[data-pin-digit="'+n+'"]').click();await expect(page.locator('#safe402')).toBeVisible()
}
test('Diagnostic lot 10 : profils séparés, prénoms, favoris et carnets sans perte',async({page})=>{
 await open(page);await page.evaluate(()=>{localStorage.setItem('pin','1234');localStorage.setItem('childName','Profil initial');localStorage.setItem('role:papa','Papa initial');localStorage.setItem('giulia-story-favorites-v1','["aventure"]')});
 await unlockParentNext(page);await page.getByRole('button',{name:'Gérer les profils',exact:true}).click();
 await page.getByLabel('Prénom du nouveau profil').fill('Deuxième');await page.getByRole('button',{name:'Créer un profil',exact:true}).click();
 await expect(page.locator('#parentHubNext')).toContainText('Deuxième · actif');
 expect(await page.evaluate(()=>[profileStorageNext.getItem('role:papa'),profileStorageNext.getItem('giulia-story-favorites-v1'),profileStorageNext.db('giulia-atelier-v1')])).toEqual([null,null,expect.stringMatching(/^giulia-atelier-v1-p-/)]);
 await page.getByRole('button',{name:'Réglages parents',exact:true}).click();await page.getByRole('button',{name:'Personnalisation familiale',exact:true}).click();await page.getByLabel('Papa',{exact:true}).fill('Papa deux');await page.getByRole('button',{name:'Enregistrer les prénoms'}).click();await expect(page.locator('#parentHubNext [role=status]')).toContainText('enregistrés');
 await page.evaluate(async()=>{await GiuliaCraftBook.save({type:'craft-v1',mode:'mosaic',values:['rouge',...Array(35).fill(null)]});profileStorageNext.setItem('giulia-story-favorites-v1','["peur_noir"]')});
 await page.getByRole('button',{name:'Réglages parents',exact:true}).click();await page.getByRole('button',{name:'Gérer les profils',exact:true}).click();await page.getByRole('button',{name:'Activer Profil initial',exact:true}).click();
 expect(await page.evaluate(()=>[profileStorageNext.getItem('childName'),profileStorageNext.getItem('role:papa'),profileStorageNext.getItem('giulia-story-favorites-v1'),profileStorageNext.db('giulia-atelier-v1')])).toEqual(['Profil initial','Papa initial','["aventure"]','giulia-atelier-v1']);
 await page.getByRole('button',{name:'Activer Deuxième',exact:true}).click();expect(await page.evaluate(()=>[profileStorageNext.getItem('role:papa'),profileStorageNext.getItem('giulia-story-favorites-v1')])).toEqual(['Papa deux','["peur_noir"]']);
 await page.reload();await page.waitForFunction(()=>!!window.GiuliaCraftBook);expect(await page.evaluate(()=>profileStorageNext.getItem('childName'))).toBe('Deuxième');
 await page.evaluate(()=>GiuliaCraftBook.open());await expect(page.getByRole('button',{name:/Mes mosaïques · Dessin/})).toBeVisible()
});
test('Diagnostic lot 10 : limite quotidienne persistante, blocage et bonus adulte',async({page})=>{
 await open(page);await page.evaluate(()=>{localStorage.setItem('pin','1234');const d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');localStorage.setItem('giulia-usage-v1',JSON.stringify({[date]:{art:120}}))});
 await unlockParentNext(page);await page.getByRole('button',{name:'Suivi du temps de jeu',exact:true}).click();await expect(page.locator('#parentHubNext')).toContainText('Aujourd’hui : 2 min');
 await page.getByRole('button',{name:'Réglages parents',exact:true}).click();await page.getByRole('button',{name:'Limites quotidiennes',exact:true}).click();await page.getByLabel('Minutes par jour (0 = illimité)').fill('1');await page.getByRole('button',{name:'Enregistrer la limite'}).click();await page.getByRole('button',{name:'Reprendre le jeu',exact:true}).click();await expect(page.locator('#parentTimeStopNext')).toBeVisible();
 await page.reload();await expect(page.locator('#parentTimeStopNext')).toBeVisible();await page.evaluate(()=>home());await expect(page.locator('#parentTimeStopNext')).toBeVisible();
 await unlockParentNext(page);await page.getByRole('button',{name:'Limites quotidiennes',exact:true}).click();await page.getByRole('button',{name:'Accorder 5 minutes aujourd’hui'}).click();await page.getByRole('button',{name:'Reprendre le jeu',exact:true}).click();await expect(page.locator('#parentTimeStopNext')).toHaveCount(0);expect(await page.evaluate(()=>locked)).toBe(false)
});
test('Diagnostic lot 10 : code confirmé, ancien code requis et temporisation des erreurs',async({page})=>{
 await open(page);await page.evaluate(()=>parents());const overlay=page.locator('#pinOverlay');const digits=async code=>{for(const n of code)await overlay.locator('[data-pin-digit="'+n+'"]').click()};
 await digits('1234');await expect(overlay).toContainText('Confirme le nouveau code');await digits('1234');await expect(page.locator('#safe402')).toBeVisible();
 await page.getByRole('button',{name:'Sécurité locale',exact:true}).click();await page.getByRole('button',{name:'Modifier le code parents'}).click();await digits('1234');await digits('5678');await digits('5678');await expect(page.locator('#parentHubNext [role=status]')).toContainText('Code modifié');
 await page.getByRole('button',{name:'Verrouiller et reprendre le jeu'}).click();await page.evaluate(()=>parents());for(let i=0;i<5;i++)await digits('1234');await expect(overlay.locator('[data-pin-digit="5"]')).toBeDisabled();await expect(overlay).toContainText('Réessaie dans');await page.reload();await page.evaluate(()=>parents());await expect(overlay.locator('[data-pin-digit="5"]')).toBeDisabled()
});

test('Diagnostic lot 11 : sauvegarde des onze packs, versions, profils, médias et créations, restauration hors ligne',async({page,context})=>{
 test.setTimeout(120000);await open(page);await page.waitForFunction(()=>!!window.GiuliaBackup);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const packs={commun:'commun_test',ferme:'ferme_vache_adulte',ecole:'ecole_lettre_a_majuscule',marin:'marin_poulpe_adulte',maison:'maison_fouet',atelier:'atelier_gommette_requin',musique:'musique_piano',histoires:'histoires_menu_promenade',parc:'parc_menu_memory',parents:'parents_icone_bibliotheque',saison:'saison_printemps'};
 let c=1;for(const [p,id] of Object.entries(packs))await install(page,zip([[id+'.png',png(c++)]]),p);
 await install(page,zip([['ferme_vache_adulte.png',png(199)]]),'ferme');
 await page.evaluate(async()=>{localStorage.setItem('pin','1234');localStorage.setItem('childName','Profil principal');localStorage.setItem('giulia-profiles-v1','[{"id":"p-test"}]');localStorage.setItem('giulia-profile-v1:p-test:childName','Deuxième');localStorage.setItem('giulia-profile-v1:p-test:giulia-usage-v1','{"2025-01-01":{"art":30}}');localStorage.setItem('giulia-profile-v1:p-test:role:papa','Papa deux');localStorage.setItem('giulia-active-profile-v1','p-test');localStorage.setItem('giulia-profile-v1:p-test:giulia-music-playlists-v1','[{"id":"list-test","name":"Soir","tracks":["4"]}]');await GraphicLibrary.setMapping('ferme','a0','commun','commun_test');await musicOp('readwrite',o=>o.put({id:4,title:'Chanson test',blob:new File(['octets audio'],'test.mp3',{type:'audio/mpeg',lastModified:1234}),kind:'audio'}));await GiuliaCraftBook.save({type:'craft-free-v1',mode:'stickers',values:[{id:'gommette_soleil',x:200,y:100,size:112}]});await farmStore41({'menu.jpg':new Blob(['ancien pack'],{type:'image/jpeg'})});window.testBackup=await GiuliaBackup.exportAll()});
 const before=await page.evaluate(async()=>{const x=await GiuliaBackup.inspect(window.testBackup);const get=(name,store)=>x.state.dbs.find(d=>d.name===name).stores.find(s=>s.name===store).rows;return {packs:get('giulia-graphic-library-v1','packs').length,previous:!!get('giulia-graphic-library-v1','packs').find(([k])=>k==='ferme')[1].previous,media:await get('private-music','tracks')[0][1].blob.text(),file:get('private-music','tracks')[0][1].blob.name,picture:get('giulia-atelier-v1-p-test','pictures')[0][1],stats:x.state.settings['giulia-profile-v1:p-test:giulia-usage-v1']}});
 expect(before).toMatchObject({packs:11,previous:true,media:'octets audio',file:'test.mp3',picture:{type:'craft-free-v1',mode:'stickers'},stats:'{"2025-01-01":{"art":30}}'});
 await page.evaluate(async()=>{await GraphicLibrary.deletePack('ferme');await musicOp('readwrite',o=>o.clear());localStorage.setItem('childName','État à conserver');localStorage.removeItem('giulia-profile-v1:p-test:role:papa')});
 await context.setOffline(true);await page.evaluate(()=>GiuliaBackup.restoreAll(window.testBackup));
 for(const [p,id] of Object.entries(packs)){expect(await size(page,p,id)).not.toBeNull();const result=await page.evaluate(p=>GraphicLibrary.verifyPack(p),p);expect(result.missing).toEqual([]);expect(result.damaged).toEqual([])}
 const actual=await page.evaluate(async()=>{const t=await musicOp('readonly',o=>o.get(4));const old=await farmStore41();return {role:profileStorageNext.getItem('role:papa'),profile:profileStorageNext.getItem('childName'),playlist:profileStorageNext.getItem('giulia-music-playlists-v1'),audio:await t.blob.text(),name:t.blob.name,legacy:await old['menu.jpg'].text(),map:GraphicLibrary.mappings().length}});
 expect(actual).toEqual({role:'Papa deux',profile:'Deuxième',playlist:'[{"id":"list-test","name":"Soir","tracks":["4"]}]',audio:'octets audio',name:'test.mp3',legacy:'ancien pack',map:1});
 await page.reload();await page.waitForFunction(()=>!!window.GiuliaBackup);await page.evaluate(()=>GiuliaCraftBook.open());await expect(page.getByRole('button',{name:/Mes gommettes libres · Dessin/})).toBeVisible()
});
test('Diagnostic lot 11 : archive corrompue refusée avant modification',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaBackup);
 const r=await page.evaluate(async()=>{localStorage.setItem('childName','Intact');await musicOp('readwrite',o=>o.put({id:1,title:'Audio',blob:new Blob(['abc'],{type:'audio/mpeg'})}));const b=await GiuliaBackup.exportAll(),data=new Uint8Array(await b.arrayBuffer());data[data.length-1]^=1;let error='';try{await GiuliaBackup.restoreAll(new Blob([data]))}catch(e){error=e.message}return {error,name:localStorage.getItem('childName'),audio:await (await musicOp('readonly',o=>o.get(1))).blob.text()}});
 expect(r.error).toContain('endommagé');expect(r.name).toBe('Intact');expect(r.audio).toBe('abc')
});
test('Diagnostic lot 11 : échec d’écriture et retour à l’état précédent',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaBackup);
 const r=await page.evaluate(async()=>{localStorage.setItem('childName','Archive');await musicOp('readwrite',o=>o.put({id:1,title:'Archive',blob:new Blob(['archive'],{type:'audio/mpeg'})}));const b=await GiuliaBackup.exportAll();localStorage.setItem('childName','État actuel');await musicOp('readwrite',o=>o.put({id:1,title:'Actuel',blob:new Blob(['actuel'],{type:'audio/mpeg'})}));
 const original=Storage.prototype.setItem;let once=true;Storage.prototype.setItem=function(k,v){if(once&&k==='childName'&&v==='Archive'){once=false;throw new DOMException('Échec simulé','QuotaExceededError')}return original.call(this,k,v)};let error='';try{await GiuliaBackup.restoreAll(b)}catch(e){error=e.message}finally{Storage.prototype.setItem=original}return {error,name:localStorage.getItem('childName'),audio:await (await musicOp('readonly',o=>o.get(1))).blob.text()}});
 expect(r.error).toContain('état précédent rétabli');expect(r.name).toBe('État actuel');expect(r.audio).toBe('actuel')
});
test('Diagnostic lot 11 : reprise du journal après interruption',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaBackup);
 const r=await page.evaluate(async()=>{localStorage.setItem('childName','Avant interruption');const backup=await GiuliaBackup.exportAll();const db=await new Promise((ok,no)=>{const q=indexedDB.open('giulia-backup-journal-v1',1);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});await new Promise((ok,no)=>{const t=db.transaction('recovery','readwrite');t.objectStore('recovery').put({status:'applying',backup},'previous');t.oncomplete=ok;t.onerror=()=>no(t.error)});db.close();localStorage.setItem('childName','Écriture partielle');return await GiuliaBackup.recover()});
 expect(r).toBe(true);expect(await page.evaluate(()=>localStorage.getItem('childName'))).toBe('Avant interruption')
});

function vocalWav(){const n=800,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);return b}
async function openVoiceStudioNext(page){await unlockParentNext(page);await page.getByText('Studio vocal',{exact:true}).click();await page.getByRole('button',{name:'Ouvrir le studio vocal',exact:true}).click();await expect(page.locator('#voiceStudioNext [role=status]')).toHaveText('Prêt.')}
test('Diagnostic lot 12 : inventaire, import audio, reprise et sauvegarde des voix hors ligne',async({page,context})=>{
 test.setTimeout(60000);await open(page);await page.waitForFunction(()=>!!window.GiuliaVoice);await page.evaluate(()=>localStorage.setItem('pin','1234'));await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await openVoiceStudioNext(page);const r=page.locator('#voiceStudioNext');
 expect(await page.evaluate(()=>GiuliaVoice.inventory().length)).toBeGreaterThan(100);await r.getByLabel('Univers',{exact:true}).selectOption('histoires');await r.getByLabel('Ajouter une phrase personnelle').fill('Bonne nuit, petite étoile.');await r.getByRole('button',{name:'Ajouter à l’inventaire',exact:true}).click();await expect(r.locator('.voicePhraseNext')).toHaveText('Bonne nuit, petite étoile.');
 await r.getByLabel('Importer un fichier audio').setInputFiles({name:'phrase.wav',mimeType:'audio/wav',buffer:vocalWav()});await expect(r.getByRole('status')).toContainText('Audio importé');await r.getByRole('button',{name:'Garder cette prise'}).click();await expect(r.getByRole('status')).toHaveText('Enregistrement conservé.');
 const recorded=await page.evaluate(()=>GiuliaVoice.inventory().find(x=>x.text==='Bonne nuit, petite étoile.'));expect(recorded).toMatchObject({recorded:true,group:'histoires'});
 const data=await page.evaluate(async()=>{const x=await GiuliaBackup.inspect(await GiuliaBackup.exportAll());return x.state.dbs.find(d=>d.name==='giulia-voice-v1').stores.find(s=>s.name==='recordings').rows.map(([k,v])=>({k,size:v.blob.size}))});expect(data).toContainEqual({k:'Bonne nuit, petite étoile.',size:vocalWav().length});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GiuliaVoice);await openVoiceStudioNext(page);await expect(r.locator('.voicePhraseNext')).toHaveText('Bonne nuit, petite étoile.');await expect(r.getByRole('button',{name:'Réécouter la prise'})).toBeEnabled();
 const download=page.waitForEvent('download');await r.getByRole('button',{name:'Exporter cette prise'}).click();expect((await download).suggestedFilename()).toMatch(/\.wav$/)
});
test('Diagnostic lot 12 : micro simulé, arrêt, écoute et conservation de la prise',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaVoice);await page.evaluate(bytes=>{localStorage.setItem('pin','1234');window.testMicStopped=false;Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>({getTracks:()=>[{stop(){window.testMicStopped=true}}]})});window.MediaRecorder=class{static isTypeSupported(t){return false}constructor(){this.state='inactive';this.mimeType='audio/wav'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob([new Uint8Array(bytes)],{type:'audio/wav'})});this.onstop?.()}}},[...vocalWav()]);
 await openVoiceStudioNext(page);const r=page.locator('#voiceStudioNext');await r.getByRole('button',{name:'Enregistrer au micro'}).click();await expect(r.getByRole('status')).toContainText('Micro actif');await r.getByRole('button',{name:'Arrêter le micro'}).click();await expect(r.getByRole('status')).toContainText('Prise prête');expect(await page.evaluate(()=>window.testMicStopped)).toBe(true);await r.getByRole('button',{name:'Garder cette prise'}).click();await expect(r.getByRole('status')).toContainText('Enregistrement conservé');expect(await page.evaluate(()=>GiuliaVoice.inventory().filter(x=>x.recorded).length)).toBe(1)
});
test('Diagnostic lot 12 : archive vocale, import sans écrasement et corruption refusée',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaVoice);await page.evaluate(()=>localStorage.setItem('pin','1234'));await openVoiceStudioNext(page);const r=page.locator('#voiceStudioNext');await r.getByLabel('Ajouter une phrase personnelle').fill('Phrase audio test.');await r.getByRole('button',{name:'Ajouter à l’inventaire'}).click();await r.getByLabel('Importer un fichier audio').setInputFiles({name:'test.wav',mimeType:'audio/wav',buffer:vocalWav()});await expect(r.getByRole('status')).toContainText('Audio importé');await r.getByRole('button',{name:'Garder cette prise'}).click();await expect(r.getByRole('status')).toContainText('Enregistrement conservé');
 const result=await page.evaluate(async()=>{const file=await GiuliaVoice.exportVoice();const same=await GiuliaVoice.importVoice(file);const bytes=new Uint8Array(await file.arrayBuffer());bytes[bytes.length-1]^=1;let error='';try{await GiuliaVoice.importVoice(new Blob([bytes]))}catch(e){error=e.message}return {same,error,count:GiuliaVoice.inventory().filter(x=>x.recorded).length}});expect(result.same).toEqual({imported:0,skipped:1});expect(result.error).toContain('corrompu');expect(result.count).toBe(1)
});

async function familyParentNext(page){await unlockParentNext(page);await page.getByText('Famille, calendrier et événements',{exact:true}).click()}
test('Diagnostic lot 13 : avatar familial personnalisé, photo locale et reprise dans les histoires',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaFamily);await page.evaluate(()=>{localStorage.setItem('pin','1234');localStorage.setItem('role:papa','Papa test')});await familyParentNext(page);
 await page.getByRole('button',{name:'Personnaliser les avatars',exact:true}).click();const r=page.locator('#familyAvatarEditorNext');await r.getByLabel('Personnage',{exact:true}).selectOption('papa');await r.getByLabel('Type d’avatar').selectOption('photo');await r.getByLabel('Couleur du cadre').selectOption('#d6eafa');await r.getByLabel('Photo personnelle',{exact:true}).setInputFiles({name:'portrait.png',mimeType:'image/png',buffer:png(88)});await expect(r.getByRole('status')).toContainText('Photo prête');await r.getByRole('button',{name:'Enregistrer l’avatar'}).click();await expect(r.getByRole('status')).toContainText('Avatar enregistré');
 await page.evaluate(()=>home());await page.getByRole('button',{name:'Ma famille et mon calendrier'}).click();await page.getByRole('button',{name:'Ma famille',exact:true}).click();await expect(page.locator('#familyBookNext [data-family-avatar="papa"] img')).toHaveAttribute('src',/^data:image\/jpeg;base64,/);
 await page.evaluate(()=>stories());await page.getByRole('button',{name:'À toi de choisir la suite',exact:true}).click();await page.getByRole('button',{name:'Une journée avec la famille',exact:true}).click();await expect(page.locator('[data-family-role="papa"] img')).toHaveAttribute('src',/^data:image\/jpeg;base64,/);await page.locator('[data-family-role="papa"]').click();await expect(page.locator('#familyChoiceNext [data-family-avatar="papa"] img')).toBeVisible();
 await page.reload();await page.waitForFunction(()=>!!window.GiuliaFamily);expect(await page.evaluate(()=>GiuliaFamily.hasAvatar('papa'))).toBe(true)
});
test('Diagnostic lot 13 : anniversaires annuels, calendrier bissextile, fêtes facultatives et sauvegarde',async({page,context})=>{
 test.setTimeout(60000);await open(page);await page.waitForFunction(()=>!!window.GiuliaFamily);await page.evaluate(()=>{localStorage.setItem('pin','1234');localStorage.setItem('childName','Enfant test')});await familyParentNext(page);await page.getByRole('button',{name:'Gérer les anniversaires et événements'}).click();const r=page.locator('#familyEventEditorNext');await r.getByLabel('Nom de l’événement').fill('Anniversaire test');await r.getByLabel('Date',{exact:true}).fill('2024-02-29');await r.getByLabel('Personnage associé').selectOption('child');await r.getByRole('button',{name:'Enregistrer l’événement'}).click();await expect(r.getByText('2024-02-29 · Anniversaire test · Enfant test (annuel)',{exact:true})).toBeVisible();await r.getByLabel('Noël',{exact:true}).check();
 const years=await page.evaluate(()=>[GiuliaFamily.yearEvents(2027),GiuliaFamily.yearEvents(2028)]);expect(years[0].map(x=>x.on)).toEqual(['2027-12-25']);expect(years[1].map(x=>x.on)).toEqual(['2028-02-29','2028-12-25']);
 await page.evaluate(()=>GiuliaFamily.calendar(new Date(2028,1,1,12),'2028-02-29'));const c=page.locator('#familyCalendarScreenNext');await expect(c.locator('[data-family-date="2028-02-29"]')).toHaveAttribute('aria-pressed','true');await expect(c.locator('[data-family-date]')).toHaveCount(29);await expect(c.getByText('Anniversaire test · Enfant test',{exact:true})).toBeVisible();await c.getByRole('button',{name:'Préparer le gâteau'}).click();await expect(page.locator('#familyBirthdayNext')).toContainText('Enfant test');
 const state=await page.evaluate(async()=>{const x=await GiuliaBackup.inspect(await GiuliaBackup.exportAll());return x.state.settings});expect(JSON.parse(state['giulia-family-events-v1'])).toHaveLength(1);expect(JSON.parse(state['giulia-family-holidays-v1'])).toEqual(['christmas']);
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GiuliaFamily);expect(await page.evaluate(()=>GiuliaFamily.yearEvents(2028).length)).toBe(2)
});
test('Diagnostic lot 13 : saisons, illustrations et réglages par profil',async({page})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaFamily);await install(page,zip([['saison_decor_printemps.png',png(10)],['saison_jonquille.png',png(11)],['saison_bateau_aviron.png',png(12)],['saison_renne.png',png(13)]]),'saison');
 expect(await page.evaluate(()=>[0,2,5,8,11].map(m=>GiuliaFamily.seasonOf(new Date(2027,m,15))))).toEqual(['hiver','printemps','ete','automne','hiver']);
 await page.evaluate(()=>GiuliaFamily.menu());await page.getByRole('button',{name:'Printemps',exact:true}).click();await expect(page.locator('#familySeasonNext [data-graphic-resolved="saison_jonquille"]')).toBeVisible();await page.evaluate(()=>GiuliaFamily.menu());await page.getByRole('button',{name:'Les voyages et le sport'}).click();await expect(page.locator('[data-graphic-resolved="saison_bateau_aviron"]')).toBeVisible();
 await page.evaluate(()=>{localStorage.setItem('giulia-family-avatars-v1','{"child":{"style":"emoji","color":"#f5c7dc"}}');localStorage.setItem('giulia-family-holidays-v1','["christmas"]');localStorage.setItem('giulia-profiles-v1','[{"id":"p-test"}]');localStorage.setItem('giulia-active-profile-v1','p-test')});expect(await page.evaluate(()=>[GiuliaFamily.hasAvatar('child'),GiuliaFamily.yearEvents(2027).length])).toEqual([false,0]);await page.evaluate(()=>localStorage.setItem('giulia-active-profile-v1','default'));expect(await page.evaluate(()=>[GiuliaFamily.hasAvatar('child'),GiuliaFamily.yearEvents(2027).length])).toEqual([true,1])
});

test('Diagnostic lot 14 : intégrité des fichiers actuels et précédents, usages et export exhaustif',async({page})=>{
 await open(page);await install(page,zip([['ferme_avoine.png',png(10)],['ferme_menu_soins.png',png(11)],['ferme_non_utilise_audit.png',png(12)]]),'ferme');await install(page,zip([['ferme_avoine.png',png(99)]]),'ferme');
 const r=await page.evaluate(()=>GraphicLibrary.associationReport({verify:true}));expect(r.summary).toHaveLength(11);expect(r.summary.find(x=>x.pack==='ferme')).toMatchObject({installed:true,resources:3,previousResources:3,unassigned:1,checked:3,invalid:0});
 expect(r.resources.filter(x=>x.pack==='ferme'&&x.id==='ferme_avoine')).toHaveLength(2);expect(r.resources.find(x=>x.pack==='ferme'&&x.id==='ferme_avoine'&&x.revision==='actuelle')).toMatchObject({status:'associée',integrity:'vérifié',usage:['ferme/avoine']});expect(r.unassigned).toContainEqual({pack:'ferme',id:'ferme_non_utilise_audit',source:'ferme_non_utilise_audit.png'});
 const csv=await page.evaluate(x=>GraphicLibrary.fullAuditCSV(x),r);expect(csv).toContain('ferme_non_utilise_audit');expect(csv).toContain('précédente');
 await page.evaluate(async()=>{const d=await new Promise((ok,no)=>{const q=indexedDB.open('giulia-graphic-library-v1',1);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});const p=await new Promise(ok=>{const t=d.transaction('packs');const q=t.objectStore('packs').get('ferme');q.onsuccess=()=>ok(q.result)});await new Promise((ok,no)=>{const t=d.transaction('assets','readwrite');t.objectStore('assets').put({key:p.items.ferme_avoine.key,blob:new Blob(['corrompu'],{type:'image/png'})});t.oncomplete=ok;t.onerror=()=>no(t.error)});d.close()});
 const bad=await page.evaluate(()=>GraphicLibrary.associationReport({verify:true}));expect(bad.summary.find(x=>x.pack==='ferme').invalid).toBe(1);expect(bad.resources.find(x=>x.id==='ferme_avoine'&&x.revision==='actuelle').integrity).toMatch(/^endommagé/);expect(bad.resources.find(x=>x.id==='ferme_avoine'&&x.revision==='précédente').integrity).toBe('vérifié')
});
test('Diagnostic lot 14 : imagiers exacts et séquence pédagogique, aucun remplacement arbitraire',async({page})=>{
 await open(page);await install(page,zip([['ferme_avoine.png',png(10)],['ferme_poule_couve.png',png(11)],['ferme_oeuf_fissure.png',png(12)],['ferme_poussin_eclosion.png',png(13)]]),'ferme');await install(page,zip([['ecole_corps_face.png',png(21)],['ecole_main.png',png(22)]]),'ecole');
 await page.evaluate(()=>ferme3());await page.getByRole('button',{name:'Découvrir les objets et les gestes de la ferme'}).click();await page.getByRole('button',{name:'Nourrir et abreuver'}).click();await expect(page.locator('#auditTopicNext [data-graphic-resolved="ferme_avoine"]')).toBeVisible();await page.getByRole('button',{name:'Avoine',exact:true}).click();await expect(page.locator('#auditTopicNext [role=status]')).toContainText('Avoine');
 await page.evaluate(()=>ferme3());await page.getByRole('button',{name:'Découvrir les objets et les gestes de la ferme'}).click();await page.getByRole('button',{name:'L’œuf devient un poussin'}).click();await page.getByRole('button',{name:'Le poussin éclot'}).click();await expect(page.locator('#auditSequenceNext [role=status]')).toContainText('Essaie');for(const n of ['La poule couve','La coquille se fissure','Le poussin éclot'])await page.getByRole('button',{name:n,exact:true}).click();await expect(page.locator('#auditSequenceNext [role=status]')).toContainText('3 / 3');
 await page.evaluate(()=>learn());await page.getByRole('button',{name:'Mon corps, mes émotions et ma classe'}).click();await page.getByRole('button',{name:'Mon corps',exact:true}).click();await expect(page.locator('#auditTopicNext [data-graphic-resolved="ecole_main"]')).toBeVisible();await expect(page.locator('[data-graphic-slot="pied"]')).not.toHaveAttribute('data-graphic-resolved',/.+/)
});
test('Diagnostic lot 14 : registre complet synchronisé et audit visible dans les réglages',async({page})=>{
 await open(page);const req=JSON.parse(fs.readFileSync(path.join(root,'ASSET_REQUIREMENTS.json'),'utf8')).packs;const registry=await page.evaluate(()=>Object.fromEntries(GraphicLibrary.PACKS.map(([id])=>[id,GraphicBridge.knownGroups(id)])));for(const p of req)expect(registry[p.id]).toEqual(p.slots);expect(Object.values(registry).reduce((n,r)=>n+Object.keys(r).length,0)).toBe(1274);
 await page.evaluate(()=>safeParents402());await page.getByText('Bibliothèque graphique',{exact:true}).click();await page.getByRole('button',{name:'Ouvrir les onze packs'}).click();await page.getByRole('button',{name:'Audit complet des onze packs',exact:true}).click();await expect(page.getByRole('status')).toContainText('Audit terminé');await expect(page.locator('.graphic-full-audit details')).toHaveCount(11);await expect(page.getByRole('button',{name:'Exporter les ressources CSV'})).toBeVisible()
});

test('Audit vocal : toutes les phrases fixes du registre sont disponibles hors ligne',async({page,context})=>{
 await open(page);await page.waitForFunction(()=>!!window.GiuliaVoice);
 const lines=fs.readFileSync(path.join(root,'VOICE_RECORDINGS.csv'),'utf8').split(/\r?\n/).slice(1).filter(Boolean);
 const rows=lines.map(l=>[...l.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(x=>x[1].replaceAll('""','"')));
 expect(rows.every(r=>r.length===4)).toBe(true);
 const fixed=[...new Set(rows.filter(r=>r[3]==='a_enregistrer').map(r=>r[2].normalize('NFC').trim()))];
 expect(fixed.length).toBe(1043);
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GiuliaVoice);await page.evaluate(()=>GiuliaVoice.init());
 const inventory=await page.evaluate(()=>GiuliaVoice.inventory().map(r=>r.text));const available=new Set(inventory);
 expect(fixed.filter(t=>!available.has(t))).toEqual([]);
 expect(rows.filter(r=>r[3]!=='a_enregistrer').filter(r=>available.has(r[2])).map(r=>r[2])).toEqual([]);
 expect(new Set(inventory).size).toBe(inventory.length)
});

test('Candidat final : accessibilité de la navigation et synthèse strictement locale',async({page})=>{
 await open(page);expect(await page.evaluate(()=>version28)).toBe('4.3.0-rc.4');
 expect(await page.locator('meta[name="viewport"]').getAttribute('content')).not.toContain('user-scalable=no');
 await expect(page.locator('header button').first()).toHaveAttribute('aria-label','Accueil');
 await expect(page.locator('header button').last()).toHaveAttribute('aria-label','Espace parents');
 const r=await page.evaluate(async()=>{const original=Object.getOwnPropertyDescriptor(speechSynthesis,'getVoices'),speak=Object.getOwnPropertyDescriptor(speechSynthesis,'speak');let calls=0,ended=0;try{Object.defineProperty(speechSynthesis,'getVoices',{configurable:true,value:()=>[{lang:'fr-FR',localService:false,name:'Voix distante',voiceURI:'remote'}]});Object.defineProperty(speechSynthesis,'speak',{configurable:true,value:()=>calls++});speak36('Une phrase sans voix locale',()=>ended++);await Promise.resolve();return {calls,ended}}finally{if(original)Object.defineProperty(speechSynthesis,'getVoices',original);else delete speechSynthesis.getVoices;if(speak)Object.defineProperty(speechSynthesis,'speak',speak);else delete speechSynthesis.speak}});expect(r).toEqual({calls:0,ended:1})
});

test('Candidat final : migration réelle de la bêta 7 publique, onze packs, 32 médias et créations inchangés',async({page,context})=>{
 test.setTimeout(120000);
 const baseline=path.join(root,'baseline-beta7');expect(fs.existsSync(path.join(baseline,'index.html'))).toBe(true);
 serveRoot=baseline;await open(page);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 expect(await page.evaluate(()=>version28)).toBe('4.3.0-beta.7');
 const packs={commun:'commun_menu_musique',ferme:'ferme_vache_adulte',ecole:'ecole_lettre_a_majuscule',marin:'marin_poulpe_adulte',maison:'maison_fouet',atelier:'atelier_gommette_requin',musique:'musique_piano',histoires:'histoires_menu_promenade',parc:'parc_menu_memory',parents:'parents_icone_bibliotheque',saison:'saison_printemps'};
 let c=1;for(const [p,id] of Object.entries(packs))await install(page,zip([[id+'.png',png(c++)]]),p);
 await install(page,zip([['ferme_vache_adulte.png',png(199)]]),'ferme');
 const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect data-zone="corps" x="5" y="5" width="90" height="90" fill="#ffffff"/></svg>');
 const imported=await install(page,zip([['atelier_coloriage_chat.svg',svg]]),'atelier');expect(imported.incompatible).toEqual([]);
 await page.evaluate(async()=>{
  localStorage.setItem('childName','Enfant test');localStorage.setItem('pin','1234');localStorage.setItem('role:chien','Chien test');localStorage.setItem('drawing',document.createElement('canvas').toDataURL());localStorage.setItem('test-preservation','ne pas supprimer');
  GraphicLibrary.setReducedMotion(true);await GraphicLibrary.setMapping('ferme','a0','commun','commun_menu_musique');
  for(let i=1;i<=32;i++)await musicOp('readwrite',o=>o.put({id:i,title:'Piste '+i,blob:new Blob(['media-test-'+i],{type:'audio/mpeg'}),kind:'audio'}));
  await new Promise((ok,no)=>{const q=indexedDB.open('giulia-atelier-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('pictures',{autoIncrement:true});q.onsuccess=()=>{const d=q.result,t=d.transaction('pictures','readwrite');t.objectStore('pictures').add(localStorage.getItem('drawing'));t.oncomplete=()=>{d.close();ok()};t.onerror=()=>no(t.error)};q.onerror=()=>no(q.error)});
 });
 const snapshot=()=>page.evaluate(async()=>{
  const read=(name,store)=>new Promise((ok,no)=>{const q=indexedDB.open(name,1);q.onsuccess=()=>{const d=q.result,t=d.transaction(store),a=t.objectStore(store).getAll();a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error);t.oncomplete=()=>d.close()};q.onerror=()=>no(q.error)});
  const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()))).map(n=>n.toString(16).padStart(2,'0')).join('');
  const records=await read('giulia-graphic-library-v1','packs'),assets=await read('giulia-graphic-library-v1','assets'),tracks=await read('private-music','tracks');
  return {records,files:await Promise.all(assets.map(async x=>({key:x.key,hash:await digest(x.blob)}))),music:await Promise.all(tracks.map(async x=>({id:x.id,title:x.title,hash:await digest(x.blob)}))),pictures:await read('giulia-atelier-v1','pictures'),settings:Object.fromEntries(['childName','pin','role:chien','drawing','giulia-reduce-motion-v1','giulia-graphic-mappings-v1','test-preservation'].map(k=>[k,localStorage.getItem(k)]))};
 });
 const before=await snapshot();expect(before.records).toHaveLength(11);expect(before.music).toHaveLength(32);expect(before.records.find(p=>p.id==='ferme').previous).toBeTruthy();expect(before.pictures).toHaveLength(1);
 serveRoot=root;await page.evaluate(()=>safeParents402());await page.getByRole('button',{name:'Rechercher une mise à jour'}).click();await expect(page.locator('#status403')).toContainText('Version disponible : 4.3.0-rc.4');await page.getByRole('button',{name:'Installer la mise à jour'}).click();
 await page.waitForFunction(()=>typeof version28!=='undefined'&&version28==='4.3.0-rc.4'&&!!window.GiuliaBackup);
 await page.waitForFunction(async()=>{const keys=await caches.keys();return keys.includes('petit-monde-v4.3.0-rc.4')&&!keys.includes('petit-monde-v4.3.0-beta.7')});
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GiuliaVoice&&!!window.GiuliaFamily);
 expect(await snapshot()).toEqual(before);
 for(const p of Object.keys(packs)){const r=await page.evaluate(id=>GraphicLibrary.verifyPack(id),p);expect(r.missing).toEqual([]);expect(r.damaged).toEqual([])}
 await page.evaluate(()=>atelier3());await page.getByRole('button',{name:'Coloriages magiques',exact:true}).click();await page.getByRole('button',{name:'Pack · chat',exact:true}).click();await expect(page.locator('.paintSheetG [data-paint-zone]')).toHaveCount(1);
});

test('familles : progression automatique des bébés et sortie sans retour tardif',async({page})=>{
 await open(page);await page.evaluate(()=>familyBabyNext(3,'bovins'));
 await page.locator('[data-family-baby="bovins"]').click();
 await expect(page.locator('[data-family-baby-id="cochons"]')).toBeVisible({timeout:5000});
 await page.locator('[data-family-baby="cochons"]').click();
 await page.locator('.nav39').click();await expect(page.locator('#rebuildNext')).toBeVisible();
 await page.waitForTimeout(2100);await expect(page.locator('#rebuildNext')).toBeVisible();
 expect(await page.evaluate(()=>{let id='bovins',seen=new Set();for(let i=0;i<14;i++){seen.add(id);id=familyFollowingNext(id)}return seen.size===14&&id==='bovins'})).toBe(true);
});
test('retours : menu école de secours et ferme contextuelle',async({page})=>{
 await open(page);await page.evaluate(()=>schoolScreen42('<h2>Activité sans retour spécifique</h2>'));
 await page.locator('.nav39').click();await expect(page.locator('#schoolRoot42 .schoolMenu')).toBeVisible();
 await page.locator('.nav39').click();await expect(page.locator('#schoolRoot42')).toHaveCount(0);
 await page.evaluate(()=>familyRebuildNext('bovins'));await expect(page.locator('#farmBack41')).toBeHidden();await page.locator('.nav39').click();
 await expect(page.locator('[data-family-choice]')).toHaveCount(14);
 await page.locator('.nav39').click();await expect(page.locator('#rebuildNext')).toBeVisible();
});

test('adaptation : seuils, persistance et isolation par profil',async({page})=>{
 await open(page);
 const result=await page.evaluate(()=>{let s={level:1,good:0,bad:0};for(let i=0;i<3;i++)s=GiuliaAdaptive.step(s,true,1,3);const raised=s.level;for(let i=0;i<2;i++)s=GiuliaAdaptive.step(s,false,1,3);return {raised,reduced:s.level}});
 expect(result).toEqual({raised:2,reduced:1});
 await page.evaluate(()=>{const root=document.querySelector('#m');for(let i=0;i<3;i++)adaptiveRoundNext('school-0',root).right()});
 expect(await page.evaluate(()=>GiuliaAdaptive.read('school-0').level)).toBe(2);
 expect(await page.evaluate(()=>GiuliaAdaptive.read('school-1').level)).toBe(1);
 await page.reload();await page.waitForFunction(()=>!!window.GiuliaAdaptive);
 expect(await page.evaluate(()=>GiuliaAdaptive.read('school-0').level)).toBe(2);
 await page.evaluate(()=>localStorage.setItem('giulia-active-profile-v1','p-test'));
 expect(await page.evaluate(()=>GiuliaAdaptive.read('school-0').level)).toBe(1);
 await page.evaluate(()=>localStorage.removeItem('giulia-active-profile-v1'));
 expect(await page.evaluate(()=>GiuliaAdaptive.read('school-0').level)).toBe(2);
});
test('adaptation : comptage sans choix de niveau, réussite et simplification',async({page})=>{
 await open(page);await page.evaluate(()=>schoolNumberLevelsNext('count'));
 const root=page.locator('#schoolRoot42');await expect(root).toHaveAttribute('data-adaptive-level','0');
 for(let i=0;i<3;i++){await page.evaluate(()=>schoolCountObjectsNext(0,2));await root.locator('[data-number-answer="2"]').click()}
 expect(await page.evaluate(()=>GiuliaAdaptive.read('numbers-count').level)).toBe(1);
 await root.locator('#numberAgainNext').click();await expect(root).toHaveAttribute('data-adaptive-level','1');
 const target=await root.getAttribute('data-target'),wrong=root.locator('[data-number-answer]:not([data-number-answer="'+target+'"])').first();await wrong.click();await wrong.click();
 expect(await page.evaluate(()=>GiuliaAdaptive.read('numbers-count').level)).toBe(0);
 await root.locator('[data-number-answer="'+target+'"]').click();await root.locator('#numberAgainNext').click();
 await expect(root).toHaveAttribute('data-adaptive-level','0');
});

test('adaptation : bornes et indépendance des jeux du parc',async({page})=>{
 await open(page);await page.evaluate(()=>{const r=document.querySelector('#m');for(let i=0;i<40;i++)adaptiveRoundNext('park-puzzle',r).right();const mixed=adaptiveRoundNext('park-memory',r);mixed.wrong();mixed.right();mixed.right()});
 expect(await page.evaluate(()=>[GiuliaAdaptive.read('park-puzzle').level,GiuliaAdaptive.read('park-memory'),GiuliaAdaptive.read('park-maze').level])).toEqual([6,{level:2,good:0,bad:1},0]);
 await page.evaluate(()=>{const r=document.querySelector('#m');for(let i=0;i<40;i++)adaptiveRoundNext('park-puzzle',r).wrong()});
 expect(await page.evaluate(()=>GiuliaAdaptive.read('park-puzzle').level)).toBe(0);
});
