import {mountRoute} from './route-trace.mjs';
import {mountSand} from './sand-dig.mjs';
import {graphicsSession} from './graphics-binding.mjs';
import {mountScience} from './science-lab.mjs';
// Deterministic tactile activities. All drawings are schematic, not to scale.
export const TASKS={
 fossils:{title:'Fouille et reconstitue un dinosaure',kind:'dig',parts:['crâne','colonne','queue','patte avant','patte arrière'],buried:[2,7,10,16,22],hint:'Frotte le sable puis place les os dans le squelette.'},
 mechanic:{title:'Assemble la voiture miniature',kind:'assemble',parts:['carrosserie','roue avant','roue arrière','phare','volant'],hint:'Place les pièces sur leurs silhouettes. Une vraie voiture est réparée par un professionnel.'},
 space:{title:'Explore le système solaire',kind:'assemble',parts:['Mercure','Vénus','Terre','Mars','Jupiter','Saturne','Uranus','Neptune'],hint:'Place les planètes de la plus proche à la plus éloignée du Soleil.'},
 body:{title:'Reconstitue le corps humain',kind:'assemble',parts:['cerveau','poumons','cœur','estomac','intestins'],hint:'Replace les organes sur un schéma simplifié.'},
 geography:{title:'Trace le chemin sur la carte',kind:'route',parts:['Maison','Forêt','Pont','École'],path:[0,1,6,7,12,13,18],hint:'Suis le chemin avec ton doigt, de la maison à l’école.'},
 experiments:{title:'Mon laboratoire virtuel',kind:'experiment',parts:['Glace','Eau','Liège','Pierre','Vitre','Carton'],hint:'Manipule les objets virtuels pour observer trois phénomènes.'}
};
export function newTask(id){if(!Object.hasOwn(TASKS,id))throw Error('Atelier inconnu');return {id,dug:[],placed:[],path:[0],observed:[]}}
export function taskDone(s){const t=TASKS[s.id];return t.kind==='route'?s.path.length===t.path.length:t.kind==='experiment'?s.observed.length===6:s.placed.length===t.parts.length}
export function actTask(s,a){
 const t=TASKS[s.id];if(!t||taskDone(s)||!a)return s;
 if(a.type==='dig'&&t.kind==='dig'&&Number.isInteger(a.index)&&a.index>=0&&a.index<25&&!s.dug.includes(a.index))return {...s,dug:[...s.dug,a.index]};
 if(a.type==='place'&&['dig','assemble'].includes(t.kind)&&Number.isInteger(a.part)&&a.part>=0&&a.part<t.parts.length&&a.part===a.slot&&!s.placed.includes(a.part)&&(t.kind!=='dig'||s.dug.includes(t.buried[a.part])))return {...s,placed:[...s.placed,a.part]};
 if(a.type==='walk'&&t.kind==='route'&&a.index===t.path[s.path.length])return {...s,path:[...s.path,a.index]};
 if(a.type==='observe'&&t.kind==='experiment'&&Number.isInteger(a.index)&&a.index>=0&&a.index<6&&!s.observed.includes(a.index))return {...s,observed:[...s.observed,a.index]};
 return s
}
const experiments=['La glace se réchauffe et fond.','L’eau liquide prend la forme du récipient.','Le liège flotte.','La pierre coule généralement.','La vitre laisse passer la lumière.','Le carton opaque bloque la lumière.'];
const glyph={fossils:['💀','🦴','🦴','🦴','🦴'],mechanic:['🚙','⚫','⚫','💡','⭕'],space:['🟤','🟡','🌍','🔴','🟠','🪐','🔵','🔵'],body:['🧠','🫁','❤️','◒','➰']};
export function mountTask(root,{id,finish,back,valid=()=>true}){
 let s=newTask(id),selected=null,dead=false;const t=TASKS[id],graphics=graphicsSession();root.classList.add('tactile-experience');
 const el=(tag,txt,p=root)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;p.append(n);return n};
 const btn=(p,txt,fn)=>{const b=el('button',txt,p);b.type='button';b.onclick=()=>{if(!dead&&valid()&&b.isConnected)fn()};return b};
 const heading=el('h2',t.title),nav=btn(root,'Retour aux ateliers',back);const scene=el('section');scene.className='activity-scene';scene.dataset.world=id;scene.setAttribute('aria-hidden','true');el('span',({fossils:'🦴',mechanic:'🔧',space:'🚀',body:'🫀',geography:'🌍',experiments:'🧪'})[id],scene).className='scene-fallback';graphics.attach(scene,'lab.heading.'+id);if(['fossils','mechanic','body','space'].includes(id))graphics.attach(heading,'tactile.scene.'+id);el('p',t.hint);const msg=el('p','');msg.setAttribute('aria-live','polite');const stage=el('div');let done=false,sand=null,dig=null,drag=null,route=null,routeUI=null; const stopScience=id==='experiments'?mountScience(el('section',undefined,root)):()=>{};
 function update(a){if(dead||!valid()||done)return;const next=actTask(s,a);if(next===s){msg.textContent='Essaie un autre emplacement.';return}s=next;msg.textContent=a.type==='dig'?'Un fossile découvert !':'Bien joué !';if(taskDone(s)){try{finish(id);done=true;msg.textContent='Atelier terminé !'}catch(e){s={...s,...(a.type==='place'?{placed:s.placed.filter(i=>i!==a.part)}:a.type==='walk'?{path:s.path.slice(0,-1)}:{observed:s.observed.filter(i=>i!==a.index)})};msg.textContent=e.message;render();return}}render()}
 function cancelDrag(){if(!drag)return;const d=drag;drag=null;d.ghost?.remove();try{if(d.button.hasPointerCapture(d.pointer))d.button.releasePointerCapture(d.pointer)}catch{}}
 function bindPiece(b,i){
  b.style.touchAction='none';b.dataset.piece=String(i);
  b.onpointerdown=e=>{if(dead||!valid()||b.disabled||!b.isConnected||e.pointerType==='mouse'||e.button!==0||drag)return;drag={button:b,part:i,pointer:e.pointerId,x:e.clientX,y:e.clientY,ghost:null};try{b.setPointerCapture(e.pointerId)}catch{}};
  b.onpointermove=e=>{const d=drag;if(!d||d.button!==b||d.pointer!==e.pointerId||dead||!valid())return;if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){const g=b.cloneNode(true);g.removeAttribute('id');g.setAttribute('aria-hidden','true');g.tabIndex=-1;g.disabled=true;g.style.cssText='position:fixed;z-index:10000;pointer-events:none;opacity:.92;max-width:160px;background:white;border:2px solid #aa8555;border-radius:12px;transform:translate(-50%,-50%);';document.body.append(g);d.ghost=g}if(d.ghost){e.preventDefault();d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}};
  b.onpointerup=e=>{const d=drag;if(!d||d.button!==b||d.pointer!==e.pointerId)return;const moved=!!d.ghost;cancelDrag();if(!moved||dead||!valid())return;e.preventDefault();const slot=[...stage.querySelectorAll('[data-slot]')].find(x=>{const r=x.getBoundingClientRect();return !x.disabled&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});selected=null;if(slot)update({type:'place',part:i,slot:Number(slot.dataset.slot)});else{msg.textContent='Dépose la pièce sur son emplacement.';render()}};
  b.onpointercancel=b.onlostpointercapture=()=>{if(drag?.button===b)cancelDrag()};
 }
 function render(){cancelDrag();for(const child of [...stage.children])if(child!==sand&&child!==route)child.remove();if(done){routeUI?.close();routeUI=null;route?.remove();route=null;dig?.close();dig=null;sand?.remove();sand=null;btn(stage,'Rejouer',()=>{s=newTask(id);done=false;selected=null;render()});return}
 if(t.kind==='dig'){if(!sand){sand=el('section',undefined,stage);dig=mountSand(sand,{graphics,valid:()=>!dead&&valid()&&!done,found:i=>s.dug.includes(t.buried[i]),discover:i=>update({type:'dig',index:t.buried[i]})})}}
 if(['dig','assemble'].includes(t.kind)){const parts=el('div',undefined,stage);parts.className='row';t.parts.forEach((name,i)=>{const b=btn(parts,glyph[id][i]+' '+name,()=>{selected=i;render()});b.disabled=s.placed.includes(i)||t.kind==='dig'&&!s.dug.includes(t.buried[i]);b.setAttribute('aria-pressed',String(selected===i));graphics.attach(b,'tactile.'+id+'.part.'+i);bindPiece(b,i);b.draggable=!b.disabled;b.ondragstart=e=>{selected=i;e.dataTransfer.setData('text/plain',String(i))}});
 const slots=el('div',undefined,stage);slots.className='assembly-grid';if(id==='space')el('p','☀️ Soleil →',slots);t.parts.forEach((name,i)=>{const b=btn(slots,s.placed.includes(i)?glyph[id][i]+' '+name:'□ '+(id==='space'?'Orbite '+(i+1):name),()=>{if(selected!==null){const p=selected;selected=null;update({type:'place',part:p,slot:i})}});b.dataset.slot=String(i);b.disabled=s.placed.includes(i);b.setAttribute('aria-label',(s.placed.includes(i)?'Pièce placée : ':'Emplacement : ')+name);if(s.placed.includes(i))graphics.attach(b,'tactile.'+id+'.part.'+i);else if(id==='space'||id==='body'||id==='mechanic')graphics.attach(b,'tactile.'+id+'.target.'+i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(selected!==null)update({type:'place',part:selected,slot:i})}})}
 if(t.kind==='route'){if(!route){route=el('section',undefined,stage);routeUI=mountRoute(route,{path:t.path,progress:()=>s.path.length,advance:index=>update({type:'walk',index}),graphics,valid:()=>!dead&&valid()&&!done})}else routeUI.refresh()}
 if(t.kind==='experiment'){const box=el('div',undefined,stage);box.className='assembly-grid';t.parts.forEach((name,i)=>{const b=btn(box,name,()=>update({type:'observe',index:i}));b.disabled=s.observed.includes(i);graphics.attach(b,'tactile.experiments.part.'+i);if(s.observed.includes(i)){const result=el('div',undefined,box);result.className='lesson-demo';el('p',['🧊 → 💧','💧 → 🥛','🟫〰️','〰️\n🪨','☀️ → ▫️ → 💡','☀️ → ▪️ → 🌑'][i],result);el('p',experiments[i],result)}})}
 }
 render();return ()=>{dead=true;root.classList.remove('tactile-experience');cancelDrag();routeUI?.close();dig?.close();stopScience();graphics.close()}
}
