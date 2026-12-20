import {FLEET_MODELS,FLEET_IDS,fleetParts,fleetAnchor,newFleetProfile,validateFleetProfile,recordFleetAssembly,recordFleetMission,newFleetAssembly,placeFleetPiece,drawFleetVehicle,fleetPieceCanvas} from './fleet-models.mjs';
import {driveStep,roadPaths} from './garage.mjs';
import {newTraffic,trafficSignal,trafficPosition} from './drive-traffic.mjs';
// Independent toy driving courses with vehicle-specific objectives and speed.
export const FLEET_COURSES={
 truck:{name:'La livraison au port',width:122,points:[[112,350],[700,350],[700,120]],checkpoints:[[330,350],[610,350],[700,235]],park:[700,137],stop:[505,350],limits:{forward:86,reverse:34,acceleration:86,turn:1.75,margin:20},destination:'fishing'},
 tractor:{name:'Le champ à préparer',width:108,points:[[110,115],[780,115],[780,245],[110,245],[110,375],[780,375]],checkpoints:[[400,115],[780,180],[450,245],[110,310],[460,375]],park:[762,375],stop:null,limits:{forward:70,reverse:32,acceleration:76,turn:2.05,margin:15}},
 moto:{name:'Le circuit de moto miniature',width:98,points:[[110,350],[275,350],[385,205],[540,205],[650,350],[780,350]],checkpoints:[[250,350],[385,205],[540,205],[650,350]],park:[765,350],stop:null,limits:{forward:96,reverse:0,acceleration:100,turn:2.45,margin:9}}
};
const PREP={
 truck:[{question:'Que transporte le camion ?',options:[['helmet','Casque'],['crate','Caisse'],['plough','Charrue']],correct:'crate',fact:'La caisse contient les marchandises.'}],
 tractor:[{question:'Quel outil choisit-on pour préparer le champ miniature ?',options:[['crate','Caisse'],['helmet','Casque'],['plough','Outil du champ']],correct:'plough',fact:'Cet outil de jeu est attaché derrière le tracteur.'}],
 moto:[{question:'Quel équipement protège la tête du motard ?',options:[['crate','Caisse'],['helmet','Casque'],['plough','Outil du champ']],correct:'helmet',fact:'Le casque protège la tête.'},{question:'Quel élément éclaire devant la moto ?',options:[['seat','Selle'],['light','Phare'],['wheel','Roue']],correct:'light',fact:'Le phare permet d’être vu et d’éclairer devant.'}]
};
export function newFleetMission(id){if(!FLEET_IDS.includes(id))throw Error('Mission inconnue');return {id,stage:'prepare',step:0,loaded:[],feedback:PREP[id][0].question,done:false}}
export function prepareFleetMission(m,a){
 if(m.done||!a)return m;
 if(m.stage==='prepare'&&a.type==='answer'){
  const q=PREP[m.id][m.step];if(a.value!==q.correct)return {...m,feedback:'Essaie encore. '+q.fact};
  const step=m.step+1;if(step<PREP[m.id].length)return {...m,step,feedback:'Bravo ! '+q.fact+' '+PREP[m.id][step].question};
  return {...m,step,stage:m.id==='truck'?'load':'ready',feedback:m.id==='truck'?'Bravo ! Charge les trois caisses dans le camion.':m.id==='tractor'?'Bravo ! Ton tracteur miniature est prêt à parcourir les trois rangées.':'Bravo ! Le casque et le phare ont été vérifiés. Tu peux lancer le circuit miniature.'}
 }
 if(m.stage==='load'&&a.type==='load'&&Number.isInteger(a.index)&&a.index>=0&&a.index<3&&!m.loaded.includes(a.index)){
  const loaded=[...m.loaded,a.index];return {...m,loaded,stage:loaded.length===3?'ready':'load',feedback:loaded.length===3?'Les trois caisses sont chargées. En route vers le port !':loaded.length+' caisse(s) chargée(s).'}
 }
 if(m.stage==='ready'&&a.type==='drive')return {...m,stage:'drive',feedback:'Suis les points jaunes et gare-toi sur P.'};
 return m
}
export function newFleetDrive(id){const course=FLEET_COURSES[id];if(!course)throw Error('Circuit inconnu');return {course,x:course.points[0][0],y:course.points[0][1],angle:0,speed:0,clock:0,traffic:newTraffic(course),checkpoint:0,stopDone:!course.stop,done:false,message:''}}
export function finishFleetMission(m,drive){if(m.stage!=='drive'||!drive?.done||drive.course!==FLEET_COURSES[m.id])return m;return {...m,stage:'done',done:true,feedback:m.id==='truck'?'Bravo ! Les caisses sont arrivées au port.':m.id==='tractor'?'Bravo ! Les rangées du champ miniature ont été parcourues.':'Bravo ! Tu as terminé le circuit de moto miniature.'}}
function rounded(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function circle(ctx,x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function drawShop(ctx,id,active,placed,mission,highlight){
 ctx.clearRect(0,0,900,420);const wall=ctx.createLinearGradient(0,0,0,420);wall.addColorStop(0,'#e1e9e3');wall.addColorStop(.75,'#b8ccc5');wall.addColorStop(.76,'#889e9e');wall.addColorStop(1,'#b8c5c2');ctx.fillStyle=wall;ctx.fillRect(0,0,900,420);
 rounded(ctx,105,22,710,293,12,'#bacbc8','#7d9a95');
 for(let y=55;y<310;y+=36){ctx.fillStyle='#9fb7b3';ctx.fillRect(108,y,704,3)}
 rounded(ctx,9,47,83,238,9,'#516f73');for(let y=62;y<280;y+=39){rounded(ctx,15,y,70,30,4,'#78999b');rounded(ctx,43,y+8,15,4,2,'#dfe9e3')}
 rounded(ctx,827,38,66,249,8,'#5b7a7c');for(let y=47;y<273;y+=40)rounded(ctx,832,y,55,33,3,'#9fb5ac');
 ctx.fillStyle='#465f6350';ctx.beginPath();ctx.ellipse(459,391,350,10,0,0,Math.PI*2);ctx.fill();
 drawFleetVehicle(ctx,id,{active,placed,ghost:true});
 if(highlight){const p=FLEET_MODELS[id].parts.find(p=>p.id===highlight);if(p){const [x,y,w,h]=p.rect;ctx.strokeStyle='#e2b63f';ctx.lineWidth=5;ctx.setLineDash([9,6]);ctx.strokeRect(x-w/2,y-h/2,w,h);ctx.setLineDash([])}}
 if(mission?.id==='truck'&&['load','ready'].includes(mission.stage)){rounded(ctx,157,150,387,109,7,'#647b7a','#4d6969');for(const i of mission.loaded){rounded(ctx,184+i*119,170,103,84,7,'#c89b5b','#775b3c');ctx.strokeStyle='#8b6a44';ctx.lineWidth=3;ctx.strokeRect(194+i*119,180,83,64);ctx.fillStyle='#fff4d0';ctx.fillRect(212+i*119,195,46,16)}}
 if(mission?.id==='tractor'&&mission.stage==='ready'){ctx.strokeStyle='#566e72';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(150,310);ctx.lineTo(75,334);ctx.stroke();for(const x of [36,65,94]){ctx.fillStyle='#526e6b';ctx.fillRect(x,331,12,35)}}
 if(mission?.id==='moto'&&mission.step>=1){rounded(ctx,770,63,97,74,16,'#e7b45b','#506267');circle(ctx,817,100,27,'#e4b058');rounded(ctx,817,96,39,20,5,'#4e7386')}
}
function drawDriveScene(ctx,id,s){
 const c=s.course;ctx.clearRect(0,0,900,500);ctx.fillStyle=id==='tractor'?'#9bc080':'#8cba79';ctx.fillRect(0,0,900,500);
 if(id==='tractor'){ctx.fillStyle='#b7905d';ctx.fillRect(57,66,780,360);for(let y=82;y<426;y+=18){ctx.fillStyle='#a07d4f';ctx.fillRect(57,y,780,4)}}
 const road=()=>{ctx.beginPath();for(const p of roadPaths(c))p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))};ctx.lineCap='round';ctx.lineJoin='round';road();ctx.strokeStyle=id==='tractor'?'#dcc7a0':'#e9dfbc';ctx.lineWidth=c.width+12;ctx.stroke();ctx.strokeStyle=id==='tractor'?'#b9a577':'#65787b';ctx.lineWidth=c.width;ctx.stroke();ctx.strokeStyle='#fff1cc';ctx.lineWidth=3;ctx.setLineDash([16,16]);ctx.stroke();ctx.setLineDash([]);
 for(const [i,p] of c.checkpoints.entries()){circle(ctx,...p,i===s.checkpoint?21:15,i<s.checkpoint?'#55ce83':'#ffce57');ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
 if(c.stop){circle(ctx,...c.stop,24,s.stopDone?'#45ad70':'#b74343');ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px sans-serif';ctx.fillText('STOP',...c.stop)}
 if(id==='tractor'){for(const [i,y] of [115,245,375].entries())if(s.checkpoint>=i*2+1){ctx.fillStyle='#b08b5f';ctx.fillRect(140,y-17,610,7);ctx.fillRect(140,y+10,610,7)}}
 if(id==='moto'){for(const [x,y] of [[307,296],[451,174],[576,294]]){circle(ctx,x,y,9,'#d88145');circle(ctx,x,y,5,'#fff2d6')}}
 if(id==='truck'){rounded(ctx,610,32,175,63,8,'#82adb9','#587b83');ctx.fillStyle='#fff6df';ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillText('PORT',697,71)}
 const [px,py]=c.park;rounded(ctx,px-30,py-28,60,56,5,'#a7d8f0','#f7fcff');ctx.fillStyle='#295064';ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',px,py);
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);const model=FLEET_MODELS[id];
 if(id==='truck'){for(const x of [-27,-8,26])for(const y of [-16,11])rounded(ctx,x-4,y,12,5,2,'#26343a');rounded(ctx,-40,-14,48,28,5,'#e9e7ce','#626d70');rounded(ctx,8,-14,31,28,7,model.color,model.dark);rounded(ctx,24,-10,9,20,3,'#b7dfe7');for(let i=0;i<3;i++)rounded(ctx,-36+i*14,-10,12,20,2,'#c69c5d','#795e3e')}
 else if(id==='tractor'){rounded(ctx,-41,-10,17,20,3,'#8e7359');for(const y of [-19,9])rounded(ctx,-20,y,22,10,4,'#2d3e40');for(const y of [-13,9])rounded(ctx,21,y,13,6,2,'#2d3e40');rounded(ctx,-20,-11,48,22,5,model.color,model.dark);rounded(ctx,-11,-8,16,16,3,'#bedfe4')}
 else{rounded(ctx,-23,-5,13,10,4,'#25323a');rounded(ctx,14,-5,13,10,4,'#25323a');rounded(ctx,-14,-8,35,16,7,model.color,model.dark);rounded(ctx,-11,-6,16,12,5,'#33484e');circle(ctx,0,0,9,'#e7b45b');ctx.fillStyle='#fff2b0';ctx.fillRect(19,-4,6,8);ctx.strokeStyle='#32454b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(15,-11);ctx.lineTo(15,11);ctx.stroke()}
 ctx.restore()
}
export function mountFleetWorkshop(root,{load=()=>newFleetProfile(),save=()=>{},back,valid=()=>true,speak=()=>{},onVisit=null}){
 let profile=validateFleetProfile(load()),id='truck',mode='assembly',assembly=newFleetAssembly(id,profile.vehicles[id].level),mission=null,selected=null,hint=null,dead=false,drag=null,stopDrive=()=>{},savePending=false;
 const alive=()=>!dead&&root.isConnected&&valid();
 const el=(tag,text,p=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;p.append(n);return n};
 const btn=(p,label,fn,data,key)=>{const b=el('button',label,p);b.type='button';b.onclick=e=>{if(alive())fn(e)};if(data)b.dataset[data]=key;return b};
 root.classList.add('fleet-workshop');el('h2','Camions, tracteurs et motos');
 const picker=el('div');picker.className='fleet-picker';for(const key of FLEET_IDS){const b=btn(picker,FLEET_MODELS[key].name,()=>switchVehicle(key),'fleetVehicle',key);const art=el('canvas',undefined,b);art.width=225;art.height=105;const ctx=art.getContext('2d');ctx.scale(.25,.25);drawFleetVehicle(ctx,key)}
 const tabs=el('div');tabs.className='fleet-tabs';for(const [key,label] of [['assembly','Assembler'],['discover','Découvrir les pièces'],['mission','Jouer la mission']])btn(tabs,label,()=>switchMode(key),'fleetMode',key);
 const panel=el('section');panel.className='fleet-content';const boardWrap=el('div',undefined,panel);boardWrap.className='fleet-board-wrap';const board=el('canvas',undefined,boardWrap);board.width=900;board.height=420;board.className='fleet-board';board.setAttribute('aria-label','Véhicule miniature à assembler');const targets=el('div',undefined,boardWrap);targets.className='fleet-targets';
 const side=el('div',undefined,panel);side.className='fleet-side';const heading=el('h3','',side),status=el('p','',side);status.setAttribute('aria-live','polite');const tray=el('div',undefined,side);tray.className='fleet-tray';
 const nav=el('div');nav.className='fleet-nav';btn(nav,'Retour au garage',back);btn(nav,'Écouter Rex',()=>speak(status.textContent));
 const ctx=board.getContext('2d');
 board.onclick=e=>{const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*900/r.width,y=(e.clientY-r.top)*420/r.height;if(mode==='discover'){const parts=FLEET_MODELS[id].parts.filter(p=>Math.abs(p.rect[0]-x)<=p.rect[2]/2&&Math.abs(p.rect[1]-y)<=p.rect[3]/2);const p=parts.sort((a,b)=>Math.hypot(...fleetAnchor(id,a).map((v,i)=>v-[x,y][i]))-Math.hypot(...fleetAnchor(id,b).map((v,i)=>v-[x,y][i])))[0];if(p){hint=p.id;drawShop(ctx,id,null,[],null,hint);say(p.clue,true)}return}if(mode!=='mission'||mission?.stage!=='load')return;if(x>=140&&x<=560&&y>=111&&y<=279){const i=[0,1,2].find(i=>!mission.loaded.includes(i));if(i!==undefined)missionAction({type:'load',index:i})}};
 targets.addEventListener('click',e=>{if(!e.isTrusted||!e.detail||mode!=='assembly'||!selected)return;const t=hit(e.clientX,e.clientY);if(t){e.stopPropagation();updateAssembly(selected,t)}},true);
 function say(msg,voice=false){status.textContent=msg;if(voice)speak(msg)}
 function commit(next){try{save(validateFleetProfile(next));profile=next;savePending=false;return true}catch(e){savePending=true;say('Sauvegarde impossible. Réessaie.',true);return false}}
 function cancelDrag(){if(!drag)return;drag.ghost?.remove();drag=null}
 function resetAssembly(){assembly=newFleetAssembly(id,profile.vehicles[id].level);selected=null;hint=null;savePending=false}
 function switchVehicle(key){if(key===id)return;stopDrive();cancelDrag();id=key;mode='assembly';mission=null;resetAssembly();render()}
 function switchMode(key){if(mode===key)return;stopDrive();cancelDrag();mode=key;selected=null;hint=null;savePending=false;if(key==='assembly')resetAssembly();if(key==='mission')mission=newFleetMission(id);render()}
 function updateAssembly(piece,target){if(mode!=='assembly'||savePending||assembly.done)return;const next=placeFleetPiece(assembly,piece,target);if(next===assembly)return;assembly=next;selected=null;hint=null;if(assembly.done)commit(recordFleetAssembly(profile,id,assembly.attempts,assembly.errors,assembly.assisted));render();if(!savePending)speak(assembly.feedback)}
 function hit(x,y){const r=board.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;const p=[(x-r.left)*900/r.width,(y-r.top)*420/r.height];let best=null,bestDist=Infinity;
  for(const a of fleetParts(id,assembly.level)){if(assembly.placed.includes(a.id))continue;const [cx,cy]=fleetAnchor(id,a),[,,w,h]=a.rect,rx=Math.max(w/2,24*900/r.width),ry=Math.max(h/2,24*420/r.height);if(Math.abs(p[0]-cx)<=rx&&Math.abs(p[1]-cy)<=ry){const d=Math.hypot((p[0]-cx)*r.width/900,(p[1]-cy)*r.height/420);if(d<bestDist){bestDist=d;best=a.id}}}return best
 }
 function pieceControl(p){const b=btn(tray,'',()=>{selected=p.id;hint=null;renderSelection()},'fleetPiece',p.id);b.setAttribute('aria-label',p.name);b.append(fleetPieceCanvas(id,p.id));el('span',p.name,b);b.style.touchAction='none';
  b.onpointerdown=e=>{if(!alive()||drag||b.disabled||e.button!==0)return;drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,piece:p.id,ghost:null};try{b.setPointerCapture(e.pointerId)}catch{}};
  b.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){const g=fleetPieceCanvas(id,p.id);g.classList.add('fleet-drag-ghost');document.body.append(g);drag.ghost=g}if(drag.ghost){e.preventDefault();drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';const h=hit(e.clientX,e.clientY);for(const t of targets.children)t.dataset.hover=String(t.dataset.fleetTarget===h)}};
  let suppress=false;b.onpointerup=e=>{if(!drag||drag.pointer!==e.pointerId)return;const moved=!!drag.ghost,t=moved?hit(e.clientX,e.clientY):null;cancelDrag();if(moved){suppress=true;e.preventDefault();updateAssembly(p.id,t);setTimeout(()=>{suppress=false},100)}};
  b.onclick=()=>{if(!alive()||suppress)return;selected=p.id;hint=null;renderSelection()};
  b.onpointercancel=b.onlostpointercapture=()=>{cancelDrag();for(const t of targets.children)delete t.dataset.hover};return b
 }
 function renderSelection(){for(const b of tray.querySelectorAll('[data-fleet-piece]'))b.setAttribute('aria-pressed',String(b.dataset.fleetPiece===selected));const p=FLEET_MODELS[id].parts.find(p=>p.id===selected);if(p)say('Place : '+p.name)}
 function paintAssembly(){
  const parts=fleetParts(id,assembly.level);drawShop(ctx,id,parts.map(p=>p.id),assembly.placed,null,hint);board.dataset.fleetVehicle=id;board.dataset.placed=String(assembly.placed.length);board.dataset.total=String(parts.length);
 }
 function positionTarget(b,p){const [x,y]=fleetAnchor(id,p),[,,w,h]=p.rect;b.style.left=(x/9)+'%';b.style.top=(y/4.2)+'%';b.style.width='clamp(44px,'+Math.min(11,w/9)+'%,76px)';b.style.height='clamp(44px,'+Math.min(16,h/4.2)+'%,66px)'}
 function missionAction(a){const next=prepareFleetMission(mission,a);if(next===mission)return;mission=next;if(mission.stage==='drive'){render();mountDrive();return}render();speak(mission.feedback)}
 function render(){
  if(!alive())return;root.dataset.fleetMode=mode;root.dataset.fleetVehicle=id;board.height=420;delete board.dataset.driveX;delete board.dataset.driveY;delete board.dataset.driveSpeed;board.setAttribute('aria-label',mode==='assembly'?'Véhicule miniature à assembler':mode==='discover'?'Véhicule miniature et ses composants':'Préparation de la mission');targets.replaceChildren();tray.replaceChildren();
  picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fleetVehicle===id)));tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fleetMode===mode)));
  heading.textContent=FLEET_MODELS[id].name;board.dataset.missionStage=mission?.stage||'';
  if(mode==='assembly'){
   paintAssembly();const parts=fleetParts(id,assembly.level);say(savePending?'Sauvegarde impossible. Réessaie.':assembly.feedback);heading.textContent+=' · '+assembly.placed.length+' / '+parts.length+' pièces';
   if(assembly.done){if(savePending)btn(tray,'Réessayer la sauvegarde',()=>{if(commit(recordFleetAssembly(profile,id,assembly.attempts,assembly.errors,assembly.assisted))){render();speak(assembly.feedback)}},'fleetAction','retry');else{btn(tray,'Rejouer',()=>{resetAssembly();render()},'fleetAction','replay');btn(tray,'Essayer le véhicule',()=>switchMode('mission'),'fleetAction','mission')}return}
   for(const p of parts){if(assembly.placed.includes(p.id))continue;pieceControl(p);const b=btn(targets,assembly.level===0?p.name:assembly.level===1?p.name.split(' ')[0]:'?',()=>{if(selected)updateAssembly(selected,p.id)},'fleetTarget',p.id);b.setAttribute('aria-label','Emplacement : '+p.name);positionTarget(b,p)}
   btn(tray,'Indice de Rex',()=>{const p=parts.find(p=>p.id===(selected||parts.find(p=>!assembly.placed.includes(p.id))?.id));if(p){assembly={...assembly,assisted:true};hint=p.id;paintAssembly();say(p.clue,true)}},'fleetAction','hint');return
  }
  if(mode==='discover'){drawShop(ctx,id,null,[],null,hint);say('Touche un composant pour découvrir son rôle.');for(const p of FLEET_MODELS[id].parts){btn(tray,p.name,()=>{hint=p.id;drawShop(ctx,id,null,[],null,hint);say(p.clue,true)},'fleetDiscover',p.id)}return}
  drawShop(ctx,id,null,[],mission,null);say(mission.feedback);heading.textContent=FLEET_COURSES[id].name;
  if(mission.stage==='prepare'){const q=PREP[id][mission.step];for(const [key,label] of q.options)btn(tray,label,()=>missionAction({type:'answer',value:key}),'fleetAnswer',key)}
  if(mission.stage==='load'){for(let i=0;i<3;i++)if(!mission.loaded.includes(i))btn(tray,'Charger la caisse '+(i+1),()=>missionAction({type:'load',index:i}),'fleetLoad',String(i))}
  if(mission.stage==='ready')btn(tray,'Partir en mission',()=>missionAction({type:'drive'}),'fleetAction','drive');
  if(mission.stage==='done'){if(savePending)btn(tray,'Réessayer la sauvegarde',()=>{if(commit(recordFleetMission(profile,id)))render()},'fleetAction','retry');else{btn(tray,'Rejouer la mission',()=>{mission=newFleetMission(id);render()},'fleetAction','repeat');if(id==='truck'&&onVisit)btn(tray,'Visiter le port de pêche',()=>onVisit('fishing'),'fleetAction','visit')}}
 }
 function mountDrive(){
  let s=newFleetDrive(id),keys={},frame=0,last=0,running=false,disposed=false,announced='';board.height=500;board.setAttribute('aria-label','Circuit de conduite miniature');tray.replaceChildren();targets.replaceChildren();
  function paint(){drawDriveScene(ctx,id,s);board.dataset.driveX=String(s.x);board.dataset.driveY=String(s.y);board.dataset.driveSpeed=String(s.speed);board.dataset.fleetVehicle=id;board.dataset.checkpoint=String(s.checkpoint);heading.textContent=FLEET_COURSES[id].name+' · '+s.checkpoint+' / '+s.course.checkpoints.length}
  function halt(){running=false;cancelAnimationFrame(frame);keys={};last=0;for(const b of tray.querySelectorAll('[data-fleet-drive]'))b.setAttribute('aria-pressed','false')}
  function step(now){if(disposed||!alive()||!running)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;s=driveStep(s,keys,dt);paint();if(s.message&&s.message!==announced){announced=s.message;say(s.message,/^(STOP|Bravo|Feu|Passage)/.test(s.message))}if(s.done){halt();mission=finishFleetMission(mission,s);stopDrive();commit(recordFleetMission(profile,id));render();if(!savePending)speak(mission.feedback);return}frame=requestAnimationFrame(step)}
  function start(){if(!running&&!disposed&&!s.done){running=true;last=0;frame=requestAnimationFrame(step)}}
  const control=(name,label)=>{const b=btn(tray,label,()=>{},'fleetDrive',name);b.style.touchAction='none';b.onpointerdown=e=>{if(!alive()||s.done)return;e.preventDefault();keys[name]=true;b.setAttribute('aria-pressed','true');try{b.setPointerCapture(e.pointerId)}catch{};start()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[name]=false;b.setAttribute('aria-pressed','false')};return b};
  control('left','← Gauche');control('right','Droite →');control('accel','Accélérer');control('brake','Freiner');if(id!=='moto')control('reverse','Reculer');btn(tray,'Recommencer',()=>{halt();s=newFleetDrive(id);announced='';paint()},'fleetAction','reset');
  const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'accel',ArrowDown:'brake',' ':'brake',r:'reverse'},down=e=>{if(disposed||!map[e.key]||id==='moto'&&map[e.key]==='reverse')return;e.preventDefault();keys[map[e.key]]=true;start()},up=e=>{if(map[e.key])keys[map[e.key]]=false},hidden=()=>{if(document.hidden)halt()};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',halt);document.addEventListener('visibilitychange',hidden);
  stopDrive=()=>{disposed=true;halt();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',halt);document.removeEventListener('visibilitychange',hidden);stopDrive=()=>{}};
  paint()
 }
 render();return ()=>{dead=true;cancelDrag();stopDrive()};
}
