import {mountIllustratedWorld} from './illustrated-world.mjs';
import {drawTerrainTile,drawLandmark,drawLandmarkLabel} from './immersive-world-art.mjs';
import {playRexSound,stopRexSound} from './rex-sounds.mjs';
import {mountMapPairing} from './immersive-world-pairing.mjs';
import {PROFILES,STORAGE_KEY,parsePositions,restorePosition as restoreSaved,savePosition as saveSaved,isTap,decodeGraphic} from './immersive-world-contract.mjs';
import {graphicsSession} from './graphics-binding.mjs';
import {readMapPositions,writeData} from './backup.mjs';
import {createPresenceMotion} from './immersive-world-presence.mjs';
import {project,screenToWorld,zoomAt,pan,recenter,advance,constrainCamera,cameraMomentum,createWorldLayout,WORLD_SIZE,isWater,isBridge,isRoad,worldRoute,createPatrols,patrolPosition,buildingAt,followCamera} from './immersive-world-engine.mjs';
const size=WORLD_SIZE,artRequested=new URLSearchParams(location.search).get('art')==='1';
if(artRequested)document.body.dataset.mapMode='loading-art';
const embedded=parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
const profiles=PROFILES;let profile=embedded&&PROFILES.includes(new URLSearchParams(location.search).get('profile'))?new URLSearchParams(location.search).get('profile'):'older',withRex=true,inside=null;
const storageKey=STORAGE_KEY;let lastSavedPosition=null;
function readPositions(){try{return embedded?readMapPositions(localStorage):parsePositions(localStorage.getItem(storageKey))}catch{return {}}}
function savePosition(){try{
 const current=readPositions();
 if(embedded&&JSON.stringify(current[profile]??null)!==JSON.stringify(lastSavedPosition)){restorePosition();document.querySelector('#enter').hidden=true;status.textContent='Position actualisée depuis une autre session.';return false}
 const next=saveSaved(grid,current,profile,pos);
 if(embedded)writeData(localStorage,'map-positions',next);else localStorage.setItem(storageKey,JSON.stringify(next));
 lastSavedPosition=next[profile]??null;return true
 }catch{status.textContent='Position non sauvegardée. Réessaie ou demande de l’aide.';return false}}

const {places,trees,grid}=createWorldLayout(),patrols=createPatrols(grid);
let rewards=new Set();
const labels=['École','Dinosaures','Garage','Port','Animaux','Laboratoire','Fouilles','Mécanique','Observatoire','Corps','Paysages','Jardin','Village'];
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),status=document.querySelector('output');
let following=false,rex={x:2,y:2},trail=[],pos={x:2,y:2},path=[],camera=recenter(pos,innerWidth,innerHeight,1.35),last=0,selected=null,facing=1,rexFacing=1;
function restorePosition(){const saved=readPositions();lastSavedPosition=saved[profile]??null;pos=restoreSaved(grid,saved,profile);rex={...pos};facing=1;rexFacing=1;canvas.dataset.facing='1';trail=[];path=[];selected=null;inside=null;camera=recenter(pos,canvas.clientWidth,canvas.clientHeight,camera.zoom)}
const graphics=graphicsSession(),images=new Map(),slots=['village.avatar.adult1','village.avatar.adult2','village.avatar.older','village.avatar.younger','rex.neutral','village.object.tree','village.object.house','village.object.garage','collection.card.boat'];let disposed=false;
async function loadGraphic(slot){try{const r=await graphics.resource(slot);const image=await decodeGraphic(r,createImageBitmap);if(!image)return;if(disposed){image.close();return}if(image.width!==r.asset.width||image.height!==r.asset.height){image.close();return}images.set(slot,image);canvas.dataset.loadedGraphics=JSON.stringify([...images.keys()].sort())}catch{}}
for(const slot of slots)loadGraphic(slot);
let rexSprite=null;
async function loadRexSprite(){try{const r=await graphics.resource('animation.00-commun.rex-marche');const image=await decodeGraphic(r,createImageBitmap);if(!image)return;if(disposed){image.close();return}rexSprite={image,animation:r.asset.animation}}catch{}}
loadRexSprite();
const scenerySprites=new Map();
for(const [kind,slot] of Object.entries({bird:'animation.06-animaux.oiseau-vole',car:'animation.04-vehicules.voiture-avance',dino:'animation.03-dinos.dino-marche'})){(async()=>{try{const r=await graphics.resource(slot),image=await decodeGraphic(r,createImageBitmap);if(!image)return;if(disposed){image.close();return}scenerySprites.set(kind,{image,animation:r.asset.animation});canvas.dataset.scenerySprites=JSON.stringify([...scenerySprites.keys()].sort())}catch{}})()}
function drawScenerySprite(kind,x,y,width,height,face=1){const s=scenerySprites.get(kind);if(!s?.animation)return false;const {image,animation:a}=s,w=image.width/a.columns,h=image.height/a.rows,i=reduced?0:Math.floor(clock*a.fps)%a.frames;ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.drawImage(image,(i%a.columns)*w,Math.floor(i/a.columns)*h,w,h,-width/2,-height,width,height);ctx.restore();return true}

