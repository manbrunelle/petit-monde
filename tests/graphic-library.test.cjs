const test=require('node:test');
const assert=require('node:assert/strict');
const {deflateRawSync}=require('node:zlib');
require('../graphic-library.js');
const L=globalThis.GraphicLibrary;
function fixture(path='ferme_vache.png',data=Buffer.from('abc'),method=0,crc=L.crc32(data)){
 const name=Buffer.from(path),compressed=method===8?deflateRawSync(data):data;
 const local=Buffer.alloc(30),central=Buffer.alloc(46),end=Buffer.alloc(22);
 local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(method,8);local.writeUInt32LE(crc,14);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
 central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,6);central.writeUInt16LE(method,10);central.writeUInt32LE(crc,16);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(data.length,24);central.writeUInt16LE(name.length,28);
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);end.writeUInt32LE(central.length+name.length,12);end.writeUInt32LE(local.length+name.length+compressed.length,16);
 return new Blob([local,name,compressed,central,name,end]);
}
test('onze emplacements distincts',()=>{assert.equal(L.PACKS.length,11);assert.equal(new Set(L.PACKS.map(x=>x[0])).size,11)});
test('CRC32 de référence',()=>assert.equal(L.crc32(Buffer.from('123456789')),0xcbf43926));
test('chemins dangereux',()=>{for(const p of ['../a.png','/a.png','a/../b','a\\b','C:a.png','a//b'])assert.equal(L.pathOK(p),false);assert.equal(L.pathOK('ferme/a.png'),true)});
test('classification préfixe, manifeste, ancien nom et inconnu',()=>{assert.deepEqual(L.identify('ferme_vache.png',null),{pack:'ferme',id:'ferme_vache'});assert.deepEqual(L.identify('sprite30.png','ferme'),{pack:'ferme',id:'sprite30'});assert.equal(L.identify('unknown.png',null),null);assert.equal(L.identify('unknown.png','ecole').unmapped,true);assert.equal(L.identify('x.png',null,{pack:'marin',id:'marin_poulpe'}).pack,'marin')});
test('archive stockée et lecture CRC',async()=>{const [e]=await L.zipEntries(fixture());assert.equal(e.path,'ferme_vache.png');assert.equal(Buffer.from(await e.read()).toString(),'abc')});
test('archive deflate',async()=>{const [e]=await L.zipEntries(fixture('ecole_test.png',Buffer.from('abc'),8));assert.equal(Buffer.from(await e.read()).toString(),'abc')});
test('rejet traversée',async()=>assert.rejects(L.zipEntries(fixture('../secret.png')),/dangereux/));
test('rejet CRC incorrect',async()=>{const [e]=await L.zipEntries(fixture('ferme_test.png',Buffer.from('abc'),0,0));await assert.rejects(e.read(),/endommagé/)});
test('rejet ZIP tronqué',async()=>assert.rejects(L.zipEntries(new Blob(['abc'])),/Taille/));

test('dimensions avant décodage PNG, JPEG, WebP',()=>{
 const png=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10]).copy(png);png.writeUInt32BE(13,8);png.write('IHDR',12);png.writeUInt32BE(512,16);png.writeUInt32BE(512,20);
 const jpeg=Buffer.from([255,216,255,192,0,8,8,2,0,2,0,1]);
 const webp=Buffer.alloc(30);webp.write('RIFF',0);webp.writeUInt32LE(22,4);webp.write('WEBPVP8X',8);webp.writeUInt32LE(10,16);webp.set([255,1,0,255,1,0],24);
 for(const [b,t] of [[png,'image/png'],[jpeg,'image/jpeg'],[webp,'image/webp']])assert.deepEqual(L.imageDimensions(b,t),[512,512]);
 assert.throws(()=>L.checkDimensions(9000,9000),/excessives/);
});

test('métadonnées v1 : limites et listes de données uniquement',()=>{
 const j={schemaVersion:1,pack:'ferme',animations:[{id:'marche',resourceId:'ferme_vache',columns:4,rows:2,frames:7,frameDurationMs:120,trigger:'touch',loop:true}]};
 assert.equal(L.readPackMetadata('animations.json',j,'ferme').records[0].frames,7);
 for(const patch of [{frames:9},{frameDurationMs:1},{resourceId:'../a'},{trigger:'javascript:alert(1)'},{columns:99},{loop:'yes'}])assert.throws(()=>L.readPackMetadata('animations.json',{...j,animations:[{...j.animations[0],...patch}]},'ferme'),/Animation invalide/);
 assert.throws(()=>L.readPackMetadata('animations.json',j,'marin'),/incompatible/);
 assert.throws(()=>L.readPackMetadata('animations.json',{...j,animations:[j.animations[0],j.animations[0]]},'ferme'),/double/);
 const m={schemaVersion:1,pack:'ferme',associations:[{id:'a0',resourceId:'commun_vache',sourcePack:'commun'}]};
 assert.equal(L.readPackMetadata('correspondance_activites.json',m,'ferme').records[0].sourcePack,'commun');
});

