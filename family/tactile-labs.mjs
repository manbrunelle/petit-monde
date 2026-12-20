import {CAR_PARTS,VEHICLES,repairCount,vehiclePartCanvas,vehicleOutlineCanvas,newGarageProfile,configuredVehicle} from './garage.mjs';
import {mountFossils} from './fossil-game.mjs';
import {museumPicture} from './dino-museum.mjs';
import {assemblyPosition,orbitFrames,ORBITS,PLANET_DIAMETERS,nearestDrop} from './assembly-layout.mjs';
import {speakRex,cancelLocalSpeech,speechErrorMessage} from './speech-local.mjs';
import {mountRoute,newMaze,MAX_MAZE_LEVEL} from './route-trace.mjs';
import {mountSand} from './sand-dig.mjs';
import {graphicsSession} from './graphics-binding.mjs';
import {mountScience} from './science-lab.mjs';
// Deterministic tactile activities. All drawings are schematic, not to scale.
export const TASKS={
 fossils:{title:'Fouille et reconstitue un dinosaure',kind:'dig',parts:['crâne','colonne','queue','patte avant','patte arrière'],buried:[2,7,10,16,22],hint:'Frotte le sable puis place les os dans le squelette.'},
 mechanic:{title:'Assemble la voiture miniature',kind:'assemble',parts:['carrosserie','roue avant','roue arrière','phare','volant'],hint:'Place les pièces sur leurs silhouettes. Une vraie voiture est réparée par un professionnel.'},
 space:{title:'Explore le système solaire',kind:'assemble',parts:['Mercure','Vénus','Terre','Mars','Jupiter','Saturne','Uranus','Neptune'],hint:'Place les planètes de la plus proche à la plus éloignée du Soleil.'},
 body:{title:'Reconstitue le corps humain',kind:'assemble',parts:['cerveau','poumons','cœur','estomac','intestins'],hint:'Replace les organes sur un schéma simplifié.'},
 geography:{title:'Le labyrinthe',kind:'route',parts:[],hint:'Guide Arthur jusqu’à l’école avec les quatre flèches.'},
 experiments:{title:'Mon laboratoire virtuel',kind:'experiment',parts:['Glace','Eau','Liège','Pierre','Vitre','Carton'],hint:'Manipule les objets virtuels pour observer trois phénomènes.'}
};
export function shuffledParts(n,random=Math.random,previous=null){const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(n>1&&a.every((v,i)=>v===i))a.push(a.shift());if(n>2&&previous?.length===n&&a.every((v,i)=>v===previous[i])){a.push(a.shift());if(a.every((v,i)=>v===i))a.push(a.shift())}return a}

