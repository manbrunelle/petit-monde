import {graphicsSession} from './graphics-binding.mjs';
import {speakRex,cancelLocalSpeech} from './speech-local.mjs';
import {FISHING_STAGES,FISHING_LABELS,FISH_SPECIES,SCAN_TYPES,newFishingProgress,validateFishingProgress,newFishingTrip,checkpointFishing,finishFishing,fishingInstruction,fishingStep,sonarAt,seaCenter} from './fishing-trip.mjs';

const W=960,H=500, GOLD='#f6d478', INK='#142e3c', CORK='#dca36b', LEAD='#96a6b0';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const p=(x,y)=>({x,y});
const close=(a,b,r=42)=>distance(a,b)<r;
const points=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const stagePull=s=>['pack','haul','repack'].includes(s);
export const FISH_CANVAS=Object.freeze({width:W,height:H,left:{x:240,y:147},right:{x:720,y:147},crate:{x:790,y:350},hook:[{x:305,y:105},{x:535,y:105}],ring:[{x:305,y:300},{x:535,y:300}]});
export function stitchPoint(i,n){const gap=740/Math.max(1,n-1);return p(110+i*gap,i%2?330:144)}
export function fishPoint(i){return p(160+(i%3)*205,132+Math.floor(i/3)*130)}
function line(c,a,b,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
function path(c,pts,color,width=2){if(!pts.length)return;c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(pts[0].x,pts[0].y);pts.slice(1).forEach(q=>c.lineTo(q.x,q.y));c.stroke()}
function rect(c,x,y,w,h,r,fill,stroke=null,width=2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function ellipse(c,x,y,rx,ry,color,stroke=null){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function poly(c,pts,fill,stroke){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function text(c,t,x,y,size=23,color='#fff',align='center',weight=700){c.font=weight+' '+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)}
function gradient(c,y1,y2,a,b){const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function cover(c,img){if(!img)return false;const scale=Math.max(W/img.width,H/img.height);c.drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)/2,img.width*scale,img.height*scale);return true}
function background(c,art,key,base='#183b4b',shade=.30){c.fillStyle=base;c.fillRect(0,0,W,H);if(cover(c,art.get(key))){c.fillStyle='rgba(9,27,42,'+shade+')';c.fillRect(0,0,W,H)}}
function label(c,t,x,y,w=190){rect(c,x-w/2,y-18,w,36,13,'#133748ea');text(c,t,x,y,19,'#fff')}
function halo(c,x,y,r=23){ellipse(c,x,y,r+5,r+5,'#fff7b744');ellipse(c,x,y,r,r,'#ffffff00',GOLD)}
function mesh(c,x,y,w,h,step=42,color='#91acaa',clip=true){
 c.save();if(clip){c.beginPath();c.rect(x,y,w,h);c.clip()}
 for(let i=-Math.ceil(h/step);i<=Math.ceil(w/step)+1;i++){line(c,p(x+i*step,y),p(x+i*step+h,y+h),color,2);line(c,p(x+i*step,y),p(x+i*step-h,y+h),color,2)}
 for(let j=0;j<h;j+=step/2)for(let i=0;i<w;i+=step){ellipse(c,x+i+(Math.floor(j/(step/2))%2)*step/2,y+j,2.1,2.1,color)}
 c.restore();
}
function cork(c,x,y){rect(c,x-13,y-8,26,16,6,CORK,'#6c4a31');line(c,p(x-7,y-5),p(x-7,y+5),'#eec79b',2)}
function lead(c,x,y){rect(c,x-8,y-10,16,20,5,LEAD,'#495b66');line(c,p(x-3,y-6),p(x-3,y+6),'#d0dbe1',2)}
function bucket(c,x,y,w,h,fill=0){
 ellipse(c,x+w/2,y+h+9,w*.51,14,'#030e1c66');
 const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#1c3445');g.addColorStop(.48,'#406579');g.addColorStop(1,'#172d40');
 poly(c,[[x,y+12],[x+w,y+12],[x+w*.85,y+h],[x+w*.15,y+h]],g,'#0e2431');
 for(let i=1;i<6;i++)line(c,p(x+w*i/6,y+34),p(x+w*(.15+.7*i/6),y+h-14),'#7794a42c',4);
 ellipse(c,x+w/2,y+12,w/2,24,'#0f2330','#728c9d');
 c.save();c.beginPath();c.ellipse(x+w/2,y+12,w*.48,20,0,0,Math.PI*2);c.clip();
 if(fill>0){for(let i=0;i<Math.ceil(fill*9);i++){const yy=y+12+(i%3)*6-10;ellipse(c,x+w/2,yy,w*(.44-i*.018),9,'#496d61','#9bad8c');cork(c,x+w*.24+(i%3)*10,yy);lead(c,x+w*.76-(i%3)*8,yy)}}
 c.restore();ellipse(c,x+w/2,y+12,w/2,24,'#00000000','#7594a2');
}
function fishArt(c,art,s,x,y,scale=1){
 const img=art.get(s.id);c.save();c.translate(x,y);c.scale(scale,scale);
 if(img){const w=120,h=85,sc=Math.min(w/img.width,h/img.height);c.drawImage(img,-img.width*sc/2,-img.height*sc/2,img.width*sc,img.height*sc)}
 else {poly(c,[[-25,0],[-60,-24],[-60,24]],s.color,'#385566');ellipse(c,8,0,45,24,s.color,'#385566');ellipse(c,35,-7,4.7,4.7,'#102632');line(c,p(-30,4),p(34,5),'#657d84',2);poly(c,[[-3,-21],[9,-37],[25,-18]],s.color,'#385566');if(s.id==='sar')for(let i=-11;i<30;i+=13)line(c,p(i,-17),p(i+5,18),'#435662',5)}
 c.restore();
}
function hookShape(c,x,y,active=false){c.strokeStyle=active?GOLD:'#c9d1da';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(x,y-38);c.lineTo(x,y+3);c.bezierCurveTo(x,y+32,x+31,y+28,x+30,y+1);c.stroke();ellipse(c,x,y-40,8,8,'#264454','#b7cbd3')}
function ring(c,x,y,ok=false){ellipse(c,x,y,19,17,'#203748',ok?'#7bea9e':GOLD);ellipse(c,x,y,10,9,'#abb8bd');if(ok)text(c,'✓',x,y+35,21,'#b7ffd4')}
function boat(c,x,y,scale=1,heading=0){c.save();c.translate(x,y);c.rotate(heading);c.scale(scale,scale);
 poly(c,[[0,-67],[-35,-25],[-39,52],[39,52],[35,-25]],'#e4eee6','#15364a');poly(c,[[-32,-22],[-32,44],[32,44],[32,-22],[0,-55]],'#537789','#102e42');
 rect(c,-24,-25,48,42,6,'#eff2e7','#20445d');rect(c,-20,-22,40,15,3,'#377b9d');line(c,p(-38,49),p(38,49),'#f08563',6);rect(c,-17,21,34,19,3,'#17374b','#c4d2d4');c.restore()}
function drawing(c,s,art,g,clock){
 c.clearRect(0,0,W,H);const stage=s.stage;
 if(stage==='sew'){
  background(c,art,'quay','#395363',.55);rect(c,34,32,892,435,23,gradient(c,25,470,'#d7c6a9','#8c7760'),'#f7e3c1');
  for(let y=55;y<460;y+=60)line(c,p(45,y),p(915,y),'#8f765c55',2);
  rect(c,69,106,822,266,16,'#2b4d4d','#f6e1ab');mesh(c,73,110,814,258,41,'#89b5a6');
  line(c,p(87,144),p(872,144),CORK,7);line(c,p(87,330),p(872,330),LEAD,7);for(let i=0;i<11;i++){cork(c,96+i*77,144);lead(c,96+i*77,330)}
  const pts=points(s.plan.stitches,i=>stitchPoint(i,s.plan.stitches));for(const q of pts)ellipse(c,q.x,q.y,8,8,'#101e24','#eef0dd');
  const sewn=pts.slice(0,s.stitch);if(sewn.length){path(c,sewn,'#0a1116',8);if(g.sew)path(c,[sewn.at(-1),g.sew],'#0a1116',8)}
  else if(g.sew)path(c,[p(55,68),g.sew],'#0a1116',8);
  if(s.stitch<pts.length)halo(c,pts[s.stitch].x,pts[s.stitch].y,26);
  text(c,'CORDELETTE NOIRE',W/2,66,21,INK);text(c,s.stitch+' / '+s.plan.stitches+' mailles cousues',W/2,421,24,INK);
 }else if(stagePull(stage)){
  background(c,art,stage==='pack'?'quay':'deck','#345b6c',.50);
  rect(c,190,43,580,314,16,'#173b47d9','#7296a0');
  const left=FISH_CANVAS.left,right=FISH_CANVAS.right;const ly=left.y+(g.pull?.left||0),ry=right.y+(g.pull?.right||0);
  mesh(c,240,Math.min(ly,ry),480,Math.max(32,Math.min(345,355-Math.min(ly,ry))),37,'#a4bca7');
  path(c,[p(left.x,68),p(left.x,ly),p(312,350)],CORK,8);path(c,[p(right.x,68),p(right.x,ry),p(648,350)],LEAD,8);
  for(let i=0;i<6;i++){cork(c,left.x,78+i*43+(g.pull?.left||0)*.35);lead(c,right.x,78+i*43+(g.pull?.right||0)*.35)}
  bucket(c,286,338,388,137,(s.pulls+Math.min(g.pull?.left||0,g.pull?.right||0)/145)/s.plan.pulls);
  for(const [x,y,labelText,color] of [[left.x,ly,'LIÈGE',CORK],[right.x,ry,'PLOMB',LEAD]]){
   halo(c,x,y,33);ellipse(c,x,y,25,25,color,INK);text(c,'↓',x,y+1,32,INK);label(c,labelText,x,31,132)}
  text(c,s.pulls+' / '+s.plan.pulls+' longueurs rangées',W/2,464,22);
 }else if(stage==='hooks'||stage==='hoist'){
  background(c,art,'quay','#31566b',.18);
  rect(c,0,364,550,136,0,'#a29883','#665d54');for(let i=0;i<8;i++)line(c,p(i*80,364),p(i*80,500),'#665d544a',3);
  c.fillStyle=gradient(c,335,500,'#2e91b0','#165272');c.fillRect(550,335,410,165);
  poly(c,[[594,362],[935,362],[887,473],[623,473]],'#e9f1e8','#12364c');rect(c,627,377,266,75,8,'#72939c','#204c60');
  rect(c,48,53,24,307,5,'#bb6943','#6b3424');path(c,[p(60,79),p(935,76)],'#c76d43',24);path(c,[p(60,145),p(196,77)],'#c76d43',12);
  const x=stage==='hooks'?420:420+(g.transfer??s.transfer)*340,y=stage==='hooks'?310:310-s.height*180+(s.transfer===1?20:0);
  const w=265;
  line(c,p(x,78),p(x,y-55),'#1c2a31',5);if(stage==='hoist')path(c,[p(x-w*.43,y-8),p(x,y-55),p(x+w*.43,y-8)],'#dce4db',4);
  bucket(c,x-w/2,y,w,124,1);
  if(stage==='hooks')for(let i=0;i<2;i++){
   const h=FISH_CANVAS.hook[i],r=FISH_CANVAS.ring[i],drag=g.hook?.i===i?g.hook.pos:null;
   ring(c,r.x,r.y,s.hooks.includes(i)); if(s.hooks.includes(i))line(c,p(x,78),p(r.x,r.y-17),'#dce4db',4);else line(c,p(x,78),p((drag||h).x,(drag||h).y-40),'#dce4db',4);if(!s.hooks.includes(i)){halo(c,h.x,h.y,37);hookShape(c,(drag||h).x,(drag||h).y,true)}else hookShape(c,r.x,r.y-17);
  }else if(s.height===1&&s.transfer<1){halo(c,x,y+55,47);label(c,'Glisse vers le pont',x,y-72,238);path(c,[p(x+150,y+40),p(780,y+40)],GOLD,5);text(c,'→',785,y+40,48,GOLD)}
  label(c,'QUAI',224,445,130);label(c,'PONT DU BATEAU',764,445,216);
 }else if(stage==='sonar'){
  background(c,art,'cabin','#294954',.40);
  rect(c,52,30,856,440,28,'#192a35','#698b96',4);
  rect(c,76,54,808,349,12,gradient(c,55,400,'#0c294d','#173f65'),'#576b7b');
  for(let y=82;y<394;y+=62){line(c,p(103,y),p(857,y),'#567b9b66',1);text(c,Math.round((y-82)/6)+' m',111,y,15,'#afc9df','left',500)}
  const type=sonarAt(s),phase=s.plan.phase+s.scan*1.7;
  const bottom=points(23,i=>{const x=120+i*33.5;return p(x,345+(type==='rocks'?-1:1)*Math.sin(i*.65+phase)*(type==='rocks'?43:10)-(type==='rocks'&&i>8&&i<15?86:0))});
  poly(c,[...bottom.map(q=>[q.x,q.y]),[857,391],[120,391]],'#be7139');
  path(c,bottom,'#f3c55e',7);path(c,bottom.map(q=>p(q.x,q.y+9)),'#ed774c',5);
  if(type==='fish'){for(let i=0;i<13;i++){const x=340+i%7*47+(Math.floor(i/7)*23),y=155+Math.sin(i*.92+phase)*25+Math.floor(i/7)*45;c.strokeStyle=i%2?'#f6d664':'#72edb2';c.lineWidth=6;c.beginPath();c.ellipse(x,y,21,9,0,Math.PI,0);c.stroke();ellipse(c,x,y-2,7,3,'#eb9751')}}
  for(let i=0;i<9;i++)ellipse(c,170+(i*79+phase*13)%650,106+(i*61)%105,2.5,2,'#8fb69677');
  line(c,p(855,60),p(855,397),'#9bd8f4',3);
  text(c,'SONDEUR • SIMULATION',480,433,24,'#d9f3f5');text(c,'Échos',124,21,15,'#fff','left');
 }else if(stage==='set'){
  background(c,art,'deck','#227b9c',.80);
  c.fillStyle=gradient(c,0,H,'#308fab','#116b91');c.fillRect(0,0,W,H);
  for(let i=0;i<14;i++){const y=(i*47+clock*(s.speed*35))%H;path(c,[p(20+(i*79)%W,y),p(85+(i*79)%W,y+5),p(141+(i*79)%W,y)],'#c5edf32e',3)}
  const rails=points(21,i=>{const d=i/20,progress=clamp(s.progress+d*.36);return p(W/2+seaCenter(s.plan,progress)*310,365-d*315)});
  path(c,rails.map(q=>p(q.x-105,q.y)),'#ffe184',5);path(c,rails.map(q=>p(q.x+105,q.y)),'#ffe184',5);
  for(let i=0;i<rails.length;i+=4){ellipse(c,rails[i].x,rails[i].y,7,5,GOLD)}
  const x=W/2+s.x*310,y=365;
  if(s.released){const count=Math.ceil(s.progress*20);for(let i=0;i<count;i++){const yy=y+31+i*5,xx=x+Math.sin(i*.35)*12;line(c,p(xx-14,yy),p(xx+14,yy+7),'#315c58',3);cork(c,xx-12,yy);lead(c,xx+12,yy+5)}}
  path(c,[p(x-25,y+35),p(x-47,y+72),p(x-68,y+96)],'#d8f6f57f',4);path(c,[p(x+25,y+35),p(x+47,y+72),p(x+68,y+96)],'#d8f6f57f',4);
  boat(c,x,y,.95,s.steer*.2);label(c,s.edgeWarning?'Reviens dans le passage':'Cap à suivre',480,28,236);
  rect(c,236,472,488,12,6,'#143848');rect(c,236,472,488*s.progress,12,6,GOLD);
 }else if(stage==='unmesh'){
  background(c,art,'deck','#305568',.45);
  rect(c,25,27,660,447,17,'#264f53db','#90b4a9');
  rect(c,710,257,220,218,14,'#d8b456','#fff0bb');rect(c,728,275,184,179,8,'#19434b','#826836');for(let i=0;i<s.fish.length;i++)fishArt(c,art,s.plan.fish[s.fish[i]],759+i%3*58,302+Math.floor(i/3)*50,.45);
  text(c,'CAISSE',820,234,24,'#fff');
  for(let i=0;i<s.plan.fish.length;i++)if(!s.fish.includes(i)&&g.fish?.i!==i){const q=fishPoint(i);fishArt(c,art,s.plan.fish[i],q.x,q.y,1.08);halo(c,q.x,q.y,44)}
  mesh(c,42,45,625,405,54,'#b5caba9e');
  if(g.fish){const i=g.fish.i;fishArt(c,art,s.plan.fish[i],g.fish.pos.x,g.fish.pos.y,1.1);halo(c,820,365,45)}
  label(c,'Démaillage '+s.fish.length+' / '+s.plan.fish.length,350,28,250);
 }else{
  background(c,art,'port','#2b687d',.25);rect(c,110,94,740,312,30,'#123c4be8','#d7ecdc');
  text(c,'BRAVO !',480,156,52,GOLD);text(c,'Une sortie de pêche complète',480,220,30);bucket(c,175,260,190,115,1);boat(c,660,304,1.48);
  for(let i=0;i<4;i++)fishArt(c,art,FISH_SPECIES[i],435+i*42,330,.52);
 }
}

export function mountFishingWorkshop(root,{load=()=>newFishingProgress(),save=()=>{},back=()=>{},valid=()=>true,onSpeak}={}){
 let profile=validateFishingProgress(load()),s=newFishingTrip(profile),dead=false,raf=0,last=0,clock=0,oneFinger=false,saveError=false;
 const graphics=graphicsSession(),art=new Map(),gestures={},pointers=new Map(),held=new Map();
 const alive=()=>!dead&&root.isConnected&&valid();
 const speak=msg=>{if(!alive()||!msg)return;if(onSpeak)onSpeak(msg);else speakRex(msg,{valid:alive})};
 const el=(tag,t,parent=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;parent.append(n);return n};
 root.classList.add('fishing-game');root.replaceChildren();
 const header=el('div');header.className='fish-game-head';const heading=el('h2','',header);const badge=el('span','',header);badge.className='fish-level';
 const meter=el('progress',undefined,header);meter.max=FISHING_STAGES.length;meter.setAttribute('aria-label','Progression de la sortie');
 const body=el('div');body.className='fish-workspace';const board=el('canvas',undefined,body);board.width=W;board.height=H;board.className='fish-board';board.setAttribute('aria-label','Simulation tactile de pêche artisanale');board.style.touchAction='none';
 const panel=el('section',undefined,body);panel.className='fish-panel';const rex=el('div',undefined,panel);rex.className='fish-rex';graphics.attach(rex,'rex.neutral');const status=el('p','',panel);status.className='fish-instruction';status.setAttribute('aria-live','polite');const tools=el('div',undefined,panel);tools.className='fish-controls';
 const nav=el('div');nav.className='fish-nav';
 const btn=(p,label,fn,key)=>{const b=el('button',label,p);b.type='button';b.dataset.fishAction=key;b.onclick=()=>{if(alive())fn()};return b};
 let exitPointer=null,exitTimer=0,leaving=false;
 function leaveSoon(delay=0){
  if(leaving||!alive())return;
  clearTimeout(exitTimer);
  exitTimer=setTimeout(()=>{if(!alive()||leaving)return;leaving=true;back()},delay);
 }
 const exit=btn(nav,'Retour au port',()=>leaveSoon(),'back');
 // Let the browser finish the touch/click sequence before changing screens.
 // If a gesture suppressed the synthetic click, use a delayed pointer-up fallback.
 exit.onclick=e=>{e.preventDefault();e.stopPropagation();leaveSoon(0)};
 exit.onpointerdown=e=>{if(e.pointerType==='touch')exitPointer={id:e.pointerId,x:e.clientX,y:e.clientY}};
 exit.onpointercancel=()=>{exitPointer=null};
 exit.onpointerup=e=>{const d=exitPointer;exitPointer=null;if(d&&d.id===e.pointerId&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<22&&alive())leaveSoon(380)};
 btn(nav,'Écouter Rex',()=>speak(status.textContent),'voice');
 const finger=btn(nav,'Mode un doigt / souris',()=>{oneFinger=!oneFinger;resetGesture();render(false);speak(oneFinger?'Tu peux tirer chaque côté séparément.':'Prends les deux côtés du filet ensemble.')},'finger');
 const ctx=board.getContext('2d');
 function persist(){
  try{const next=s.stage==='done'?finishFishing(profile,s):checkpointFishing(profile,s);save(next);profile=next;saveError=false;return true}
  catch{saveError=true;return false}
 }
 function resetGesture(){const ids=[...pointers.keys()];pointers.clear();for(const id of ids)try{if(board.hasPointerCapture(id))board.releasePointerCapture(id)}catch{};for(const k of Object.keys(gestures))delete gestures[k]}
 function clearHeld(){held.clear()}
 function paint(){if(!alive())return;drawing(ctx,s,art,gestures,clock);board.dataset.stage=s.stage;board.dataset.stitch=String(s.stitch);board.dataset.pulls=String(s.pulls);board.dataset.hooks=String(s.hooks.length);board.dataset.height=s.height.toFixed(3);board.dataset.transfer=String(s.transfer);board.dataset.scan=sonarAt(s);board.dataset.progress=s.progress.toFixed(3);board.dataset.fish=String(s.fish.length);board.dataset.released=String(s.released);board.dataset.errors=String(s.errors);board.dataset.boatX=s.x.toFixed(3);board.dataset.speed=s.speed.toFixed(3)}
 function statusText(message,voice=true){status.textContent=message;if(voice)speak(message)}
 function act(a){
  if(!alive()||saveError)return;const previous=s,next=fishingStep(s,a);if(next===s)return;s=next;
  if(s.stage!==previous.stage){
   resetGesture();clearHeld();persist();render(false);
   const congratulations=s.stage==='done'?fishingInstruction(s):'Bien joué ! '+fishingInstruction(s);
   if(!saveError)statusText(congratulations);
  }else{
   if(s.feedback&&s.feedback!==previous.feedback)statusText(s.feedback);
   if(s.stage==='hoist'&&(s.transfer!==previous.transfer||s.height===1&&previous.height!==1)){clearHeld();render(false);speak(fishingInstruction(s))}
   if(s.stage==='set'&&s.released!==previous.released)render(true);
   // Periodic drive and hoist changes are visual, not repeated narration.
   paint();
  }
 }
 function hold(parent,label,key){
  const b=btn(parent,label,()=>{},key);b.classList.add('fish-hold');
  b.onpointerdown=e=>{if(!alive()||b.disabled)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{};held.set(e.pointerId,key);b.dataset.held='true'};
  const release=e=>{held.delete(e.pointerId);delete b.dataset.held};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;
  b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();held.set('keyboard-'+key,key);b.dataset.held='true'}};
  b.onkeyup=e=>{if([' ','Enter'].includes(e.key)){held.delete('keyboard-'+key);delete b.dataset.held}};
  b.onblur=()=>{held.delete('keyboard-'+key);delete b.dataset.held};
  return b;
 }
 function render(announce=true){
  if(!alive())return;root.dataset.fishingStage=s.stage;heading.textContent=s.stage==='done'?'Sortie terminée':FISHING_LABELS[FISHING_STAGES.indexOf(s.stage)];badge.textContent='Niveau '+(profile.level+1)+' · '+profile.streak+'/3 réussites';meter.value=s.stage==='done'?FISHING_STAGES.length:FISHING_STAGES.indexOf(s.stage)+1;tools.replaceChildren();
  finger.hidden=!stagePull(s.stage);finger.setAttribute('aria-pressed',String(oneFinger));finger.textContent=oneFinger?'Mode deux doigts':'Mode un doigt / souris';
  let message=fishingInstruction(s);
  if(saveError){message='La sortie n’a pas pu être sauvegardée. Réessaie.';btn(tools,'Réessayer la sauvegarde',()=>{if(persist())render(true)},'retry')}
  else if(s.stage==='hoist'){
   const remote=el('div',undefined,tools);remote.className='fish-remote';
   const up=hold(remote,'↑ Monter','up'),down=hold(remote,'↓ Descendre','down');
   up.disabled=s.transfer===1||s.height===1;down.disabled=s.transfer!==1;
  }else if(s.stage==='sonar'){
   btn(tools,'Continuer à chercher',()=>{act({type:'sonar',choice:'search'});paint()},'search');
   btn(tools,'Caler ici',()=>act({type:'sonar',choice:'set'}),'set-here');
  }else if(s.stage==='set'){
   if(!s.released)btn(tools,'Mettre le filet à l’eau',()=>act({type:'release'}),'release');
   else {const steering=el('div',undefined,tools);steering.className='fish-steering';hold(steering,'← Gauche','left');hold(steering,'Droite →','right');hold(tools,'Avancer','gas');hold(tools,'Freiner','brake')}
  }else if(s.stage==='done'){
   message=fishingInstruction(s)+' '+(s.errors<=2?'Sortie réussie !':'Tu peux refaire une sortie pour t’améliorer.')+' '+profile.trips+' sortie'+(profile.trips===1?'':'s')+' terminée'+(profile.trips===1?'':'s')+'.';
   btn(tools,'Nouvelle sortie',()=>{s=newFishingTrip(profile);resetGesture();persist();render(true)},'next');
  }
  statusText(message,announce);paint();
 }
 function q(e){const r=board.getBoundingClientRect(),bw=board.clientWidth,bh=board.clientHeight,scale=Math.min(bw/W,bh/H);return p((e.clientX-r.left-board.clientLeft-(bw-W*scale)/2)/scale,(e.clientY-r.top-board.clientTop-(bh-H*scale)/2)/scale)}
 function pointSegmentDist(z,a,b){const d=(b.x-a.x)**2+(b.y-a.y)**2,k=d?clamp(((z.x-a.x)*(b.x-a.x)+(z.y-a.y)*(b.y-a.y))/d):0;return distance(z,p(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k))}
 function sewPath(a,b){while(s.stage==='sew'&&s.stitch<s.plan.stitches&&pointSegmentDist(stitchPoint(s.stitch,s.plan.stitches),a,b)<32)act({type:'stitch',index:s.stitch})}
 function pullSide(v){return close(v,FISH_CANVAS.left,76)?'left':close(v,FISH_CANVAS.right,76)?'right':null}
 function pullReset(){delete gestures.pull;for(const [id,d] of pointers)if(d.kind==='pull'){pointers.delete(id);try{if(board.hasPointerCapture(id))board.releasePointerCapture(id)}catch{}}}
 function tryPull(){const g=gestures.pull;if(!g)return;if(g.left>=120&&g.right>=120&&(oneFinger||pointers.size===2)){pullReset();act({type:'pull',left:true,right:true})}}
 board.onpointerdown=e=>{
  if(!alive()||saveError||s.stage==='done')return;const v=q(e);let d=null;
  if(s.stage==='sew'&&pointers.size===0&&close(v,stitchPoint(Math.max(0,s.stitch-1),s.plan.stitches),55)){
   d={kind:'sew',last:v};gestures.sew=v;
  }else if(stagePull(s.stage)){
   const side=pullSide(v);if(side&&![...pointers.values()].some(d=>d.side===side)){
    if(e.pointerType==='mouse'&&!oneFinger){oneFinger=true;finger.setAttribute('aria-pressed','true');finger.textContent='Mode deux doigts'}
    d={kind:'pull',side,start:v};gestures.pull||={left:0,right:0};gestures.pull[side]=0;
   }
  }else if(s.stage==='hooks'&&pointers.size===0){
   const i=FISH_CANVAS.hook.findIndex((a,i)=>!s.hooks.includes(i)&&close(a,v,65));if(i>=0){d={kind:'hook',i};gestures.hook={i,pos:v}}
  }else if(s.stage==='hoist'&&s.height===1&&s.transfer===0&&pointers.size===0&&v.x>=280&&v.x<=560&&v.y>=93&&v.y<=290){d={kind:'transfer',start:v};gestures.transfer=0}
  else if(s.stage==='unmesh'&&pointers.size===0){const i=s.plan.fish.findIndex((_,i)=>!s.fish.includes(i)&&close(v,fishPoint(i),61));if(i>=0){d={kind:'fish',i};gestures.fish={i,pos:v}}}
  if(!d)return;e.preventDefault();pointers.set(e.pointerId,d);try{board.setPointerCapture(e.pointerId)}catch{}
  if(d.kind==='sew')sewPath(v,v);paint();
 };
 board.onpointermove=e=>{
  const d=pointers.get(e.pointerId);if(!d||!alive())return;const v=q(e);e.preventDefault();
  if(d.kind==='sew'){gestures.sew=v;sewPath(d.last,v);d.last=v}
  else if(d.kind==='pull'&&gestures.pull){gestures.pull[d.side]=clamp(v.y-d.start.y,0,150);tryPull()}
  else if(d.kind==='hook'&&gestures.hook)gestures.hook.pos=v;
  else if(d.kind==='transfer')gestures.transfer=clamp((v.x-d.start.x)/300);
  else if(d.kind==='fish'&&gestures.fish)gestures.fish.pos=v;
  paint();
 };
 board.onpointerup=e=>{
  const d=pointers.get(e.pointerId);if(!d)return;const v=q(e);pointers.delete(e.pointerId);
  if(d.kind==='sew'){sewPath(d.last,v);delete gestures.sew}
  else if(d.kind==='pull'){
   if(gestures.pull){gestures.pull[d.side]=clamp(v.y-d.start.y,0,150);tryPull();if(gestures.pull&&!oneFinger)pullReset()}
  }else if(d.kind==='hook'){delete gestures.hook;const target=FISH_CANVAS.ring.findIndex(r=>close(r,v,54));if(target>=0)act({type:'hook',index:d.i,target})}
  else if(d.kind==='transfer'){if(gestures.transfer>=.85||v.x-d.start.x>=260)act({type:'transfer',amount:1});delete gestures.transfer}
  else if(d.kind==='fish'){delete gestures.fish;if(v.x>=708&&v.y>=247)act({type:'fish',index:d.i,target:'crate'});else if(distance(v,fishPoint(d.i))>75)act({type:'fish',index:d.i,target:'other'})}
  paint();
 };
 board.onpointercancel=board.onlostpointercapture=e=>{const d=pointers.get(e.pointerId);if(!d)return;pointers.delete(e.pointerId);if(d.kind==='pull')pullReset();else if(d.kind==='sew')delete gestures.sew;else if(d.kind==='hook')delete gestures.hook;else if(d.kind==='transfer')delete gestures.transfer;else if(d.kind==='fish')delete gestures.fish;paint()};
 function frame(t){
  if(!alive())return;const dt=last?Math.min(.06,(t-last)/1000):0;last=t;clock+=dt;
  const keys=[...held.values()];
  if(s.stage==='hoist'&&dt>0){if(keys.includes('up'))act({type:'remote',dir:'up',dt});else if(keys.includes('down'))act({type:'remote',dir:'down',dt})}
  if(s.stage==='set'&&s.released&&dt>0)act({type:'drive',dt,steer:Number(keys.includes('right'))-Number(keys.includes('left')),throttle:keys.includes('gas')&&!keys.includes('brake')});
  if(s.stage==='set')paint();raf=requestAnimationFrame(frame);
 }
 const pause=()=>{if(document.hidden){clearHeld();resetGesture();last=0}};
 document.addEventListener('visibilitychange',pause);globalThis.addEventListener('blur',clearHeld);
 const slots={quay:'visit.05-mer.quai-port',deck:'visit.05-mer.bateau-pont',cabin:'visit.05-mer.bateau-cabine',port:'school.skill.fishing',...Object.fromEntries(FISH_SPECIES.map(v=>[v.id,v.slot]))};
 for(const [key,slot] of Object.entries(slots))graphics.resource(slot).then(async r=>{if(!r||!alive())return;const img=await createImageBitmap(r.blob);if(!alive()){img.close();return}art.set(key,img);paint()}).catch(()=>{});
 persist();render(true);raf=requestAnimationFrame(frame);
 return ()=>{
  dead=true;clearTimeout(exitTimer);cancelAnimationFrame(raf);clearHeld();resetGesture();document.removeEventListener('visibilitychange',pause);globalThis.removeEventListener('blur',clearHeld);
  root.classList.remove('fishing-game');delete root.dataset.fishingStage;
  // Optional media never blocks navigation, even if an Android graphics/speech resource was already closed.
  try{graphics.close()}catch{}
  for(const image of art.values())try{image.close()}catch{}
  art.clear();try{cancelLocalSpeech()}catch{}
 };
}
