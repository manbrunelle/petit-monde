import {createDirectLink} from './direct-link.mjs';
import {createMapPresence,publishPresence} from './immersive-world-presence.mjs';
import {PROFILES} from './immersive-world-contract.mjs';
// One supervised peer; no signalling server or remote save writes.
export function createMapLink({grid,profile,peerProfile,authorize,position,onPeers=()=>{},onState=()=>{},makeLink=createDirectLink,map=null}){
 if(!PROFILES.includes(profile)||!PROFILES.includes(peerProfile)||profile===peerProfile||typeof authorize!=='function')throw Error('Profils incompatibles');
 const presence=createMapPresence(grid,{map});let closed=false,sequence=0;
 const link=makeLink({onState:s=>{if(!s.ready){presence.clear();onPeers([])}onState(s)},onMessage:m=>{if(!closed&&presence.receive(m,peerProfile))onPeers(presence.visible())}});
 const guard=async()=>{if(closed||!await authorize()||closed)throw Error('Confirmation parentale requise')};
 const timer=setInterval(()=>{if(closed)return;onPeers(presence.visible());if(link.state().ready){try{publishPresence(link,profile,position(),sequence++,grid,map)}catch{}}},500);
 return {async makeOffer(){await guard();return link.makeOffer()},async acceptOffer(s){await guard();return link.acceptOffer(s)},async acceptAnswer(s){await guard();return link.acceptAnswer(s)},async approve(){await guard();link.approve()},state:link.state,close(){if(closed)return;closed=true;clearInterval(timer);presence.clear();link.close();onPeers([])}};
}