function drawRexWalk(p){if(!rexSprite||reduced||(!path.length&&!trail.length))return false;const {image,animation:a}=rexSprite;if(!a)return false;const w=image.width/a.columns,h=image.height/a.rows,i=Math.floor(clock*a.fps)%a.frames;ctx.save();ctx.translate(p.x,p.y);ctx.scale(rexFacing,1);ctx.drawImage(image,(i%a.columns)*w,Math.floor(i/a.columns)*h,w,h,-31,-77,62,80);ctx.restore();return true}

addEventListener('pagehide',e=>{if(path.length&&JSON.stringify(readPositions()[profile]??null)===JSON.stringify(lastSavedPosition))savePosition();if(e.persisted)return;disposed=true;rexSprite?.image.close();for(const s of scenerySprites.values())s.image.close();scenerySprites.clear();graphics.close();for(const image of images.values())image.close();images.clear()});
function drawGraphic(slot,x,y,w,h,face=1){const image=images.get(slot);if(!image)return false;const scale=Math.min(w/image.width,h/image.height),a=image.width*scale,b=image.height*scale;ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.drawImage(image,-a/2,-b,a,b);ctx.restore();return true}
const pointers=new Map();let moved=false,origin=null,pinched=false,velocity={x:0,y:0},lastMove=0;
const stopMomentum=()=>{velocity={x:0,y:0};lastMove=0};
const bound=c=>constrainCamera(c,canvas.clientWidth,canvas.clientHeight,size);

