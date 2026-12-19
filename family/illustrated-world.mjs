import {DESTINATION_LAYOUT,ROAD_NODES,MAP_START,CAR_ROUTES,distance,advanceMap,followTrail,groundRoute,roadPathFrom,closestRoad,roadDistance,pointAlong,birdFlight,walkable,destinationByPoint,onFerry} from './adventure-map-layout.mjs';
import {snapshot,writeData} from './backup.mjs';
import {mountMapPairing} from './immersive-world-pairing.mjs';
const PROFILES=['adult1','adult2','older','younger'];
export const ILLUSTRATED_DATA='illustrated-map-positions';
const getPositions=()=>{try{return snapshot(localStorage)[ILLUSTRATED_DATA]||{}}catch{return {}}};
const loadPosition=id=>getPositions()[id]||{...MAP_START};
const COMPANION_GAP=4.2;
const companionStart=q=>{for(const [dx,dy] of [[-COMPANION_GAP,1],[COMPANION_GAP,1],[0,8],[0,-8]]){const candidate={x:q.x+dx,y:q.y+dy};if(walkable(candidate)&&groundRoute(q,candidate))return candidate}return closestRoad(q)};
export const characterSize=kind=>kind==='car'?{w:58,h:38}:kind==='rex'?{w:122,h:155}:{w:125,h:165};
const label=(el,text)=>{if(el.textContent!==text)el.textContent=text};
export function mountIllustratedWorld({background,graphics,embedded,initialProfile,graphicImage,spriteImage,authorize,playSound,stopSound,rewardIds=()=>new Set(),onClose}){
 const old=document.querySelector('canvas'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.setAttribute('aria-label','Carte des aventures illustrée et explorable');canvas.dataset.mapMode='illustrated';canvas.dataset.characterSize=JSON.stringify({arthur:characterSize('older'),rex:characterSize('rex')});old.replaceWith(canvas);document.body.dataset.mapMode='illustrated';
 const $=s=>document.querySelector(s),status=$('output'),enter=$('#enter'),follow=$('#follow'),rexButton=$('#rex'),sound=$('#rex-sound');
 let profile=initialProfile,pos=loadPosition(profile),rex=initialProfile==='older'?companionStart(pos):{...closestRoad(pos)},path=[],rexPath=[],selected=null,following=false,withRex=initialProfile==='older',face=1,rexFace=1,inside=false,clock=0,last=0,dead=false,raf=0,zoom=1,ox=0,oy=0,peers=[],latestSaved=getPositions()[profile]??null;
 let turns=[];
 function reconnect(){
  turns=[];
  if(!withRex)return;
  const route=groundRoute(rex,pos);
  if(route)turns=route.slice(0,-1);
  else rex=companionStart(pos);
 }
 reconnect();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,birds=Array.from({length:5},()=>birdFlight());
 const pointer=new Map(),signBounds=new Map();let start=null,moved=false;
 const size=()=>({w:canvas.clientWidth,h:canvas.clientHeight});
 function dims(){const {w,h}=size(),fit=Math.min(w/background.width,Math.max(100,h-66)/background.height);return {w:background.width*fit*zoom,h:background.height*fit*zoom}}
 function bound(){const {w,h}=size(),d=dims();ox=d.w<=w?(w-d.w)/2:Math.min(0,Math.max(w-d.w,ox));oy=d.h<=h?(h-d.h)/2:Math.min(0,Math.max(h-d.h,oy))}
 function center(){const {w,h}=size(),d=dims();ox=w/2-pos.x*d.w/100;oy=h/2-pos.y*d.h/100;bound()}
 function resize(){const {w,h}=size(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);center()}
 function screen(q){const d=dims();return {x:ox+q.x*d.w/100,y:oy+q.y*d.h/100}}
 function world(q){const d=dims();return {x:(q.x-ox)*100/d.w,y:(q.y-oy)*100/d.h}}
 function zoomAt(f,q){const at=world(q);zoom=Math.min(3.2,Math.max(1,zoom*f));const d=dims();ox=q.x-at.x*d.w/100;oy=q.y-at.y*d.h/100;bound()}
 function save(){try{const current=getPositions();if(JSON.stringify(current[profile]??null)!==JSON.stringify(latestSaved)){label(status,'Position actualisée depuis une autre session.');pos=loadPosition(profile);latestSaved=current[profile]??null;reconnect();path=[];selected=null;enter.hidden=true;return false}if(!walkable(pos))return false;writeData(localStorage,ILLUSTRATED_DATA,{...current,[profile]:{...pos}});latestSaved={...pos};return true}catch{label(status,'Position non sauvegardée.');return false}}
 // Keep the action in map coordinates, independent of the wrapping toolbar.
 canvas.after(enter);
 const toolbar=$('aside');
 let lastLayout='';
 function positionEntry(){
  if(!selected||inside||(embedded&&profile!=='older')){enter.hidden=true;return}
  const sign=signBounds.get(selected.id);
  if(!sign)return;
  const x=sign.x+sign.w/2,y=sign.y+sign.h/2;
  const bottom=toolbar.getBoundingClientRect().top-10;
  if(x<0||x>canvas.clientWidth||y<0||y>bottom){enter.hidden=true;return}
  enter.hidden=false;
  const w=enter.offsetWidth,h=enter.offsetHeight;
  const key=[selected.id,x,y,w,h,bottom,canvas.clientWidth].join('/');
  if(key===lastLayout)return;
  lastLayout=key;
  const candidates=[
   [x-w/2,sign.y-h-9],[x-w/2,sign.y+sign.h+9],
   [sign.x+sign.w+9,y-h/2],[sign.x-w-9,y-h/2]
  ];
  let best,score=Infinity;
  for(const [left,top] of candidates){
   const l=Math.max(6,Math.min(canvas.clientWidth-w-6,left));
   const t=Math.max(6,Math.min(bottom-h,top));
   let penalty=Math.abs(left-l)+Math.abs(top-t);
   for(const r of signBounds.values()){
    if(l<r.x+r.w+3&&l+w>r.x-3&&t<r.y+r.h+3&&t+h>r.y-3)penalty+=r===sign?10000:200;
   }
   if(penalty<score){best=[l,t];score=penalty}
  }
  enter.style.left=Math.round(best[0])+'px';
  enter.style.top=Math.round(best[1])+'px';
 }
 function go(q){
  if(inside)return;
  const a=screen(q),hit=[...signBounds].find(([,r])=>a.x>=r.x&&a.x<=r.x+r.w&&a.y>=r.y&&a.y<=r.y+r.h);
  const d=hit?{id:hit[0],...DESTINATION_LAYOUT[hit[0]]}:destinationByPoint(q,Math.max(2.5,4.2/zoom));
  if(d&&d.id===selected?.id){enterPlace();return}
  const route=groundRoute(pos,d?ROAD_NODES[d.road]:q);
  selected=null;enter.hidden=true;
  if(!route){label(status,'Choisis un chemin ou un terrain accessible.');return}
  if(withRex&&(!turns.length||distance(turns.at(-1),pos)>.001))turns.push(pos);
  selected=d;path=route;
  if(d)enter.setAttribute('aria-label','Entrer · '+d.label);
  label(status,d?'En route vers '+d.label:'En exploration');
  positionEntry();
 }
 const local=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 canvas.onpointerdown=e=>{if(pointer.size>=2)return;canvas.setPointerCapture(e.pointerId);const q=local(e);if(!pointer.size){start=q;moved=false}else moved=true;pointer.set(e.pointerId,q)};
 const pair=()=>{const [a,b]=[...pointer.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
 canvas.onpointermove=e=>{if(!pointer.has(e.pointerId))return;const old=pointer.get(e.pointerId),q=local(e),before=pointer.size===2?pair():null;pointer.set(e.pointerId,q);if(before){const after=pair();ox+=after.x-before.x;oy+=after.y-before.y;if(before.d>5)zoomAt(after.d/before.d,after);moved=true}else if(moved||Math.hypot(q.x-start.x,q.y-start.y)>6){moved=true;ox+=q.x-old.x;oy+=q.y-old.y;bound()}};
 canvas.onpointerup=e=>{if(pointer.size===1&&!moved&&pointer.has(e.pointerId))go(world(local(e)));pointer.delete(e.pointerId)};
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointer.delete(e.pointerId);moved=true};
 canvas.onwheel=e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.001),local(e))};
 follow.onclick=()=>{following=!following;follow.setAttribute('aria-pressed',String(following));if(following)center()};
 $('#center').onclick=()=>center();
 rexButton.setAttribute('aria-label','Rex : suivre le personnage ou se promener sur les chemins');
 rexButton.onclick=()=>{if(profile!=='older'){label(status,'Rex se promène sur les chemins.');return}withRex=!withRex;reconnect();rexButton.setAttribute('aria-pressed',String(withRex));label(rexButton,withRex?'Rex accompagne':'Rex se promène');rexPath=[];if(!withRex)rexPath=[closestRoad(rex)];label(status,withRex?'Rex te rejoint':'Rex se promène sur les chemins')};
 label(rexButton,withRex?'Rex accompagne':'Rex se promène');rexButton.setAttribute('aria-pressed',String(withRex));sound.disabled=false;sound.onclick=()=>playSound(()=>!dead&&!document.hidden);
 $('#profile').onchange=e=>{save();profile=PROFILES.includes(e.target.value)?e.target.value:'older';pos=loadPosition(profile);latestSaved=getPositions()[profile]??null;withRex=profile==='older';rex=withRex?companionStart(pos):closestRoad(pos);reconnect();rexButton.setAttribute('aria-pressed',String(withRex));label(rexButton,withRex?'Rex accompagne':'Rex se promène');path=[];rexPath=[];selected=null;inside=false;enter.hidden=true;$('#interior').hidden=true;center()};
 function enterPlace(){
  if(dead||inside||!selected)return;
  if(embedded&&profile!=='older'){label(status,'Cette activité est réservée au grand frère.');return}
  // A second deliberate tap can finish the already validated walk immediately.
  if(path.length){pos={...path.at(-1)};path=[];if(withRex){rex=companionStart(pos);reconnect()}}
  if(!save())return;
  inside=true;enter.hidden=true;
  if(embedded){parent.postMessage({type:'immersive-enter',id:selected.id},location.origin);return}
  $('#interior').hidden=false;label($('#room-name'),selected.label);
 }
 enter.onclick=enterPlace;
 $('#exit').onclick=()=>{inside=false;$('#interior').hidden=true};
 // The original procedural world retains its positions and protocol. This mode has
 // its own fine-grained presence grid and namespace so mixed versions cannot misplace peers.
 const pairingGrid=Array.from({length:101},(_,y)=>Array.from({length:101},(_,x)=>walkable({x,y})?0:1));
 let stopPairing=()=>{};
 if(embedded&&authorize){const panel=$('aside details'),controls=panel?.querySelector('div');if(controls){stopPairing=mountMapPairing(controls,{grid:pairingGrid,profile:()=>profile,position:()=>{const q={x:Math.round(pos.x),y:Math.round(pos.y)};if(walkable(q))return q;return {x:Math.round(MAP_START.x),y:Math.round(MAP_START.y)}},authorize,onPeers:p=>{peers=p},map:'adventure-art-v1'})}}
 function sprite(kind,q,w,h,heading=1,animate=false){const a=screen(q),d=dims(),scale=d.w/background.width;w*=scale;h*=scale;
 const anim=(kind==='car'||kind==='bird'||kind==='rex'&&animate)?spriteImage?.(kind):null;
 ctx.save();ctx.translate(a.x,a.y);ctx.scale(heading,1);
 if(anim?.animation){const {image,animation:m}=anim,sw=image.width/m.columns,sh=image.height/m.rows,i=reduced?0:Math.floor(clock*m.fps)%m.frames;const k=Math.min(w/sw,h/sh);ctx.drawImage(image,(i%m.columns)*sw,Math.floor(i/m.columns)*sh,sw,sh,-sw*k/2,-sh*k,sw*k,sh*k);ctx.restore();return}
 const img=graphicImage?.(kind==='rex'?'rex.neutral':'village.avatar.'+kind);
 if(img){const k=Math.min(w/img.width,h/img.height);ctx.drawImage(img,-img.width*k/2,-img.height*k,img.width*k,img.height*k);ctx.restore();return}
 ctx.font=Math.max(14,h*.7)+'px system-ui';ctx.textAlign='center';ctx.fillText(kind==='car'?'🚗':kind==='bird'?'🐦':kind==='rex'?'🦖':'🚶',0,0);ctx.restore()}
 function sign(id,place){const a=screen(place.anchor),d=dims(),font=Math.max(10,Math.min(17,d.w/100));ctx.font='600 '+font+'px system-ui';ctx.textAlign='center';const pad=6,h=font+8,w=ctx.measureText(place.label).width+pad*2;signBounds.set(id,{x:a.x-w/2,y:a.y-h/2,w,h});ctx.fillStyle=selected?.id===id?'#ffe9a4':'#fffdf0e8';ctx.beginPath();ctx.roundRect(a.x-w/2,a.y-h/2,w,h,6);ctx.fill();ctx.fillStyle='#153b35';ctx.fillText(place.label,a.x,a.y+font*.33);if(rewardIds().has(id)){ctx.fillStyle='#ffce4d';ctx.font='22px system-ui';ctx.fillText('★',a.x+w/2,a.y-h/2)}}
 function tick(t){if(dead)return;const dt=Math.min(.06,(t-last)/1000||0);last=t;if(!reduced)clock+=dt;
 if(path.length){const a=advanceMap(pos,path,dt*11);if(Math.abs(a.position.x-pos.x)>.001)face=a.position.x<pos.x?-1:1;if(withRex)turns.push(...path.slice(0,path.length-a.path.length));
 pos=a.position;path=a.path;if(!path.length&&save()&&selected){label(status,'Arrivée : '+selected.label)}}
 const oldRex=rex;
 if(withRex){
  const step=followTrail(rex,turns,pos,dt*12,COMPANION_GAP);
  if(Math.abs(step.position.x-rex.x)>.001)rexFace=step.position.x<rex.x?-1:1;
  rex=step.position;turns=step.turns;
 }
 else {if(!rexPath.length){const targets=Object.values(ROAD_NODES),goal=targets[Math.floor(Math.random()*targets.length)];rexPath=roadPathFrom(rex,goal)}const a=advanceMap(rex,rexPath,dt*6);if(Math.abs(a.position.x-rex.x)>.001)rexFace=a.position.x<rex.x?-1:1;rex=a.position;rexPath=a.path}
 if(following&&!pointer.size)center();const {w,h}=size(),d=dims();ctx.clearRect(0,0,w,h);ctx.fillStyle='#78b7cb';ctx.fillRect(0,0,w,h);ctx.drawImage(background,ox,oy,d.w,d.h);
 for(const [id,q] of Object.entries(DESTINATION_LAYOUT))sign(id,q);
 if(selected)positionEntry();
 // The only water crossing is the little ferry between the two pre-existing shores.
 if(onFerry(pos)){const a=screen(pos),scale=d.w/background.width;ctx.font=Math.max(22,70*scale)+'px system-ui';ctx.textAlign='center';ctx.fillText('⛵',a.x,a.y+12*scale)}
 const actors=CAR_ROUTES.map((route,i)=>({kind:'car',...pointAlong(route,clock*(4+i*.7)+i*16)}));actors.push({kind:profile,...pos,face,animate:!!path.length},{kind:'rex',...rex,face:rexFace,animate:distance(oldRex,rex)>.001});for(const peer of peers)actors.push({...peer,kind:peer.profile,face:1});actors.sort((a,b)=>a.y-b.y);
 for(const a of actors){const {w,h}=characterSize(a.kind);sprite(a.kind,a,w,h,a.face,a.animate)}
 birds.forEach(b=>sprite('bird',b(reduced?0:dt),48,38));
 canvas.dataset.rewards=JSON.stringify([...rewardIds()]);canvas.dataset.artSize=JSON.stringify(d);canvas.dataset.position=JSON.stringify(pos);canvas.dataset.rexPosition=JSON.stringify(rex);canvas.dataset.rexMode=withRex?'companion':'road';canvas.dataset.camera=JSON.stringify({zoom,x:ox,y:oy});raf=requestAnimationFrame(tick)}
 const visibility=()=>{last=0;if(document.hidden){save();stopSound()}};
 const close=e=>{if(dead)return;save();if(e?.persisted)return;dead=true;cancelAnimationFrame(raf);stopPairing();stopSound();removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);background.close?.();onClose?.()};
 addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);addEventListener('pagehide',close);label(status,'Touche un chemin ou une destination');enter.hidden=true;resize();raf=requestAnimationFrame(tick);return {close};
}
