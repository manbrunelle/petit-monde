/* GIULIA_MODULE_VERSION:4.3.0-beta.7 */
/* Bibliothèque graphique : stockage local indépendant, format v1. */
(function(G){
'use strict';
const PACKS=[
['commun','Ressources communes','00_ressources_communes.zip'],
['ferme','La ferme','01_ferme.zip'],
['ecole','La petite école','02_petite_ecole.zip'],
['marin','Le monde marin','03_monde_marin.zip'],
['maison','Ma petite maison','04_ma_petite_maison.zip'],
['atelier','Mon atelier créatif','05_atelier_creatif.zip'],
['musique','La musique','06_musique.zip'],
['histoires','Les histoires','07_histoires.zip'],
['parc','Le parc des jeux','08_parc_des_jeux.zip'],
['parents','Espace parents','09_espace_parents.zip'],
['saison','Saisons et personnalisation','10_saisons_personnalisation.zip']];
const ids=new Set(PACKS.map(p=>p[0])), MAX_FILE=32*1024*1024, MAX_TOTAL=768*1024*1024, MAX_ENTRIES=12000;
const fail=s=>{throw new Error(s)};
const pathOK=p=>typeof p==='string'&&p.length<=400&&!/[\x00-\x1f\\:]/.test(p)&&!p.startsWith('/')&&p.split('/').every(x=>x&&x!=='.'&&x!=='..');
const base=p=>p.split('/').pop(), stem=p=>base(p).replace(/\.[^.]+$/,'').toLowerCase();
const validId=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_-]{0,119}$/.test(s);
const types={png:'image/png',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',jpeg:'image/jpeg',mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav'};
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});
function crc32(b){let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}
async function zipEntries(file){
 if(file.size<22||file.size>MAX_TOTAL)fail('Taille de ZIP non autorisée.');
 const tail=new Uint8Array(await file.slice(Math.max(0,file.size-65557)).arrayBuffer()), d=new DataView(tail.buffer);
 let end=-1;for(let i=tail.length-22;i>=0;i--)if(d.getUint32(i,true)===0x06054b50&&i+22+d.getUint16(i+20,true)===tail.length){end=i;break}
 if(end<0)fail('Répertoire ZIP introuvable.');
 const n=d.getUint16(end+10,true),len=d.getUint32(end+12,true),offset=d.getUint32(end+16,true);
 if(d.getUint16(end+4,true)||d.getUint16(end+6,true)||n!==d.getUint16(end+8,true)||n>MAX_ENTRIES||len>16*1024*1024||offset+len>file.size-tail.length+end)fail('ZIP fractionné, ZIP64 ou répertoire invalide.');
 const dir=new Uint8Array(await file.slice(offset,offset+len).arrayBuffer()),v=new DataView(dir.buffer),dec=new TextDecoder('utf-8',{fatal:true});
 let pos=0,total=0;const out=[],seen=new Set();
 for(let i=0;i<n;i++){
  if(pos+46>len||v.getUint32(pos,true)!==0x02014b50)fail('Entrée ZIP invalide.');
  const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),crc=v.getUint32(pos+16,true),compressed=v.getUint32(pos+20,true),size=v.getUint32(pos+24,true),nl=v.getUint16(pos+28,true),el=v.getUint16(pos+30,true),cl=v.getUint16(pos+32,true),at=v.getUint32(pos+42,true);
  if(pos+46+nl+el+cl>len||v.getUint16(pos+34,true)!==0)fail('Entrée ZIP tronquée.');
  const path=dec.decode(dir.subarray(pos+46,pos+46+nl));pos+=46+nl+el+cl;
  const folder=path.endsWith('/');
  if(!pathOK(folder?path.slice(0,-1):path))fail('Chemin ZIP dangereux.');
  if(folder)continue;
  if(seen.has(path))fail('Chemin ZIP en double : '+path);seen.add(path);
  if(flags&1||![0,8].includes(method)||size>MAX_FILE||compressed>MAX_FILE||at+30>offset||(total+=size)>MAX_TOTAL||size>Math.max(1024*1024,compressed*300))fail('Entrée ZIP non autorisée : '+path);
  out.push({path,size,async read(){
   const h=new DataView(await file.slice(at,at+30).arrayBuffer());
   if(h.getUint32(0,true)!==0x04034b50||h.getUint16(8,true)!==method||h.getUint16(6,true)!==flags)fail('En-tête ZIP incohérent.');
   const nameLength=h.getUint16(26,true),start=at+30+nameLength+h.getUint16(28,true);
   if(start+compressed>offset||dec.decode(await file.slice(at+30,at+30+nameLength).arrayBuffer())!==path)fail('Données ZIP incohérentes.');
   let stream=file.slice(start,start+compressed).stream();
   if(method===8){if(!G.DecompressionStream)fail('Décompression indisponible sur ce navigateur.');stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))}
   const reader=stream.getReader(),bytes=new Uint8Array(size);let count=0;
   try{while(true){const {done,value}=await reader.read();if(done)break;if(count+value.length>size)fail('Taille décompressée excessive.');bytes.set(value,count);count+=value.length}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
   if(count!==size||crc32(bytes)!==crc)fail('Fichier endommagé : '+path);
   return bytes;
  }});
 }
 if(pos!==len)fail('Répertoire ZIP incohérent.');return out;
}
function identify(path,selected,meta){
 const key=stem(path),prefix=key.split('_')[0],parts=path.toLowerCase().split('/');
 if(meta&&ids.has(meta.pack)&&validId(meta.id))return {pack:meta.pack,id:meta.id};
 if(selected==='ferme'&&/\.(mp3|wav|m4a|ogg)$/i.test(path)){
  const normalized=key.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,'_');
  if(/^(?:(?:ferme_)?(?:cri|son|audio|bruit)_)?(?:vache|mouton|chevre|cheval|cochon|poule|coq|canard|oie|dinde|chat|chien|poussin|ane)$/.test(normalized))return {pack:selected,id:normalized};
 }
 if(ids.has(prefix))return {pack:prefix,id:key};
 if(selected==='ferme'&&/^(sprite\d+|a\d+|food\d+|produce\d+|basket\d+|d\d+|menu|vache|taureau|mouton|chevre|cheval|cochon|poule|coq|canard|oie|dinde|chat|chien|poussin|ane)$/.test(key))return {pack:selected,id:key};
 if(selected==='ecole'&&/^(forme_|decor_|ballon|chiffre_)/.test(key))return {pack:selected,id:key};
 if(selected==='marin'&&/^(a\d+|d\d+|menu)$/.test(key))return {pack:selected,id:key};
 if(selected&&ids.has(selected)&&validId(key))return {pack:selected,id:key,unmapped:true};
 return null;
}
function openDB(){return new Promise((ok,no)=>{const q=indexedDB.open('giulia-graphic-library-v1',1);q.onupgradeneeded=()=>{q.result.createObjectStore('packs',{keyPath:'id'});q.result.createObjectStore('assets',{keyPath:'key'});q.result.createObjectStore('staging',{keyPath:'id'})};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function op(store,mode,fn){const db=await openDB();return new Promise((ok,no)=>{const t=db.transaction(store,mode);let q;try{q=fn(t.objectStore(store))}catch(e){t.abort();db.close();no(e);return}t.oncomplete=()=>{db.close();ok(q?.result)};t.onabort=t.onerror=()=>{db.close();no(t.error||new Error('Stockage interrompu.'))}})}
const get=(s,k)=>op(s,'readonly',o=>o.get(k)),all=s=>op(s,'readonly',o=>o.getAll()),put=(s,v)=>op(s,'readwrite',o=>o.put(v)),del=(s,k)=>op(s,'readwrite',o=>o.delete(k));
async function clearStage(id){if(!/^[a-f0-9-]{36}$/.test(id))fail('Identifiant de récupération invalide.');await op('assets','readwrite',o=>o.delete(IDBKeyRange.bound(id+':',id+':\uffff')));await del('staging',id)}
// Sweep only unreferenced blobs; keep every current and restorable pack.
async function collectOrphanAssets(){
 const db=await openDB();return new Promise((ok,no)=>{
  const t=db.transaction(['packs','assets','staging'],'readwrite'),a=t.objectStore('assets'),p=t.objectStore('packs').getAll(),s=t.objectStore('staging').getAll();let count=0;
  function sweep(){
   if(p.readyState!=='done'||s.readyState!=='done')return;
   const keep=new Set();for(const pack of p.result)for(const items of [pack.items,pack.previous?.items||{}])for(const i of Object.values(items||{}))keep.add(i.key);
   const stages=new Set(s.result.map(row=>row.id)),q=a.openKeyCursor();
   q.onsuccess=()=>{const cursor=q.result;if(!cursor)return;const key=cursor.primaryKey;if(typeof key==='string'&&!keep.has(key)&&!stages.has(key.split(':')[0])){a.delete(key);count++}cursor.continue()};
  }
  p.onsuccess=sweep;s.onsuccess=sweep;t.oncomplete=()=>{db.close();ok(count)};t.onabort=t.onerror=()=>{db.close();no(t.error||new Error('Nettoyage interrompu.'))};
 });
}
async function cleanupAssets(){return withWriteLock(collectOrphanAssets)}
async function recoverStages(){for(const s of await all('staging'))await clearStage(s.id)}
async function commit(packs,stage){const db=await openDB();return new Promise((ok,no)=>{const t=db.transaction(['packs','staging'],'readwrite');for(const p of packs)t.objectStore('packs').put(p);t.objectStore('staging').delete(stage);t.oncomplete=()=>{db.close();ok()};t.onabort=t.onerror=()=>{db.close();no(t.error||new Error('Installation interrompue.'))}})}
function hex(b){return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')}
function imageDimensions(a,type){
 const v=new DataView(a.buffer,a.byteOffset,a.byteLength),s=(i,n)=>String.fromCharCode(...a.slice(i,i+n));
 if(type==='image/png'){if(a.length<33||s(12,4)!=='IHDR'||v.getUint32(8)!==13)fail('En-tête PNG invalide.');return [v.getUint32(16),v.getUint32(20)]}
 if(type==='image/jpeg'){
  let i=2;while(i+3<a.length){
   if(a[i++]!==255)fail('En-tête JPEG invalide.');while(a[i]===255)i++;
   const marker=a[i++];if(marker===0xd9||marker===0xda)break;
   if(marker===1||marker>=0xd0&&marker<=0xd7)continue;
   if(i+2>a.length)break;const len=v.getUint16(i);if(len<2||i+len>a.length)break;
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){if(len<8)break;return [v.getUint16(i+5),v.getUint16(i+3)]}i+=len;
  }fail('Dimensions JPEG introuvables.');
 }
 if(type==='image/webp'){
  if(a.length<20||v.getUint32(4,true)+8!==a.length)fail('En-tête WebP invalide.');
  let i=12;while(i+8<=a.length){const tag=s(i,4),len=v.getUint32(i+4,true),p=i+8;if(p+len>a.length)break;
   if(tag==='VP8X'&&len>=10)return [1+a[p+4]+(a[p+5]<<8)+(a[p+6]<<16),1+a[p+7]+(a[p+8]<<8)+(a[p+9]<<16)];
   if(tag==='VP8L'&&len>=5&&a[p]===0x2f){const b=v.getUint32(p+1,true);return [1+(b&16383),1+((b>>>14)&16383)]}
   if(tag==='VP8 '&&len>=10&&a[p+3]===0x9d&&a[p+4]===1&&a[p+5]===0x2a)return [v.getUint16(p+6,true)&16383,v.getUint16(p+8,true)&16383];
   i=p+len+(len%2);
  }fail('Dimensions WebP introuvables.');
 }fail('Format image non reconnu.');
}
function checkDimensions(width,height){if(!width||!height||width>8192||height>8192||width*height>20000000)fail('Dimensions excessives.')}
// Static SVG subset: no active content, external references, CSS or embedded images.
function validateSVG(bytes){
 if(bytes.length>512*1024)fail('SVG trop volumineux.');
 const xml=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 if(/<!\s*(?:DOCTYPE|ENTITY)/i.test(xml)||/<\?(?!xml\s)/i.test(xml))fail('SVG : déclaration interdite.');
 const ns='http://www.w3.org/2000/svg',doc=new DOMParser().parseFromString(xml,'image/svg+xml'),root=doc.documentElement;
 if(doc.doctype||root.namespaceURI!==ns||root.localName!=='svg'||doc.getElementsByTagName('parsererror').length)fail('SVG invalide.');
 const tags=new Set('svg g defs use path rect circle ellipse line polyline polygon linearGradient radialGradient stop title desc'.split(' '));
 const attrs=new Set('id width height viewBox preserveAspectRatio x y x1 y1 x2 y2 cx cy r rx ry fx fy fr d points transform fill stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset fill-rule clip-rule opacity fill-opacity stroke-opacity offset stop-color stop-opacity gradientUnits gradientTransform spreadMethod'.split(' '));
 const paint=new Set(['fill','stroke','stop-color']),knownIds=new Map(),refs=[],localUses=[],primitives=new Set();
 let count=0;
 function visit(node,depth){
  if(depth>32||++count>4000)fail('SVG trop complexe.');
  if(node.nodeType===3||node.nodeType===4){if(node.textContent.trim()&&!['title','desc'].includes(node.parentNode.localName))fail('SVG : texte non autorisé.');return}
  if(node.nodeType===8)return;
  if(node.nodeType!==1||node.namespaceURI!==ns||!tags.has(node.localName)||(node.localName==='svg'&&node!==root))fail('SVG : élément interdit.');
  if(node.localName==='use'){
   const link=node.getAttributeNS('http://www.w3.org/1999/xlink','href');
   if(!/^#[a-zA-Z_][a-zA-Z0-9_.-]{0,80}$/.test(link||'')||node.childNodes.length||localUses.length>=32)fail('SVG : réutilisation locale invalide.');
   localUses.push(link.slice(1))
  }
  if(node.parentNode?.localName==='defs'&&['circle','ellipse','rect','path','polygon','polyline'].includes(node.localName)&&!node.childNodes.length)primitives.add(node.getAttribute('id'));
  for(const a of node.attributes){
   if(node.localName==='use'&&a.namespaceURI==='http://www.w3.org/1999/xlink'&&a.name==='xlink:href')continue;
   if(node===root&&((a.name==='xmlns:xlink'&&a.value==='http://www.w3.org/1999/xlink')||(a.name==='role'&&a.value==='img')||(a.name==='aria-label'&&/^[\p{L}\p{N} ’-]{1,80}$/u.test(a.value))||(a.name==='color'&&/^#[a-f0-9]{6}$/i.test(a.value))))continue;
   if(a.name==='xmlns'&&node===root&&a.value===ns)continue;
   // Inert, explicitly enumerated coloring-zone markers. No arbitrary data attributes or CSS.
   if(!a.namespaceURI&&['data-zone','data-region','data-paint-zone','data-color-zone','data-colorable'].includes(a.name)){
    if(!['g','path','rect','circle','ellipse','polygon','polyline'].includes(node.localName)||!/^[-\p{L}\p{N}_ ]{1,80}$/u.test(a.value))fail('SVG : zone de coloriage invalide.');
    continue;
   }
   // Inert markers found in the original atelier ZIP.
   if(!a.namespaceURI&&a.name==='pointer-events'&&a.value==='none'&&['g','path','rect','circle','ellipse','line','polygon','polyline'].includes(node.localName))continue;
   if(!a.namespaceURI&&a.name==='class'&&a.value==='region'&&/^region_[0-9]+$/.test(node.getAttribute('data-region')||'')&&['g','path','rect','circle','ellipse','polygon','polyline'].includes(node.localName))continue;
   if(a.namespaceURI||!attrs.has(a.name)||a.value.length>64000)fail('SVG : attribut interdit : '+a.name.slice(0,80)+'.');
   const v=a.value.trim();
   if(a.name==='id'){if(!/^[A-Za-z_][A-Za-z0-9_.-]{0,80}$/.test(v)||knownIds.has(v))fail('SVG : identifiant invalide.');knownIds.set(v,node.localName);continue}
   if(paint.has(a.name)){
    const ref=/^url\(#([A-Za-z_][A-Za-z0-9_.-]{0,80})\)$/.exec(v);
    if(ref){refs.push(ref[1]);continue}
    if(!/^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]{1,32}|(?:rgb|rgba|hsl|hsla)\([0-9.,%+\- /]+\))$/.test(v))fail('SVG : couleur ou référence interdite.');
   }else if(a.name==='d'){if(!/^[MmZzLlHhVvCcSsQqTtAa0-9eE+.,\s-]+$/.test(v))fail('SVG : tracé invalide.')}
   else if(['transform','gradientTransform'].includes(a.name)){if(!/^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\([0-9eE+.,\s-]+\)\s*)+$/.test(v))fail('SVG : transformation invalide.')}
   else if(!/^[a-zA-Z0-9.,%+\-\s]+$/.test(v))fail('SVG : valeur interdite.');
  }
  for(const child of node.childNodes)visit(child,depth+1);
 }
 for(const node of doc.childNodes)if(node!==root&&node.nodeType!==8)fail('SVG : contenu externe à la racine.');
 visit(root,0);
 for(const id of localUses)if(!primitives.has(id))fail('SVG : seule une forme simple locale peut être réutilisée.');
 for(const id of refs)if(!['linearGradient','radialGradient'].includes(knownIds.get(id)))fail('SVG : référence locale invalide.');
 const dim=s=>{if(!/^\d+(?:\.\d+)?(?:px)?$/.test(s||''))fail('SVG : largeur et hauteur en pixels obligatoires.');return Number(s.replace(/px$/,''))};
 const width=dim(root.getAttribute('width')),height=dim(root.getAttribute('height'));checkDimensions(width,height);
 return [width,height];
}
// A coloring is a strictly validated SVG, reconstructed in a detached DOM.
const zoneSelector='[data-zone],[data-region],[data-paint-zone],[data-color-zone],[data-colorable],[id^="zone_"]';
function coloringModel(bytes){
 validateSVG(bytes);
 const svg=new DOMParser().parseFromString(new TextDecoder('utf-8',{fatal:true}).decode(bytes),'image/svg+xml').documentElement;
 const excluded=n=>{for(let p=n;p&&p!==svg;p=p.parentElement)if(/^(?:false|non|no|0)$/i.test((p.getAttribute('data-colorable')||'').trim())||p.getAttribute('pointer-events')==='none')return true;return false};
 const marked=[...svg.querySelectorAll(zoneSelector)].filter(n=>!n.closest('defs')&&!excluded(n)&&(['data-zone','data-region','data-paint-zone','data-color-zone','data-colorable'].some(a=>n.hasAttribute(a))||/^zone_[0-9]+$/.test(n.getAttribute('id')||'')));
 if(!marked.length||marked.length>200)fail('Coloriage : aucune zone compatible ou trop de zones.');
 const zoneSet=new Set(marked);
 const geometry='path,rect,circle,ellipse,polygon,polyline';
 const regions=marked.map(node=>{
  const shapes=(node.matches(geometry)?[node]:[...node.querySelectorAll(geometry)]).filter(n=>{
   if(n.closest('defs')||excluded(n))return false;
   let p=n;while(p&&!zoneSet.has(p))p=p.parentElement;
   if(p!==node)return false;
   return n.closest('[fill]')?.getAttribute('fill')!=='none';
  });
  return {node,shapes:shapes.map(n=>({node:n,original:n.getAttribute('fill')}))};
 }).filter(x=>x.shapes.length);
 if(!regions.length)fail('Coloriage : aucune surface coloriable.');
 // Prevent collisions with existing page IDs and local paint/use references.
 const prefix='giulia-color-'+crypto.randomUUID()+'-',map=new Map();
 for(const n of [svg,...svg.querySelectorAll('[id]')])if(n.hasAttribute('id')){
  const old=n.getAttribute('id').trim();map.set(old,prefix+old);n.setAttribute('id',prefix+old);
 }
 for(const n of [svg,...svg.querySelectorAll('*')]){
  for(const a of ['fill','stroke','stop-color']){const v=n.getAttribute(a),m=/^url\(#([^\)]+)\)$/.exec((v||'').trim());if(m&&map.has(m[1]))n.setAttribute(a,'url(#'+map.get(m[1])+')')}
  if(n.localName==='use'){const ns='http://www.w3.org/1999/xlink',h=n.getAttributeNS(ns,'href');if(h&&map.has(h.slice(1)))n.setAttributeNS(ns,'xlink:href','#'+map.get(h.slice(1)))}
  // The app alone will mark the verified, paintable regions in the live DOM.
  for(const a of ['data-zone','data-region','data-paint-zone','data-color-zone','data-colorable','class'])n.removeAttribute(a);
 }
 for(const r of regions)for(const shape of r.shapes)shape.original=shape.node.getAttribute('fill');
 // No source markup is inserted with innerHTML. All nodes already passed the strict validator.
 if(!svg.hasAttribute('viewBox'))svg.setAttribute('viewBox','0 0 '+parseFloat(svg.getAttribute('width'))+' '+parseFloat(svg.getAttribute('height')));
 svg.removeAttribute('width');svg.removeAttribute('height');
 return {svg,regions};
}
async function listColorings(){
 const p=await get('packs','atelier');
 return Object.entries(p?.items||{}).filter(([id,item])=>/^atelier_coloriage_[a-z0-9_]+$/.test(id)&&item.type==='image/svg+xml'&&item.zoneCount>0).map(([id,item])=>({id,zoneCount:item.zoneCount})).sort((a,b)=>a.id.localeCompare(b.id));
}
async function decodeSVG(blob){
 const url=URL.createObjectURL(blob);
 try{return await new Promise((ok,no)=>{const img=new Image();img.onload=()=>ok([img.naturalWidth,img.naturalHeight]);img.onerror=()=>no(new Error('SVG impossible à décoder.'));img.src=url})}
 finally{URL.revokeObjectURL(url)}
}
async function verify(bytes,type){
 const blob=new Blob([bytes],{type});let width=null,height=null;
 if(type==='image/svg+xml'){
  const expected=validateSVG(bytes);[width,height]=await decodeSVG(blob);checkDimensions(width,height);if(width!==expected[0]||height!==expected[1])fail('SVG : dimensions incohérentes.');
 }else if(type.startsWith('image/')){
  const a=bytes,signature=type==='image/png'?a.length>=24&&[137,80,78,71,13,10,26,10].every((x,i)=>a[i]===x):type==='image/jpeg'?a[0]===255&&a[1]===216:type==='image/webp'?String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WEBP':false;
  if(!signature)fail('Signature image incorrecte.');
  const dimensions=imageDimensions(a,type);checkDimensions(...dimensions);
  const b=await createImageBitmap(blob);width=b.width;height=b.height;b.close();checkDimensions(width,height);
 }else{const a=bytes,s=(i,n)=>String.fromCharCode(...a.slice(i,i+n));const good=type==='audio/mpeg'?s(0,3)==='ID3'||(a[0]===255&&(a[1]&224)===224):type==='audio/mp4'?s(4,4)==='ftyp':type==='audio/ogg'?s(0,4)==='OggS':s(0,4)==='RIFF'&&s(8,4)==='WAVE';if(!good)fail('Signature audio incorrecte.')}
 return {blob,width,height};
}
let busy=false;
// Déclarations de ressources v1 : données seules, jamais de code ni de chemins réseau.
const metadataNames=new Set(['animations.json','correspondance_activites.json','correspondance_anciens_fichiers.json','references_mutualisees.json']);
function readPackMetadata(name,j,selected){
 if(!j||typeof j!=='object'||Array.isArray(j)||j.schemaVersion!==1||!ids.has(j.pack)||selected&&j.pack!==selected)fail('Métadonnées : version ou univers incompatible.');
 const list=name==='animations.json'?j.animations:j.associations;
 if(!Array.isArray(list)||list.length>2000)fail('Métadonnées : liste invalide.');
 const result=[],keys=new Set();
 for(const x of list){
  if(!x||typeof x!=='object'||!validId(x.id))fail('Métadonnées : identifiant invalide.');
  if(keys.has(x.id))fail('Métadonnées : identifiant en double.');keys.add(x.id);
  if(name==='animations.json'){
   const cols=x.columns,rows=x.rows,frames=x.frames,duration=x.frameDurationMs,trigger=x.trigger||'manual';
   if(!validId(x.resourceId)||!Number.isInteger(cols)||cols<1||cols>32||!Number.isInteger(rows)||rows<1||rows>32||!Number.isInteger(frames)||frames<1||frames>Math.min(cols*rows,256)||!Number.isInteger(duration)||duration<60||duration>10000||!['manual','touch','success','action','loop'].includes(trigger)||x.loop!=null&&typeof x.loop!=='boolean')fail('Animation invalide : '+x.id);
   result.push({id:x.id,resourceId:x.resourceId,columns:cols,rows,frames,frameDurationMs:duration,trigger,loop:!!x.loop});
  }else{
   if(!validId(x.resourceId)||!ids.has(x.sourcePack||j.pack))fail('Correspondance invalide : '+x.id);
   result.push({id:x.id,resourceId:x.resourceId,sourcePack:x.sourcePack||j.pack});
  }
 }
 return {pack:j.pack,records:result};
}
async function packMetadata(pack){
 if(!ids.has(pack))return null;const p=await get('packs',pack);return p?.metadata||{};
}
// Les trois modèles marins contiennent une image PNG. Ne jamais rendre leur XML filtré.
function embeddedFishPNG(bytes,id){
 if(bytes.length>512*1024||!/^marin_poisson_(raye|rond|long)$/.test(id))return null;
 const xml=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 const data=/<image\s[^<>]*?xlink:href="data:image\/png;base64,([A-Za-z0-9+/]+=*)"\s*\/>\s*<\/svg>\s*$/.exec(xml);
 if(!data)return null;
 return Uint8Array.from(atob(data[1]),c=>c.charCodeAt(0))
}
function catalogPack(value){
 if(ids.has(value))return value;
 if(typeof value==='string'){
  const m=/^(0[0-9]|10)_(musique|histoires|parc_des_jeux|espace_parents|saisons_personnalisation|ressources_communes|ferme|petite_ecole|monde_marin|ma_petite_maison|atelier_creatif)$/.exec(value);
  if(m){const named={ressources_communes:'commun',ferme:'ferme',petite_ecole:'ecole',monde_marin:'marin',ma_petite_maison:'maison',atelier_creatif:'atelier',musique:'musique',histoires:'histoires',parc_des_jeux:'parc',espace_parents:'parents',saisons_personnalisation:'saison'};return PACKS[Number(m[1])]?.[0]===named[m[2]]?named[m[2]]:null}
  if(/^(?:0[0-9]|[0-9]|10)$/.test(value))value=Number(value);
 }
 return Number.isInteger(value)&&value>=0&&value<PACKS.length?PACKS[value][0]:null;
}
function readCatalogManifest(j,selected){
 if(!j||typeof j!=='object'||Array.isArray(j)||j.schemaVersion!==undefined)return null;
 const objectList=v=>v&&typeof v==='object';
 let resources=objectList(j.ressources)?j.ressources:objectList(j.fichiers)?j.fichiers:objectList(j.images)?j.images:null;
 if(!resources&&objectList(j.correspondances)&&!Array.isArray(j.correspondances))resources=Object.values(j.correspondances);
 if(!resources||!Object.hasOwn(j,'univers')&&!Object.hasOwn(j,'pack'))return null;
 const pack=catalogPack(j.univers??j.pack);
 if(!pack||Object.hasOwn(j,'univers')&&Object.hasOwn(j,'pack')&&catalogPack(j.pack)!==pack)fail('Univers invalide dans le catalogue.');
 if(selected&&pack!==selected)fail('Le ZIP correspond à un autre univers.');
 const entries=Array.isArray(resources)?resources.map(v=>[null,v]):Object.entries(resources);
 if(entries.length>MAX_ENTRIES)fail('Catalogue trop long.');
 const assets=[],seen=new Set(),paths=new Set();
 for(const [key,value] of entries){
  const record=typeof value==='string'?{path:value}:value;
  if(!record||typeof record!=='object'||Array.isArray(record))fail('Ressource invalide dans le catalogue.');
  const path=record.webp??record.path??record.fichier??record.chemin;
  if(!pathOK(path)||!Object.hasOwn(types,base(path).split('.').pop().toLowerCase()))fail('Chemin ou format invalide dans le catalogue.');
  const id=key??record.id??stem(path);
  if(!validId(id)||stem(path)!==id||record.id!==undefined&&record.id!==id||seen.has(id)||paths.has(path))fail('Ressource invalide ou dupliquée dans le catalogue.');
  const source=id.split('_')[0],shared=source!==pack&&ids.has(source)&&path.startsWith('mutualisees/');
  if(!shared&&!id.startsWith(pack+'_'))fail('Univers incompatible dans le catalogue.');
  let dims=record.dimensions;
  if(typeof dims==='string'){const m=/^(\d+)\s*[×x]\s*(\d+)$/.exec(dims);dims=m?[Number(m[1]),Number(m[2])]:null}
  const width=record.width??record.largeur??(Array.isArray(dims)?dims[0]:undefined),height=record.height??record.hauteur??(Array.isArray(dims)?dims[1]:undefined);
  if(width!=null&&(!Number.isInteger(width)||width<1||width>8192)||height!=null&&(!Number.isInteger(height)||height<1||height>8192))fail('Dimensions invalides dans le catalogue.');
  seen.add(id);paths.add(path);assets.push({id,path,width,height});
 }
 return {schemaVersion:1,pack,assets,version:typeof j.version==='string'?j.version:undefined};
}
function catalogAssociations(j,pack,localIds,known){
 if(!j||typeof j!=='object'||Array.isArray(j)||j.schemaVersion!==undefined||!ids.has(pack))return null;
 const entries=Object.entries(j);
 if(entries.length>2000)fail('Catalogue trop long.');
 const mediaRef=s=>typeof s==='string'&&(validId(s)||(pathOK(s)&&Object.hasOwn(types,base(s).split('.').pop().toLowerCase())&&validId(stem(s))));
 if(!entries.every(([key,value])=>{const list=Array.isArray(value)?value:value?.fichiers;return key.length<=160&&Array.isArray(list)&&list.length<=256&&list.every(mediaRef)}))return null;
 const records=[];
 for(const [slot,value] of entries){
  const list=Array.isArray(value)?value:value.fichiers;
  if(!validId(slot)||!Object.hasOwn(known,slot)||list.length!==1||pack==='atelier'&&slot.startsWith('coloriage_'))continue;
  const resourceId=validId(list[0])?list[0]:stem(list[0]),source=resourceId.split('_')[0];
  const sourcePack=localIds.has(resourceId)?pack:ids.has(source)?source:null;
  if(sourcePack)records.push({id:slot,resourceId,sourcePack});
 }
 return {count:entries.length,records};
}
async function installUnlocked(file,selected,onProgress=()=>{}){
 if(busy)fail('Une installation est déjà en cours.');
 busy=true;let stage=crypto.randomUUID(),report={archive:file.name,at:new Date().toISOString(),installed:[],recognized:[],unmapped:[],incompatible:[],duplicates:[],metadata:[],metadataAccepted:[],metadataRejected:[],manifestAccepted:[],manifestUnrecognized:[],manifestMissing:[],animationsMissing:[],warnings:[]},changed=new Map(),old=new Map();
 try{
  await recoverStages();await collectOrphanAssets();
  const entries=await zipEntries(file),estimate=await navigator.storage?.estimate?.(),sum=entries.reduce((s,e)=>s+e.size,0);
  if(estimate&&estimate.quota-estimate.usage<sum)fail('Espace de stockage insuffisant.');
  for(const p of await all('packs'))old.set(p.id,p);
  const manifestByPath=new Map(),versions={},catalogs=new Map();
  for(const e of entries.filter(e=>base(e.path)==='manifest.json')){
   if(e.size>1024*1024)fail('Manifeste trop volumineux.');
   const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await e.read()));
   const normalized=readCatalogManifest(raw,selected),j=normalized||raw;
   if(normalized)catalogs.set(e.path.slice(0,e.path.length-base(e.path).length),normalized.pack);
   if(!j||j.schemaVersion!==1||!Array.isArray(j.assets)){report.warnings.push('Manifeste non reconnu : '+e.path);report.manifestUnrecognized.push(e.path);continue}
   if(j.assets.length>MAX_ENTRIES)fail('Manifeste trop long.');
   report.manifestAccepted.push({path:e.path,pack:ids.has(j.pack)?j.pack:null,format:normalized?'catalogue':'v1',count:j.assets.length});
   const prefix=e.path.slice(0,e.path.length-base(e.path).length);
   if(ids.has(j.pack)&&typeof j.version==='string')versions[j.pack]=j.version.slice(0,80);
   for(const a of j.assets){const pack=a.pack||j.pack;if(!pathOK(a.path)||!validId(a.id)||!ids.has(pack))fail('Correspondance invalide dans le manifeste.');const key=prefix+a.path;if(manifestByPath.has(key))fail('Correspondance en double : '+key);manifestByPath.set(key,{pack,id:a.id,width:a.width,height:a.height})}
  }
  const archivePaths=new Set(entries.map(e=>e.path));
  report.manifestMissing=[...manifestByPath.keys()].filter(path=>!archivePaths.has(path));
  if(report.manifestMissing.length)report.warnings.push(report.manifestMissing.length+' fichiers déclarés absents de cette archive.');
  const incomingMetadata=[];
  for(const e of entries.filter(e=>metadataNames.has(base(e.path)))){
   try{if(e.size>512*1024)fail('Métadonnées trop volumineuses.');const j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await e.read()));const catalog=catalogs.get(e.path.slice(0,e.path.length-base(e.path).length))||selected;
   if(catalog&&j&&typeof j==='object'&&!Array.isArray(j)&&j.schemaVersion===undefined){
    const name=base(e.path),rows=Object.entries(j);
    if(rows.length>2000)fail('Catalogue trop long.');
    if(name==='correspondance_activites.json'||name==='references_mutualisees.json'){
     const local=new Set(Object.keys(old.get(catalog)?.items||{}));
     for(const a of manifestByPath.values())if(a.pack===catalog)local.add(a.id);
     const data=name==='references_mutualisees.json'&&j.lots&&typeof j.lots==='object'&&!Array.isArray(j.lots)?j.lots:j;
     const normalized=catalogAssociations(data,catalog,local,G.GraphicBridge?.knownGroups(catalog)||{});
     if(normalized){
      if(name==='correspondance_activites.json')report.catalogActivities=(report.catalogActivities||0)+normalized.count;
      else report.catalogSharedNotes=(report.catalogSharedNotes||0)+normalized.count;
      if(normalized.records.length)incomingMetadata.push({path:e.path,name,pack:catalog,records:normalized.records});
      continue;
     }
    }
    if(name==='animations.json'&&rows.every(([k,v])=>validId(k)&&typeof v==='string')){
     report.codeAnimationNotes=rows.length;continue
    }
    if(name==='correspondance_anciens_fichiers.json'&&rows.every(([,v])=>typeof v?.ancien==='string'||(Array.isArray(v?.ancien)&&v.ancien.length<=256&&v.ancien.every(x=>typeof x==='string')))){
     report.catalogNames=rows.length;continue
    }
   }
   incomingMetadata.push({path:e.path,name:base(e.path),...readPackMetadata(base(e.path),j,selected)})}catch(err){report.metadataRejected.push({path:e.path,reason:err.message})}
  }
  await put('staging',{id:stage,at:report.at});
  for(let i=0;i<entries.length;i++){
   const e=entries[i];onProgress(i+1,entries.length,e.path);
   const ext=base(e.path).split('.').pop().toLowerCase();
   if(['json','csv','md'].includes(ext)){report.metadata.push(e.path);continue}
   const a=identify(e.path,selected,manifestByPath.get(e.path));
   if(!a||!types[ext]||(selected&&selected!==a.pack)){report.incompatible.push({path:e.path,reason:'Format ou univers non reconnu'});continue}
   try{
    const raw=await e.read(),meta=manifestByPath.get(e.path);
    const fish=ext==='svg'&&a.pack==='marin'&&meta?embeddedFishPNG(raw,a.id):null;
    const bytes=fish||raw,mediaType=fish?'image/png':types[ext],check=await verify(bytes,mediaType);
    const zoneCount=a.pack==='atelier'&&/^atelier_coloriage_[a-z0-9_]+$/.test(a.id)&&mediaType==='image/svg+xml'?coloringModel(bytes).regions.length:undefined;
    if(fish)report.warnings.push(e.path+' : image PNG intégrée conservée sans filtre SVG.');
    if(meta&&((meta.width!=null&&meta.width!==check.width)||(meta.height!=null&&meta.height!==check.height)))fail('Dimensions différentes du manifeste.');
    const hash=hex(await crypto.subtle.digest('SHA-256',bytes));
    const prior=old.get(a.pack),p=changed.get(a.pack)||{id:a.pack,version:versions[a.pack]||prior?.version||'non renseignée',at:report.at,items:{...(prior?.items||{})},metadata:{...(prior?.metadata||{})},previous:prior?{version:prior.version,at:prior.at,items:prior.items,metadata:prior.metadata,report:prior.report}:null};
    const former=Object.hasOwn(p.items,a.id)?p.items[a.id]:null;
    if(former&&former.hash===hash){report.duplicates.push(e.path);continue}
    if(former&&former.source!==e.path&&report.installed.some(x=>x.pack===a.pack&&x.id===a.id)){if(ext!=='webp'||former.type==='image/webp'){report.incompatible.push({path:e.path,reason:'Identifiant en double'});continue}}
    const key=stage+':'+a.pack+':'+a.id+':'+hash;
    await put('assets',{key,blob:check.blob});
    p.items[a.id]={key,hash,source:e.path,type:mediaType,size:bytes.length,width:check.width,height:check.height,unmapped:!!a.unmapped,...(zoneCount?{zoneCount}:{})};
    changed.set(a.pack,p);report.installed.push({pack:a.pack,id:a.id,path:e.path});(a.unmapped?report.unmapped:report.recognized).push(e.path);
   }catch(e2){if(e2.name==='QuotaExceededError'||e2.name==='AbortError')throw e2;report.incompatible.push({path:e.path,reason:e2.message})}
  }
  for(const m of incomingMetadata){
   const prior=old.get(m.pack),p=changed.get(m.pack)||{id:m.pack,version:versions[m.pack]||prior?.version||'non renseignée',at:report.at,items:{...(prior?.items||{})},metadata:{...(prior?.metadata||{})},previous:prior?{version:prior.version,at:prior.at,items:prior.items,metadata:prior.metadata,report:prior.report}:null};
   if(!Object.keys(p.items).length){report.metadataRejected.push({path:m.path,reason:'Aucune ressource installée pour cet univers.'});continue}
   const merged=new Map((p.metadata?.[m.name]||[]).map(x=>[x.id,x]));for(const row of m.records)merged.set(row.id,row);
   if(merged.size>2000){report.metadataRejected.push({path:m.path,reason:'Limite de métadonnées atteinte.'});continue}
   p.metadata={...p.metadata,[m.name]:[...merged.values()]};changed.set(m.pack,p);report.metadataAccepted.push({path:m.path,pack:m.pack,count:m.records.length});
  }
  for(const p of changed.values())for(const a of p.metadata?.['animations.json']||[]){const item=Object.hasOwn(p.items,a.resourceId)?p.items[a.resourceId]:null;if(!item||!item.type.startsWith('image/')||!item.width||!item.height||item.width%a.columns||item.height%a.rows)report.animationsMissing.push({pack:p.id,id:a.id,resourceId:a.resourceId})}
  if(!changed.size){if(report.duplicates.length&&!report.incompatible.length&&!report.metadataRejected.length){await clearStage(stage);return report}fail('Aucune nouvelle ressource valide. '+report.incompatible.length+' fichier(s) incompatible(s), '+report.duplicates.length+' doublon(s).')}
  if(report.incompatible.length)report.warnings.push('Installation partielle : les anciennes ressources valides sont conservées.');
  report.associations={};for(const p of changed.values()){if(G.GraphicBridge)report.associations[p.id]=G.GraphicBridge.summary(p.id,p.items);p.report=report}
  await commit([...changed.values()],stage);await collectOrphanAssets().catch(()=>{});G.dispatchEvent?.(new Event('graphiclibrarychange'));return report;
 }catch(e){await clearStage(stage).catch(()=>{});report.error=e.message;e.report=report;throw e}finally{busy=false}
}
async function install(file,selected,onProgress=()=>{}){
 if(!navigator.locks?.request)fail('Verrouillage local indisponible : installation non autorisée sur ce navigateur.');
 return navigator.locks.request('giulia-graphic-library-write',{ifAvailable:true},lock=>{if(!lock)fail('Une installation est en cours dans un autre onglet.');return installUnlocked(file,selected,onProgress)});
}
async function asset(pack,id){if(!ids.has(pack)||!validId(id))return null;const p=await get('packs',pack),item=p?.items&&Object.hasOwn(p.items,id)?p.items[id]:null;return item?(await get('assets',item.key))?.blob||null:null}
async function resolve(pack,candidates,imageOnly=false){
 if(!ids.has(pack)||!Array.isArray(candidates))return null;
 const p=await get('packs',pack);if(!p)return null;
 for(const id of candidates){if(!validId(id)||!Object.hasOwn(p.items,id))continue;const item=p.items[id],stored=await get('assets',item.key);if(stored?.blob&&(!imageOnly||stored.blob.type.startsWith('image/')))return {id,blob:stored.blob,metadata:item}}
 return null;
}
// Manual image associations are private, independent of pack versions and deletion.
const mappingKey='giulia-graphic-mappings-v1';
function mappings(){
 const raw=localStorage.getItem(mappingKey);if(!raw)return [];
 const parsed=JSON.parse(raw);if(!Array.isArray(parsed)||parsed.length>2000)fail('Correspondances locales invalides.');
 return parsed.filter(x=>x&&ids.has(x.targetPack)&&ids.has(x.sourcePack)&&validId(x.slot)&&validId(x.sourceId));
}
async function setMapping(targetPack,slot,sourcePack,sourceId){
 return withWriteLock(async()=>{
  if(!ids.has(targetPack)||!validId(slot)||!Object.hasOwn(G.GraphicBridge?.knownGroups(targetPack)||{},slot)||targetPack==='atelier'&&slot.startsWith('coloriage_'))fail('Emplacement graphique inconnu.');
  const rows=mappings().filter(x=>x.targetPack!==targetPack||x.slot!==slot);
  if(sourcePack!=null){
   if(!ids.has(sourcePack)||!validId(sourceId))fail('Source invalide.');
   const p=await get('packs',sourcePack),item=p?.items&&Object.hasOwn(p.items,sourceId)?p.items[sourceId]:null;
   if(!item?.type?.startsWith('image/')||!(await get('assets',item.key))?.blob)fail('Illustration indisponible.');
   rows.push({targetPack,slot,sourcePack,sourceId});
  }
  if(rows.length>2000)fail('Limite de correspondances atteinte.');
  localStorage.setItem(mappingKey,JSON.stringify(rows));G.dispatchEvent?.(new Event('graphiclibrarychange'));return rows;
 });
}
async function importMappings(data){
 return withWriteLock(async()=>{
  if(!data||data.schemaVersion!==1||!Array.isArray(data.associations)||data.associations.length>2000)fail('Fichier de correspondances invalide.');
  const rows=new Map(mappings().map(x=>[x.targetPack+':'+x.slot,x])),seen=new Set(),pending=[];
  for(const x of data.associations){
   if(!x||!ids.has(x.targetPack)||!ids.has(x.sourcePack)||!validId(x.slot)||!validId(x.sourceId)||!Object.hasOwn(G.GraphicBridge?.knownGroups(x.targetPack)||{},x.slot)||x.targetPack==='atelier'&&x.slot.startsWith('coloriage_'))fail('Correspondance invalide.');
   const key=x.targetPack+':'+x.slot;if(seen.has(key))fail('Correspondance en double.');seen.add(key);
   const p=await get('packs',x.sourcePack),item=p?.items&&Object.hasOwn(p.items,x.sourceId)?p.items[x.sourceId]:null;
   if(item&&!item.type.startsWith('image/'))fail('La ressource associée n’est pas une illustration.');
   if(!item||!(await get('assets',item.key))?.blob)pending.push(key);
   rows.set(key,{targetPack:x.targetPack,slot:x.slot,sourcePack:x.sourcePack,sourceId:x.sourceId});
  }
  if(rows.size>2000)fail('Limite de correspondances atteinte.');
  localStorage.setItem(mappingKey,JSON.stringify([...rows.values()]));
  G.dispatchEvent?.(new Event('graphiclibrarychange'));return {imported:seen.size,pending};
 });
}
async function resolveSlot(pack,slot,candidates){
 let override=null;try{override=mappings().find(x=>x.targetPack===pack&&x.slot===slot)}catch(e){}
 if(override){const hit=await resolve(override.sourcePack,[override.sourceId]);if(hit?.blob.type.startsWith('image/'))return {...hit,pack:override.sourcePack,manual:true}}
 const meta=await packMetadata(pack);
 for(const name of ['correspondance_activites.json','references_mutualisees.json','correspondance_anciens_fichiers.json']){const row=meta?.[name]?.find(x=>x.id===slot);if(row){const hit=await resolve(row.sourcePack,[row.resourceId]);if(hit?.blob.type.startsWith('image/'))return {...hit,pack:row.sourcePack,manual:false,declared:true}}}
 for(const id of candidates){
  const hit=await resolve(pack,[id],true);
  if(hit&&await compatibleAutomatic(pack,slot,id,hit.blob))return {...hit,pack,manual:false};
 }
 for(const [sourcePack,id] of borrowed(pack,slot,candidates)){
  const shared=await resolve(sourcePack,[id],true);
  if(shared)return {...shared,pack:sourcePack,manual:false,shared:true}
 }
 return null;
}
function needsRecolor(pack,slot,id){
 return pack==='ecole'&&/^((?:forme_[a-z]+)|ballon)_[a-z]+$/.test(slot)&&id==='ecole_'+slot.slice(0,slot.lastIndexOf('_'));
}
async function compatibleAutomatic(pack,slot,id,blob){
 if(!needsRecolor(pack,slot,id))return true;
 if(blob?.type!=='image/svg+xml')return false;
 const svg=new DOMParser().parseFromString(await blob.text(),'image/svg+xml');
 if(svg.getElementsByTagName('parsererror').length)return false;
 return [...svg.querySelectorAll('[fill],[stroke],[stop-color]')].some(n=>['fill','stroke','stop-color'].some(a=>(n.getAttribute(a)||'').trim().toLowerCase()==='currentcolor'));
}
function borrowed(pack,slot,candidates){
 if(!Array.isArray(candidates))return [];
 return (G.GraphicBridge?.sharedCandidates(pack,slot,candidates)||[]).filter(validId).map(id=>[id.split('_')[0],id]).filter(([source])=>ids.has(source)&&source!==pack);
}
// Diagnostic from a consistent snapshot; no decoding or loading all media into memory.
async function associationReport(options={}){
 return withWriteLock(async()=>{
  const packs=await all('packs'),byPack=new Map(packs.map(p=>[p.id,p]));
  const keys=new Set(await op('assets','readonly',o=>o.getAllKeys()));
  const manual=mappings(),rows=[],unknownDeclarations=[];
  function check(pack,id){
   const p=byPack.get(pack),item=p?.items&&Object.hasOwn(p.items,id)?p.items[id]:null;
   if(!item)return 'absente';
   if(!item.type?.startsWith('image/'))return 'format incompatible';
   if(!keys.has(item.key))return 'fichier absent';
   return 'disponible';
  }
  for(const [pack] of PACKS){
   const p=byPack.get(pack),groups=G.GraphicBridge?.knownGroups(pack)||{},metadata=p?.metadata||{};
   for(const name of ['correspondance_activites.json','references_mutualisees.json','correspondance_anciens_fichiers.json'])for(const x of metadata[name]||[])if(!Object.hasOwn(groups,x.id))unknownDeclarations.push({pack,slot:x.id,sourcePack:x.sourcePack,sourceId:x.resourceId,origin:name});
   for(const [slot,candidates] of Object.entries(groups)){
    const attempts=[],m=manual.find(x=>x.targetPack===pack&&x.slot===slot);
    if(m)attempts.push({origin:'manuelle',sourcePack:m.sourcePack,sourceId:m.sourceId});
    for(const [name,origin] of [['correspondance_activites.json','déclarée'],['references_mutualisees.json','mutualisation déclarée'],['correspondance_anciens_fichiers.json','ancien identifiant']]){
     const x=metadata[name]?.find(x=>x.id===slot);if(x)attempts.push({origin,sourcePack:x.sourcePack,sourceId:x.resourceId})
    }
    for(const id of candidates)attempts.push({origin:'automatique',sourcePack:pack,sourceId:id});
    for(const [sourcePack,sourceId] of borrowed(pack,slot,candidates))attempts.push({origin:'automatique',sourcePack,sourceId});
    for(const a of attempts)a.status=check(a.sourcePack,a.sourceId);
    const coloring=pack==='atelier'&&slot.startsWith('coloriage_');
    for(const a of attempts)if(a.status==='disponible'&&a.origin==='automatique'&&needsRecolor(pack,slot,a.sourceId)){
     const item=byPack.get(a.sourcePack)?.items?.[a.sourceId],stored=await get('assets',item.key);
     if(!await compatibleAutomatic(pack,slot,a.sourceId,stored?.blob))a.status='variante non recolorable';
    }
    const chosen=attempts.find(a=>{
     if(a.status!=='disponible')return false;
     const item=byPack.get(a.sourcePack)?.items?.[a.sourceId];
     if(coloring)return a.sourcePack==='atelier'&&a.sourceId==='atelier_'+slot&&item?.type==='image/svg+xml'&&item.zoneCount>0;
     if(pack==='ecole'&&a.origin==='automatique'&&/^((?:forme_[a-z]+)|ballon)_[a-z]+$/.test(slot)&&a.sourceId==='ecole_'+slot.slice(0,slot.lastIndexOf('_')))return item?.type==='image/svg+xml';
     return true;
    });
    const dynamic=!chosen&&!!G.GraphicBridge?.dynamicFallback(pack,slot);
    rows.push({pack,slot,state:chosen?'associée':dynamic?'générée par le jeu':'manquante dans la nouvelle bibliothèque',origin:chosen?.origin||(dynamic?'code local':null),sourcePack:chosen?.sourcePack||null,sourceId:chosen?.sourceId||null,shared:!!chosen&&chosen.sourcePack!==pack,dynamic,pending:attempts.filter(a=>a.origin!=='automatique'&&a.status!=='disponible')});
   }
  }
  const used=new Set(rows.filter(x=>x.sourceId).map(x=>x.sourcePack+':'+x.sourceId));
  const animations=new Set(packs.flatMap(p=>(p.metadata?.['animations.json']||[]).map(a=>p.id+':'+a.resourceId)));
  const unassigned=[];for(const p of packs)for(const [id,item] of Object.entries(p.items||{}))if(item.type.startsWith('image/')&&!used.has(p.id+':'+id)&&!animations.has(p.id+':'+id))unassigned.push({pack:p.id,id,source:item.source});
  const summary=PACKS.map(([pack,title])=>{const r=rows.filter(x=>x.pack===pack);return {pack,title,known:r.length,associated:r.filter(x=>x.sourceId).length,generated:r.filter(x=>x.dynamic).length,missing:r.filter(x=>!x.sourceId&&!x.dynamic).length,shared:r.filter(x=>x.shared).length,pending:r.filter(x=>x.pending.length).length}});
  const usage=new Map();for(const r of rows)if(r.sourceId){const k=r.sourcePack+':'+r.sourceId;if(!usage.has(k))usage.set(k,[]);usage.get(k).push(r.pack+'/'+r.slot)}
  const resources=[],integrityCache=new Map(),referenced=new Set(),total=packs.reduce((n,p)=>n+Object.keys(p.items||{}).length+Object.keys(p.previous?.items||{}).length,0);let completed=0;
  for(const p of packs)for(const [revision,version] of [['actuelle',p],['précédente',p.previous]].filter(x=>x[1]))for(const [id,item] of Object.entries(version.items||{})){
   referenced.add(item.key);const actual=revision==='actuelle',u=actual?(usage.get(p.id+':'+id)||[]):[],animation=actual&&animations.has(p.id+':'+id);let integrity=keys.has(item.key)?'présence constatée':'fichier absent';
   if(options.verify===true&&integrity!=='fichier absent'){
    const cacheKey=item.key+':'+item.hash+':'+item.type+':'+item.size;
    if(!integrityCache.has(cacheKey)){let result='vérifié';try{const blob=(await get('assets',item.key))?.blob;if(!(blob instanceof Blob)||blob.size!==item.size||blob.type!==item.type)fail('Taille ou type incohérent');const bytes=new Uint8Array(await blob.arrayBuffer());if(hex(await crypto.subtle.digest('SHA-256',bytes))!==item.hash)fail('Empreinte incorrecte');await verify(bytes,item.type)}catch(e){result='endommagé : '+e.message}integrityCache.set(cacheKey,result)}
    integrity=integrityCache.get(cacheKey);
   }
   resources.push({pack:p.id,id,revision,source:item.source,type:item.type,size:item.size,hash:item.hash,integrity,usage:u,animation,status:!actual?'version conservée':u.length?'associée':animation?'planche d’animation':item.type?.startsWith('image/')?'sans usage identifié':'média non graphique'});
   completed++;if(typeof options.progress==='function'&&(completed%20===0||completed===total))options.progress(completed,total);
  }
  const orphanFiles=[...keys].filter(k=>!referenced.has(k));
  for(const x of summary){const active=resources.filter(r=>r.pack===x.pack&&r.revision==='actuelle'),previous=resources.filter(r=>r.pack===x.pack&&r.revision==='précédente');x.installed=byPack.has(x.pack);x.resources=active.length;x.previousResources=previous.length;x.unassigned=active.filter(r=>r.status==='sans usage identifié').length;x.invalid=active.filter(r=>r.integrity==='fichier absent'||r.integrity.startsWith('endommagé')).length;x.checked=active.filter(r=>r.integrity==='vérifié').length;x.nonGraphic=active.filter(r=>r.status==='média non graphique').length}
  return {at:new Date().toISOString(),inventory:'partiel : registre des usages recensés ; fichiers actuels et versions précédentes inventoriés ; anciennes images de secours et rendus non recensés hors périmètre',integrityMode:options.verify===true?'SHA-256 et décodage':'présence des clés uniquement',summary,rows,unknownDeclarations,unassigned,resources,orphanFiles};
 });
}
function associationCSV(report){
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return '\ufeff'+[['Univers','Emplacement','État','Origine','Univers source','Ressource','Mutualisée','Sources à vérifier'],...report.rows.map(x=>[x.pack,x.slot,x.state,x.origin,x.sourcePack,x.sourceId,x.shared?'oui':'non',x.pending.map(a=>a.sourcePack+'/'+a.sourceId+': '+a.status).join(' | ')])].map(r=>r.map(cell).join(';')).join('\r\n');
}
function fullAuditCSV(report){
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return '\ufeff'+[['Univers','Identifiant','Version','Fichier','Type','Octets','SHA-256','Intégrité','État','Usages'],...report.resources.map(r=>[r.pack,r.id,r.revision,r.source,r.type,r.size,r.hash,r.integrity,r.status,r.usage.join(' | ')])].map(r=>r.map(cell).join(';')).join('\r\n')
}
async function showFullAudit(root,status){
 if(root.querySelector('.graphic-full-audit'))return;const panel=el('section');panel.className='graphic-full-audit';panel.append(el('h3','Audit des onze packs'),el('p','Contrôle local des fichiers et des empreintes. Aucune suppression ni réassociation automatique.'));root.append(panel);let report;
 try{status.textContent='Audit en cours…';report=await associationReport({verify:true,progress:(n,total)=>{status.textContent='Audit des fichiers : '+n+' / '+total}});if(!panel.isConnected)return;
  panel.append(el('p',report.inventory),el('p',report.integrityMode+' • '+report.orphanFiles.length+' clés sans référence de pack (non supprimées)'));
  for(const x of report.summary){const d=el('details');d.append(el('summary',x.title+' : '+x.resources+' médias actuels, '+x.unassigned+' sans usage, '+x.missing+' emplacements manquants, '+x.invalid+' fichiers absents/endommagés'));if(!x.installed)d.append(el('p','Pack non installé.'));d.append(el('p',x.associated+' associés, '+x.generated+' générés, '+x.checked+' fichiers vérifiés, '+x.previousResources+' références de version précédente.'));
   const miss=report.rows.filter(r=>r.pack===x.pack&&!r.sourceId&&!r.dynamic);if(miss.length){d.append(el('h4','Emplacements manquants'));for(const r of miss)d.append(el('p',r.slot))}
   const unused=report.resources.filter(r=>r.pack===x.pack&&r.status==='sans usage identifié');if(unused.length){d.append(el('h4','Illustrations sans usage identifié'));for(const r of unused)d.append(el('p',r.id+' · '+r.source))}
   const damaged=report.resources.filter(r=>r.pack===x.pack&&(r.integrity==='fichier absent'||r.integrity.startsWith('endommagé')));if(damaged.length){d.append(el('h4','Fichiers à contrôler'));for(const r of damaged)d.append(el('p',r.id+' · '+r.revision+' · '+r.integrity))}panel.append(d);
  }
  panel.append(button('Exporter l’audit complet JSON',()=>download(report,'audit-graphique-complet.json')),button('Exporter les ressources CSV',()=>downloadBlob(new Blob([fullAuditCSV(report)],{type:'text/csv;charset=utf-8'}),'audit-ressources.csv')),button('Exporter les emplacements CSV',()=>downloadBlob(new Blob([associationCSV(report)],{type:'text/csv;charset=utf-8'}),'audit-emplacements.csv')));status.textContent='Audit terminé. Aucune donnée modifiée.';
 }catch(e){status.textContent=e.message;panel.append(el('p','Audit interrompu. Aucune donnée supprimée.'))}finally{panel.append(button('Fermer l’audit',()=>panel.remove()))}
}
function showAssociationReport(root,status){
 return associationReport().then(report=>{
  root.querySelector('.graphic-diagnostic')?.remove();
  const panel=el('section');panel.className='graphic-diagnostic';panel.append(el('h3','Diagnostic des correspondances'),el('p',report.inventory));
  for(const row of report.summary)panel.append(el('p',row.title+' : '+(row.known?row.associated+'/'+row.known+' associés, '+row.generated+' générés par le jeu, '+row.missing+' manquants, '+row.shared+' mutualisés, '+row.pending+' à vérifier':'inventaire non établi')));
  panel.append(el('p',report.unassigned.length+' illustrations sans usage identifié dans le registre partiel; '+report.unknownDeclarations.length+' déclarations de slots non répertoriés.'));
  panel.append(button('Exporter le diagnostic JSON',()=>download(report,'diagnostic-associations.json')),button('Exporter le diagnostic CSV',()=>downloadBlob(new Blob([associationCSV(report)],{type:'text/csv;charset=utf-8'}),'diagnostic-associations.csv')),button('Fermer le diagnostic',()=>panel.remove()));
  root.append(panel);status.textContent='Diagnostic actualisé.';panel.scrollIntoView({block:'nearest'});
 }).catch(e=>{status.textContent=e.message});
}
function withWriteLock(fn){
 if(!navigator.locks?.request)fail('Verrouillage local indisponible sur ce navigateur.');
 return navigator.locks.request('giulia-graphic-library-write',{ifAvailable:true},lock=>{if(!lock)fail('Une opération est en cours dans un autre onglet.');return fn()});
}
async function verifyPack(pack){return withWriteLock(async()=>{
 if(!ids.has(pack))fail('Pack inconnu.');
 const p=await get('packs',pack);if(!p)fail('Pack non installé.');
 const report={pack,at:new Date().toISOString(),verified:[],missing:[],damaged:[]};
 for(const [id,item] of Object.entries(p.items)){
  try{const b=(await get('assets',item.key))?.blob;if(!b){report.missing.push(id);continue}
   const bytes=new Uint8Array(await b.arrayBuffer());if(hex(await crypto.subtle.digest('SHA-256',bytes))!==item.hash)fail('Empreinte incorrecte.');
   await verify(bytes,item.type);report.verified.push(id);
  }catch(e){report.damaged.push({id,reason:e.message})}
 }
 return report;
})}
async function restorePack(pack){return withWriteLock(async()=>{
 if(!ids.has(pack))fail('Pack inconnu.');
 const p=await get('packs',pack);if(!p?.previous)fail('Aucune version précédente.');
 for(const item of Object.values(p.previous.items))if(!(await get('assets',item.key))?.blob)fail('Version précédente incomplète.');
 const previous={version:p.version,at:p.at,items:p.items,metadata:p.metadata,report:p.report};
 await put('packs',{id:pack,...p.previous,previous});G.dispatchEvent?.(new Event('graphiclibrarychange'));return true;
})}
async function deletePack(pack){return withWriteLock(async()=>{
 if(!ids.has(pack))fail('Pack inconnu.');
 const packs=await all('packs'),keep=new Set();
 for(const p of packs.filter(p=>p.id!==pack))for(const items of [p.items,p.previous?.items||{}])for(const i of Object.values(items))keep.add(i.key);
 const db=await openDB();await new Promise((ok,no)=>{
  const t=db.transaction(['packs','assets'],'readwrite'),a=t.objectStore('assets');t.objectStore('packs').delete(pack);
  const q=a.openKeyCursor();q.onsuccess=()=>{const cursor=q.result;if(!cursor)return;const key=cursor.primaryKey;if(typeof key==='string'&&key.split(':')[1]===pack&&!keep.has(key))a.delete(key);cursor.continue()};
  t.oncomplete=()=>{db.close();ok()};t.onabort=t.onerror=()=>{db.close();no(t.error||new Error('Suppression interrompue.'))};
 });
 G.dispatchEvent?.(new Event('graphiclibrarychange'));return true;
})}
const extensions={'image/png':'png','image/webp':'webp','image/svg+xml':'svg','image/jpeg':'jpg','audio/mpeg':'mp3','audio/mp4':'m4a','audio/ogg':'ogg','audio/wav':'wav'};
async function blobCRC(blob){let c=0xffffffff;const reader=blob.stream().getReader();try{while(true){const {value,done}=await reader.read();if(done)break;for(const x of value)c=crcTable[(c^x)&255]^(c>>>8)}}finally{reader.releaseLock()}return (c^0xffffffff)>>>0}
async function storedZIP(entries){
 const local=[],central=[],encoder=new TextEncoder();let offset=0,dirSize=0;
 if(entries.length>MAX_ENTRIES)fail('Trop de fichiers à exporter.');
 for(const [path,blob] of entries){
  if(!pathOK(path)||blob.size>MAX_FILE||offset+blob.size>MAX_TOTAL)fail('Export trop volumineux.');
  const name=encoder.encode(path),crc=await blobCRC(blob),a=new Uint8Array(30),b=new Uint8Array(46),av=new DataView(a.buffer),bv=new DataView(b.buffer);
  av.setUint32(0,0x04034b50,true);av.setUint16(4,20,true);av.setUint16(6,0x800,true);av.setUint32(14,crc,true);av.setUint32(18,blob.size,true);av.setUint32(22,blob.size,true);av.setUint16(26,name.length,true);
  bv.setUint32(0,0x02014b50,true);bv.setUint16(4,20,true);bv.setUint16(6,20,true);bv.setUint16(8,0x800,true);bv.setUint32(16,crc,true);bv.setUint32(20,blob.size,true);bv.setUint32(24,blob.size,true);bv.setUint16(28,name.length,true);bv.setUint32(42,offset,true);
  local.push(a,name,blob);central.push(b,name);offset+=a.length+name.length+blob.size;dirSize+=b.length+name.length;
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,dirSize,true);v.setUint32(16,offset,true);
 if(offset+dirSize+end.length>MAX_TOTAL)fail('Export trop volumineux.');
 return new Blob([...local,...central,end],{type:'application/zip'});
}
async function exportPack(pack){return withWriteLock(async()=>{
 if(!ids.has(pack))fail('Pack inconnu.');
 const p=await get('packs',pack);if(!p)fail('Pack non installé.');
 const assets=[],entries=[];
 for(const [id,item] of Object.entries(p.items)){
  const ext=extensions[item.type];if(!validId(id)||!ext)fail('Ressource incompatible avec l’export.');
  const path=id+'.'+ext,blob=(await get('assets',item.key))?.blob;if(!blob)fail('Ressource absente : '+id);
  assets.push({id,path,width:item.width,height:item.height});entries.push([path,blob]);
 }
 for(const [name,records] of Object.entries(p.metadata||{})){if(!metadataNames.has(name))continue;const key=name==='animations.json'?'animations':'associations';entries.push([name,new Blob([JSON.stringify({schemaVersion:1,pack,[key]:records},null,2)],{type:'application/json'})])}
 entries.unshift(['manifest.json',new Blob([JSON.stringify({schemaVersion:1,pack,version:p.version,assets},null,2)],{type:'application/json'})]);
 return storedZIP(entries);
})}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function download(data,name){downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),name)}
function el(tag,txt){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n}
function button(txt,fn){const b=el('button',txt);b.type='button';b.onclick=fn;return b}
// Explicit parent-selected associations; no automatic guesses across universes.
function mappingPanel(card,pack,packs,status){
 const existing=card.querySelector('.graphic-mapping');if(existing){existing.remove();return}
 const groups=G.GraphicBridge?.knownGroups(pack)||{},panel=el('div');panel.className='graphic-mapping';
 const makeSelect=(title)=>{const label=el('label',title+' '),s=el('select');s.setAttribute('aria-label',title);s.style.cssText='max-width:100%;font-size:16px;margin:6px;min-height:44px';label.append(s);panel.append(label);return s};
 const opt=(s,value,label)=>{const o=el('option',label);o.value=value;s.append(o)};
 const slot=makeSelect('Emplacement dans le jeu');
 for(const [key,values] of Object.entries(groups))if(!(pack==='atelier'&&key.startsWith('coloriage_')))opt(slot,key,values[0].replace(new RegExp('^'+pack+'_'),'').replace(/_/g,' ')+' ('+key+')');
 const sourcePack=makeSelect('Univers source');for(const p of packs)if(Object.values(p.items||{}).some(i=>i.type.startsWith('image/')))opt(sourcePack,p.id,PACKS.find(x=>x[0]===p.id)?.[1]||p.id);
 const search=el('input');search.type='search';search.placeholder='Filtrer les fichiers';search.setAttribute('aria-label','Filtrer les fichiers');panel.append(search);
 const source=makeSelect('Illustration');const current=el('p');panel.append(current);
 const preview=el('img');preview.alt='Aperçu de la ressource choisie';preview.hidden=true;preview.style.cssText='display:block;max-height:120px;max-width:180px;object-fit:contain';panel.append(preview);
 let generation=0;
 function populate(keep=''){
  source.replaceChildren();const p=packs.find(x=>x.id===sourcePack.value),term=search.value.toLowerCase().trim();
  const matches=Object.entries(p?.items||{}).filter(([id,item])=>item.type.startsWith('image/')&&(!term||id.includes(term)||item.source?.toLowerCase().includes(term)));
  const visible=matches.slice(0,200);if(keep&&!visible.some(([id])=>id===keep)&&p?.items?.[keep]?.type.startsWith('image/'))visible.unshift([keep,p.items[keep]]);
  for(const [id,item] of visible)opt(source,id,id);
  if(keep&&Array.from(source.options).some(o=>o.value===keep))source.value=keep;
  if(matches.length>200)current.textContent+=' • Affichage limité à 200 résultats, utilise le filtre.';
  showPreview();
 }
 async function showPreview(){
  const n=++generation;preview.hidden=true;preview.removeAttribute('src');if(!source.value)return;
  try{const b=await asset(sourcePack.value,source.value);if(!b||n!==generation||!panel.isConnected)return;const u=URL.createObjectURL(b);preview.onload=preview.onerror=()=>URL.revokeObjectURL(u);preview.src=u;preview.hidden=false}catch(e){}
 }
 function update(){
  const m=mappings().find(x=>x.targetPack===pack&&x.slot===slot.value);
  current.textContent=m?'Association manuelle : '+m.sourcePack+' / '+m.sourceId:'Association automatique';
  search.value='';if(m&&Array.from(sourcePack.options).some(o=>o.value===m.sourcePack))sourcePack.value=m.sourcePack;populate(m?.sourceId||'');
 }
 slot.onchange=update;sourcePack.onchange=()=>{search.value='';populate()};search.oninput=()=>populate();source.onchange=showPreview;
 panel.append(button('Associer cette illustration',async()=>{try{await setMapping(pack,slot.value,sourcePack.value,source.value);update();status.textContent='Association enregistrée sur cet appareil.'}catch(e){status.textContent=e.message}}),
 button('Rétablir la correspondance automatique',async()=>{try{await setMapping(pack,slot.value,null,null);update();status.textContent='Correspondance automatique rétablie.'}catch(e){status.textContent=e.message}}));
 card.append(panel);update();
}
// Sprite animation engine: a single scheduler, bounded concurrency, local images only.
const motionKey='giulia-reduce-motion-v1';
const activeAnimations=new Set(),animationHandles=new Set();let animationRAF=0,animationObserver=null;
const reducedMotion=()=>localStorage.getItem(motionKey)==='1'||G.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
function setReducedMotion(value){
 localStorage.setItem(motionKey,value?'1':'0');
 if(reducedMotion())for(const h of [...activeAnimations])h.stop(true);
}
function spriteFrame(spec,index,width,height){
 if(!Number.isInteger(index)||index<0||index>=spec.frames||!Number.isInteger(spec.columns)||spec.columns<1||!Number.isInteger(spec.rows)||spec.rows<1||width%spec.columns||height%spec.rows)fail('Planche ou image d’animation incompatible.');
 const w=width/spec.columns,h=height/spec.rows;
 return {x:index%spec.columns*w,y:Math.floor(index/spec.columns)*h,width:w,height:h};
}
function scheduleAnimations(){if(!animationRAF&&!document.hidden&&[...activeAnimations].some(h=>h.visible))animationRAF=requestAnimationFrame(tickAnimations)}
function tickAnimations(now){
 animationRAF=0;
 for(const h of [...activeAnimations]){
  if(!h.canvas.isConnected){h.dispose();continue}
  if(reducedMotion()){h.stop(true);continue}
  if(document.hidden||!h.visible){h.last=null;continue}
  if(h.last===null){h.last=now;continue}
  const elapsed=now-h.last,steps=Math.floor(elapsed/h.spec.frameDurationMs);
  if(!steps)continue;h.last+=steps*h.spec.frameDurationMs;
  const next=h.frame+steps;
  if(!h.spec.loop&&next>=h.spec.frames){h.draw(h.spec.frames-1);h.stop(false);continue}
  h.draw(next%h.spec.frames);
 }
 scheduleAnimations();
}
function watchAnimationRemoval(){
 if(animationObserver)return;
 animationObserver=new MutationObserver(()=>{
  for(const h of [...animationHandles])if(!h.canvas.isConnected)h.dispose();
  if(!animationHandles.size){animationObserver.disconnect();animationObserver=null}
 });
 animationObserver.observe(document.body,{childList:true,subtree:true});
}
async function mountAnimation(container,pack,id,options={}){
 if(!container?.isConnected)fail('Écran d’animation indisponible.');
 const meta=await packMetadata(pack),spec=meta?.['animations.json']?.find(a=>a.id===id);
 if(!spec)fail('Animation non déclarée.');
 const resource=await resolve(pack,[spec.resourceId]);
 if(!resource?.blob.type.startsWith('image/'))fail('Planche d’animation manquante.');
 const image=await createImageBitmap(resource.blob);
 let dims;
 try{dims=spriteFrame(spec,0,image.width,image.height);if(!container.isConnected)fail('Écran quitté.');if(animationHandles.size>=12)fail('Limite d’animations atteinte.')}catch(e){image.close();throw e}
 const canvas=document.createElement('canvas'),ratio=Math.min(1,360/Math.max(dims.width,dims.height));canvas.width=Math.max(1,Math.round(dims.width*ratio));canvas.height=Math.max(1,Math.round(dims.height*ratio));
 canvas.style.cssText='display:block;width:auto;height:auto;max-width:100%;max-height:160px;object-fit:contain;background:transparent;touch-action:manipulation';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',options.label||id.replace(/_/g,' '));
 const ctx=canvas.getContext('2d');if(!ctx){image.close();fail('Rendu d’animation indisponible.')}
 let disposed=false,observer=null;
 const h={canvas,spec:{...spec,loop:options.loop??spec.loop},frame:0,last:null,visible:true,
  draw(index){if(disposed)return;const f=spriteFrame(spec,index,image.width,image.height);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,f.x,f.y,f.width,f.height,0,0,canvas.width,canvas.height);h.frame=index;canvas.dataset.frame=String(index)},
  play(){if(disposed||!canvas.isConnected)return false;h.draw(0);h.last=null;if(reducedMotion()||spec.frames===1){h.stop(false);return false}if(!activeAnimations.has(h)&&activeAnimations.size>=6)return false;activeAnimations.add(h);canvas.dataset.playing='true';scheduleAnimations();return true},
  stop(reset=false){activeAnimations.delete(h);h.last=null;canvas.dataset.playing='false';if(reset)h.draw(0);if(!activeAnimations.size&&animationRAF){cancelAnimationFrame(animationRAF);animationRAF=0}},
  trigger(event){if(event===spec.trigger||event==='manual')return h.play();return false},
  dispose(){if(disposed)return;h.stop(false);disposed=true;observer?.disconnect();animationHandles.delete(h);image.close();canvas.remove()}
 };
 container.append(canvas);animationHandles.add(h);watchAnimationRemoval();h.draw(0);canvas.dataset.playing='false';
 if(typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{h.visible=entries[0]?.isIntersecting??false;if(!h.visible)h.last=null;else scheduleAnimations()});observer.observe(canvas)}
 if(spec.trigger==='touch'&&!options.manualOnly)canvas.addEventListener('click',()=>h.trigger('touch'));
 if(!options.manualOnly&&spec.trigger==='loop')h.play();
 return h;
}
function stopAnimations(){for(const h of [...animationHandles])h.dispose()}
function animationStats(){return {mounted:animationHandles.size,playing:activeAnimations.size}}
if(typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>{for(const h of activeAnimations)h.last=null;if(document.hidden&&animationRAF){cancelAnimationFrame(animationRAF);animationRAF=0}else scheduleAnimations()});
 G.addEventListener('pagehide',stopAnimations);
 G.addEventListener('graphiclibrarychange',stopAnimations);
 G.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{if(reducedMotion())for(const h of [...activeAnimations])h.stop(true)});
}
function animationPanel(card,pack,records,status){
 const existing=card.querySelector('.graphic-animations');if(existing){existing.remove();return}
 const panel=el('div');panel.className='graphic-animations';const selector=el('select');selector.setAttribute('aria-label','Animation');selector.style.cssText='max-width:100%;font-size:16px;min-height:44px';
 for(const a of records){const o=el('option',a.id.replace(/_/g,' '));o.value=a.id;selector.append(o)}
 const preview=el('div');let handle=null,generation=0;
 async function load(){const seq=++generation;handle?.dispose();handle=null;preview.replaceChildren();try{const next=await mountAnimation(preview,pack,selector.value,{manualOnly:true,label:'Aperçu de '+selector.value});if(seq!==generation||!panel.isConnected){next.dispose();return}handle=next;status.textContent='Animation prête à être lue.'}catch(e){if(seq===generation)status.textContent=e.message}}
 selector.onchange=load;
 panel.append(selector,preview,button('Lire l’animation',()=>{if(handle&&!handle.play()&&reducedMotion())status.textContent='Animations réduites : image fixe.'}),button('Arrêter l’animation',()=>handle?.stop(true)));
 card.append(panel);load();
}
async function render(root,back){
 root.replaceChildren();root.classList.add('graphic-library');root.append(el('h2','Bibliothèque graphique'),el('p','Les archives sont enregistrées uniquement sur cet appareil. Les anciennes bibliothèques restent intactes.'));
 const status=el('p','Chargement…');status.setAttribute('role','status');root.append(status,button('Retour aux réglages',back));
 const motion=el('label',' Réduire les animations');const toggle=el('input');toggle.type='checkbox';toggle.checked=localStorage.getItem(motionKey)==='1';toggle.onchange=()=>setReducedMotion(toggle.checked);motion.prepend(toggle);root.append(motion);
 const cards=el('div');root.append(cards);
 const input=el('input');input.type='file';input.accept='.zip,application/zip';input.hidden=true;root.append(input);
 const mappingInput=el('input');mappingInput.type='file';mappingInput.accept='.json,application/json';mappingInput.hidden=true;root.append(mappingInput);
 mappingInput.onchange=async()=>{const f=mappingInput.files[0];if(!f)return;try{if(f.size>512*1024)fail('Fichier de correspondances trop volumineux.');const data=JSON.parse(await f.text());if(!confirm('Fusionner ces associations avec les correspondances locales ? Les emplacements présents dans le fichier seront mis à jour.'))return;const report=await importMappings(data);await refresh();status.textContent=report.imported+' associations importées, '+report.pending.length+' sources manquantes.'}catch(e){status.textContent=e.message}finally{mappingInput.value=''}};
 let selected=null;function choose(id){if(busy)return;selected=id;input.value='';input.click()}
 root.append(button('Audit complet des onze packs',()=>showFullAudit(root,status)),button('Diagnostic des correspondances',()=>showAssociationReport(root,status)),button('Importer des associations manuelles',()=>mappingInput.click()),button('Exporter les associations manuelles',()=>{try{download({schemaVersion:1,associations:mappings()},'associations-graphiques.json')}catch(e){status.textContent=e.message}}),button('Importer un ZIP global',()=>choose(null)),button('Libérer les ressources inutilisées',async()=>{try{const n=await cleanupAssets();status.textContent=n+' fichiers non référencés supprimés. Les packs actuels et restaurables sont conservés.'}catch(e){status.textContent=e.message}}),button('Demander un stockage persistant',async()=>{try{status.textContent=await navigator.storage?.persist?.()?'Stockage persistant accordé.':'Protection non garantie : conserve les ZIP originaux.'}catch(e){status.textContent=e.message}}));
 async function refresh(){
  root.querySelector('.graphic-diagnostic')?.remove();cards.replaceChildren();const packs=await all('packs'),map=new Map(packs.map(p=>[p.id,p]));
  for(const [id,title,filename] of PACKS){
   const p=map.get(id),items=Object.values(p?.items||{}),card=el('section');card.className='graphic-pack';card.append(el('h3',title),el('small',filename),el('p',p?'Pack enregistré sur cet appareil':'Non installé'));
   card.append(el('p',items.length+' ressources • '+items.filter(x=>!x.unmapped).length+' classées par nom ou manifeste • '+(items.reduce((s,x)=>s+x.size,0)/1048576).toFixed(1)+' Mo'));
   if(p&&G.GraphicBridge){const s=G.GraphicBridge.summary(id,p.items);card.append(el('p',s.knownSlots?(s.knownSlots-s.missingKnownSlots.length)+' / '+s.knownSlots+' usages reconnus dans ce pack • '+s.matchedResources.length+' fichiers correspondants • '+s.missingKnownSlots.length+' emplacements à vérifier (variantes facultatives comprises)':'Associations : inventaire à compléter'))}
   if(p){const meta=p.metadata||{},anims=meta['animations.json']||[],missing=anims.filter(a=>{const i=Object.hasOwn(p.items,a.resourceId)?p.items[a.resourceId]:null;return !i?.type?.startsWith('image/')||!i.width||!i.height||i.width%a.columns||i.height%a.rows});card.append(el('p',anims.length===0?'Aucune animation déclarée par planche. Les mouvements intégrés au jeu sont indépendants.':(anims.length-missing.length)+' animations avec planche compatible • '+missing.length+' planches manquantes ou incompatibles'),el('p',((meta['correspondance_activites.json']||[]).length+(meta['correspondance_anciens_fichiers.json']||[]).length)+' associations explicites en plus des associations automatiques. Une même image peut servir dans plusieurs jeux.'))}
   if(p?.report?.manifestAccepted?.length)card.append(el('p',p.report.manifestAccepted.length+' manifeste(s) reconnus lors du dernier import.'));
   if(p?.report?.catalogActivities)card.append(el('p',p.report.catalogActivities+' activités décrites dans le catalogue. '+(p.report.codeAnimationNotes||0)+' indications de mouvement par code.'));
   if(p&&id==='ecole'&&p.items.ecole_decor_classe){
    const vector=items.filter(x=>x.type==='image/svg+xml').length;
    const shared=Object.keys(p.items).filter(k=>/^(ferme|marin|musique|parc)_/.test(k)).length;
    card.append(el('p',vector+' images vectorielles et '+shared+' images partagées intégrées au pack.'));
   }
   if(id==='ecole'&&p&&!p.items.ecole_forme_rond&&p.items.ecole_decor_classe)card.append(el('p','Ancien import partiel. Ajoute à nouveau le ZIP de la Petite école pour récupérer les formes et images partagées. Les images déjà installées sont conservées.'));
   card.append(el('p',p?'Version : '+p.version+' • '+new Date(p.at).toLocaleString('fr-FR'):'Aucun import'),button(p?'Ajouter / mettre à jour un ZIP':'Importer un ZIP',()=>choose(id)));
   if(p){
    if(p.metadata?.['animations.json']?.length)card.append(button('Aperçu des animations',()=>animationPanel(card,id,p.metadata['animations.json'],status)));
    card.append(button('Exporter le rapport d’import — '+title,()=>download(p.report||{},id+'-rapport.json')),
     button('Vérifier les fichiers',async()=>{try{status.textContent='Vérification en cours…';const v=await verifyPack(id);status.textContent=v.verified.length+' vérifiés, '+v.missing.length+' absents, '+v.damaged.length+' endommagés.';card.querySelector('.graphic-verification-export')?.remove();const exportButton=button('Exporter la vérification — '+title,()=>download(v,id+'-verification.json'));exportButton.className='graphic-verification-export';card.append(exportButton)}catch(e){status.textContent=e.message}}),
     button('Exporter le pack installé',async()=>{try{status.textContent='Préparation du ZIP…';downloadBlob(await exportPack(id),filename);status.textContent='Export demandé : '+filename}catch(e){status.textContent=e.message}}),
     button('Consulter les fichiers',async()=>{let list=card.querySelector('ul');if(list){list.remove();return}list=el('ul');for(const [k,v] of Object.entries(p.items)){const item=el('li',k+' — '+v.type+(v.width?' — '+v.width+' × '+v.height:''));if(v.type.startsWith('image/'))item.append(button('Afficher',async()=>{try{const old=item.querySelector('img');if(old){old.remove();return}const b=await asset(id,k);if(!b)fail('Illustration absente.');const img=el('img');img.alt=k;img.style.cssText='display:block;max-width:180px;max-height:140px;object-fit:contain';const url=URL.createObjectURL(b);img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;item.append(img)}catch(e){status.textContent=e.message}}));list.append(item)}card.append(list)}));
    if(p.previous)card.append(button('Restaurer la version précédente',async()=>{if(!confirm('Restaurer uniquement ce pack ?'))return;try{await restorePack(id);await refresh();status.textContent='Version précédente restaurée.'}catch(e){status.textContent=e.message}}));
    card.append(button('Supprimer ce pack',async()=>{if(!confirm('Supprimer uniquement le pack '+title+' et sa version précédente ? Les autres données restent intactes.'))return;try{await deletePack(id);await refresh();status.textContent='Pack supprimé.'}catch(e){status.textContent=e.message}}));
   }
   if(Object.keys(G.GraphicBridge?.knownGroups(id)||{}).length)card.append(button('Associer manuellement une illustration',()=>{try{mappingPanel(card,id,packs,status)}catch(e){status.textContent=e.message}}));
   cards.append(card);
  }
  status.textContent='11 emplacements • '+packs.length+' packs présents. Le diagnostic distingue les associations du registre partiel; un pack présent ne garantit pas que tous ses jeux sont raccordés.';
 }
 input.onchange=async()=>{const f=input.files[0];if(!f)return;try{const r=await install(f,selected,(i,n,path)=>status.textContent='Installation '+i+'/'+n+' : '+path);await refresh();status.textContent=r.installed.length+' ressources enregistrées ; '+r.incompatible.length+' incompatibles ; '+r.duplicates.length+' doublons. '+(r.metadataAccepted?.length||0)+' fichiers de métadonnées acceptés, '+(r.metadataRejected?.length||0)+' refusés.';root.querySelector('.graphic-last-import-export')?.remove();const exportButton=button('Exporter le dernier import — '+(PACKS.find(p=>p[0]===selected)?.[1]||'ZIP global'),()=>download(r,'rapport-import.json'));exportButton.className='graphic-last-import-export';root.append(exportButton)}catch(e){status.textContent='Import interrompu : '+e.message;if(e.report)root.append(button('Exporter le rapport d’erreur',()=>download(e.report,'rapport-erreur.json')))}};
 try{await refresh()}catch(e){status.textContent='Bibliothèque inaccessible : '+e.message}
}
G.GraphicLibrary=Object.freeze({PACKS,install,asset,resolve,resolveSlot,associationReport,associationCSV,fullAuditCSV,packMetadata,readPackMetadata,spriteFrame,mountAnimation,stopAnimations,animationStats,setReducedMotion,mappings,setMapping,importMappings,verifyPack,restorePack,deletePack,cleanupAssets,exportPack,render,zipEntries,identify,crc32,pathOK,imageDimensions,checkDimensions,validateSVG,coloringModel,listColorings,readCatalogManifest,catalogAssociations});
})(globalThis);
