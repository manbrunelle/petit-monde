// Original, schematic fossil puzzle. No external asset is required to play.
import {mountSand} from './sand-dig.mjs';
export const MAX_FOSSIL_LEVEL=11;
export const FOSSIL_SPECIES=Object.freeze([
 {name:'Tyrannosaurus',label:'Tyrannosaure (T. rex)',head:[132,105],neck:[213,133],back:[325,157],hip:[389,166],tail:[576,116],front:[225,220],hind:[382,276],skull:'rex',feature:'',clue:'Un énorme crâne, de toutes petites pattes avant et deux grandes pattes arrière.'},
 {name:'Triceratops',label:'Tricératops',head:[120,171],neck:[205,167],back:[320,155],hip:[400,167],tail:[568,197],front:[215,274],hind:[400,275],skull:'horn',feature:'',clue:'Trois cornes et une grande collerette autour du crâne.'},
 {name:'Stegosaurus',label:'Stégosaure',head:[111,212],neck:[204,181],back:[320,131],hip:[408,155],tail:[575,163],front:[218,277],hind:[401,276],skull:'small',feature:'plates',clue:'De grandes plaques sur le dos et des pointes au bout de la queue.'},
 {name:'Diplodocus',label:'Diplodocus',head:[103,83],neck:[242,140],back:[335,171],hip:[420,171],tail:[594,213],front:[275,274],hind:[422,275],skull:'small',feature:'longtail',clue:'Un très long cou et une très longue queue fine.'},
 {name:'Velociraptor',label:'Vélociraptor',head:[134,122],neck:[222,152],back:[325,170],hip:[383,173],tail:[578,112],front:[232,228],hind:[382,275],skull:'raptor',feature:'claw',clue:'Un museau allongé et une grande griffe recourbée au pied.'},
 {name:'Ankylosaurus',label:'Ankylosaure',head:[122,190],neck:[205,181],back:[327,157],hip:[402,172],tail:[565,203],front:[218,274],hind:[400,274],skull:'armored',feature:'club',clue:'Une armure osseuse et une grosse massue au bout de la queue.'},
 {name:'Parasaurolophus',label:'Parasaurolophus',head:[135,94],neck:[220,158],back:[324,171],hip:[389,170],tail:[568,161],front:[232,260],hind:[389,275],skull:'crest',feature:'',clue:'Une longue crête recourbée part de l’arrière du crâne.'},
 {name:'Iguanodon',label:'Iguanodon',head:[141,119],neck:[223,157],back:[320,164],hip:[390,174],tail:[576,178],front:[228,266],hind:[383,275],skull:'beak',feature:'thumb',clue:'Un bec et une pointe osseuse au pouce.'},
 {name:'Allosaurus',label:'Allosaure',head:[132,112],neck:[214,146],back:[324,162],hip:[390,173],tail:[574,145],front:[227,240],hind:[388,276],skull:'allo',feature:'',clue:'Deux petites crêtes au-dessus des yeux et des bras munis de griffes.'},
 {name:'Apatosaurus',label:'Apatosaure',head:[103,67],neck:[236,139],back:[337,157],hip:[418,165],tail:[580,207],front:[267,275],hind:[418,275],skull:'small',feature:'thickneck',clue:'Un cou long et robuste, quatre grosses pattes et une longue queue.'}
].map(Object.freeze));
const partNames=['Crâne','Cou avant','Dos avant','Côtes avant','Base de la queue','Bout de la queue','Bras','Cuisse','Pied proche','Cou arrière','Dos arrière','Côtes arrière','Avant-bras','Jambe','Pied éloigné'];
const levels=[
 [[0,1,9],[2,10,3,11],[4,5],[6,12,7,13,8,14]],
 [[0],[1,9],[2,10,3,11],[4,5],[6,12,7,13,8,14]],
 [[0],[1,9],[2,10,3,11],[4,5],[6,12],[7,13,8,14]],
 [[0],[1,9],[2,10],[3,11],[4,5],[6,12],[7,13,8,14]],
 [[0],[1,9],[2,10],[3,11],[4],[5],[6,12],[7,13,8,14]],
 [[0],[1,9],[2,10],[3,11],[4],[5],[6,12],[7,13],[8,14]],
 [[0],[1],[9],[2,10],[3,11],[4],[5],[6,12],[7,13],[8,14]],
 [[0],[1],[9],[2],[10],[3,11],[4],[5],[6,12],[7,13],[8,14]],
 [[0],[1],[9],[2],[10],[3],[11],[4],[5],[6,12],[7,13],[8,14]],
 [[0],[1],[9],[2],[10],[3],[11],[4],[5],[6],[12],[7,13],[8,14]],
 [[0],[1],[9],[2],[10],[3],[11],[4],[5],[6],[12],[7],[13],[8,14]],
 [[0],[1],[9],[2],[10],[3],[11],[4],[5],[6],[12],[7],[13],[8],[14]]
];
const rejectedTraits={
 Tyrannosaurus:'Le T. rex avait un gros crâne et de tout petits bras, pas de cornes ni de collerette.',
 Triceratops:'Le tricératops avait trois cornes et une grande collerette.',
 Stegosaurus:'Le stégosaure avait des plaques sur le dos et des pointes sur la queue.',
 Diplodocus:'Le diplodocus avait un très long cou et une longue queue fine.',
 Velociraptor:'Le vélociraptor avait un museau allongé et une grande griffe recourbée au pied.',
 Ankylosaurus:'L’ankylosaure avait une armure et une massue au bout de sa queue.',
 Parasaurolophus:'Le parasaurolophus avait une longue crête recourbée sur la tête.',
 Iguanodon:'L’iguanodon avait un bec et un pouce pointu.',
 Allosaurus:'L’allosaure avait deux petites crêtes au-dessus des yeux et des bras griffus.',
 Apatosaurus:'L’apatosaure avait un long cou robuste et quatre grandes pattes.'
};
export function fossilGuessFeedback(species,guess){
 if(species.name===guess)return 'Bravo ! Tu as reconnu '+species.label+' ! '+species.clue;
 return 'Attention, ce n’est pas le bon dinosaure. '+(rejectedTraits[guess]||'')+' Regarde le squelette que tu as assemblé : '+species.clue+' Essaie encore !';
}
const shuffle=(list,random)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function createFossilDeck(random=Math.random){
 let remaining=[],last=null;
 return ()=>{if(!remaining.length){remaining=shuffle(FOSSIL_SPECIES,random);if(remaining[0]===last)remaining.push(remaining.shift())}return last=remaining.shift()};
}
const nextSpecies=createFossilDeck();
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export function fossilRound(level,species=nextSpecies(),random=Math.random){
 level=Math.max(0,Math.min(MAX_FOSSIL_LEVEL,Math.trunc(level)||0));
 const groups=levels[level].map((bones,i)=>({id:i,bones,name:bones.map(j=>partNames[j]).join(' et ')}));
 const positions=shuffle(Array.from({length:16},(_,i)=>[80+(i%4)*160,56+Math.floor(i/4)*102]),random).slice(0,groups.length).map(([x,y])=>[x+Math.round((random()-.5)*24),y+Math.round((random()-.5)*18)]);
 return {level,species,groups,positions,order:shuffle(groups.map(g=>g.id),random),options:shuffle([species,...shuffle(FOSSIL_SPECIES.filter(s=>s!==species),random).slice(0,Math.min(5,2+Math.floor(level/2)))],random),found:[],placed:[],identified:false,errors:0,assistance:0};
}
export function fossilPhase(s){return s.identified?'done':s.found.length<s.groups.length?'dig':s.placed.length<s.groups.length?'assemble':'identify'}
export function fossilAction(s,a){
 const phase=fossilPhase(s),n=s.groups.length;
 if(phase==='done'||!a)return s;
 if(a.type==='dig'&&phase==='dig'&&Number.isInteger(a.index)&&a.index>=0&&a.index<n&&!s.found.includes(a.index))return {...s,found:[...s.found,a.index]};
 if(a.type==='place'&&phase==='assemble'&&Number.isInteger(a.part)&&a.part>=0&&a.part<n&&!s.placed.includes(a.part)&&Number.isInteger(a.slot)&&a.slot>=0&&a.slot<n&&!s.placed.includes(a.slot))return a.part===a.slot?{...s,placed:[...s.placed,a.part]}:{...s,errors:s.errors+1};
 if(a.type==='guess'&&phase==='identify'&&s.options.some(x=>x.name===a.name))return a.name===s.species.name?{...s,identified:true}:{...s,errors:s.errors+1};
 if(a.type==='help'&&['assemble','identify'].includes(phase))return {...s,assistance:s.assistance+1};
 return s;
}
export function fossilMetrics(s){const minimum=s.groups.length+1;return {minimum,moves:minimum+s.errors+s.assistance};}

