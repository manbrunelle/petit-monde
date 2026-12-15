// Local fixed-step arcade variants. No network protocol; saved separately from board games.
export const ARCADES=['pong','foosball','racing'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
export function newArcade(game,solo=false,junior=false){
 if(!ARCADES.includes(game)||typeof solo!=='boolean'||typeof junior!=='boolean')throw Error('Arcade invalide');
 return {schema:1,game,solo,junior,frame:0,scores:[0,0],finished:false,players:[180,180],ball:{x:300,y:180,vx:4,vy:1.6},distance:[0,0],lanes:[1,1],speed:[0,0]}
}
export function validateArcade(s){
 if(s?.schema!==1||!ARCADES.includes(s.game)||typeof s.solo!=='boolean'||typeof s.junior!=='boolean'||!Number.isSafeInteger(s.frame)||s.frame<0||s.frame>216000||typeof s.finished!=='boolean')throw Error('Arcade invalide');
 const pair=(a,min,max)=>Array.isArray(a)&&a.length===2&&a.every(x=>num(x,min,max));
 if(!pair(s.scores,0,11)||!s.scores.every(Number.isInteger)||!pair(s.players,30,330)||!pair(s.distance,0,1000)||!pair(s.lanes,0,2)||!pair(s.speed,0,5)||!num(s.ball?.x,0,600)||!num(s.ball?.y,0,360)||!num(s.ball?.vx,-10,10)||!num(s.ball?.vy,-8,8))throw Error('État arcade invalide');
 return JSON.parse(JSON.stringify(s))
}
export function arcadeStep(old,controls){
 if(old.finished)return old;const s={...old,frame:old.frame+1,players:old.players.slice(),scores:old.scores.slice(),ball:{...old.ball},distance:old.distance.slice(),lanes:old.lanes.slice(),speed:old.speed.slice()};
 if(s.frame>=216000){s.finished=true;return s}
 for(let i=0;i<2;i++){
  const control=s.solo&&i===1?(s.game==='racing'?{lane:Math.floor(s.distance[i]/80)%3,speed:3}:{y:s.players[i]+clamp(s.ball.y-s.players[i],s.junior?-2:-3.5,s.junior?2:3.5)}):controls?.[i];
  if(s.game==='racing'){if(control&&num(control.lane,0,2))s.lanes[i]=Math.round(control.lane);if(control&&num(control.speed,0,5))s.speed[i]=control.speed;
   const before=s.distance[i],after=Math.min(1000,before+s.speed[i]*.32),obstacle=Math.floor(after/80);s.distance[i]=obstacle!==Math.floor(before/80)&&s.lanes[i]===obstacle%3?Math.min(after,before+1):after;
  }else if(control&&num(control.y,0,360))s.players[i]=clamp(control.y,30,330)
 }
 if(s.game==='racing'){if(s.distance.some(x=>x>=1000)){s.finished=true;s.scores=s.distance.map(x=>x>=1000?1:0)}return s}
 let b=s.ball;b.x+=b.vx;b.y+=b.vy;
 if(b.y<8||b.y>352){b.y=clamp(b.y,8,352);b.vy=b.y===8?Math.abs(b.vy):-Math.abs(b.vy)}
 const reach=s.junior?65:s.game==='foosball'?48:42;
 for(let i=0;i<2;i++){const x=i?560:40;if((i?b.vx>0:b.vx<0)&&Math.abs(b.x-x)<=Math.abs(b.vx)+4&&Math.abs(b.y-s.players[i])<=reach){b.x=x;b.vx=(i?-1:1)*Math.min(10,Math.abs(b.vx)*1.035);b.vy=clamp((b.y-s.players[i])/reach*5,-8,8)}}
 if(b.x<=0||b.x>=600){const i=b.x<=0?1:0;s.scores[i]++;const target=s.junior?3:s.game==='pong'?11:5;s.finished=s.scores[i]>=target;b.x=300;b.y=180;b.vx=i?-4:4;b.vy=1.6}
 return s
}
export function validateArcades(v){
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>12)throw Error('Archives arcade invalides');
 for(const [key,s] of Object.entries(v)){if(!/^(older|younger|adult1|adult2):(pong|foosball|racing)$/.test(key)||key.split(':')[1]!==validateArcade(s).game)throw Error('Archive arcade invalide')}return v
}
