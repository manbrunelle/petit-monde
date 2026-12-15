// WebRTC direct, without STUN/TURN or signalling server. Exchange SDP privately.
const LIMIT=64000;
export function parseSignal(text,kind){
 if(typeof text!=='string'||text.length>LIMIT)throw Error('Invitation trop longue');
 const s=JSON.parse(text);
 if(s?.v!==1||s.type!==kind||typeof s.sdp!=='string'||s.sdp.length<10||s.sdp.length>LIMIT||!/^v=0\r?\n/.test(s.sdp)||!/^a=fingerprint:sha-256 (?:[A-Fa-f0-9]{2}:){31}[A-Fa-f0-9]{2}\r?$/m.test(s.sdp))throw Error('Invitation incompatible');
 return {type:s.type,sdp:s.sdp};
}
export function encodeSignal(d){return JSON.stringify({v:1,type:d.type,sdp:d.sdp})}
export async function verificationCode(offer,answer,crypto=globalThis.crypto){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([offer.sdp,answer.sdp])));
 return Array.from(new Uint8Array(bytes).slice(0,8),x=>x.toString(16).padStart(2,'0')).join('').match(/.{4}/g).join(' ').toUpperCase();
}
function gather(pc,ms=12000){
 if(pc.iceGatheringState==='complete')return Promise.resolve();
 return new Promise((ok,no)=>{
  const finish=(err)=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',changed);err?no(err):ok()};
  const changed=()=>{if(pc.iceGatheringState==='complete')finish()};
  const timer=setTimeout(()=>finish(Error('Collecte réseau interrompue. Réessayez.')),ms);
  pc.addEventListener('icegatheringstatechange',changed);changed();
 });
}
export function createDirectLink({RTC=globalThis.RTCPeerConnection,onState=()=>{},onMessage=()=>{}}={}){
 if(!RTC)throw Error('WebRTC indisponible sur cet appareil');
 const pc=new RTC({iceServers:[],iceTransportPolicy:'all',bundlePolicy:'max-bundle'});
 let channel,offer,answer,code=null,approved=false,remoteApproved=false,closed=false,windowStart=0,received=0;
 function state(){return {transport:pc.connectionState,channel:channel?.readyState||'new',code,approved,remoteApproved,ready:!closed&&approved&&remoteApproved&&channel?.readyState==='open'&&pc.connectionState==='connected'}}
 const notify=()=>onState(state());
 function sendRaw(m){const data=JSON.stringify(m);if(closed||!channel||channel.readyState!=='open'||data.length>262144||channel.bufferedAmount>524288)throw Error('Liaison indisponible ou saturée');channel.send(data)}
 function bind(c){if(channel){c.close();return}channel=c;if(c.label!=='notre-univers-v1'){c.close();return}
  c.onopen=()=>{if(approved&&code)try{sendRaw({type:'approve',code})}catch{}notify()};c.onclose=notify;c.onerror=notify;
  c.onmessage=e=>{const now=Date.now();if(now-windowStart>=1000){windowStart=now;received=0}if(++received>180){close();return}if(typeof e.data!=='string'||e.data.length>262144)return;try{const m=JSON.parse(e.data);if(m?.type==='approve'&&code&&m.code===code){const first=!remoteApproved;remoteApproved=true;if(first&&approved)try{sendRaw({type:'approve',code})}catch{}notify()}else if(state().ready&&m?.type==='data')onMessage(m.body)}catch{}};
 }
 pc.ondatachannel=e=>bind(e.channel);pc.onconnectionstatechange=notify;
 async function finish(){code=await verificationCode(offer,answer);notify();return code}
 async function makeOffer(){if(offer||closed)throw Error('Invitation déjà créée');bind(pc.createDataChannel('notre-univers-v1',{ordered:true}));await pc.setLocalDescription(await pc.createOffer());await gather(pc);offer={type:'offer',sdp:pc.localDescription.sdp};return encodeSignal(offer)}
 async function acceptOffer(text){if(offer||closed)throw Error('Invitation déjà créée');offer=parseSignal(text,'offer');await pc.setRemoteDescription(offer);await pc.setLocalDescription(await pc.createAnswer());await gather(pc);answer={type:'answer',sdp:pc.localDescription.sdp};await finish();return encodeSignal(answer)}
 async function acceptAnswer(text){if(!offer||answer||closed)throw Error('Invitation absente ou déjà utilisée');answer=parseSignal(text,'answer');await pc.setRemoteDescription(answer);return finish()}
 function approve(){if(closed||!code)throw Error('Vérification indisponible');approved=true;if(channel?.readyState==='open')sendRaw({type:'approve',code});notify()}
 function send(body){if(!state().ready)throw Error('Jumelage non confirmé');sendRaw({type:'data',body})}
 function close(){if(closed)return;closed=true;approved=false;remoteApproved=false;channel?.close();pc.close();notify()}
 return {makeOffer,acceptOffer,acceptAnswer,approve,send,close,state};
}