function resize(){stopMomentum();const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);camera=recenter(pos,r.width,r.height,camera.zoom)}
function point(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function pair(){const [a,b]=[...pointers.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}}
canvas.addEventListener('pointerdown',e=>{if(pointers.size>=2)return;canvas.setPointerCapture(e.pointerId);const p=point(e);if(!pointers.size){origin=p;moved=false;pinched=false;stopMomentum()}else{moved=true;pinched=true;stopMomentum()}pointers.set(e.pointerId,p)});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const p=point(e),old=pointers.get(e.pointerId),before=pointers.size===2?pair():null;pointers.set(e.pointerId,p);if(before){const after=pair();camera=pan(camera,after.x-before.x,after.y-before.y);if(before.d>4)camera=zoomAt(camera,after,after.d/before.d);camera=bound(camera);moved=true}else{if(Math.hypot(p.x-origin.x,p.y-origin.y)>7)moved=true;if(moved){const dx=p.x-old.x,dy=p.y-old.y,now=performance.now(),dt=Math.max(12,now-lastMove);camera=bound(pan(camera,dx,dy));if(!pinched){const cap=v=>Math.max(-1100,Math.min(1100,v));velocity={x:cap(dx*1000/dt),y:cap(dy*1000/dt)};lastMove=now}}}});
function target(p){if(inside)return;const w=screenToWorld(p,camera),end={x:Math.round(w.x),y:Math.round(w.y)};const building=buildingAt(places,p,camera)||places.find(a=>a.x===end.x&&a.y===end.y);if(building){end.x=building.x;end.y=building.y}if(building)end.y++;const anchor=path[0]||{x:Math.round(pos.x),y:Math.round(pos.y)},next=worldRoute(grid,anchor,end);if(!next){const tree=trees.find(t=>t.x===end.x&&t.y===end.y);status.textContent=tree?'Un arbre : observe ses feuilles selon la saison.':end.x===12?'La rivière : traverse par un pont.':'Ce passage est bloqué.';return}path=next;selected=building||null;document.querySelector('#enter').hidden=true;status.textContent=building?'En route vers '+labels[places.indexOf(building)]:'Exploration libre'}
canvas.addEventListener('pointerup',e=>{if(!pointers.has(e.pointerId))return;if(isTap(origin,point(e),moved,pointers.size))target(point(e));pointers.delete(e.pointerId);if(pinched||reduced||performance.now()-lastMove>100)stopMomentum()});
canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);moved=true;stopMomentum()});canvas.addEventListener('lostpointercapture',e=>{if(pointers.delete(e.pointerId)){moved=true;stopMomentum()}});
canvas.addEventListener('wheel',e=>{e.preventDefault();stopMomentum();camera=bound(zoomAt(camera,point(e),Math.exp(-e.deltaY*.001)))},{passive:false});
document.querySelector('#follow').onclick=e=>{following=!following;e.target.setAttribute('aria-pressed',String(following));stopMomentum();if(following)camera=recenter(pos,canvas.clientWidth,canvas.clientHeight,camera.zoom)};
document.querySelector('#center').onclick=()=>{stopMomentum();camera=recenter(pos,canvas.clientWidth,canvas.clientHeight,camera.zoom)};
document.querySelector('#profile').onchange=e=>{stopMomentum();savePosition();profile=profiles.includes(e.target.value)?e.target.value:'older';restorePosition();document.querySelector('#enter').hidden=true;document.querySelector('#interior').hidden=true};
document.querySelector('#rex').onclick=e=>{withRex=!withRex;e.target.setAttribute('aria-pressed',String(withRex));document.querySelector('#rex-sound').disabled=!withRex;if(!withRex)stopRexSound()};
document.querySelector('#rex-sound').onclick=()=>{if(withRex)void playRexSound('roar',{valid:()=>withRex&&!disposed&&!document.hidden})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRexSound()});
addEventListener('pagehide',stopRexSound);
document.querySelector('#enter').onclick=()=>{if(path.length||!selected)return;if(embedded&&profile!=='older'){status.textContent='Exploration libre : cette activité est réservée au grand frère.';return}if(!savePosition())return;inside=selected;if(parent!==window&&new URLSearchParams(location.search).get('embedded')==='1'){parent.postMessage({type:'immersive-enter',id:selected.id},location.origin);return;}document.querySelector('#room-name').textContent=labels[places.indexOf(inside)];document.querySelector('#interior').hidden=false;document.querySelector('#enter').hidden=true};
document.querySelector('#exit').onclick=()=>{inside=null;document.querySelector('#interior').hidden=true;document.querySelector('#enter').hidden=false};
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function tile(x,y){const p=project({x,y});ctx.save();ctx.translate(p.x,p.y);drawTerrainTile(ctx,x,y,season,clock,reduced);ctx.restore()}
function building(a,i){const p=project(a);ctx.save();ctx.translate(p.x,p.y);const active=selected?.id===a.id;drawLandmark(ctx,a.id,{night:nightLevel()>.35,selected:active});drawLandmarkLabel(ctx,a.id,labels[i],{selected:active});ctx.restore()}
const season=['winter','spring','summer','autumn'][Math.floor(((new Date().getMonth()+1)%12)/3)];const seasonGround={winter:'#c9dce1',spring:'#a6d185',summer:'#b9cb77',autumn:'#c7ac72'};
let clock=0;const nightLevel=()=> (1-Math.cos(clock*Math.PI/60))/2;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function scenery(){for(let i=0;i<4;i++){const p=project({x:5+(clock*.7+i*4)%15,y:2+i*3});if(drawScenerySprite('bird',p.x,p.y-80,38,28))continue;ctx.strokeStyle='#405968';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-9,p.y-95);ctx.quadraticCurveTo(p.x-4,p.y-101,p.x,p.y-95);ctx.quadraticCurveTo(p.x+4,p.y-101,p.x+9,p.y-95);ctx.stroke()}const p=project(places[1]);ctx.fillStyle='rgba(120,100,90,.35)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(p.x+Math.sin(clock+i)*8,p.y-80-((clock*12+i*13)%35),5+i*2,0,Math.PI*2);ctx.fill()}}
function scenicActors(){const ground=patrols.map(p=>{const now=patrolPosition(p.path,clock*p.speed),next=patrolPosition(p.path,clock*p.speed+.02);return {...now,face:project(next).x<project(now).x?-1:1,kind:p.kind,i:-5}});
 const boatY=7+patrolPosition(Array.from({length:9},(_,i)=>({x:12,y:i})),clock*.7).y;
 return [...ground,{x:12,y:boatY,i:-5,kind:'boat'}]}
function drawPatrol(a){const p=project(a);if((a.kind==='car'||a.kind==='dino')&&drawScenerySprite(a.kind,p.x,p.y, a.kind==='dino'?58:48,a.kind==='dino'?65:38,a.face))return;
 if(a.kind==='boat'&&drawGraphic('collection.card.boat',p.x,p.y,45,38))return;
 ctx.font='25px system-ui';ctx.textAlign='center';ctx.fillText({car:'🚗',boat:'⛵',animal:'🦌',dino:'🦕'}[a.kind],p.x,p.y-8)}
