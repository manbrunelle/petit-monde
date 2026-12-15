import {catalogIndex,inspectPack,MAX_PACK} from './family-graphics.mjs';
// Deterministic lots, no generated images; planning status is not installation status.
export function productionLots(c,max=8){
 if(!Number.isInteger(max)||max<1||max>8)throw Error('Taille de lot invalide');catalogIndex(c);
 const lots=[];for(const p of c.packs){let n=0;for(const type of ['background','character','object','ui','layer','letter','number','sprite']){const group=c.assets.filter(a=>a.pack===p.id&&a.type===type);for(let i=0;i<group.length;i+=max){const assets=group.slice(i,i+max);lots.push({id:p.id+'-lot-'+String(++n).padStart(2,'0'),pack:p.id,type,assets:assets.map(a=>a.id)})}}}if(lots.reduce((n,l)=>n+l.assets.length,0)!==c.assets.length)throw Error('Type de ressource non classé');return lots
}
export function auditCatalog(c,installed=[]){
 const idx=catalogIndex(c),present=new Set(installed),slots=Object.entries(c.slots||{});for(const [key,id] of slots)if(!idx.has(id))throw Error('Association inconnue : '+key);
 return {total:idx.size,installed:c.assets.filter(a=>present.has(a.id)).length,missing:c.assets.filter(a=>!present.has(a.id)).map(a=>a.id),boundSlots:slots.length,boundAssets:new Set(slots.map(([,id])=>id)).size,unbound:c.assets.filter(a=>!slots.some(([,id])=>id===a.id)).map(a=>a.id),lots:productionLots(c)}
}
export function promptLot(c,lot){
 const idx=catalogIndex(c);return 'Produire uniquement les fichiers du lot '+lot.id+' ('+lot.pack+'). Style animation 3D chaleureux, lisible, cohérent, sans personnage sous licence. Ne pas inventer de fichiers supplémentaires. Ne pas déclarer un fichier produit avant vérification.\n'+lot.assets.map(id=>{const a=idx.get(id);if(!a)throw Error('Ressource inconnue');return '- '+a.file+' : '+a.width+' × '+a.height+' WebP, '+(a.alpha?'alpha véritable':'fond opaque')+(a.animation?', planche 3 × 2, six poses cohérentes':'')+'. Destination : '+a.activities.join(', ')}).join('\n')+'\nVérifier dimensions, décodage, alpha et noms. Calculer SHA-256 et créer manifest.json au format notre-univers-graphics schema 1.'
}
// ZIP stored; compatible with the strict historical reader, without accessing its database.
export async function exportInstalled(pack,c){
 if(!pack?.records?.length)throw Error('Pack vide');const idx=catalogIndex(c),enc=new TextEncoder(),files=[],assets=[],seen=new Set();let total=0;
 for(const r of pack.records){const a=idx.get(r.id);if(!a||a.pack!==pack.pack||seen.has(r.id)||!(r.blob instanceof Blob))throw Error('Ressource incohérente');seen.add(r.id);const bytes=new Uint8Array(await r.blob.arrayBuffer());total+=bytes.length;if(total>MAX_PACK-1024*1024)throw Error('Pack trop grand : exporter par lots');files.push([a.file,bytes]);assets.push({id:r.id,file:a.file,sha256:r.sha256})}
 files.unshift(['manifest.json',enc.encode(JSON.stringify({format:'notre-univers-graphics',schema:1,pack:pack.pack,assets}))]);await import('../graphic-library.js');const crc=globalThis.GraphicLibrary.crc32,parts=[],dir=[];let off=0,ds=0;
 for(const [path,data] of files){const name=enc.encode(path),sum=crc(data),local=new Uint8Array(30+name.length),l=new DataView(local.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint32(14,sum,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);local.set(name,30);const central=new Uint8Array(46+name.length),v=new DataView(central.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint32(16,sum,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,name.length,true);v.setUint32(42,off,true);central.set(name,46);parts.push(local,data);dir.push(central);off+=local.length+data.length;ds+=central.length}
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,ds,true);e.setUint32(16,off,true);const zip=new Blob([...parts,...dir,end],{type:'application/zip'});await inspectPack(zip,c);return zip
}