// Draw individual bone groups in a shared 640 × 340 coordinate space.
// They are simplified educational reconstructions, not scans of actual specimens.
function primitive(points,width=8,closed=false){return {points,width,closed}}
function model(s){
 const {head:h,neck:n,back:b,hip:p,tail:t,front:f,hind:k}=s;
 const tailMid=mid(p,t,.48),neckMid=mid(h,n,.52),shoulder=mid(n,b,.35),jawY=h[1]+18;
 const parts=Array.from({length:15},()=>[]);
 const add=(i,points,w=8,closed=false)=>parts[i].push(primitive(points,w,closed));
 const bone=(i,a,b,w=8)=>{add(i,[a,b],w);for(const q of [a,b])add(i,[q,[q[0]+.1,q[1]+.1]],w+4)};
 const chain=(i,points,w=9)=>{for(let j=1;j<points.length;j++){const a=points[j-1],z=points[j];bone(i,a,z,w);const q=mid(a,z);add(i,[[q[0],q[1]-w*.6],[q[0],q[1]+w*.6]],w*.85)}};
 let skull;
 switch(s.skull){
 case 'horn':skull=[[-40,9],[-30,-17],[-12,-22],[5,-42],[28,-39],[44,-11],[32,23],[-22,25],[-41,14]];break;
 case 'rex':skull=[[-53,8],[-46,-24],[-6,-30],[35,-13],[38,14],[7,24],[-45,21]];break;
 case 'raptor':skull=[[-48,8],[-33,-12],[9,-22],[37,-3],[31,14],[-20,18],[-48,15]];break;
 case 'crest':skull=[[-33,8],[-24,-17],[0,-24],[33,-8],[27,19],[-20,24]];break;
 case 'armored':skull=[[-36,3],[-25,-19],[20,-25],[37,-6],[30,22],[-19,21]];break;
 case 'allo':skull=[[-45,7],[-34,-16],[-16,-24],[15,-24],[37,-5],[27,21],[-34,19]];break;
 case 'beak':skull=[[-38,8],[-25,-17],[15,-22],[35,-5],[24,18],[-27,22]];break;
 default:skull=[[-24,4],[-14,-13],[14,-14],[23,-2],[18,12],[-15,15]];
 }
 const onHead=pts=>pts.map(([x,y])=>[h[0]+x,h[1]+y]);
 add(0,onHead(skull),6,true);add(0,onHead([[-19,8],[14,9],[22,2]]),4);add(0,onHead([[8,-8],[13,-11],[18,-6],[13,-1],[8,-8]]),4,true);
 if(['rex','raptor','allo'].includes(s.skull))for(let i=0;i<6;i++)add(0,[[h[0]-36+i*7,jawY-10],[h[0]-33+i*7,jawY+1]],3);
 if(s.skull==='horn'){for(const line of [[[-29,-12],[-54,-29],[-35,-2]],[[2,-17],[-40,-51],[-10,-12]],[[15,-19],[-17,-57],[5,-16]]])add(0,onHead(line),5,true)}
 if(s.skull==='crest')add(0,onHead([[0,-22],[27,-51],[68,-49],[37,-35],[18,-18]]),7,true);
 if(s.skull==='allo'){add(0,onHead([[-14,-20],[-8,-37],[2,-22]]),5,true);add(0,onHead([[9,-21],[18,-35],[25,-18]]),5,true)}
 if(s.skull==='armored')add(0,onHead([[25,-15],[43,-28],[34,-3]]),6,true);
 const start=[h[0]+(s.skull==='horn'?35:20),h[1]+5];
 chain(1,[start,mid(start,n,.45),n],s.feature==='thickneck'?13:9);chain(9,[n,shoulder],s.feature==='thickneck'?13:9);
 chain(2,[shoulder,mid(shoulder,b),b],11);chain(10,[b,mid(b,p),p],11);
 for(let i=0;i<6;i++){const a=mid(shoulder,p,.12+i*.135);const depth=45+Math.sin((i+1)*Math.PI/7)*23;add(i<3?3:11,[a,[a[0]-12,a[1]+depth*.58],[a[0]+4,a[1]+depth],[a[0]+18,a[1]+depth*.75]],6)}
 const ribBridge=mid([shoulder[0]+10,shoulder[1]+46],[p[0]-15,p[1]+50]);add(3,[[shoulder[0]+10,shoulder[1]+46],ribBridge],5);add(11,[ribBridge,[p[0]-15,p[1]+50]],5);
 chain(4,[p,mid(p,tailMid),tailMid],10);chain(5,[tailMid,mid(tailMid,t,.35),mid(tailMid,t,.7),t],s.feature==='longtail'?5:7);
 if(s.feature==='club'){add(5,[[t[0]-13,t[1]-13],[t[0]+17,t[1]-18],[t[0]+26,t[1]+3],[t[0]+8,t[1]+17],[t[0]-14,t[1]+9]],9,true)}
 if(s.feature==='plates'){for(let i=0;i<5;i++){const a=mid(shoulder,p,.1+i*.19);add(i<3?2:10,[[a[0]-14,a[1]],[a[0]-8,a[1]-25],[a[0]+6,a[1]-48+(i%2)*9],[a[0]+20,a[1]-16],[a[0]+14,a[1]]],6,true)}for(let i=0;i<2;i++){const a=mid(tailMid,t,.62+i*.22);add(5,[a,[a[0]+13,a[1]-33]],5)}}
 if(s.feature==='club'){for(let i=0;i<6;i++){const a=mid(shoulder,p,.08+i*.17);add(i<3?2:10,[[a[0]-13,a[1]],[a[0],a[1]-17],[a[0]+13,a[1]]],6,true)}}
 const frontStart=[shoulder[0],shoulder[1]+10],frontKnee=[(frontStart[0]+f[0])/2+13,(frontStart[1]+f[1])/2];
 for(const shift of [15,0]){const a=[frontStart[0]+shift,frontStart[1]],z=[f[0]+shift,f[1]],m=[frontKnee[0]+shift,frontKnee[1]];bone(6,a,m,shift?6:9);bone(12,m,z,shift?5:7)}
 if(s.feature==='thumb')add(12,[[f[0],f[1]-5],[f[0]-22,f[1]-27]],5);
 const hindKnee=[k[0]-31,(p[1]+k[1])/2],hindStart=[p[0],p[1]+4],ankle=[k[0]+8,k[1]-16];
 for(const shift of [22,0]){const a=[hindStart[0]+shift,hindStart[1]],m=[hindKnee[0]+shift,hindKnee[1]],z=[ankle[0]+shift,ankle[1]];bone(7,a,m,shift?8:13);bone(13,m,z,shift?7:10)}
 for(const shift of [22,0]){const a=[ankle[0]+shift,ankle[1]];bone(shift?14:8,a,[k[0]+shift,k[1]+9],7);for(let i=0;i<3;i++)bone(shift?14:8,[k[0]+shift,k[1]+9],[k[0]+shift-24+i*7,k[1]+14+i*2],4)}
 if(s.feature==='claw')add(8,[[k[0]-18,k[1]+12],[k[0]-31,k[1]-8],[k[0]-38,k[1]+3]],5);
 // The center of every bone cluster is computed from its actual drawing.
 const anchors=parts.map(part=>{const [l,t,r,b]=edges(part);return [(l+r)/2,(t+b)/2]});
 return {parts,anchors};
}
function edges(primitives){const xs=[],ys=[];for(const {points,width} of primitives)for(const [x,y] of points){xs.push(x-width,x+width);ys.push(y-width,y+width)}return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
function paint(ctx,primitives,ghost=false){
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const {points,width,closed} of primitives){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(closed)ctx.closePath();
  ctx.strokeStyle=ghost?'#93714d':'#7e6345';ctx.lineWidth=width+2;ctx.stroke();
  if(closed){ctx.fillStyle=ghost?'#d8bd90':'#e4d3ae';ctx.fill()}
  ctx.strokeStyle=ghost?'#c5a676':'#f8e9c9';ctx.lineWidth=width;ctx.stroke();
 }
}
function drawSample(ctx,primitives,x,y,w,h){const [l,t,r,b]=edges(primitives),scale=Math.min(w/(r-l),h/(b-t));ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.translate(-(l+r)/2,-(t+b)/2);paint(ctx,primitives);ctx.restore()}
// Distinct hit targets, including on narrow phone screens. A line connects
// each separated marker to the actual anatomical location.
export function fossilMarkerLayout(anchors,width,height,diameter=38){
 const step=diameter+5,cols=Math.max(1,Math.floor(width/step)),rows=Math.max(1,Math.floor(height/step));
 const points=Array.from({length:cols*rows},(_,i)=>[(i%cols+.5)*640/cols,(Math.floor(i/cols)+.5)*340/rows]);
 if(points.length<anchors.length)return anchors.map(([x,y])=>[Math.max(28,Math.min(612,x)),Math.max(28,Math.min(312,y))]);
 const used=new Set();
 return anchors.map(([x,y])=>{let best=-1,dist=Infinity;for(let i=0;i<points.length;i++){if(used.has(i))continue;const [px,py]=points[i],d=Math.hypot((px-x)*width/640,(py-y)*height/340);if(d<dist){best=i;dist=d}}used.add(best);return points[best]});
}
function markerPosition(m,g){const [l,t,r,b]=edges(g.bones.flatMap(i=>m.parts[i]));return [(l+r)/2,(t+b)/2]}
export function fossilAnatomy(species){return model(species)}