function tree(a){const p=project(a);if(drawGraphic('village.object.tree',p.x+(!reduced?Math.sin(clock+a.x)*1.5:0),p.y+5,83,110))return;ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#77563d';ctx.fillRect(-4,-25,8,27);ctx.fillStyle='#427a4b';ctx.beginPath();ctx.ellipse(Math.sin(clock+a.x)*2,-37,19,25,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#75a75a';ctx.beginPath();ctx.ellipse(-6,-43,12,16,0,0,Math.PI*2);ctx.fill();ctx.restore()}
let illustrated=false,authorizeMap=null,stopPairing=()=>{};
let remotePeers=[];const presenceMotion=createPresenceMotion(grid);let cachedPositions=readPositions(),lastFamilyRefresh=0,lastCamera='',lastPosition='';
function frame(t){if(illustrated||artRequested)return;if(t-lastFamilyRefresh>1000){cachedPositions=readPositions();lastFamilyRefresh=t}const dt=Math.min(.05,(t-last)/1000||0);last=t;const movingPeers=presenceMotion.tick(dt,reduced);if(!reduced){clock+=dt;if(!pointers.size&&!inside&&(velocity.x||velocity.y))({camera,velocity}=cameraMomentum(camera,velocity,dt,canvas.clientWidth,canvas.clientHeight,size))}if(path.length){const a=advance(pos,path,dt*3);if(Math.hypot(a.position.x-pos.x,a.position.y-pos.y)>0){const dx=project(a.position).x-project(pos).x;if(Math.abs(dx)>.01)facing=dx<0?-1:1;canvas.dataset.facing=String(facing);trail.push({...pos});if(trail.length>12){const nextRex=trail.shift();const dx=project(nextRex).x-project(rex).x;if(Math.abs(dx)>.01)rexFacing=dx<0?-1:1;rex=nextRex}}pos=a.position;path=a.path;if(!path.length){if(savePosition()&&selected){status.textContent='Arrivée : '+labels[places.indexOf(selected)];document.querySelector('#enter').hidden=false}}}if(following&&!pointers.size&&!inside){camera=reduced?recenter(pos,canvas.clientWidth,canvas.clientHeight,camera.zoom):followCamera(camera,pos,canvas.clientWidth,canvas.clientHeight,dt,size);stopMomentum()}if(!path.length&&trail.length&&withRex){const follow=advance(rex,trail,dt*3);const dx=project(follow.position).x-project(rex).x;if(Math.abs(dx)>.01)rexFacing=dx<0?-1:1;rex=follow.position;trail=follow.path}const cameraJSON=JSON.stringify(camera);const positionJSON=JSON.stringify(pos);if(lastPosition!==positionJSON){lastPosition=positionJSON;canvas.dataset.position=positionJSON}if(lastCamera!==cameraJSON){lastCamera=cameraJSON;canvas.dataset.camera=cameraJSON}ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);const sky=ctx.createLinearGradient(0,0,0,canvas.clientHeight);sky.addColorStop(0,'#a8d7e8');sky.addColorStop(1,'#e1efd1');ctx.fillStyle=sky;ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight);ctx.save();ctx.translate(camera.x,camera.y);ctx.scale(camera.zoom,camera.zoom);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const p=project({x,y}),sx=p.x*camera.zoom+camera.x,sy=p.y*camera.zoom+camera.y;if(sx>=-60*camera.zoom&&sx<=canvas.clientWidth+60*camera.zoom&&sy>=-30*camera.zoom&&sy<=canvas.clientHeight+30*camera.zoom)tile(x,y)}const familyGhosts=Object.entries(cachedPositions).filter(([id,p])=>id!==profile&&profiles.includes(id)&&Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&grid[p.y]?.[p.x]===0).map(([id,p])=>({...p,i:-4,profile:id}));const actors=places.map((p,i)=>({...p,i})).concat(trees.map(p=>({...p,i:-3})),familyGhosts.filter(a=>!remotePeers.some(p=>p.profile===a.profile)),movingPeers.map(p=>({...p,i:-4})),scenicActors(),{...pos,i:-1},...(withRex?[{...rex,i:-2}]:[])).sort((a,b)=>a.x+a.y-b.x-b.y);for(const a of actors){if(a.i>=0){building(a,a.i);if(rewards.has(a.id)){const p=project(a);ctx.save();ctx.translate(p.x+39,p.y-48);ctx.fillStyle='#ffdf62';ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.font='16px system-ui';ctx.textAlign='center';ctx.fillText('★',0,6);ctx.restore()}}else if(a.i===-3)tree(a);else if(a.i===-5)drawPatrol(a);else{const p=project(a);if(a.i===-2&&drawRexWalk(p))continue;if(drawGraphic(a.i===-2?'rex.neutral':'village.avatar.'+(a.profile||profile),p.x,p.y+3-(!reduced&&(a.i===-1&&path.length||a.i===-2&&trail.length||a.walking)?Math.abs(Math.sin(clock*12))*3:0),62,80,a.i===-1?facing:a.i===-2?rexFacing:1))continue;ctx.fillStyle=a.i===-2?'#508747':['#315b85','#b75c82','#477baf','#d88d45'][profiles.indexOf(profile)];ctx.beginPath();ctx.ellipse(p.x,p.y-12,9,15,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=a.i===-2?'#8fbd62':'#f0c49a';ctx.beginPath();ctx.arc(p.x,p.y-29,8,0,Math.PI*2);ctx.fill()}}scenery();ctx.restore();if(season==='winter'||season==='autumn'){ctx.fillStyle=season==='winter'?'rgba(255,255,255,.7)':'rgba(190,105,45,.55)';for(let i=0;i<24;i++){const x=(i*137+clock*8)%canvas.clientWidth,y=(i*79+clock*12)%canvas.clientHeight;ctx.beginPath();ctx.arc(x,y,season==='winter'?2:3,0,Math.PI*2);ctx.fill()}}const night=nightLevel();ctx.fillStyle='rgba(20,35,80,'+(night*.32)+')';ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight);requestAnimationFrame(frame)}
if(embedded){document.querySelector('#profile').hidden=true;
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='immersive-rewards'||profile!=='older'||!Array.isArray(e.data.ids))return;rewards=new Set(e.data.ids.filter(x=>['fossils','mechanic','space','body','geography','experiments'].includes(x)));canvas.dataset.rewards=JSON.stringify([...rewards])});

 const panel=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Jouer ensemble';panel.append(summary);const controls=document.createElement('div');panel.append(controls);document.querySelector('aside').append(panel);
 const authorize=()=>new Promise(resolve=>{const request=crypto.randomUUID();const done=e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='immersive-authorized'||e.data.request!==request)return;clearTimeout(timer);removeEventListener('message',done);resolve(e.data.ok===true)};const timer=setTimeout(()=>{removeEventListener('message',done);resolve(false)},60000);addEventListener('message',done);parent.postMessage({type:'immersive-authorize',request},location.origin)});
 authorizeMap=authorize;stopPairing=mountMapPairing(controls,{grid,profile:()=>profile,position:()=>({x:Math.round(pos.x),y:Math.round(pos.y)}),authorize,onPeers:p=>{remotePeers=p;presenceMotion.sync(p)}});addEventListener('pagehide',()=>stopPairing(),{once:true});
}
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){stopMomentum();if(path.length&&JSON.stringify(readPositions()[profile]??null)===JSON.stringify(lastSavedPosition))savePosition()}});addEventListener('pagehide',stopMomentum);addEventListener('resize',resize);resize();restorePosition();requestAnimationFrame(frame);



