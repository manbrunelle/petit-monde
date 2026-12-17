// Notre Univers assets: no writes to the historical GraphicLibrary.
export const DB_NAME='notre-univers-graphics-v1';
export const MAX_PACK=96*1024*1024,MAX_IMAGE=4*1024*1024;
const fail=m=>{throw Error(m)};
export function catalogIndex(c){
 if(c?.schema!==1||!Array.isArray(c.assets)||c.assets.length>3000)fail('Catalogue invalide');
 const index=new Map(),paths=new Set();
 for(const a of c.assets){if(!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(a.id)||a.id!==a.pack+'/'+a.file.replace(/\.webp$/,'')||!a.file.endsWith('.webp')||index.has(a.id)||paths.has(a.pack+'/'+a.file)||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<1||a.height<1||a.width*a.height>4000000||typeof a.alpha!=='boolean'||!Array.isArray(a.activities)||!a.activities.length)fail('Ressource invalide');if(a.animation){const {columns,rows,frames,fps}=a.animation;if(![columns,rows,frames,fps].every(x=>Number.isInteger(x)&&x>0)||frames>columns*rows||a.width%columns||a.height%rows||fps>30)fail('Animation invalide')}index.set(a.id,a);paths.add(a.pack+'/'+a.file)}return index
}
export async function loadCatalog(){const r=await fetch(new URL('./graphics-inventory.json',import.meta.url),{credentials:'same-origin'});if(!r.ok)fail('Catalogue inaccessible');const c=await r.json();catalogIndex(c);return c}
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
export function spriteVisibility(data,a){if(!a.animation)return true;const {columns,rows,frames}=a.animation,w=a.width/columns,h=a.height/rows;if(data.length!==a.width*a.height*4||!Number.isInteger(w)||!Number.isInteger(h))return false;for(let frame=0;frame<frames;frame++){let visible=false;const left=frame%columns*w,top=Math.floor(frame/columns)*h;for(let y=top;y<top+h&&!visible;y++)for(let x=left;x<left+w;x++)if(data[(y*a.width+x)*4+3]>0){visible=true;break}if(!visible)return false}return true}
// Audit displayed pixels, ignoring invisible RGB; duplicate frames are review warnings, not a destructive import rejection.
export function spriteFrameAudit(data,a){
 const m=a?.animation;if(!m||![m.columns,m.rows,m.frames,a.width,a.height].every(v=>Number.isInteger(v)&&v>0)||m.frames>m.columns*m.rows||a.width%m.columns||a.height%m.rows||data.length!==a.width*a.height*4)fail('Planche invalide');
 const w=a.width/m.columns,h=a.height/m.rows,hashes=new Map(),duplicates=[],empty=[],edges=[];
 const offset=(f,x,y)=>((Math.floor(f/m.columns)*h+y)*a.width+f%m.columns*w+x)*4;
 function same(a,b){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=offset(a,x,y),j=offset(b,x,y);if(data[i+3]!==data[j+3]||data[i+3]&&(data[i]!==data[j]||data[i+1]!==data[j+1]||data[i+2]!==data[j+2]))return false}return true}
 for(let f=0;f<m.frames;f++){let visible=false,edge=false,hash=2166136261;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=offset(f,x,y),alpha=data[i+3];hash=Math.imul(hash^alpha,16777619);if(alpha){visible=true;if(!x||!y||x===w-1||y===h-1)edge=true;for(let k=0;k<3;k++)hash=Math.imul(hash^data[i+k],16777619)}}if(!visible)empty.push(f+1);if(edge)edges.push(f+1);const prior=hashes.get(hash)||[],d=prior.find(p=>same(p,f));if(d!==undefined)duplicates.push([d+1,f+1]);prior.push(f);hashes.set(hash,prior)}
 return {frames:m.frames,distinct:m.frames-duplicates.length,duplicates,empty,edges};
}
export async function inspectSpriteQuality(blob,a){const im=await createImageBitmap(blob);try{if(im.width!==a.width||im.height!==a.height)fail('Dimensions incompatibles : '+a.id);const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);return spriteFrameAudit(ctx.getImageData(0,0,c.width,c.height).data,a)}finally{im.close()}}

