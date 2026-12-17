import {legacyCodec} from './legacy-codec.mjs';
import {mediaBlob,bookTemplate,MAX_ITEM,LEGACY_AUTHOR} from './media.mjs';
import {legacyCreationSupport,renderLegacyCreation,portableCreation} from './legacy-render.mjs';
import {GiuliaCraft} from './legacy-craft.mjs';
const DB='notre-univers-legacy-v1';
async function open(){
 return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('archives');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Base occupée'))});
}
async function tx(mode,fn){
 const db=await open();
 try{return await new Promise((ok,no)=>{const t=db.transaction('archives',mode),r=fn(t.objectStore('archives'));t.oncomplete=()=>ok(r.result);t.onabort=t.onerror=()=>no(t.error||Error('Transaction interrompue'))})}finally{db.close()}
}
async function decodeLegacy(file,progress){
 // Load historical validators, never the historical UI.
 if(!globalThis.GraphicLibrary)await import('../graphic-library.js');
 const codec=legacyCodec({GraphicLibrary:globalThis.GraphicLibrary,GiuliaCraft});
 return codec.inspect(file,progress)
}
async function reportLegacy(file,{state,at,app,blobs}){const fingerprint=new TextDecoder().decode(await file.slice(12,76).arrayBuffer());if(!/^[a-f0-9]{64}$/.test(fingerprint))throw Error('Empreinte invalide');
 const rows=state.dbs.reduce((n,d)=>n+d.stores.reduce((m,s)=>m+s.rows.length,0),0);
 const graphic=state.dbs.find(d=>d.name==='giulia-graphic-library-v1');
 const inventory=state.dbs.map(d=>({database:d.name,stores:d.stores.map(s=>({name:s.name,records:s.rows.length}))}));
 const plan=inventory.map(d=>({source:d.database,records:d.stores.reduce((sum,s)=>sum+s.records,0),status:'preserve-original',applied:false}));
 return {at,app,blobs,rows,inventory,plan,fingerprint,settings:Object.keys(state.settings).length,packs:graphic.stores.find(s=>s.name==='packs').rows.map(([id])=>id)};
}
export async function inspectLegacy(file,progress){return reportLegacy(file,await decodeLegacy(file,progress))}
export function verifyLegacyReport(report,expected){const keys=['app','at','rows','blobs','packs','settings',...(expected.inventory?['inventory']:[]),...(expected.fingerprint?['fingerprint']:[])];if(keys.some(k=>JSON.stringify(report[k])!==JSON.stringify(expected[k])))throw Error('Inventaire de la copie incohérent');return report}
export function migrationSummary(report){if(!Array.isArray(report?.inventory))throw Error('Inventaire absent');const categories={media:0,creations:0,graphics:0,other:0};for(const db of report.inventory){const k=db.database==='private-music'||db.database==='giulia-voice-v1'?'media':db.database.startsWith('giulia-atelier-v1')?'creations':db.database==='giulia-graphic-library-v1'||/pack\d+$/.test(db.database)?'graphics':'other';for(const s of db.stores){if(!Number.isSafeInteger(s.records)||s.records<0)throw Error('Inventaire invalide');categories[k]+=s.records}}return {categories,total:Object.values(categories).reduce((a,b)=>a+b,0),applied:false}}
// Only copies compatible recordings from the staged, validated original. No source database is opened.
export function legacyVoiceChoices(state){const rows=state?.dbs?.find(d=>d.name==='giulia-voice-v1')?.stores?.find(s=>s.name==='recordings')?.rows;if(!Array.isArray(rows))throw Error('Archive vocale absente');return rows.map(([id,v])=>{let supported=true;try{mediaBlob(v.blob,'audio')}catch{supported=false}return {id,text:v.text,group:v.group,bytes:v.blob.size,supported}})}
export function legacyVoiceAudio(state,id){const choice=legacyVoiceChoices(state).find(v=>v.id===id);if(!choice?.supported)throw Error('Enregistrement incompatible');return mediaBlob(state.dbs.find(d=>d.name==='giulia-voice-v1').stores.find(s=>s.name==='recordings').rows.find(([key])=>key===id)[1].blob,'audio')}
async function stagedVoiceState(authorize,progress){const entry=await getStagedLegacy(authorize);if(!entry)throw Error('Aucune copie originale conservée');const decoded=await decodeLegacy(entry.file,progress);const {state}=decoded;const report=verifyLegacyReport(await reportLegacy(entry.file,decoded),entry.report),fingerprint=report.fingerprint;if(!authorize())throw Error('Accès parent verrouillé');return {state,fingerprint}}
export async function listStagedVoices(authorize,progress){return legacyVoiceChoices((await stagedVoiceState(authorize,progress)).state)}
export async function readStagedVoice(id,authorize,progress){const {state}=await stagedVoiceState(authorize,progress);if(!authorize())throw Error('Accès parent verrouillé');return legacyVoiceAudio(state,id)}
// Selective migration into the family media library, never the historic databases.
function legacyEntries(state){const entries=[];for(const db of state.dbs){if(db.name==='private-music'){for(const [key,v] of db.stores.find(s=>s.name==='tracks').rows)entries.push({db:db.name,key,kind:'audio',title:v.title||'Comptine',value:v.blob})}else if(db.name.startsWith('giulia-atelier-v1')){for(const [key,v] of db.stores.find(s=>s.name==='pictures').rows)entries.push({db:db.name,key,kind:typeof v==='string'?'image':'structured',title:typeof v==='string'?'Dessin '+key:'Création '+key+' · '+v.type,value:v})}}return entries}
function rasterBlob(value){const m=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(value);if(!m||m[2].length>Math.ceil(MAX_ITEM/3)*4)throw Error('Dessin trop volumineux ou incompatible');return mediaBlob(new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]}),'image')}
function entryBlob(e){return e.kind==='image'?rasterBlob(e.value):e.kind==='audio'?mediaBlob(e.value,'audio'):null}
export function legacyKeepsakes(state){return legacyEntries(state).map(e=>{let supported=false;try{supported=e.kind==='structured'?legacyCreationSupport(state,e.value):!!entryBlob(e)}catch{}return {db:e.db,key:e.key,kind:e.kind,title:e.title.slice(0,120),source:e.db,profileArchive:e.db.startsWith('giulia-atelier-v1-p-'),supported}})}
export async function legacyKeepsakeId(fingerprint,db,key){if(!/^[a-f0-9]{64}$/.test(fingerprint))throw Error('Empreinte invalide');const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([fingerprint,db,key])));return Array.from(new Uint8Array(digest).slice(0,16),b=>b.toString(16).padStart(2,'0')).join('')}
export async function legacyKeepsakeBook(state,fingerprint,db,key){if(!/^[a-f0-9]{64}$/.test(fingerprint))throw Error('Empreinte invalide');const e=legacyEntries(state).find(x=>x.db===db&&x.key===key);if(!e)throw Error('Souvenir introuvable');const blob=e.kind==='structured'?await renderLegacyCreation(state,e.value):entryBlob(e);if(!blob)throw Error('Création non restituable : conservée dans l’archive originale');const id=await legacyKeepsakeId(fingerprint,db,key);const title=(e.kind==='audio'?'Comptine · ':e.kind==='structured'?'Création · ':'Dessin · ')+e.title;const b=bookTemplate(title.slice(0,120),LEGACY_AUTHOR,['younger'],id);const creation=e.kind==='structured'?await portableCreation(state,e.value):null;return {...b,pages:[{text:'',image:e.kind!=='audio'?blob:null,audio:e.kind==='audio'?blob:null}],...(creation?{creation}:{})}}
export async function listStagedKeepsakes(authorize,progress){const {state}=await stagedVoiceState(authorize,progress);return legacyKeepsakes(state)}
export async function readStagedKeepsake(db,key,authorize,progress){const {state,fingerprint}=await stagedVoiceState(authorize,progress);const book=await legacyKeepsakeBook(state,fingerprint,db,key);if(!authorize())throw Error('Accès parent verrouillé');return book}
// The same verified archive may be selected twice; a different original is never overwritten.
export function legacyStageDecision(existing,report){
 if(!existing)return 'add';
 if(existing.report?.fingerprint!==report.fingerprint||!/^[a-f0-9]{64}$/.test(report.fingerprint||''))throw Error('Une autre archive originale de Giulia est déjà conservée');
 verifyLegacyReport(report,existing.report);return 'same';
}
export async function stageLegacy(file,authorize,progress){
 if(!authorize())throw Error('Accès parent verrouillé');const report=await inspectLegacy(file,progress);
 if(!authorize())throw Error('Accès parent verrouillé');
 // Keep the entire original binary, not a converted subset. Never overwrite.
 const existing=await getStagedLegacy(authorize);if(legacyStageDecision(existing,report)==='same'){verifyLegacyReport(await inspectLegacy(existing.file,progress),existing.report);if(!authorize())throw Error('Accès parent verrouillé');return report}
 try{await tx('readwrite',s=>{if(!authorize())throw Error('Accès parent verrouillé');return s.add({file,report},'giulia-source')})}catch(err){const current=await getStagedLegacy(authorize);if(!current||legacyStageDecision(current,report)!=='same')throw err;verifyLegacyReport(await inspectLegacy(current.file,progress),current.report);if(!authorize())throw Error('Accès parent verrouillé')}
 return report;
}
export async function verifyStagedLegacy(authorize,progress){const entry=await getStagedLegacy(authorize);if(!entry)throw Error('Aucune copie importée');const report=await inspectLegacy(entry.file,progress);if(!authorize())throw Error('Accès parent verrouillé');return verifyLegacyReport(report,entry.report)}
export async function getStagedLegacy(authorize){
 if(!authorize())throw Error('Accès parent verrouillé');
 const result=await tx('readonly',s=>{if(!authorize())throw Error('Accès parent verrouillé');return s.get('giulia-source')});
 if(!authorize())throw Error('Accès parent verrouillé');
 return result;
}