// The live adventure entry is illustrated-only; the old grid remains an isolated
// development screen, never a visible intermediate or fallback in the family flow.
if(artRequested) (async()=>{
 const unavailable=()=>{if(disposed)return;document.body.dataset.mapMode='art-unavailable';status.textContent='Illustration indisponible. Vérifie le pack graphique commun puis réessaie.';const retry=document.createElement('button');retry.type='button';retry.id='retry-art';retry.textContent='Réessayer';retry.onclick=()=>location.reload();document.querySelector('aside').append(retry)};

 try{
 status.textContent='Chargement de la carte des aventures…';
 const resource=await graphics.resource('shell.screen.collection');
 if(disposed)return;if(!resource?.blob||resource.blob.type!=='image/webp'){unavailable();return;}
 const background=await createImageBitmap(resource.blob);
 if(disposed||background.width!==resource.asset.width||background.height!==resource.asset.height){background.close();if(!disposed)unavailable();return}
 stopPairing();path=[];trail=[];stopMomentum();removeEventListener('resize',resize);
 illustrated=true;
 mountIllustratedWorld({background,graphics,embedded,initialProfile:profile,authorize:authorizeMap,rewardIds:()=>rewards,
  graphicImage:slot=>images.get(slot),spriteImage:kind=>kind==='rex'?rexSprite:scenerySprites.get(kind),
  playSound:valid=>void playRexSound('roar',{valid}),stopSound:stopRexSound});
 }catch(e){unavailable()}
})();
