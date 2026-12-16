import {EXTRA} from './extra-games.mjs';
const finite=v=>typeof v==='number'&&Number.isFinite(v);
export function networkQuality(samples,now=Date.now()){
 const recent=samples.filter(s=>s&&finite(s.at)&&s.at<=now&&now-s.at<=15000).slice(-20);
 const valid=recent.filter(s=>finite(s.rtt)&&s.rtt>=0);
 const loss=recent.length?1-valid.length/recent.length:1;
 const sorted=valid.map(s=>s.rtt).sort((a,b)=>a-b);
 const p90=sorted.length?sorted[Math.ceil(sorted.length*.9)-1]:null;
 const jitter=valid.length>1?valid.slice(1).reduce((n,s,i)=>n+Math.abs(s.rtt-valid[i].rtt),0)/(valid.length-1):null;
 let quality='unknown';
 if(recent.length>=3&&!valid.length)quality='disconnected';
 else if(recent.length>=5&&valid.length>=2){
  if(now-valid.at(-1).at>5000)quality='disconnected';
  else if(loss<=.05&&p90<=100&&jitter<=30)quality='excellent';
  else if(loss<=.2&&p90<=250&&jitter<=90)quality='moderate';
  else quality='weak';
 }
 return {quality,samples:recent.length,loss,p90,jitter};
}
export function gameAvailability(quality,privateViews=false){
 const linked=['excellent','moderate','weak'].includes(quality);
 return {morpion:linked,connect4:linked,memory:linked,air:quality==='excellent','pong-arcade':quality==='excellent','racing-arcade':quality==='excellent','foosball-arcade':quality==='excellent',...Object.fromEntries(Object.entries(EXTRA).map(([k,v])=>[k,linked&&(!v.hidden||privateViews)]))};
}
// Inject a private authenticated peer channel; no server or discovery implied.
export function createProbe({send,now=()=>performance.now(),wall=()=>Date.now(),timeout=1500}){
 let sequence=0;const pending=new Map(),samples=[];
 function add(rtt){samples.push({at:wall(),rtt});if(samples.length>40)samples.shift()}
 function expire(){const t=now();for(const [id,start] of pending)if(t-start>=timeout){pending.delete(id);add(null)}}
 return {
  ping(){expire();const id=++sequence;pending.set(id,now());try{send({type:'ping',id})}catch{pending.delete(id);add(null)}return id},
  receive(m){expire();if(!m||!Number.isSafeInteger(m.id)||m.id<1)return false;if(m.type==='ping'){send({type:'pong',id:m.id});return true}if(m.type==='pong'&&pending.has(m.id)){const rtt=now()-pending.get(m.id);pending.delete(m.id);add(Math.max(0,rtt));return true}return false},
  report(){expire();return networkQuality(samples,wall())}
 };
}
