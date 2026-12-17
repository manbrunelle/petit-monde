import {cleanEditableCreation} from './legacy-render.mjs';
// Separate local database: never opens or changes Giulia's historical databases.
export const LEGACY_AUTHOR='Souvenirs de Giulia · archive historique';
export const MEDIA_DB='notre-univers-family-media-v1';
export const MAX_BYTES=48*1024*1024,MAX_ITEM=8*1024*1024;
export const VOICE_KEYS=['welcome','instruction','lesson','success','retry','break','bedtime'];
export const ALL_VOICE_KEYS=[...VOICE_KEYS,'math','reading','writing','adventure','team','story','counting','addition','subtraction','sounds','dictation','revision'];
const fail=m=>{throw Error(m)};
const text=(v,n)=>typeof v==='string'&&v.length<=n;
const id=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
export const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
export const newMedia=()=>({schema:1,books:[],voices:[]});
const imageTypes=['image/jpeg','image/png','image/webp'];
const audioTypes=['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-wav','audio/aac'];
export function mediaBlob(b,kind){
 if(!(b instanceof Blob)||b.size===0||b.size>MAX_ITEM||!(kind==='image'?imageTypes:audioTypes).includes(b.type.split(';')[0]))fail('Média non pris en charge ou trop volumineux');
 return b
}
export function validateMedia(s){
 if(s?.schema!==1||!Array.isArray(s.books)||s.books.length>100||!Array.isArray(s.voices)||s.voices.length>ALL_VOICE_KEYS.length*2)fail('Bibliothèque invalide');
 let bytes=0;const ids=new Set(),keys=new Set();
 const add=(b,k)=>{if(b!==null){mediaBlob(b,k);bytes+=b.size}};
 for(const b of s.books){
  if(!id(b?.id)||ids.has(b.id)||!text(b.title,120)||!b.title.trim()||!text(b.author,120)||!Array.isArray(b.pages)||b.pages.length>80||!Array.isArray(b.audience)||!b.audience.length||new Set(b.audience).size!==b.audience.length||b.audience.some(x=>!['older','younger'].includes(x)))fail('Livre invalide');
  if(Object.hasOwn(b,'creation')){const c=cleanEditableCreation(b.creation);if(JSON.stringify(c)!==JSON.stringify(b.creation)||b.author!==LEGACY_AUTHOR||b.audience.length!==1||b.audience[0]!=='younger'||b.pages.length!==1||!b.pages[0]?.image||b.pages[0].audio!==null)fail('Copie de création invalide');bytes+=new TextEncoder().encode(JSON.stringify(c)).length}
  ids.add(b.id);add(b.cover,'image');
  for(const p of b.pages){if(!p||!text(p.text,6000))fail('Page invalide');add(p.image,'image');add(p.audio,'audio');if(!p.image&&!p.audio&&!p.text.trim())fail('Page vide')}
  add(b.audio,'audio');
 }
 for(const v of s.voices){const k=v?.person+':'+v?.key;if(!['adult1','adult2'].includes(v?.person)||!ALL_VOICE_KEYS.includes(v.key)||keys.has(k)||!v.audio)fail('Consigne invalide');keys.add(k);add(v.audio,'audio')}
 if(bytes>MAX_BYTES)fail('Bibliothèque trop volumineuse (48 Mio maximum)');
 return s
}
export function bookTemplate(title,author='',audience=['older','younger'],bookId=newId()){
 const b={id:bookId,title,author,audience,cover:null,pages:[],audio:null};validateMedia({schema:1,books:[b],voices:[]});return b
}
export function putBook(s,b){const books=s.books.filter(x=>x.id!==b.id);books.push(b);return validateMedia({...s,books})}
export function addBookWithoutReplace(s,b){validateMedia(s);if(s.books.some(x=>x.id===b.id))throw Error('Ce souvenir est déjà présent. Aucun remplacement effectué.');return putBook(s,b)}
export function mergeLegacyBooks(s,books){validateMedia(s);if(!Array.isArray(books)||books.length>100)fail('Sélection de souvenirs trop importante');const known=new Set(s.books.map(b=>b.id)),added=[];let skipped=0;for(const b of books){if(b.author!==LEGACY_AUTHOR||b.audience?.length!==1||b.audience[0]!=='younger')fail('Souvenir non réservé à Giulia');if(known.has(b.id)){skipped++;continue}known.add(b.id);added.push(b)}const state=validateMedia({...s,books:[...s.books,...added]});return {state,added:added.length,skipped}}
export function putVoice(s,v){return validateMedia({...s,voices:[...s.voices.filter(x=>x.person!==v.person||x.key!==v.key),v]})}
export function visibleBooks(s,profile){return s.books.filter(b=>b.audience.includes(profile))}
export function addVoiceWithoutReplace(s,v){validateMedia(s);if(selectVoice(s,v.person,v.key))throw Error('Cette consigne possède déjà un enregistrement. Aucun remplacement effectué.');return putVoice(s,v)}
export function selectVoice(s,person,key){return s.voices.find(v=>v.person===person&&v.key===key)?.audio||null}
export function selectVoiceWithFallback(s,person,key){const fallback={counting:'math',addition:'math',subtraction:'math',sounds:'reading',dictation:'writing',revision:'lesson'};return selectVoice(s,person,key)||(fallback[key]?selectVoice(s,person,fallback[key]):null)}
export function openMediaDB(factory=globalThis.indexedDB){return new Promise((ok,no)=>{const r=factory.open(MEDIA_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('library');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Fermez les autres onglets'))})}
export async function mediaStore(factory=globalThis.indexedDB){
 const db=await openMediaDB(factory);db.onversionchange=()=>db.close();
 function read(key){return new Promise((ok,no)=>{const t=db.transaction('library','readonly'),r=t.objectStore('library').get(key);r.onsuccess=()=>ok(r.result??null);r.onerror=()=>no(r.error)})}
 function change(fn,authorize){return new Promise((ok,no)=>{
  if(!authorize())return no(Error('Accès parent requis'));const t=db.transaction('library','readwrite'),os=t.objectStore('library'),r=os.get('current');let result,err;
  r.onsuccess=()=>{try{if(!authorize())fail('Accès parent requis');result=validateMedia(fn(r.result||newMedia(),os));os.put(result,'current')}catch(e){err=e;t.abort()}};
  t.oncomplete=()=>ok(result);t.onabort=()=>no(err||t.error||Error('Écriture annulée'));t.onerror=()=>{};
 })}
 return {load:async()=>validateMedia(await read('current')||newMedia()),save:(s,a)=>change(()=>s,a),update:(fn,a)=>change(fn,a),
 restore:(s,a)=>change((old,os)=>{const r=os.add(old,'rescue');return s},a),
 recover:a=>new Promise((ok,no)=>{if(!a())return no(Error('Accès parent requis'));const t=db.transaction('library','readwrite'),os=t.objectStore('library'),r=os.get('rescue');let err;r.onsuccess=()=>{try{if(!a()||!r.result)fail('Aucune copie de secours ou accès verrouillé');os.put(validateMedia(r.result),'current')}catch(e){err=e;t.abort()}};t.oncomplete=()=>ok();t.onabort=()=>no(err||t.error||Error('Récupération annulée'))}),
 rescue:()=>read('rescue'),release:a=>new Promise((ok,no)=>{if(!a())return no(Error('Accès parent requis'));const t=db.transaction('library','readwrite');t.objectStore('library').delete('rescue');t.oncomplete=ok;t.onabort=()=>no(t.error)}),close:()=>db.close()}
}
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
async function encode(b){if(b===null)return null;const a=new Uint8Array(await b.arrayBuffer());let str='';for(let i=0;i<a.length;i+=16384)str+=String.fromCharCode(...a.subarray(i,i+16384));return {type:b.type,data:btoa(str),sha:await digest(a)}}
async function decode(b,k){if(b===null)return null;if(!b||!text(b.data,Math.ceil(MAX_ITEM/3)*4)||!text(b.type,100)||!/^[a-f0-9]{64}$/.test(b.sha))fail('Média invalide');const a=Uint8Array.from(atob(b.data),c=>c.charCodeAt(0));if(await digest(a)!==b.sha)fail('Média corrompu');return mediaBlob(new Blob([a],{type:b.type}),k)}
export const MAX_ARCHIVE=70*1024*1024;
export async function packMedia(s){
 validateMedia(s);const books=[];for(const b of s.books){const pages=[];for(const p of b.pages)pages.push({...p,image:await encode(p.image),audio:await encode(p.audio)});books.push({...b,cover:await encode(b.cover),audio:await encode(b.audio),pages})}
 const voices=[];for(const v of s.voices)voices.push({...v,audio:await encode(v.audio)});
 const payload=JSON.stringify({schema:1,books,voices});const result=JSON.stringify({format:'notre-univers-media',schema:1,payload,sha256:await digest(new TextEncoder().encode(payload))});if(result.length>MAX_ARCHIVE)fail('Archive trop volumineuse');return result
}
export async function inspectMedia(t){
 if(typeof t!=='string'||t.length>MAX_ARCHIVE)fail('Archive trop volumineuse');const a=JSON.parse(t);
 if(a?.format!=='notre-univers-media'||a.schema!==1||typeof a.payload!=='string'||await digest(new TextEncoder().encode(a.payload))!==a.sha256)fail('Archive incompatible ou corrompue');
 const s=JSON.parse(a.payload);if(s?.schema!==1||!Array.isArray(s.books)||s.books.length>100||!Array.isArray(s.voices)||s.voices.length>ALL_VOICE_KEYS.length*2)fail('Archive invalide');
 const books=[],voices=[];let total=0;const read=async(b,k)=>{const v=await decode(b,k);total+=v?.size||0;if(total>MAX_BYTES)fail('Archive trop volumineuse');return v};
 for(const b of s.books){if(!Array.isArray(b.pages)||b.pages.length>80)fail('Pages invalides');const pages=[];for(const p of b.pages)pages.push({text:p.text,image:await read(p.image,'image'),audio:await read(p.audio,'audio')});books.push({id:b.id,title:b.title,author:b.author,audience:b.audience,cover:await read(b.cover,'image'),audio:await read(b.audio,'audio'),pages,...(Object.hasOwn(b,'creation')?{creation:b.creation}:{})})}
 for(const v of s.voices)voices.push({person:v.person,key:v.key,audio:await read(v.audio,'audio')});return validateMedia({schema:1,books,voices})
}
export function sleepDeadline(minutes,now=Date.now()){if(![0,5,10,15,20,30,45,60].includes(minutes))fail('Minuteur invalide');return minutes?now+minutes*60000:null}

// One independent alternating voice selector per listening context.
export function alternatingParentVoice(random=Math.random){
 let next=random()<.5?'adult1':'adult2',busy=false;const other=id=>id==='adult1'?'adult2':'adult1';
 return async function listen(play,valid=()=>true){if(busy||!valid())return null;busy=true;try{const first=next;for(const id of [first,other(first)]){if(!valid())return null;if(await play(id)){if(!valid())return null;next=other(id);return id}}next=other(first);return null}finally{busy=false}};
}
