// Experimental map presence protocol; never writes remote positions to family saves.
import {PROFILES,validPosition} from './immersive-world-contract.mjs';
import {worldRoute,advance} from './immersive-world-engine.mjs';
export function createMapPresence(grid,{now=()=>Date.now(),ttl=10000,map=null}={}){
 const peers=new Map();
 return {
 receive(message,expectedProfile){
  if(message?.type!=='map-presence'||(message.map??null)!==map||!PROFILES.includes(expectedProfile)||message.profile!==expectedProfile||!validPosition(grid,message.position)||!Number.isSafeInteger(message.sequence)||message.sequence<0)return false;
  const old=peers.get(expectedProfile);if(old&&message.sequence<=old.sequence)return false;
  peers.set(expectedProfile,{position:{...message.position},sequence:message.sequence,seen:now()});return true
 },
 visible(){const result=[];for(const [profile,p] of peers){if(now()-p.seen>=ttl){peers.delete(profile);continue}result.push({profile,...p.position})}return result},
 clear(){peers.clear()}
 }
}
export function publishPresence(link,profile,position,sequence,grid,map=null){
 if(!PROFILES.includes(profile)||!validPosition(grid,position)||!Number.isSafeInteger(sequence)||sequence<0)return false;
 link.send({type:'map-presence',profile,position:{x:position.x,y:position.y},sequence,...(map?{map}:{})});return true
}


// Display-only interpolation between authenticated, validated presence updates.
// The received integer tile remains authoritative; no local save is changed.
export function createPresenceMotion(grid,{speed=4.5}={}){
 const tracks=new Map();
 return {
 sync(peers){
  const present=new Set();for(const peer of Array.isArray(peers)?peers:[]){
   if(!PROFILES.includes(peer?.profile)||!validPosition(grid,peer))continue;
   const id=peer.profile,target={x:peer.x,y:peer.y};present.add(id);const old=tracks.get(id);
   if(!old){tracks.set(id,{position:target,target,path:[]});continue}
   if(old.target.x===target.x&&old.target.y===target.y)continue;
   const anchor=old.path[0]||{x:Math.round(old.position.x),y:Math.round(old.position.y)},next=worldRoute(grid,anchor,target);
   if(next){old.target=target;old.path=next}else tracks.set(id,{position:target,target,path:[]})
  }
  for(const id of tracks.keys())if(!present.has(id))tracks.delete(id)
 },
 tick(dt,reduced=false){
  const distance=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt))*speed:0;
  for(const t of tracks.values())if(reduced){t.position={...t.target};t.path=[]}else if(t.path.length){const a=advance(t.position,t.path,distance);t.position=a.position;t.path=a.path}
  return [...tracks.entries()].map(([profile,t])=>({profile,...t.position,walking:t.path.length>0}))
 },
 clear(){tracks.clear()}
 }
}