export function newTask(id,variant=0){if(!Object.hasOwn(TASKS,id))throw Error('Atelier inconnu');return {id,dug:[],placed:[],observed:[],...(id==='mechanic'?{repairLevel:Math.max(0,Math.min(2,Math.trunc(variant)||0))}:{}),...(id==='geography'?{maze:newMaze(Math.max(0,Math.min(MAX_MAZE_LEVEL,Math.trunc(variant)||0)))}:{})}}
export function taskSpec(s){return s.id==='mechanic'?{...TASKS.mechanic,parts:CAR_PARTS.slice(0,repairCount(s.repairLevel)).map(p=>p[0])}:TASKS[s.id]}
export function taskDone(s){const t=taskSpec(s);return t.kind==='route'?s.maze.position===s.maze.goal:t.kind==='experiment'?s.observed.length===6:s.placed.length===t.parts.length}
export function actTask(s,a){
 const t=taskSpec(s);if(!t||taskDone(s)||!a)return s;
 if(a.type==='dig'&&t.kind==='dig'&&Number.isInteger(a.index)&&a.index>=0&&a.index<25&&!s.dug.includes(a.index))return {...s,dug:[...s.dug,a.index]};
 if(a.type==='place'&&['dig','assemble'].includes(t.kind)&&Number.isInteger(a.part)&&a.part>=0&&a.part<t.parts.length&&a.part===a.slot&&!s.placed.includes(a.part)&&(t.kind!=='dig'||s.dug.includes(t.buried[a.part])))return {...s,placed:[...s.placed,a.part]};
 if(a.type==='walk'&&t.kind==='route'){
  const {cells,position,moves}=s.maze;
  if(typeof a.direction!=='string'||!Object.hasOwn(cells[position],a.direction))return s;
  return {...s,maze:{...s.maze,position:cells[position][a.direction],moves:moves+1}};
 }
 if(a.type==='observe'&&t.kind==='experiment'&&Number.isInteger(a.index)&&a.index>=0&&a.index<6&&!s.observed.includes(a.index))return {...s,observed:[...s.observed,a.index]};
 return s
}
const experiments=['La glace se réchauffe et fond.','L’eau liquide prend la forme du récipient.','Le liège flotte.','La pierre coule généralement.','La vitre laisse passer la lumière.','Le carton opaque bloque la lumière.'];
const glyph={fossils:['💀','🦴','🦴','🦴','🦴'],mechanic:['🚙','⚫','⚫','💡','⭕'],space:['🟤','🟡','🌍','🔴','🟠','🪐','🔵','🔵'],body:['🧠','🫁','❤️','◒','➰']};
// Functional clues let a child reason about a piece, rather than memorise a label.
const CLUES=Object.freeze({
 fossils:['La tête contient le crâne.','La colonne relie la tête et la queue.','La queue prolonge le dos.','La patte avant est près de la tête.','La patte arrière est près de la queue.'],
 mechanic:CAR_PARTS.map(p=>p[1]),
 space:['Mercure est la plus proche du Soleil.','Vénus est la deuxième planète.','La Terre vient après Vénus.','Mars est la quatrième planète.','Jupiter, la plus grande, vient après Mars.','Saturne et ses anneaux viennent après Jupiter.','Uranus est la septième planète.','Neptune est la plus éloignée du Soleil.'],
 body:['Le cerveau se trouve dans la tête.','Les poumons sont dans la poitrine et servent à respirer.','Le cœur pompe le sang entre les poumons.','L’estomac reçoit les aliments sous la poitrine.','Les intestins occupent le bas de l’abdomen.']
});
export function pieceClue(id,index){return CLUES[id]?.[index]||''}
export function assemblyLabel(id,index,level){
 if(id==='mechanic')return level>=2?'?':CAR_PARTS[index][0];
 if(level>=2)return '?';if(id==='space')return String(index+1);
 if(level===0)return TASKS[id].parts[index];
 return ({fossils:['Tête','Dos','Arrière','Avant','Arrière-bas'],mechanic:['Centre','Avant-bas','Arrière-bas','Avant','Habitacle'],body:['Tête','Poitrine','Poitrine','Sous la poitrine','Abdomen']})[id]?.[index]||'?'
}
export function mountTask(root,{id,finish,back,onMazeLimit,onDrive,garage=newGarageProfile(),difficulty=0,valid=()=>true}){
 if(id==='fossils'){
  const graphics=graphicsSession();
  const stop=mountFossils(root,{difficulty,finish,back,valid,picture:museumPicture,speak:text=>speakRex(text,{valid:()=>valid()&&root.isConnected}),decorate:scene=>{graphics.attach(scene,'lab.heading.fossils');const rex=document.createElement('span');rex.className='workshop-rex';rex.textContent='🦖';scene.append(rex);graphics.attach(rex,'rex.neutral')}});
  return ()=>{stop();cancelLocalSpeech();graphics.close()};
 }

 let level=Math.max(0,Math.min(id==='geography'?MAX_MAZE_LEVEL:2,Math.trunc(difficulty)||0)),errors=0;const failures=new Map(),assistedParts=new Set();let hintPart=null;let s=newTask(id,level),selected=null,dead=false,t=taskSpec(s),order=shuffledParts(t.parts.length),vehicleIndex=Math.max(0,VEHICLES.findIndex(v=>v.id===garage.selected)),vehicle=configuredVehicle(garage,VEHICLES[vehicleIndex].id);const graphics=graphicsSession();root.classList.add('tactile-experience');root.dataset.workshop=id;
 const el=(tag,txt,p=root)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;p.append(n);return n};
 const btn=(p,txt,fn)=>{const b=el('button',txt,p);b.type='button';b.onclick=()=>{if(!dead&&valid()&&b.isConnected)fn()};return b};
 let rex=null,voiceButton=null;
 const instruction=()=>id==='geography'?(taskDone(s)?'Bravo, tu as trouvé l’école !':t.hint+' Tu peux faire demi-tour dans une impasse.'):pieceClue(id,hintPart??selected) || t.hint;
 let speechToken=0;
 const speak=(text,reaction)=>{if(dead||!valid())return;const token=++speechToken,live=()=>!dead&&valid()&&root.isConnected&&token===speechToken;
  const status=(state,reason)=>{if(!live()||!voiceButton)return;voiceButton.dataset.audioStatus=state;voiceButton.title=reason?speechErrorMessage(reason):'';voiceButton.setAttribute('aria-label','Écouter Rex'+(reason?' · '+voiceButton.title:state==='waiting'?' · initialisation de la voix locale':''))};
  const end=()=>{if(live()&&rex)rex.dataset.speaking='false'};
  end();status('requested');const started=speakRex(text,{valid:live,reaction,onReactionStart:()=>{if(live()&&rex)rex.dataset.speaking='true'},onReactionEnd:end,onWait:()=>status('waiting'),onStart:()=>{if(!live())return;if(rex)rex.dataset.speaking='true';status('speaking')},onEnd:()=>{end();status('ready')},onCancel:()=>{end();status('idle')},onError:reason=>{end();status('error',reason)}});if(!started&&voiceButton?.dataset.audioStatus!=='error')status('error','no-local-voice')
 };

 const heading=el('h2',t.title),nav=btn(root,'Retour aux ateliers',back);heading.className='workshop-title';nav.className='workshop-back';const scene=el('section');scene.className='activity-scene';scene.dataset.world=id;scene.setAttribute('aria-hidden','true');el('span',({fossils:'🦴',mechanic:'🔧',space:'🚀',body:'🫀',geography:'🌍',experiments:'🧪'})[id],scene).className='scene-fallback';graphics.attach(scene,'lab.heading.'+id);el('p',t.hint).className='workshop-hint';rex=el('span','🦖',scene);rex.className='workshop-rex';rex.setAttribute('aria-hidden','true');graphics.attach(rex,'rex.neutral');if(id==='fossils'){const visitor=el('span','🦕',scene);visitor.className='workshop-dinosaur';visitor.setAttribute('aria-hidden','true');graphics.attach(visitor,'collection.card.trex');graphics.attachAnimation(visitor,'animation.03-dinos.dino-marche').then(ok=>{if(ok&&visitor.isConnected)visitor.classList.add('sprite-ready')})}voiceButton=btn(root,'Écouter Rex',()=>speak(instruction()));voiceButton.className='workshop-voice';const msg=el('p','');msg.className='workshop-message';msg.setAttribute('aria-live','polite');const progressBox=el('div');progressBox.className='activity-progress';const progressBar=el('progress',undefined,progressBox);progressBar.setAttribute('aria-label','Progression de l’atelier');const progressText=el('span','',progressBox);const stage=el('div');stage.className='workshop-stage';let done=false,sand=null,dig=null,drag=null,route=null,routeUI=null,assembly=null,phase='dig'; const sciencePanel=id==='experiments'?el('section',undefined,root):null;if(sciencePanel)sciencePanel.className='workshop-science';let stopScience=()=>{};function resetScience(){stopScience();if(!sciencePanel)return;sciencePanel.replaceChildren();stopScience=mountScience(sciencePanel,{difficulty:level,onObservation:i=>{if(!s.observed.includes(i))update({type:'observe',index:i})},onSpeaking:active=>{if(rex)rex.dataset.speaking=String(active)}})}resetScience();
 function update(a){if(dead||!valid()||done)return;const previous=s,next=actTask(s,a);if(next===s){errors++;if(a.type==='walk'){msg.textContent='Passage bloqué. Essaie une autre flèche.';return}if(a.type==='place'&&Number.isInteger(a.part)){const n=(failures.get(a.part)||0)+1;failures.set(a.part,n);if(n>=2){showHint(a.part);return}}msg.textContent='Essaie un autre emplacement.';speak(msg.textContent,'think');refreshAssembly();return}if(a.type==='place'){failures.delete(a.part);if(hintPart===a.part)hintPart=null}if(a.type==='walk'){
  const m=next.maze;
  // A return from a dead end is a recovery, not another mistake.
  if(m.distances[m.position]>m.distances[s.maze.position])errors++;
  if(!m.limitRecorded&&m.moves>2*m.minimum&&onMazeLimit){
   try{level=onMazeLimit(m);m.limitRecorded=true}
   catch(e){msg.textContent=e.message;return}
  }
 }
 s=next;msg.textContent=a.type==='walk'?'':a.type==='dig'?'Un fossile découvert !':a.type==='place'?'Bien joué ! '+t.parts[a.part]+' à sa place.'+(id==='mechanic'?' '+pieceClue(id,a.part):''):'Bien joué !';if(id==='fossils'&&t.buried.every(i=>s.dug.includes(i)))phase='assemble';if(taskDone(s)){try{const nextLevel=s.maze?finish(id,errors,assistedParts.size,s.maze):finish(id,errors,assistedParts.size);if(Number.isInteger(nextLevel))level=Math.max(0,Math.min(id==='geography'?MAX_MAZE_LEVEL:2,nextLevel));done=true;msg.textContent='Atelier terminé !';if(a.type!=='observe')speak(id==='mechanic'?'Bravo ! Ta '+vehicle.name.toLowerCase()+' est assemblée. Tu peux maintenant la conduire sur la piste.':'Bravo ! Tu as terminé cet atelier.','joy');graphics.attachAnimation(rex,'animation.00-commun.rex-bravo-boucle',{once:true}).then(ok=>{if(ok&&rex.isConnected&&done)rex.classList.add('sprite-ready')})}catch(e){s=previous;msg.textContent=e.message;render();return}}if(!done&&a.type!=='observe'&&a.type!=='walk')speak(id==='geography'?instruction():msg.textContent,a.type==='dig'?'joy':undefined);render()}
 function cancelDrag(){for(const x of stage.querySelectorAll('[data-hover]'))delete x.dataset.hover;if(!drag)return;const d=drag;drag=null;d.ghost?.remove();try{if(d.button.hasPointerCapture(d.pointer))d.button.releasePointerCapture(d.pointer)}catch{}}
 function dropTarget(x,y){const slots=[...stage.querySelectorAll('[data-slot]')].filter(b=>!b.disabled&&b.getClientRects().length);const hit=nearestDrop({x,y},slots.map(b=>{const r=b.getBoundingClientRect();return {b,left:r.left,right:r.right,top:r.top,bottom:r.bottom}}));return hit?.b||null}
 function bindPiece(b,i){
  b.style.touchAction='none';b.dataset.piece=String(i);
  b.onpointerdown=e=>{if(dead||!valid()||b.disabled||!b.isConnected||e.pointerType==='mouse'||e.button!==0||drag)return;drag={button:b,part:i,pointer:e.pointerId,x:e.clientX,y:e.clientY,ghost:null};try{b.setPointerCapture(e.pointerId)}catch{}};
  b.onpointermove=e=>{const d=drag;if(!d||d.button!==b||d.pointer!==e.pointerId||dead||!valid())return;if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){const g=b.cloneNode(true);[...b.querySelectorAll('canvas')].forEach((c,j)=>g.querySelectorAll('canvas')[j]?.getContext('2d').drawImage(c,0,0));g.removeAttribute('id');g.removeAttribute('data-piece');g.setAttribute('aria-hidden','true');g.tabIndex=-1;g.disabled=true;g.style.cssText='position:fixed;z-index:10000;pointer-events:none;opacity:.92;width:100px;background:white;border:2px solid #aa8555;border-radius:12px;transform:translate(-50%,-50%);';document.body.append(g);d.ghost=g}if(d.ghost){e.preventDefault();d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';const hit=dropTarget(e.clientX,e.clientY);for(const slot of stage.querySelectorAll('[data-slot]')){if(slot===hit)slot.dataset.hover='true';else delete slot.dataset.hover}}};
  b.onpointerup=e=>{const d=drag;if(!d||d.button!==b||d.pointer!==e.pointerId)return;const moved=!!d.ghost,hit=moved?dropTarget(e.clientX,e.clientY):null;cancelDrag();if(!moved||dead||!valid())return;e.preventDefault();selected=null;if(hit)update({type:'place',part:i,slot:Number(hit.dataset.slot)});else{msg.textContent='Dépose la pièce sur son emplacement.';refreshAssembly()}};
  b.onpointercancel=b.onlostpointercapture=()=>{if(drag?.button===b)cancelDrag()};
 }
 const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function stopAssembly(){if(!assembly)return;for(const a of assembly.animations)a.cancel();assembly.wrap.remove();assembly=null}
 function animateAssembly(){
  if(!assembly||!done||reduced())return;
  for(const a of assembly.animations)a.cancel();assembly.animations=[];
  const anim=(node,frames,options)=>assembly.animations.push(node.animate(frames,options));
  const transform='translate(-50%,-50%)';
  if(id==='space'){for(const [i,b] of assembly.slots.entries())anim(b,orbitFrames(i),{duration:4500+i*2100,iterations:Infinity});return}
  if(id==='mechanic'){
   for(const i of [1,2])anim(assembly.slots[i],[{transform:transform+' rotate(0deg)'},{transform:transform+' rotate(360deg)'}],{duration:1400,iterations:3});
   anim(assembly.board,[{transform:'translateX(0)'},{transform:'translateX(8px)'},{transform:'translateX(-8px)'},{transform:'translateX(0)'}],{duration:1800,iterations:3});
  }
  if(id==='fossils'){
   for(const i of [2,3,4]){const b=assembly.slots[i];b.style.transformOrigin=i===2?'12% 50%':'50% 12%';anim(b,[{transform:transform+' rotate(-8deg)'},{transform:transform+' rotate(8deg)'},{transform:transform+' rotate(0deg)'}],{duration:900,iterations:3,direction:'alternate'})}
  }
  if(id==='body'){anim(assembly.slots[2],[{transform:transform+' scale(1)'},{transform:transform+' scale(1.13)'},{transform:transform+' scale(1)'}],{duration:760,iterations:3});anim(assembly.slots[1],[{transform:transform+' scale(1)'},{transform:transform+' scale(1.09)'},{transform:transform+' scale(1)'}],{duration:2300,iterations:3})}
 }
 function showHint(part){
  if(done||!Number.isInteger(part)||!pieceClue(id,part)||s.placed.includes(part))return;
  hintPart=part;assistedParts.add(part);msg.textContent=pieceClue(id,part);voiceButton.dataset.instruction=instruction();speak(msg.textContent,'think');refreshAssembly()
 }
 function buildAssembly(){
  const wrap=el('section',undefined,stage);wrap.className='workshop-assembly';
  const tray=el('div',undefined,wrap);tray.className='workshop-tray';tray.setAttribute('aria-label','Pièces à placer');
  const pieces=new Map();
  for(const i of order){const b=btn(tray,'',()=>{selected=i;if(hintPart!==i)hintPart=null;refreshAssembly()});b.dataset.piece=String(i);b.setAttribute('aria-label',t.parts[i]);const icon=el('span',glyph[id][i],b);icon.className='piece-icon';icon.setAttribute('aria-hidden','true');el('span',t.parts[i],b).className='piece-name';if(id==='mechanic'){icon.hidden=true;b.prepend(vehiclePartCanvas(i,vehicle,t.parts.length))}else graphics.attach(b,'tactile.'+id+'.part.'+i);bindPiece(b,i);b.ondragstart=e=>{if(b.disabled)return e.preventDefault();selected=i;e.dataTransfer.setData('text/plain',String(i))};b.ondragend=()=>{selected=null;refreshAssembly()};pieces.set(i,b)}
  const board=el('div',undefined,wrap);board.className='assembly-grid workshop-board';board.dataset.assembly=id;board.dataset.complete='false';if(id==='mechanic')board.addEventListener('click',e=>{if(!e.isTrusted||selected===null||!e.detail)return;const hit=dropTarget(e.clientX,e.clientY);if(!hit)return;e.stopPropagation();const part=selected;selected=null;update({type:'place',part,slot:Number(hit.dataset.slot)})},true);
  const support=el('div',undefined,board);support.className='assembly-support';support.setAttribute('aria-hidden','true');
  if(id==='mechanic'){support.classList.add('garage-support');support.append(vehicleOutlineCanvas(vehicle,t.parts.length))}
  else if(id==='body'){support.classList.add('anatomical-outline');support.style.clipPath='polygon(35% 0%,65% 0%,78% 16%,68% 23%,95% 35%,100% 65%,80% 65%,70% 43%,70% 70%,80% 100%,53% 100%,50% 77%,47% 100%,20% 100%,30% 70%,30% 43%,20% 65%,0 65%,5% 35%,32% 23%,22% 16%)';graphics.attach(support,'tactile.scene.body').then(ok=>{if(ok&&support.isConnected)support.style.clipPath='none'})}
  else if(id==='space'){
   support.classList.add('orbit-support');const sun=el('span','☀️',support);sun.className='orbit-sun';
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('orbit-rings');support.prepend(svg);
   for(const r of ORBITS){const ring=document.createElementNS(svg.namespaceURI,'ellipse');for(const [k,v] of Object.entries({cx:50,cy:50,rx:r.rx,ry:r.ry,fill:'none',stroke:'#9baac7','stroke-opacity':'.65','stroke-width':'.26'}))ring.setAttribute(k,v);svg.append(ring)}
  }else graphics.attach(support,'tactile.scene.'+id);
  if(['fossils','space','body'].includes(id)){
   const decor=el('div',undefined,board);decor.className='assembly-landscape';decor.setAttribute('aria-hidden','true');graphics.attach(decor,'lab.heading.'+id)
  }
  const slots=t.parts.map((name,i)=>{
   const b=btn(board,'',()=>{if(selected!==null){const p=selected;selected=null;update({type:'place',part:p,slot:i})}});b.dataset.slot=String(i);b.dataset.placed='false';if(id==='mechanic'){b.style.zIndex=String(i+2);b.style.setProperty('--car-layer',String(i+1))}
   const pos=assemblyPosition(id,i);b.style.left=pos.x+'%';b.style.top=pos.y+'%';b.style.setProperty('--piece-w',pos.w+'%');b.style.setProperty('--piece-h',pos.h+'%');if(id==='space')b.style.setProperty('--planet-size',PLANET_DIAMETERS[i]+'px');
   const label=el('span',assemblyLabel(id,i,level),b);label.className='slot-label';
   b.setAttribute('aria-label','Emplacement : '+(level>=2&&id!=='space'?'zone '+(i+1):id==='space'?'orbite '+(i+1):name));b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const p=selected;selected=null;if(p!==null)update({type:'place',part:p,slot:i})};
   return b
  });
  const control=el('div',undefined,wrap);control.className='workshop-assembly-controls';const help=btn(control,'Indice de Rex',()=>{const p=selected??[...pieces].find(([i,b])=>!b.disabled&&!s.placed.includes(i))?.[0];showHint(p)});help.className='workshop-help';const replay=btn(control,'Rejouer',resetRound);replay.hidden=true;const animate=btn(control,'Observer encore',animateAssembly);animate.hidden=true;const drive=id==='mechanic'&&onDrive?btn(control,'Essayer sur la piste',()=>onDrive(vehicle.id)):null;if(drive)drive.hidden=true;
  assembly={wrap,tray,pieces,board,slots,help,replay,animate,drive,animations:[],completed:false};
 }
 function resetRound(){
  stopAssembly();routeUI?.close();routeUI=null;route?.remove();route=null;s=newTask(id,level);t=taskSpec(s);if(id==='mechanic'){vehicleIndex=(vehicleIndex+1)%VEHICLES.length;vehicle=configuredVehicle(garage,VEHICLES[vehicleIndex].id)}msg.textContent='';errors=0;failures.clear();assistedParts.clear();hintPart=null;graphics.attachAnimation(rex,null);rex.classList.remove('sprite-ready');order=shuffledParts(t.parts.length,Math.random,order);done=false;phase='dig';delete scene.dataset.completed;scene.querySelector('.scene-reward')?.remove();selected=null;resetScience();render();speak(id==='geography'?instruction():t.hint)
 }
 function refreshAssembly(){
  if(!assembly)return;const {wrap,tray,pieces,board,slots,help,replay,animate,drive}=assembly;voiceButton.dataset.instruction=instruction();
  wrap.hidden=id==='fossils'&&phase==='dig'&&!done;tray.hidden=done;board.dataset.complete=String(done);
  for(const [i,b] of pieces){b.disabled=s.placed.includes(i)||id==='fossils'&&!s.dug.includes(t.buried[i]);b.draggable=!b.disabled;b.setAttribute('aria-pressed',String(selected===i));b.classList.toggle('piece-placed',s.placed.includes(i))}
  slots.forEach((b,i)=>{const placed=s.placed.includes(i);b.disabled=placed;b.dataset.placed=String(placed);if(!placed&&hintPart===i)b.dataset.hint='true';else delete b.dataset.hint;if(placed&&!b.dataset.installed){b.dataset.installed='true';b.replaceChildren();const span=el('span',glyph[id][i],b);span.className='assembly-fallback';span.setAttribute('aria-hidden','true');b.setAttribute('aria-label','Pièce placée : '+t.parts[i]);if(id==='mechanic'){span.hidden=true;b.append(vehiclePartCanvas(i,vehicle,t.parts.length))}else graphics.attach(b,'tactile.'+id+'.part.'+i);if(!reduced()&&typeof b.animate==='function'){const pulse=b.animate([{scale:'.78'},{scale:'1.08',offset:.65},{scale:'1'}],{duration:320,easing:'ease-out'});assembly.animations.push(pulse)}}});
  help.hidden=done;help.disabled=![...pieces.values()].some(b=>!b.disabled);replay.hidden=!done;if(drive)drive.hidden=!done;animate.hidden=!done||reduced();if(done){const back=wrap.querySelector('.dig-back');if(back)back.hidden=true;if(!assembly.completed){assembly.completed=true;animateAssembly()}}
 }
 function render(){
  voiceButton.dataset.instruction=instruction();cancelDrag();progressBox.hidden=t.kind==='route';
  if(!progressBox.hidden){
   const total=t.kind==='experiment'?6:t.parts.length;
   const count=t.kind==='experiment'?s.observed.length:s.placed.length;
   progressBar.max=total;progressBar.value=count;
   progressText.textContent=count+' / '+total+(t.kind==='experiment'?' observations':' pièces assemblées');
  }
  for(const child of [...stage.children])if(child!==sand&&child!==route&&child!==assembly?.wrap)child.remove();
  if(done){scene.dataset.completed='true';if(!scene.querySelector('.scene-reward')){const reward=el('span','⭐',scene);reward.className='scene-reward';reward.style.cssText='position:absolute;right:8%;top:12%;font-size:clamp(28px,6vw,64px);z-index:2;pointer-events:none';scene.style.position='relative';if(!reduced()&&typeof reward.animate==='function')reward.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.2)'},{opacity:1,transform:'scale(1)'}],{duration:450,easing:'ease-out'})}if(t.kind==='route'){routeUI.refresh(s.maze);btn(routeUI.controls,'Continuer',resetRound).className='primary';return}else{routeUI?.close();routeUI=null;route?.remove();route=null}dig?.close();dig=null;sand?.remove();sand=null;if(!['dig','assemble'].includes(t.kind)){btn(stage,'Rejouer',resetRound);return}}
  if(t.kind==='dig'&&!done){
   if(!sand){sand=el('section',undefined,stage);sand.className='workshop-dig';dig=mountSand(sand,{graphics,valid:()=>!dead&&valid()&&!done&&phase==='dig',found:i=>s.dug.includes(t.buried[i]),discover:i=>update({type:'dig',index:t.buried[i]})});const switchTo=btn(sand,'Assembler les os dégagés',()=>{phase='assemble';render()});switchTo.className='dig-switch'}
   sand.hidden=phase!=='dig';sand.querySelector('.dig-switch').disabled=s.dug.length===0;dig.refresh()
  }
  if(['dig','assemble'].includes(t.kind)){if(!assembly)buildAssembly();if(id==='fossils'&&!done){let backTo=assembly.wrap.querySelector('.dig-back');if(!backTo){backTo=btn(assembly.wrap,'Retour à la fouille',()=>{phase='dig';render()});backTo.className='dig-back'}backTo.hidden=phase==='dig'||t.buried.every(i=>s.dug.includes(i))}refreshAssembly();return}
 if(t.kind==='route'){
  if(!route){
   route=el('section',undefined,stage);
   routeUI=mountRoute(route,{maze:s.maze,graphics,move:direction=>update({type:'walk',direction}),valid:()=>!dead&&valid()&&!done});
  }else routeUI.refresh(s.maze);
 }
 if(t.kind==='experiment'){const box=el('div',undefined,stage);box.className='science-observations';t.parts.forEach((name,i)=>{const item=el('span',(s.observed.includes(i)?'✓ ':'○ ')+name,box);item.dataset.observed=String(s.observed.includes(i));if(s.observed.includes(i))item.title=experiments[i]})}
 }
 render();speak(id==='geography'?instruction():t.hint);return ()=>{dead=true;cancelLocalSpeech();root.classList.remove('tactile-experience');delete root.dataset.workshop;cancelDrag();routeUI?.close();dig?.close();stopAssembly();stopScience();graphics.close()}
}