export async function prepareLegacyKeepsakes(state,fingerprint,existingIds=[],authorize=()=>true,progress=()=>{}){
 if(!authorize())throw Error('Accès parent verrouillé');const rows=legacyKeepsakes(state),known=new Set(existingIds),books=[],skipped={existing:0,unsupported:0,profile:0,errors:[]};
 for(let i=0;i<rows.length;i++){if(!authorize())throw Error('Accès parent verrouillé');const e=rows[i];if(e.profileArchive){skipped.profile++;continue}if(!e.supported){skipped.unsupported++;continue}const id=await legacyKeepsakeId(fingerprint,e.db,e.key);if(known.has(id)){skipped.existing++;continue}progress('Préparation des souvenirs '+(i+1)+' / '+rows.length+'…');try{books.push(await legacyKeepsakeBook(state,fingerprint,e.db,e.key));known.add(id)}catch(err){skipped.errors.push({source:e.db,key:e.key,message:String(err.message||err)})}}
 if(!authorize())throw Error('Accès parent verrouillé');return {books,skipped,total:rows.length}
}
export async function prepareStagedKeepsakes(existingIds,authorize,progress){const {state,fingerprint}=await stagedVoiceState(authorize,progress);return prepareLegacyKeepsakes(state,fingerprint,existingIds,authorize,progress)}