export function mountFossils(root,{difficulty=0,finish,back,valid=()=>true,speak=()=>{},picture,roundFactory=fossilRound,decorate=()=>{}}){
 let level=Math.max(0,Math.min(MAX_FOSSIL_LEVEL,Math.trunc(difficulty)||0)),s,geometry,dead=false,sand=null,selected=null,drag=null,phase='',hint=-1,wrong=new Set();
 const alive=()=>!dead&&valid()&&root.isConnected;
 const node=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n};
 const button=(parent,text,fn)=>{const b=node('button',text,parent);b.type='button';b.onclick=()=>{if(alive()&&b.isConnected&&!b.disabled)fn()};return b};
 root.classList.add('tactile-experience','fossil-experience');root.dataset.workshop='fossils';
 node('h2','Fouilles de dinosaures').className='workshop-title';
 button(root,'Retour aux ateliers',back).className='workshop-back';
 const scene=node('div','',root);scene.className='activity-scene';scene.dataset.world='fossils';scene.setAttribute('aria-hidden','true');decorate(scene);
 const voice=button(root,'Écouter Rex',()=>say(lastSpeech||instructions()));voice.className='workshop-voice';
 const instruction=node('p','');instruction.className='workshop-hint';const msg=node('p','');msg.className='workshop-message';msg.setAttribute('aria-live','polite');
 const progress=node('div','');progress.className='activity-progress';const bar=node('progress','',progress);bar.setAttribute('aria-label','Progression de la mission');const count=node('span','',progress);
 const stage=node('div','');stage.className='workshop-stage';let board=null,canvas=null,tray=null,slots=[],pieces=[],markerCoords=[],markerObserver=null,lastSpeech='',lastPointerTap=0;
 const instructions=()=>({dig:'Frotte le sable avec ton doigt pour dégager tous les os.',assemble:'Replace les os sur le squelette. Touche une pièce puis sa place, ou fais-la glisser.',identify:'Observe le squelette. Quel dinosaure as-tu découvert ?',done:fossilGuessFeedback(s.species,s.species.name)})[fossilPhase(s)];
 const shapes=g=>g.bones.flatMap(i=>geometry.parts[i]);
 function updateProgress(){bar.max=s.groups.length*2+1;bar.value=s.found.length+s.placed.length+(s.identified?1:0);count.textContent=phase==='dig'?s.found.length+' / '+s.groups.length+' os dégagés':phase==='assemble'?s.placed.length+' / '+s.groups.length+' pièces assemblées':phase==='identify'?'Squelette reconstitué !':'Mission réussie !'}
 function say(t){if(alive()){lastSpeech=t;speak(t)}}
 function clearDragVisual(){
  stage.querySelectorAll('.fossil-target-hover').forEach(x=>x.classList.remove('fossil-target-hover'));
 }
 function releaseDrag(){
  if(!drag)return;
  const d=drag;drag=null;d.ghost?.remove();clearDragVisual();
  window.removeEventListener('pointermove',pointerMove,true);
  window.removeEventListener('pointerup',pointerUp,true);
  window.removeEventListener('pointercancel',pointerCancel,true);
  try{if(d.b.hasPointerCapture(d.id))d.b.releasePointerCapture(d.id)}catch{}
 }
 function targetAt(x,y){
  if(!board?.isConnected)return null;
  const rect=board.getBoundingClientRect();
  if(x<rect.left-12||x>rect.right+12||y<rect.top-12||y>rect.bottom+12)return null;
  // Direct pointer on a marker wins. Near either the marker or its bone,
  // choose the closest unplaced group, not whichever element overlaps it.
  const direct=document.elementFromPoint(x,y)?.closest('[data-fossil-slot]');
  if(direct&&board.contains(direct)&&!direct.disabled&&!direct.hidden)return direct;
  let best=null,dist=Infinity;
  for(const [i,b] of slots.entries()){
   if(b.disabled||b.hidden)continue;
   const r=b.getBoundingClientRect(),a=markerPosition(geometry,s.groups[i]);
   const d=Math.min(Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2),Math.hypot(x-(rect.left+a[0]*rect.width/640),y-(rect.top+a[1]*rect.height/340)));
   if(d<dist){dist=d;best=b}
  }
  return dist<=Math.max(28,rect.width*.055)?best:null;
 }
 function makeGhost(d){
  const g=document.createElement('div');g.className='fossil-drag-ghost';g.setAttribute('aria-hidden','true');
  thumbnail(g,s.groups[d.i]);document.body.append(g);d.ghost=g;
 }
 function pointerMove(e){
  const d=drag;if(!d||e.pointerId!==d.id||!alive())return;
  if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
  e.preventDefault();
  if(!d.moved){d.moved=true;selected=d.i;hint=-1;makeGhost(d);refreshBoard()}
  d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
  const hit=targetAt(e.clientX,e.clientY);
  slots.forEach(b=>b.classList.toggle('fossil-target-hover',b===hit));
 }
 function pointerUp(e){
  const d=drag;if(!d||e.pointerId!==d.id)return;
  const moved=d.moved||Math.hypot(e.clientX-d.x,e.clientY-d.y)>=6;
  const hit=moved?targetAt(e.clientX,e.clientY):null;
  e.preventDefault();lastPointerTap=performance.now();releaseDrag();
  if(!alive()||phase!=='assemble'||s.placed.includes(d.i))return;
  selected=d.i;hint=-1;
  if(hit&&!hit.disabled)change({type:'place',part:d.i,slot:Number(hit.dataset.fossilSlot)});
  else{if(moved)msg.textContent='Glisse l’os sur un emplacement du squelette.';refreshBoard()}
 }
 function pointerCancel(e){if(drag?.id===e.pointerId)releaseDrag()}
 function pointerDown(e,b,i){
  if(!alive()||b.disabled||drag||(e.pointerType==='mouse'&&e.button!==0))return;
  // Suppress native HTML dragging and touch scrolling. Pointer events cover
  // mouse, pen and Android touch with one identical path.
  e.preventDefault();drag={id:e.pointerId,b,i,x:e.clientX,y:e.clientY,moved:false,ghost:null};
  try{b.setPointerCapture(e.pointerId)}catch{}
  window.addEventListener('pointermove',pointerMove,{capture:true,passive:false});
  window.addEventListener('pointerup',pointerUp,{capture:true,passive:false});
  window.addEventListener('pointercancel',pointerCancel,true);
 }
 function change(a){
  if(!alive())return;const before=s,next=fossilAction(s,a);if(next===s)return;
  if(next.errors>before.errors){s=next;msg.textContent=a.type==='guess'?fossilGuessFeedback(s.species,a.name):'Essaie de placer cet os ailleurs.';if(a.type==='guess'){wrong.add(a.name);stage.querySelectorAll('[data-dino-answer]').forEach(b=>{if(wrong.has(b.dataset.dinoAnswer))b.disabled=true})}say(msg.textContent);return}
  if(next.identified){try{const result=finish('fossils',next.errors,next.assistance,fossilMetrics(next));if(Number.isInteger(result))level=Math.max(0,Math.min(MAX_FOSSIL_LEVEL,result))}catch(e){msg.textContent=e.message;return}}
  s=next;hint=-1;selected=null;msg.textContent=a.type==='dig'?'Un fossile découvert !':a.type==='place'?'Bien joué !':a.type==='guess'?'Bravo ! Tu as reconnu le dinosaure !':'';
  if(fossilPhase(s)!==phase){render();say(instructions())}else{updateProgress();if(phase==='assemble')refreshBoard()}
 }
 function fillCanvas(c,w,h){c.width=w;c.height=h;return c.getContext('2d')}
 function thumbnail(parent,g){const c=node('canvas','',parent);const ctx=fillCanvas(c,140,96);c.setAttribute('aria-hidden','true');drawSample(ctx,shapes(g),70,48,128,84)}
 function drawBoard(showAll=false){if(!canvas)return;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,640,340);
  for(const g of s.groups){if(showAll||s.placed.includes(g.id))continue;ctx.save();ctx.globalAlpha=s.level<2?.58:s.level<4?.27:.14;paint(ctx,shapes(g),true);ctx.restore()}
  for(const g of s.groups)if(showAll||s.placed.includes(g.id))paint(ctx,shapes(g));
  if(!showAll&&markerCoords.length){
   ctx.save();ctx.strokeStyle='#725537';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);
   for(const g of s.groups){if(s.placed.includes(g.id))continue;const a=markerPosition(geometry,g),m=markerCoords[g.id];if(!m)continue;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(m[0],m[1]);ctx.stroke()}
   ctx.restore();
  }
 }
 function layoutMarkers(){
  if(!board?.isConnected||!slots.length)return;
  const rect=board.getBoundingClientRect();if(!rect.width||!rect.height)return;
  markerCoords=fossilMarkerLayout(s.groups.map(g=>markerPosition(geometry,g)),rect.width,rect.height,38);
  for(const [i,b] of slots.entries()){const [x,y]=markerCoords[i];b.style.left=x/640*100+'%';b.style.top=y/340*100+'%'}
  drawBoard();
 }
 function refreshBoard(){drawBoard();pieces.forEach((b,i)=>{b.disabled=s.placed.includes(i);b.setAttribute('aria-pressed',String(selected===i));b.classList.toggle('piece-placed',b.disabled)});slots.forEach((b,i)=>{b.hidden=s.placed.includes(i);b.disabled=b.hidden;b.dataset.placed=String(b.hidden);b.classList.toggle('fossil-target-hint',hint===i)})}
 function buildBoard(parent,interactive){
  board=node('div','',parent);board.className='fossil-board';board.dataset.assembly='fossils';board.dataset.complete=String(!interactive);
  canvas=node('canvas','',board);fillCanvas(canvas,640,340);canvas.setAttribute('aria-label',interactive?'Squelette à compléter':'Squelette reconstitué');canvas.setAttribute('role','img');
  slots=[];markerCoords=[];
  if(interactive){
   for(const g of s.groups){const b=button(board,s.level===0?String(g.id+1):'＋',()=>{if(selected!==null)change({type:'place',part:selected,slot:g.id})});b.dataset.fossilSlot=String(g.id);b.dataset.slot=String(g.id);b.setAttribute('aria-label',s.level===0?g.name:'Emplacement '+(g.id+1));slots.push(b)}
   layoutMarkers();
   if(typeof ResizeObserver==='function'){markerObserver=new ResizeObserver(()=>layoutMarkers());markerObserver.observe(board)}
  }
  drawBoard(!interactive);
 }
 function assemble(){
  const wrap=node('section','',stage);wrap.className='fossil-assembly';tray=node('div','',wrap);tray.className='fossil-pieces';tray.setAttribute('aria-label','Os à replacer');pieces=[];
  for(const i of s.order){
   const g=s.groups[i],b=button(tray,'',()=>{selected=i;hint=-1;refreshBoard()});
   b.dataset.piece=String(i);b.setAttribute('aria-label',g.name);b.draggable=false;b.style.touchAction='none';b.ondragstart=e=>e.preventDefault();
   const click=b.onclick;b.onclick=e=>{if(e.detail!==0&&performance.now()-lastPointerTap<450)return;click(e)};
   thumbnail(b,g);if(s.level<2)node('span',g.name,b);
   b.onpointerdown=e=>pointerDown(e,b,i);b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)releaseDrag()};pieces[i]=b;
  }
  buildBoard(wrap,true);
  button(wrap,'Indice de Rex',()=>{const i=selected??s.order.find(i=>!s.placed.includes(i));if(i===undefined)return;change({type:'help'});selected=i;hint=i;msg.textContent='Cherche la place de : '+s.groups[i].name+'.';refreshBoard();say(msg.textContent)}).className='fossil-help';
  refreshBoard();
 }
 function portrait(parent,species){if(!picture)return;const img=node('img','',parent);img.alt='';img.hidden=true;Promise.resolve(picture(species.name)).then(src=>{if(!alive()||!img.isConnected)return;img.onload=()=>{if(alive()&&img.isConnected)img.hidden=false};img.src=src}).catch(()=>{})}
 function quiz(){
  buildBoard(stage,false);const options=node('div','',stage);options.className='fossil-options';
  for(const species of s.options){const b=button(options,'',()=>change({type:'guess',name:species.name}));b.dataset.dinoAnswer=species.name;portrait(b,species);node('span',species.label,b);b.disabled=wrong.has(species.name)}
  button(stage,'Indice de Rex',()=>{change({type:'help'});msg.textContent=s.species.clue;say(msg.textContent)});
 }
 function render(){
  releaseDrag();markerObserver?.disconnect();markerObserver=null;sand?.close();sand=null;stage.replaceChildren();phase=fossilPhase(s);root.dataset.fossilPhase=phase;instruction.textContent=instructions();updateProgress();
  if(phase==='dig'){
   const panel=node('section','',stage);panel.className='workshop-dig';
   sand=mountSand(panel,{positions:s.positions,draw:(ctx,i,x,y)=>drawSample(ctx,shapes(s.groups[i]),x,y,88,82),found:i=>s.found.includes(i),discover:i=>change({type:'dig',index:i}),valid:()=>alive()&&fossilPhase(s)==='dig'});
  }else if(phase==='assemble')assemble();
  else if(phase==='identify')quiz();
  else{buildBoard(stage,false);const reveal=node('div','',stage);reveal.className='fossil-reveal';portrait(reveal,s.species);node('h3',s.species.label,reveal);node('p',s.species.clue,reveal);button(stage,'Continuer',start).className='primary fossil-continue'}
 }
 function start(){s=roundFactory(level);geometry=model(s.species);selected=null;hint=-1;wrong.clear();msg.textContent='';render();say(instructions())}
 start();return ()=>{dead=true;releaseDrag();markerObserver?.disconnect();markerObserver=null;sand?.close();root.classList.remove('tactile-experience','fossil-experience');delete root.dataset.workshop;delete root.dataset.fossilPhase};
}