export async function inspectImage(bytes,a){
 if(bytes.length<20||String.fromCharCode(...bytes.slice(0,4))!=='RIFF'||String.fromCharCode(...bytes.slice(8,12))!=='WEBP'||new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(4,true)+8!==bytes.length)fail('WebP invalide : '+a.id);
 // No native animated WebP: declared spritesheets are static.
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let offset=12;
 while(offset+8<=bytes.length){const tag=String.fromCharCode(...bytes.slice(offset,offset+4)),len=v.getUint32(offset+4,true);if(tag==='ANIM'||tag==='ANMF'||offset+8+len+(len%2)>bytes.length)fail('WebP animé ou tronqué');offset+=8+len+(len%2)}
 if(offset!==bytes.length)fail('WebP tronqué');
 if(!globalThis.GraphicLibrary)await import('../graphic-library.js');const [w,h]=globalThis.GraphicLibrary.imageDimensions(bytes,'image/webp');if(w!==a.width||h!==a.height)fail('Dimensions incompatibles : '+a.id);const blob=new Blob([bytes],{type:'image/webp'}),bitmap=await createImageBitmap(blob);
 try{if(bitmap.width!==a.width||bitmap.height!==a.height)fail('Dimensions incompatibles : '+a.id);const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;let transparent=false,visible=false;for(let i=3;i<data.length;i+=4){if(data[i]<255)transparent=true;if(data[i]>0)visible=true;if(transparent&&visible)break}if(!visible||transparent!==a.alpha)fail('Transparence incompatible : '+a.id);if(!spriteVisibility(data,a))fail('Pose vide dans la planche : '+a.id);return blob}finally{bitmap.close()}
}
export async function inspectPack(file,catalog,{entries,decode=inspectImage}={}){
 if(!(file instanceof Blob)||file.size<22||file.size>MAX_PACK)fail('Taille de ZIP invalide');const index=catalogIndex(catalog);
 if(!entries){await import('../graphic-library.js');entries=globalThis.GraphicLibrary.zipEntries}
 const files=await entries(file);if(files.length>800||new Set(files.map(e=>e.path)).size!==files.length||files.reduce((s,e)=>s+e.size,0)>MAX_PACK)fail('ZIP trop grand ou doublon');
 const manifest=files.find(e=>e.path==='manifest.json');if(!manifest||manifest.size>300000)fail('Manifest absent ou trop grand');
 const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await manifest.read()));
 if(m?.format!=='notre-univers-graphics'||m.schema!==1||typeof m.pack!=='string'||!Array.isArray(m.assets)||!m.assets.length||m.assets.length!==files.length-1)fail('Manifest invalide');
 const records=[],seen=new Set();for(const item of m.assets){const a=index.get(item?.id);if(!a||a.pack!==m.pack||item.file!==a.file||seen.has(a.id)||!(/^[a-f0-9]{64}$/.test(item.sha256)))fail('Association invalide');seen.add(a.id);const entry=files.find(e=>e.path===a.file);if(!entry||entry.size<20||entry.size>MAX_IMAGE)fail('Illustration absente ou trop volumineuse');const bytes=await entry.read();if(await sha(bytes)!==item.sha256)fail('Empreinte invalide : '+a.id);const blob=await decode(bytes,a);records.push({id:a.id,sha256:item.sha256,blob})}
 return {pack:m.pack,records,missing:[...index.values()].filter(a=>a.pack===m.pack&&!seen.has(a.id)).map(a=>a.id)}
}

 // A delivery bundle is only a container for the 13 independent packs. It has no write access.
 export async function inspectGraphicsSelection(file,catalog,{entries,decode=inspectImage}={}){
  if(!(file instanceof Blob)||file.size<22||file.size>MAX_PACK)fail('Taille de ZIP invalide');
  if(!entries){await import('../graphic-library.js');entries=globalThis.GraphicLibrary.zipEntries}
  const files=await entries(file);
  if(files.some(e=>e.path==='manifest.json'))return [await inspectPack(file,catalog,{entries:async()=>files,decode})];
  if(!Array.isArray(catalog.packs)||catalog.packs.length!==13)fail('Catalogue des packs invalide');
  if(files.length<13||files.length>16||new Set(files.map(e=>e.path)).size!==files.length||files.reduce((s,e)=>s+e.size,0)>MAX_PACK)fail('Archive globale invalide');
  const metadata=new Set(['LISEZ-MOI.txt','audit.json','audit_649.csv']),expected=new Map(catalog.packs.map(p=>['Notre_Univers_'+p.id+'_'+p.count+'-ressources.zip',p.id]));
  if(files.some(e=>!expected.has(e.path)&&!metadata.has(e.path))||[...expected.keys()].some(n=>!files.some(e=>e.path===n)))fail('Le ZIP global doit contenir exactement les 13 packs officiels');
  const checked=[];
  for(const entry of files){if(!expected.has(entry.path))continue;const inner=new Blob([await entry.read()],{type:'application/zip'});const v=await inspectPack(inner,catalog,{entries,decode});
   if(v.pack!==expected.get(entry.path)||v.missing.length)fail('Pack global incomplet ou mal nommé : '+entry.path);checked.push(v)}
  return checked;
 }

