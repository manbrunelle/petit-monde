import {loadCatalog,graphicsStore} from './family-graphics.mjs';
// Resolve optional graphics only. The text and controls remain functional without them.
export function graphicsSession(){
 let closed=false,db=null,urls=new Map(),catalog=null,loading=null;
 const open=()=>loading||(loading=(async()=>{catalog=await loadCatalog();if(closed)return;const d=await graphicsStore();if(closed)d.close();else db=d})().catch(()=>{}));
 async function attach(node,slot){await open();if(closed||!db||!node.isConnected)return false;const id=catalog.slots?.[slot];if(!id)return false;try{let url=urls.get(id);if(!url){const record=(await db.read(id.split('/')[0]))?.current?.records.find(r=>r.id===id);if(!record||closed||!node.isConnected)return false;url=urls.get(id)||URL.createObjectURL(record.blob);urls.set(id,url)}if(closed||!node.isConnected)return false;node.querySelector('img[data-family-graphic]')?.remove();const image=document.createElement('img');image.dataset.familyGraphic='';image.src=url;image.alt='';image.className='family-graphic';node.prepend(image);return true}catch{return false}}
 return {attach,close(){closed=true;db?.close();for(const u of urls.values())URL.revokeObjectURL(u);urls.clear()}}
}
