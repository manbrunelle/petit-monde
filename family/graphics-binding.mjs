import {loadCatalog,graphicsStore} from './family-graphics.mjs';
// Resolve optional graphics only. The text and controls remain functional without them.
export function graphicsSession(){
 let closed=false,db=null,urls=new Map(),requests=new WeakMap(),catalog=null,loading=null;
 const open=()=>loading||(loading=(async()=>{catalog=await loadCatalog();if(closed)return;const d=await graphicsStore();if(closed)d.close();else db=d})().catch(()=>{}));
 async function attach(node,slot){const token={};requests.set(node,token);node.querySelector('img[data-family-graphic]')?.remove();const valid=()=>!closed&&node.isConnected&&requests.get(node)===token;await open();if(!valid()||!db)return false;const id=catalog.slots?.[slot];if(!id)return false;try{let url=urls.get(id);if(!url){const record=(await db.read(id.split('/')[0]))?.current?.records.find(r=>r.id===id);if(!record||!valid())return false;url=urls.get(id)||URL.createObjectURL(record.blob);urls.set(id,url)}if(!valid())return false;node.querySelector('img[data-family-graphic]')?.remove();const image=document.createElement('img');image.dataset.familyGraphic='';image.src=url;image.alt='';image.className='family-graphic';node.prepend(image);return true}catch{return false}}
 async function resource(slot){await open();if(closed||!db)return null;const id=catalog.slots?.[slot],asset=catalog.assets.find(a=>a.id===id);if(!asset)return null;const record=(await db.read(asset.pack))?.current?.records.find(r=>r.id===id);return closed||!record?null:{asset,blob:record.blob}}
 return {attach,resource,close(){closed=true;db?.close();for(const u of urls.values())URL.revokeObjectURL(u);urls.clear()}}
}