export function mergePack(old,verified){const byId=new Map((old?.records||[]).map(r=>[r.id,r]));for(const r of verified.records)byId.set(r.id,r);return {pack:verified.pack,records:[...byId.values()]}}
// Approval is tied to the exact bytes reviewed, never to the filename alone.
export function setGraphicReview(old,id,sha256,decision,authorized){if(!authorized)fail('Accès parent requis');if(!old?.current?.records?.some(r=>r.id===id&&r.sha256===sha256)||!/^[a-f0-9]{64}$/.test(sha256)||!['approved','revise'].includes(decision))fail('Référence absente ou remplacée');return {...old,reviews:{...old.reviews,[id]:{sha256,decision}}}}
// Select only explicitly previewed new records; existing records are never overwritten.
export function groupNewRecords(archives,expected,catalog){
 const index=catalogIndex(catalog),wanted=new Map(),groups=new Map(),found=new Set();
 for(const e of expected){if(!index.has(e.id)||wanted.has(e.id)||!/^[a-f0-9]{64}$/.test(e.sha256))fail('Sélection invalide');wanted.set(e.id,e.sha256)}
 for(const archive of archives)for(const r of archive.records){
  if(!wanted.has(r.id))continue;
  if(index.get(r.id)?.pack!==archive.pack||wanted.get(r.id)!==r.sha256||!(r.blob instanceof Blob))fail('Archive modifiée depuis le contrôle : '+r.id);
  if(found.has(r.id))continue;found.add(r.id);
  if(!groups.has(archive.pack))groups.set(archive.pack,{pack:archive.pack,records:[]});groups.get(archive.pack).records.push(r)
 }
 if(found.size!==wanted.size)fail('Une illustration sélectionnée est absente');
 return [...groups.values()];
}
export function mergeNewPack(old,verified){
 const current=old?.current,existing=new Map((current?.records||[]).map(r=>[r.id,r]));
 const records=[];for(const r of verified.records){const e=existing.get(r.id);if(e&&e.sha256!==r.sha256)fail('Bibliothèque modifiée : '+r.id);if(!e){records.push(r);existing.set(r.id,r)}}
 if(!records.length)return {state:old,added:0};
 return {state:{...old,current:mergePack(current,{pack:verified.pack,records}),previous:current||null},added:records.length}
}
export async function graphicsStore(factory=globalThis.indexedDB){
 const db=await new Promise((ok,no)=>{const r=factory.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore('packs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Fermez les autres onglets'))});
 db.onversionchange=()=>db.close();
 const read=key=>new Promise((ok,no)=>{const t=db.transaction('packs','readonly'),r=t.objectStore('packs').get(key);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error)});
 function change(pack,auth,fn){return new Promise((ok,no)=>{if(!auth())return no(Error('Accès parent requis'));const t=db.transaction('packs','readwrite'),os=t.objectStore('packs'),r=os.get(pack);let err; r.onsuccess=()=>{try{if(!auth())fail('Accès parent verrouillé');const next=fn(r.result||{current:null,previous:null});os.put(next,pack)}catch(e){err=e;t.abort()}};t.oncomplete=()=>ok();t.onabort=()=>no(err||t.error||Error('Import annulé'))})}
 function installMany(groups,auth){
  if(!auth())return Promise.reject(Error('Accès parent requis'));
  if(!Array.isArray(groups)||!groups.length||groups.length>13||new Set(groups.map(g=>g.pack)).size!==groups.length)return Promise.reject(Error('Sélection de packs invalide'));
  return new Promise((ok,no)=>{const t=db.transaction('packs','readwrite'),os=t.objectStore('packs');let err,added=0,changed=0;
   t.oncomplete=()=>ok({added,packs:changed});t.onabort=()=>no(err||t.error||Error('Import groupé annulé'));
   for(const g of groups){const r=os.get(g.pack);r.onsuccess=()=>{try{if(!auth())fail('Accès parent verrouillé');const old=r.result||{current:null,previous:null};const next=mergeNewPack(old,g);if(next.added){os.put(next.state,g.pack);added+=next.added;changed++}}catch(e){err=e;t.abort()}}}
  })
 }
 return {read,installMany,install:(v,auth)=>change(v.pack,auth,old=>({...old,current:mergePack(old.current,v),previous:old.current})),restore:(pack,auth)=>change(pack,auth,old=>{if(!old.previous)fail('Aucune version précédente');return {...old,current:old.previous,previous:old.current}}),review:(pack,id,sha256,decision,auth)=>change(pack,auth,old=>setGraphicReview(old,id,sha256,decision,auth())),close:()=>db.close()}
}
export async function resolveAsset(id){const pack=id.split('/')[0],db=await graphicsStore();try{return (await db.read(pack))?.current?.records.find(r=>r.id===id)?.blob||null}finally{db.close()}}

 // Published V3 packs: one download/validation at a time; preserve local customizations.
 const publishedPending=new Map();let publishedQueue=Promise.resolve();
 export function ensurePublishedPack(pack,catalog,{openStore=graphicsStore,download=fetch,inspect=inspectPack}={}){
  if(publishedPending.has(pack))return publishedPending.get(pack);
  const p=publishedQueue.then(async()=>{
   const spec=catalog.packs.find(x=>x.id===pack);if(!spec)return;
   const db=await openStore();
   try{
    const before=await db.read(pack),ids=new Set((before?.current?.records||[]).map(r=>r.id));
    if(catalog.assets.filter(a=>a.pack===pack).every(a=>ids.has(a.id)))return;
    const url=new URL('Notre_Univers_'+pack+'_'+spec.count+'-ressources.zip',import.meta.url);
    const response=await download(url,{credentials:'same-origin',redirect:'error'});
    if(!response.ok)throw Error('Pack graphique indisponible');
    const verified=await inspect(await response.blob(),catalog);
    if(verified.pack!==pack||verified.missing.length)throw Error('Pack publié incomplet');
    const latest=await db.read(pack),existing=new Set((latest?.current?.records||[]).map(r=>r.id));
    const records=verified.records.filter(r=>!existing.has(r.id));
    if(records.length)await db.installMany([{pack,records}],()=>true);
   }finally{db.close()}
  });
  publishedQueue=p.catch(()=>{});publishedPending.set(pack,p);
  p.then(()=>publishedPending.delete(pack),()=>publishedPending.delete(pack));return p;
 }

