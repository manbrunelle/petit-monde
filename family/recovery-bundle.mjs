// Portable recovery bundle; read-only assembly and inspection. Components retain their native formats.
import {createBackup,sha256,snapshot,DATA_KEY,RESCUE_KEY} from './backup.mjs';
import {mediaStore,packMedia,inspectMedia,MAX_ARCHIVE} from './media.mjs';
import {graphicsStore,loadCatalog,inspectPack} from './family-graphics.mjs';
import {exportInstalled} from './graphics-production.mjs';
import {getStagedLegacy,inspectLegacy,verifyLegacyReport} from './legacy-stage.mjs';
const MAGIC='NUB1',LIMIT=512*1024*1024,HEADER=65536,enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const fail=m=>{throw Error(m)};
const allowed=name=>name==='notre-univers.json'||name==='notre-univers-medias.json'||name==='giulia-original.giulia'||/^(?:0[0-9]|1[0-2])-[a-z]+\.zip$/.test(name);
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
const guard=a=>{if(!a())fail('Accès parent verrouillé')};
export async function makeRecoveryBundle(parts,authorize=()=>true){
 guard(authorize);if(!Array.isArray(parts)||parts.length>16||new Set(parts.map(p=>p.name)).size!==parts.length||!['notre-univers.json','notre-univers-medias.json'].every(n=>parts.some(p=>p.name===n)))fail('Composants de sauvegarde invalides');
 let total=0;const files=[];
 for(const p of parts){guard(authorize);if(!allowed(p.name)||!(p.blob instanceof Blob)||p.blob.size<1)fail('Composant invalide');total+=p.blob.size;if(total>LIMIT-HEADER-8)fail('Sauvegarde supérieure à 512 Mio : utiliser les exports séparés');files.push({name:p.name,size:p.blob.size,sha256:await hash(p.blob)})}
 const bytes=enc.encode(JSON.stringify({format:'notre-univers-recovery',schema:1,files}));if(bytes.length>HEADER)fail('En-tête trop volumineux');const prefix=new Uint8Array(8);prefix.set(enc.encode(MAGIC));new DataView(prefix.buffer).setUint32(4,bytes.length,true);guard(authorize);return new Blob([prefix,bytes,...parts.map(p=>p.blob)],{type:'application/octet-stream'})
}
export async function inspectRecoveryBundle(file,authorize=()=>true){
 guard(authorize);if(!(file instanceof Blob)||file.size<9||file.size>LIMIT)fail('Taille de sauvegarde invalide');
 const prefix=new Uint8Array(await file.slice(0,8).arrayBuffer());if(dec.decode(prefix.slice(0,4))!==MAGIC)fail('Format de sauvegarde inconnu');const length=new DataView(prefix.buffer).getUint32(4,true);if(length<1||length>HEADER||8+length>file.size)fail('En-tête invalide');
 const m=JSON.parse(dec.decode(await file.slice(8,8+length).arrayBuffer()));if(m?.format!=='notre-univers-recovery'||m.schema!==1||!Array.isArray(m.files)||m.files.length>16||new Set(m.files.map(p=>p.name)).size!==m.files.length||!['notre-univers.json','notre-univers-medias.json'].every(n=>m.files.some(p=>p.name===n)))fail('Manifeste invalide');
 let offset=8+length;const parts=[];
 for(const p of m.files){guard(authorize);if(!allowed(p.name)||!Number.isSafeInteger(p.size)||p.size<1||offset+p.size>file.size||!/^[a-f0-9]{64}$/.test(p.sha256))fail('Composant invalide');const blob=file.slice(offset,offset+p.size);if(await hash(blob)!==p.sha256)fail('Empreinte invalide : '+p.name);parts.push({...p,blob});offset+=p.size}
 if(offset!==file.size)fail('Données supplémentaires');guard(authorize);return parts
}
export async function collectRecovery(storage,authorize,progress=()=>{}){
 guard(authorize);const family=createBackup(storage,sha256),familyText=await family.pack(),parts=[{name:'notre-univers.json',blob:new Blob([familyText])}];
 const media=await mediaStore();try{guard(authorize);progress('Export des histoires et des voix…');parts.push({name:'notre-univers-medias.json',blob:new Blob([await packMedia(await media.load())])})}finally{media.close()}
 const c=await loadCatalog(),db=await graphicsStore();try{for(const p of c.packs){guard(authorize);const state=await db.read(p.id);if(state?.current?.records.length){progress('Export '+p.id+'…');parts.push({name:p.id+'.zip',blob:await exportInstalled(state.current,c)})}}}finally{db.close()}
 const legacy=await getStagedLegacy(authorize);if(legacy){progress('Vérification de la copie de Giulia…');verifyLegacyReport(await inspectLegacy(legacy.file,progress),legacy.report);parts.push({name:'giulia-original.giulia',blob:legacy.file})}
 guard(authorize);if(await family.pack()!==familyText)fail('Les données familiales ont changé pendant la copie : recommencez');return makeRecoveryBundle(parts,authorize)
}
export async function verifyRecovery(file,storage,authorize,progress=()=>{}){
 const parts=await inspectRecoveryBundle(file,authorize),c=await loadCatalog(),backup=createBackup(storage,sha256);let graphics=0,books=0,voices=0,legacy=false,keys=0;
 for(const p of parts){guard(authorize);progress('Vérification '+p.name+'…');if(p.name==='notre-univers.json'){if(p.size>2000000)fail('Sauvegarde familiale trop volumineuse');keys=Object.keys(await backup.inspect(await p.blob.text())).length}else if(p.name==='notre-univers-medias.json'){if(p.size>MAX_ARCHIVE)fail('Archive média trop volumineuse');const m=await inspectMedia(await p.blob.text());books=m.books.length;voices=m.voices.length}else if(p.name==='giulia-original.giulia'){await inspectLegacy(p.blob,progress);legacy=true}else{const v=await inspectPack(p.blob,c);if(v.pack+'.zip'!==p.name)fail('Nom du pack incompatible');graphics+=v.records.length}}
 guard(authorize);return {parts,summary:{keys,books,voices,graphics,legacy,packs:parts.filter(p=>p.name.endsWith('.zip')).length}}
}

/** Exercise the real family restore/recover code on an in-memory copy, never on live storage. */
export async function rehearseFamilyRestore(text,storage,authorize){
 guard(authorize);const before=snapshot(storage),map=new Map([[DATA_KEY,JSON.stringify(before)]]);
 const scratch={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(![DATA_KEY,RESCUE_KEY].includes(k))fail('Écriture hors simulation');map.set(k,v)},removeItem:k=>map.delete(k)};
 const backup=createBackup(scratch,sha256),incoming=await backup.inspect(text);
 await backup.restore(text,authorize);const restored=snapshot(scratch);
 for(const [k,v] of Object.entries(incoming))if(JSON.stringify(restored[k])!==JSON.stringify(v))fail('Simulation incohérente : '+k);
 const absent=Object.keys(before).filter(k=>!Object.hasOwn(incoming,k));
 for(const k of absent)if(JSON.stringify(restored[k])!==JSON.stringify(before[k]))fail('Rubrique absente non préservée : '+k);
 await backup.recover(authorize);const recovered=snapshot(scratch);
 for(const [k,v] of Object.entries(before))if(JSON.stringify(recovered[k])!==JSON.stringify(v))fail('Retour de secours incohérent : '+k);
 backup.release(authorize);guard(authorize);
 return {format:'notre-univers-restore-rehearsal',schema:1,restored:Object.keys(incoming).length,preserved:absent.length,recovered:Object.keys(before).length,writesToLiveStorage:0}
}
