import {legacyCodec} from './legacy-codec.mjs';
import {mediaBlob} from './media.mjs';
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
export async function inspectLegacy(file,progress){
 const {state,at,app,blobs}=await decodeLegacy(file,progress);const fingerprint=new TextDecoder().decode(await file.slice(12,76).arrayBuffer());if(!/^[a-f0-9]{64}$/.test(fingerprint))throw Error('Empreinte invalide');
 const rows=state.dbs.reduce((n,d)=>n+d.stores.reduce((m,s)=>m+s.rows.length,0),0);
 const graphic=state.dbs.find(d=>d.name==='giulia-graphic-library-v1');
 const inventory=state.dbs.map(d=>({database:d.name,stores:d.stores.map(s=>({name:s.name,records:s.rows.length}))}));
 const plan=inventory.map(d=>({source:d.database,records:d.stores.reduce((sum,s)=>sum+s.records,0),status:'preserve-original',applied:false}));
 return {at,app,blobs,rows,inventory,plan,fingerprint,settings:Object.keys(state.settings).length,packs:graphic.stores.find(s=>s.name==='packs').rows.map(([id])=>id)};
}
export function migrationSummary(report){if(!Array.isArray(report?.inventory))throw Error('Inventaire absent');const categories={media:0,creations:0,graphics:0,other:0};for(const db of report.inventory){const k=db.database==='private-music'||db.database==='giulia-voice-v1'?'media':db.database.startsWith('giulia-atelier-v1')?'creations':db.database==='giulia-graphic-library-v1'||/pack\d+$/.test(db.database)?'graphics':'other';for(const s of db.stores){if(!Number.isSafeInteger(s.records)||s.records<0)throw Error('Inventaire invalide');categories[k]+=s.records}}return {categories,total:Object.values(categories).reduce((a,b)=>a+b,0),applied:false}}
// Only copies compatible recordings from the staged, validated original. No source database is opened.
export function legacyVoiceChoices(state){const rows=state?.dbs?.find(d=>d.name==='giulia-voice-v1')?.stores?.find(s=>s.name==='recordings')?.rows;if(!Array.isArray(rows))throw Error('Archive vocale absente');return rows.map(([id,v])=>{let supported=true;try{mediaBlob(v.blob,'audio')}catch{supported=false}return {id,text:v.text,group:v.group,bytes:v.blob.size,supported}})}
export function legacyVoiceAudio(state,id){const choice=legacyVoiceChoices(state).find(v=>v.id===id);if(!choice?.supported)throw Error('Enregistrement incompatible');return mediaBlob(state.dbs.find(d=>d.name==='giulia-voice-v1').stores.find(s=>s.name==='recordings').rows.find(([key])=>key===id)[1].blob,'audio')}
async function stagedVoiceState(authorize,progress){const entry=await getStagedLegacy(authorize);if(!entry)throw Error('Aucune copie originale conservée');const {state}=await decodeLegacy(entry.file,progress);const fingerprint=new TextDecoder().decode(await entry.file.slice(12,76).arrayBuffer());if(entry.report.fingerprint&&entry.report.fingerprint!==fingerprint)throw Error('Empreinte de la copie incohérente');if(!authorize())throw Error('Accès parent verrouillé');return state}
export async function listStagedVoices(authorize,progress){return legacyVoiceChoices(await stagedVoiceState(authorize,progress))}
export async function readStagedVoice(id,authorize,progress){const state=await stagedVoiceState(authorize,progress);if(!authorize())throw Error('Accès parent verrouillé');return legacyVoiceAudio(state,id)}
export async function stageLegacy(file,authorize,progress){
 if(!authorize())throw Error('Accès parent verrouillé');const report=await inspectLegacy(file,progress);
 if(!authorize())throw Error('Accès parent verrouillé');
 // Keep the entire original binary, not a converted subset. Never overwrite.
 await tx('readwrite',s=>{if(!authorize())throw Error('Accès parent verrouillé');return s.add({file,report},'giulia-source')});
 return report;
}
export async function verifyStagedLegacy(authorize,progress){const entry=await getStagedLegacy(authorize);if(!entry)throw Error('Aucune copie importée');const report=await inspectLegacy(entry.file,progress);if(!authorize())throw Error('Accès parent verrouillé');const keys=['app','at','rows','blobs','packs','settings',...(entry.report.inventory?['inventory']:[]),...(entry.report.fingerprint?['fingerprint']:[])];if(keys.some(k=>JSON.stringify(report[k])!==JSON.stringify(entry.report[k])))throw Error('Inventaire de la copie incohérent');return report}
export async function getStagedLegacy(authorize){
 if(!authorize())throw Error('Accès parent verrouillé');
 const result=await tx('readonly',s=>{if(!authorize())throw Error('Accès parent verrouillé');return s.get('giulia-source')});
 if(!authorize())throw Error('Accès parent verrouillé');
 return result;
}