// Resume at pack boundaries; existing local artwork is never overwritten.
export async function downloadAllGraphics(catalog,{openStore=graphicsStore,ensure=ensurePublishedPack,valid=()=>true,onProgress=()=>{}}={}){
 const total=catalog.assets.length;let installed=0,complete=0;const failures=[];
 async function count(pack){const db=await openStore();try{const state=await db.read(pack);const ids=new Set((state?.current?.records||[]).filter(r=>r.blob?.size>0).map(r=>r.id));return catalog.assets.filter(a=>a.pack===pack&&ids.has(a.id)).length}finally{db.close()}}
 const counts=new Map();for(const p of catalog.packs){if(!valid())return {installed,complete,total,failures,interrupted:true};const n=await count(p.id);counts.set(p.id,n);installed+=n;if(n===p.count)complete++}
 const report=(pack)=>onProgress({pack,installed,complete,total,packs:catalog.packs.length,failures:[...failures]});report(null);
 for(const p of catalog.packs){if(!valid())return {installed,complete,total,failures,interrupted:true};const before=counts.get(p.id);if(before===p.count)continue;report(p.id);try{await ensure(p.id,catalog);const n=await count(p.id);installed+=n-before;if(n===p.count)complete++;else throw Error('Pack incomplet après installation')}catch(e){failures.push({pack:p.id,error:String(e.message||e)})}if(valid())report(p.id)}
 return {installed,complete,total,failures,interrupted:!valid()};
}