test('spritesheet : ordre de lecture et dimensions',()=>{
 const s={columns:4,rows:2,frames:7};
 assert.deepEqual(L.spriteFrame(s,0,400,200),{x:0,y:0,width:100,height:100});
 assert.deepEqual(L.spriteFrame(s,5,400,200),{x:100,y:100,width:100,height:100});
 assert.throws(()=>L.spriteFrame(s,7,400,200),/incompatible/);
 assert.throws(()=>L.spriteFrame(s,0,401,200),/incompatible/);
});

test('noms de cris explicites : accents et espaces, sans déduction de noms ambigus',()=>{
 assert.deepEqual(L.identify('Bruit Âne.m4a','ferme'),{pack:'ferme',id:'bruit_ane'});
 assert.deepEqual(L.identify('Bruit chèvre.m4a','ferme'),{pack:'ferme',id:'bruit_chevre'});
 assert.equal(L.identify('Bruit bovin.m4a','ferme'),null);
 assert.equal(L.identify('Bruit porcins.m4a','ferme'),null);
 assert.equal(L.identify('Bruit Âne.png','ferme'),null);
});

test('catalogues : onze univers et formats explicites, sans traversée ni confusion',()=>{
 const L=globalThis.GraphicLibrary;
 for(let i=0;i<L.PACKS.length;i++){
  const p=L.PACKS[i][0],id=p+'_test',path=id+'.png';
  for(const manifest of [{univers:i,ressources:{[id]:path}},{univers:String(i).padStart(2,'0'),fichiers:[path]},{pack:p,ressources:[{id,fichier:path,largeur:2,hauteur:2}]}]){
   const m=L.readCatalogManifest(manifest,p);assert.equal(m.pack,p);assert.equal(m.assets[0].id,id);
  }
 }
 assert.throws(()=>L.readCatalogManifest({univers:6,ressources:['../musique_test.png']},'musique'),/Chemin/);
 assert.throws(()=>L.readCatalogManifest({univers:6,ressources:['atelier_test.png']},'musique'),/Univers/);
 assert.throws(()=>L.readCatalogManifest({univers:6,ressources:['musique_test.png']},'atelier'),/autre univers/);
 assert.throws(()=>L.readCatalogManifest({univers:6,ressources:['musique_test.png','musique_test.png']},'musique'),/dupliquée/);
 assert.equal(L.readCatalogManifest({version:'unknown',files:[]},'musique'),null);
 const m=L.readCatalogManifest({univers:7,ressources:{ferme_chien:'mutualisees/ferme_chien.png'}},'histoires');assert.equal(m.assets[0].id,'ferme_chien');
 const c=L.catalogAssociations({menu_test:['ferme_chien'],Activity:['ferme_chat','ferme_chien']},'histoires',new Set(),{menu_test:[]});
 assert.deepEqual(c.records,[{id:'menu_test',resourceId:'ferme_chien',sourcePack:'ferme'}]);assert.equal(c.count,2);
});

test('formats originaux optimisés : musique, histoires, parc, parents, saisons',()=>{
 const L=globalThis.GraphicLibrary;
 for(const [p,j] of [
 ['musique',{univers:'06_musique',fichiers:[{id:'musique_piano',original:'musique_piano.png',webp:'musique_piano.webp',dimensions:'512 × 512'}]}],
 ['histoires',{univers:'07_histoires',fichiers:[{id:'histoires_couverture_ferme',webp:'histoires_couverture_ferme.webp'}]}],
 ['parc',{univers:8,images:[{fichier:'parc_menu_memory.webp',original:'parc_menu_memory.png'}]}],
 ['parents',{univers:9,ressources:24,correspondances:{'parents_bouclier.svg':'parents_bouclier.svg'}}],
 ['saison',{univers:10,images:29,fichiers:[{original:'saison_decor_printemps.jpg',webp:'saison_decor_printemps.webp',dimensions:[1920,1080]}]}]
 ]){const m=L.readCatalogManifest(j,p);assert.equal(m.pack,p);assert.equal(m.assets.length,1);}
 assert.throws(()=>L.readCatalogManifest({univers:'06_histoires',fichiers:['musique_piano.webp']},'musique'),/Univers invalide/);
 const n=L.catalogAssociations({'U06-L01':{activite:'Jouer',fichiers:['musique_piano.webp']}},'musique',new Set(),{piano:[]});assert.equal(n.count,1);assert.deepEqual(n.records,[]);
});