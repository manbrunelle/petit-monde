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

test('audit local optionnel : importer les onze ZIP optimisés originaux, conserver et rouvrir hors connexion',async({page,context})=>{
 const folder=process.env.GIULIA_REAL_PACKS;
 test.skip(!folder,'Archives privées non déposées dans GitHub; utiliser GIULIA_REAL_PACKS pour un contrôle local');
 test.setTimeout(300000);
 const files=['00_webp.zip','01_ferme_webp.zip','02_petite_ecole_webp.zip','03_monde_marin_webp.zip','04_ma_petite_maison_webp.zip','05_atelier_creatif_webp_optimise.zip','06_musique_webp_optimise.zip','07_histoires_webp_optimise.zip','08_parc_des_jeux_webp_optimise.zip','09_espace_parents_webp_optimise.zip','10_saisons_personnalisation_webp_optimise.zip'];
 const packs=['commun','ferme','ecole','marin','maison','atelier','musique','histoires','parc','parents','saison'];
 const expected=[32,148,144,125,147,102,44,65,44,24,29];
 await open(page);
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 // Read each private archive through the real application installer, no network transmission.
 for(let i=0;i<files.length;i++){
  const file=path.join(folder,files[i]);expect(fs.existsSync(file),files[i]).toBe(true);
  // Native file input keeps large archives as File objects instead of sending giant byte arrays via CDP.
  await page.evaluate(()=>{let input=document.querySelector('#realPackFixture');if(!input){input=document.createElement('input');input.type='file';input.id='realPackFixture';document.body.append(input)}});
  await page.locator('#realPackFixture').setInputFiles(file);
  const report=await page.evaluate(p=>GraphicLibrary.install(document.querySelector('#realPackFixture').files[0],p),packs[i]);
  expect(report.incompatible,files[i]).toEqual([]);
  expect(report.manifestMissing||[],files[i]).toEqual([]);
  expect(report.metadataRejected||[],files[i]).toEqual([]);
  expect(report.manifestUnrecognized||[],files[i]).toEqual([]);
  expect(report.installed.length,files[i]).toBe(expected[i]);
  const verification=await page.evaluate(p=>GraphicLibrary.verifyPack(p),packs[i]);
  expect(verification.verified.length,files[i]).toBe(expected[i]);
 }
 const colorings=await page.evaluate(()=>GraphicLibrary.listColorings());expect(colorings.length).toBe(60);expect(colorings.every(c=>c.zoneCount>0)).toBe(true);
 const report=await page.evaluate(()=>GraphicLibrary.associationReport());
 expect(report.rows.filter(r=>r.pack==='atelier'&&r.slot.startsWith('coloriage_')&&r.sourceId)).toHaveLength(60);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.GraphicLibrary&&!!window.GraphicBridge);
 expect(await page.evaluate(()=>GraphicLibrary.listColorings())).toEqual(colorings);
 for(let i=0;i<packs.length;i++){const verification=await page.evaluate(p=>GraphicLibrary.verifyPack(p),packs[i]);expect(verification.verified.length,packs[i]).toBe(expected[i])}
});
