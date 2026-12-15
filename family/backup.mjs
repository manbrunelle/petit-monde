// Family-only backup. No legacy storage writes, no PIN export.
export const PREFIX='notre-univers:v1:';
export const DATA_KEY=PREFIX+'snapshot';
export const RESCUE_KEY=PREFIX+'rescue';
const ids=['older','younger','adult1','adult2'];
const fail=message=>{throw Error(message)};
export function validateData(input){
 if(!input||typeof input!=='object'||Array.isArray(input))fail('Données invalides');
 const out={};
 for(const [k,v] of Object.entries(input)){
  if(k==='last-child'){if(!ids.slice(0,2).includes(v))fail('Profil invalide')}
  else if(ids.some(id=>k==='name:'+id)){if(typeof v!=='string'||!v.trim()||v.length>40)fail('Nom invalide')}
  else if(ids.slice(0,2).some(id=>k==='data:'+id)){if(!v||Object.keys(v).length!==1||!Number.isSafeInteger(v.completed)||v.completed<0)fail('Progrès invalides')}
  else fail('Clé non autorisée : '+k);
  out[k]=v;
 }
 return out;
}
export function snapshot(storage){
 const raw=storage.getItem(DATA_KEY);
 if(raw!==null)return validateData(JSON.parse(raw));
 const data={};
 for(const key of ['last-child',...ids.map(id=>'name:'+id),...ids.slice(0,2).map(id=>'data:'+id)]){
  const value=storage.getItem(PREFIX+key);if(value!==null)data[key]=JSON.parse(value);
 }
 return validateData(data);
}
export function writeData(storage,key,value){
 const data=validateData({...snapshot(storage),[key]:value});
 storage.setItem(DATA_KEY,JSON.stringify(data));
}
export function createBackup(storage,digest){
 async function pack(data=snapshot(storage)){
  const payload=JSON.stringify(validateData(data));return JSON.stringify({format:'notre-univers-family',schema:1,payload,sha256:await digest(payload)});
 }
 async function inspect(text){
  if(typeof text!=='string'||text.length>100000)fail('Taille invalide');
  const a=JSON.parse(text);
  if(a?.format!=='notre-univers-family'||a.schema!==1||typeof a.payload!=='string'||!/^[a-f0-9]{64}$/.test(a.sha256)||await digest(a.payload)!==a.sha256)fail('Sauvegarde incompatible ou corrompue');
  return validateData(JSON.parse(a.payload));
 }
 async function restore(text,authorize){
  const data=await inspect(text);if(!authorize())fail('Accès parent verrouillé');
  if(storage.getItem(RESCUE_KEY)!==null)fail('Une copie de secours existe déjà');
  const old=await pack();if(!authorize())fail('Accès parent verrouillé');
  storage.setItem(RESCUE_KEY,old);
  // One atomic setItem; if quota is exceeded the previous snapshot stays intact.
  storage.setItem(DATA_KEY,JSON.stringify(data));
  return data;
 }
 async function recover(authorize){
  const raw=storage.getItem(RESCUE_KEY);if(raw===null)fail('Aucune copie de secours');
  const old=await inspect(raw);if(!authorize())fail('Accès parent verrouillé');
  storage.setItem(DATA_KEY,JSON.stringify(old));return old;
 }
 function release(authorize){if(!authorize())fail('Accès parent verrouillé');storage.removeItem(RESCUE_KEY)}
 return {pack,inspect,restore,recover,release,rescue:()=>storage.getItem(RESCUE_KEY)};
}
export async function sha256(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
