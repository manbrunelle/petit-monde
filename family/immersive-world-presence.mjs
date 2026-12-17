// Experimental map presence protocol; never writes remote positions to family saves.
import {PROFILES,validPosition} from './immersive-world-contract.mjs';
export function createMapPresence(grid,{now=()=>Date.now(),ttl=10000}={}){
 const peers=new Map();
 return {
 receive(message,expectedProfile){
  if(message?.type!=='map-presence'||!PROFILES.includes(expectedProfile)||message.profile!==expectedProfile||!validPosition(grid,message.position)||!Number.isSafeInteger(message.sequence)||message.sequence<0)return false;
  const old=peers.get(expectedProfile);if(old&&message.sequence<=old.sequence)return false;
  peers.set(expectedProfile,{position:{...message.position},sequence:message.sequence,seen:now()});return true
 },
 visible(){const result=[];for(const [profile,p] of peers){if(now()-p.seen>=ttl){peers.delete(profile);continue}result.push({profile,...p.position})}return result},
 clear(){peers.clear()}
 }
}
export function publishPresence(link,profile,position,sequence,grid){
 if(!PROFILES.includes(profile)||!validPosition(grid,position)||!Number.isSafeInteger(sequence)||sequence<0)return false;
 link.send({type:'map-presence',profile,position:{x:position.x,y:position.y},sequence});return true
}
