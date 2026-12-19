import {validateIllustratedPositions} from './adventure-map-layout.mjs';
import {validateJuniorCounting,newJuniorCounting} from './core.mjs';
import {validateVisits} from './visits.mjs';
import {validateBookmarks} from './bookmarks.mjs';
import {validateVillage,newVillage} from './village.mjs';
import {validateLabProgress,newLabProgress} from './discovery-labs.mjs';
import {validateHome,newHome,validateAdventure} from './adventures.mjs';
import {validateCollection,newCollection} from './collection.mjs';
import {validateArcades} from './arcade.mjs';
import {validateSchool,newSchool} from './school.mjs';
import {validateTournaments} from './tournaments.mjs';
import {validateSession,SESSION_GAMES} from './game-session.mjs';
import {GAMES} from './games.mjs';
import {createWorldLayout} from './immersive-world-engine.mjs';
import {STORAGE_KEY,parsePositions,validPosition} from './immersive-world-contract.mjs';
// Family-only backup. No legacy storage writes, no PIN export.
export const PREFIX='notre-univers:v1:';
export const DATA_KEY=PREFIX+'snapshot';
export const RESCUE_KEY=PREFIX+'rescue';
const ids=['older','younger','adult1','adult2'];
const fail=message=>{throw Error(message)};
const mapGrid=createWorldLayout().grid;
export function validateMapPositions(value){
 if(!value||typeof value!=='object'||Array.isArray(value))fail('Positions de carte invalides');
 for(const [id,p] of Object.entries(value))if(!ids.includes(id)||!p||Object.keys(p).length!==2||!validPosition(mapGrid,p))fail('Position de carte invalide');
 return value
}
function legacyMapPositions(storage){
 const old=parsePositions(storage.getItem(STORAGE_KEY)),positions={};for(const id of ids)if(validPosition(mapGrid,old[id]))positions[id]={x:old[id].x,y:old[id].y};
 return positions
}
// Fast read for the map: validate its four coordinates without validating every
// other module's data on each frame. Once saved, the family snapshot is authoritative.
export function readMapPositions(storage){
 const raw=storage.getItem(DATA_KEY);if(raw!==null){const data=JSON.parse(raw);if(Object.hasOwn(data,'map-positions'))return validateMapPositions(data['map-positions'])}
 return legacyMapPositions(storage)
}
export function validateData(input){
 if(!input||typeof input!=='object'||Array.isArray(input))fail('Données invalides');
 const out={};
 for(const [k,v] of Object.entries(input)){
  if(k==='last-child'){if(!ids.slice(0,2).includes(v))fail('Profil invalide')}
  else if(ids.some(id=>k==='name:'+id)){if(typeof v!=='string'||!v.trim()||v.length>40)fail('Nom invalide')}
  else if(ids.slice(0,2).some(id=>k==='data:'+id)){if(!v||Object.keys(v).length!==1||!Number.isSafeInteger(v.completed)||v.completed<0)fail('Progrès invalides')}
  else if(k==='games'){vCheckGames(v)}
  else if(k==='school:older'){validateSchool(v)}
  else if(k==='junior-counting'){validateJuniorCounting(v)}
  else if(k==='reading-bookmarks'){validateBookmarks(v)}
  else if(k==='visit-progress'){validateVisits(v)}
  else if(k==='collection'){validateCollection(v)}
  else if(k==='explorer-home'){validateHome(v)}
  else if(k==='coop-checkpoint'||k==='local-coop-checkpoint'){if(v!==null)validateAdventure(v)}
  else if(k==='village'){validateVillage(v)}
  else if(k==='discovery-labs'){validateLabProgress(v)}
  else if(k==='map-positions'){validateMapPositions(v)}
  else if(k==='illustrated-map-positions'){validateIllustratedPositions(v)}
  else if(k==='arcades'){validateArcades(v)}
  else if(k==='tournaments'){validateTournaments(v);if(v.some(t=>!GAMES.includes(t.game)))fail('Jeu de tournoi inconnu')}
  else fail('Clé non autorisée : '+k);
  out[k]=v;
 }
 return out;
}
// A same-origin embedded map may update only the currently active profile's
// map position. Never exempt PINs, names, progression, other profiles or resets.
export function isOwnMapPositionEvent(event,owner,mapURL){
 if(event?.key!==DATA_KEY||!ids.includes(owner)||typeof event.newValue!=='string')return false;
 try{
  const source=new URL(event.url),expected=new URL(mapURL);
  if(source.origin!==expected.origin||source.pathname!==expected.pathname||source.searchParams.get('embedded')!=='1'||source.searchParams.get('profile')!==owner)return false;
  const before=validateData(event.oldValue===null?{}:JSON.parse(event.oldValue)),after=validateData(JSON.parse(event.newValue));
  const mapKeys=new Set(['map-positions','illustrated-map-positions']),keys=new Set([...Object.keys(before),...Object.keys(after)]);
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);let changed=false;
  for(const key of keys){
   if(equal(before[key],after[key]))continue;
   if(!mapKeys.has(key)||!after[key]||!Object.hasOwn(after[key],owner))return false;
   for(const id of ids)if(id!==owner&&!equal(before[key]?.[id],after[key]?.[id]))return false;
   if(!equal(before[key]?.[owner],after[key][owner]))changed=true;
  }
  return changed;
 }catch{return false}
}
function vCheckGames(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>ids.length*SESSION_GAMES.length)fail('Parties invalides');for(const [key,session] of Object.entries(v)){const [id,game,...rest]=key.split(':');if(rest.length||!ids.includes(id)||!SESSION_GAMES.includes(game)||validateSession(session).game!==game)fail('Partie non autorisée')}}
export function snapshot(storage){
 const raw=storage.getItem(DATA_KEY);
 const data=raw===null?{}:validateData(JSON.parse(raw));
 if(raw===null){
 for(const key of ['last-child',...ids.map(id=>'name:'+id),...ids.slice(0,2).map(id=>'data:'+id)]){
  const value=storage.getItem(PREFIX+key);if(value!==null)data[key]=JSON.parse(value);
 }
 }
 if(!Object.hasOwn(data,'map-positions')){const positions=legacyMapPositions(storage);if(Object.keys(positions).length)data['map-positions']=positions}
 if(!Object.hasOwn(data,'games')){const games={};for(const id of ids)for(const game of SESSION_GAMES){const key=id+':'+game,raw=storage.getItem('notre-univers:games:v1:'+key);if(raw!==null){if(raw.length>1000000)fail('Ancienne partie trop volumineuse');games[key]=validateSession(JSON.parse(raw));if(games[key].game!==game)fail('Ancienne partie incohérente')}}if(Object.keys(games).length)data.games=games}
 return validateData(data);
}
export function writeData(storage,key,value){
 writeDataMany(storage,{[key]:value});
}
export function writeDataMany(storage,changes){
 const data=validateData({...snapshot(storage),...validateData(changes)});storage.setItem(DATA_KEY,JSON.stringify(data));return data;
}
export function describeBackup(data,current={}){validateData(data);validateData(current);const incoming=Object.keys(data),changed=incoming.filter(k=>JSON.stringify(data[k])!==JSON.stringify(current[k]));return {keys:incoming.length,profiles:ids.filter(id=>Object.hasOwn(data,'name:'+id)).length,games:Object.keys(data.games||{}).length,skills:Object.keys(data['school:older']?.skills||{}).length,bookmarks:Object.values(data['reading-bookmarks']||{}).reduce((n,x)=>n+Object.keys(x).length,0),changed:changed.length,absent:Object.keys(current).filter(k=>!Object.hasOwn(data,k))}}
export function createBackup(storage,digest){
 async function pack(data=snapshot(storage)){
  const payload=JSON.stringify(validateData(data));const text=JSON.stringify({format:'notre-univers-family',schema:1,payload,sha256:await digest(payload)});if(text.length>2000000)fail('Sauvegarde familiale trop volumineuse');return text;
 }
 async function inspect(text){
  if(typeof text!=='string'||text.length>2000000)fail('Taille invalide');
  const a=JSON.parse(text);
  if(a?.format!=='notre-univers-family'||a.schema!==1||typeof a.payload!=='string'||!/^[a-f0-9]{64}$/.test(a.sha256)||await digest(a.payload)!==a.sha256)fail('Sauvegarde incompatible ou corrompue');
  return validateData(JSON.parse(a.payload));
 }
 async function restore(text,authorize){
  const data=await inspect(text);const original=storage.getItem(DATA_KEY);const current=snapshot(storage);
  // All current validated family keys missing from an older/partial archive survive.
  // An explicitly supplied value still follows normal restore semantics.
  for(const [k,v] of Object.entries(current))if(!Object.hasOwn(data,k))data[k]=v;
  if(!Object.hasOwn(data,'games'))data.games={};
  if(!authorize())fail('Accès parent verrouillé');
  if(storage.getItem(RESCUE_KEY)!==null)fail('Une copie de secours existe déjà');
  const before=snapshot(storage),beforeJSON=JSON.stringify(before);const old=await pack({...before,...(Object.hasOwn(data,'illustrated-map-positions')?{'illustrated-map-positions':before['illustrated-map-positions']||{}}:{}),...(Object.hasOwn(data,'map-positions')?{'map-positions':before['map-positions']||{}}:{}),...(Object.hasOwn(data,'junior-counting')?{'junior-counting':before['junior-counting']||newJuniorCounting()}:{}),...(Object.hasOwn(data,'visit-progress')?{'visit-progress':before['visit-progress']||{}}:{}),...(Object.hasOwn(data,'reading-bookmarks')?{'reading-bookmarks':before['reading-bookmarks']||{}}:{}),...(Object.hasOwn(data,'local-coop-checkpoint')?{'local-coop-checkpoint':before['local-coop-checkpoint']||null}:{}),...(Object.hasOwn(data,'coop-checkpoint')?{'coop-checkpoint':before['coop-checkpoint']||null}:{}),...(before.village||data.village?{village:before.village||newVillage()}:{}),...(before['discovery-labs']||data['discovery-labs']?{'discovery-labs':before['discovery-labs']||newLabProgress()}:{}),games:before.games||{},...(before.tournaments||data.tournaments?{tournaments:before.tournaments||[]}:{}),...(before['explorer-home']||data['explorer-home']?{'explorer-home':before['explorer-home']||newHome()}:{}),...(before.collection||data.collection?{collection:before.collection||newCollection()}:{}),...(before.arcades||data.arcades?{arcades:before.arcades||{}}:{}),...(before['school:older']||data['school:older']?{'school:older':before['school:older']||newSchool()}:{})});if(!authorize())fail('Accès parent verrouillé');
  if(storage.getItem(DATA_KEY)!==original||JSON.stringify(snapshot(storage))!==beforeJSON||storage.getItem(RESCUE_KEY)!==null)fail('Les données ont changé dans un autre onglet. Recommencez la restauration.');
  storage.setItem(RESCUE_KEY,old);
  // One atomic setItem; if quota is exceeded the previous snapshot stays intact.
  storage.setItem(DATA_KEY,JSON.stringify(data));
  return data;
 }
 async function recover(authorize){
  const raw=storage.getItem(RESCUE_KEY);if(raw===null)fail('Aucune copie de secours');
  const original=storage.getItem(DATA_KEY),before=JSON.stringify(snapshot(storage));const old=await inspect(raw);if(storage.getItem(DATA_KEY)!==original||JSON.stringify(snapshot(storage))!==before||storage.getItem(RESCUE_KEY)!==raw)fail('Les données ont changé dans un autre onglet. Recommencez la récupération.');if(!authorize())fail('Accès parent verrouillé');
  const current=snapshot(storage);storage.setItem(DATA_KEY,JSON.stringify({...old,...(!Object.hasOwn(old,'illustrated-map-positions')&&Object.hasOwn(current,'illustrated-map-positions')?{'illustrated-map-positions':current['illustrated-map-positions']}:{}),...(!Object.hasOwn(old,'map-positions')&&Object.hasOwn(current,'map-positions')?{'map-positions':current['map-positions']}:{}),games:old.games||current.games||{}}));return old;
 }
 function release(authorize){if(!authorize())fail('Accès parent verrouillé');storage.removeItem(RESCUE_KEY)}
 return {pack,inspect,restore,recover,release,rescue:()=>storage.getItem(RESCUE_KEY)};
}
export async function sha256(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}


