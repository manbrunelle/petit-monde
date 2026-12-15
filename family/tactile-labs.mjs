import {graphicsSession} from './graphics-binding.mjs';
import {mountScience} from './science-lab.mjs';
// Deterministic tactile activities. All drawings are schematic, not to scale.
export const TASKS={
 fossils:{title:'Fouille et reconstitue un dinosaure',kind:'dig',parts:['crâne','colonne','queue','patte avant','patte arrière'],buried:[2,7,10,16,22],hint:'Frotte le sable puis place les os dans le squelette.'},
 mechanic:{title:'Assemble la voiture miniature',kind:'assemble',parts:['carrosserie','roue avant','roue arrière','phare','volant'],hint:'Place les pièces sur leurs silhouettes. Une vraie voiture est réparée par un professionnel.'},
 space:{title:'Explore le système solaire',kind:'assemble',parts:['Mercure','Vénus','Terre','Mars','Jupiter','Saturne','Uranus','Neptune'],hint:'Place les planètes de la plus proche à la plus éloignée du Soleil.'},
 body:{title:'Reconstitue le corps humain',kind:'assemble',parts:['cerveau','poumons','cœur','estomac','intestins'],hint:'Replace les organes sur un schéma simplifié.'},
 geography:{title:'Trace le chemin sur la carte',kind:'route',parts:['Maison','Forêt','Pont','École'],path:[0,1,6,7,12,13,18],hint:'Suis les cases du chemin de la maison à l’école.'},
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
 let s=newTask(id),selected=null,dead=false,painting=false;const t=TASKS[id],graphics=graphicsSession();
 const el=(tag,txt,p=root)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;p.append(n);return n};
 const btn=(p,txt,fn)=>{const b=el('button',txt,p);b.type='button';b.onclick=()=>{if(!dead&&valid())fn()};return b};
 const heading=el('h2',t.title),nav=btn(root,'Retour aux ateliers',back);el('p',t.hint);const msg=el('p','');msg.setAttribute('aria-live','polite');const stage=el('div');let done=false,sand=null; if(id==='experiments')mountScience(el('section',undefined,root));
 function update(a){if(dead||!valid()||done)return;const next=actTask(s,a);if(next===s){msg.textContent='Essaie un autre emplacement.';return}s=next;msg.textContent='Bien joué !';if(taskDone(s)){try{finish(id);done=true;msg.textContent='Atelier terminé !'}catch(e){s={...s,...(a.type==='place'?{placed:s.placed.filter(i=>i!==a.part)}:a.type==='walk'?{path:s.path.slice(0,-1)}:{observed:s.observed.filter(i=>i!==a.index)})};msg.textContent=e.message;render();return}}render()}
 function render(){for(const child of [...stage.children])if(child!==sand)child.remove();if(done){sand?.remove();sand=null;btn(stage,'Rejouer',()=>{s=newTask(id);done=false;selected=null;render()});return}
 if(t.kind==='dig'){if(!sand){sand=el('div',undefined,stage);sand.className='touch-grid';sand.style.touchAction='none';for(let i=0;i<25;i++){const b=btn(sand,'🟨',()=>{if(!s.dug.includes(i))update({type:'dig',index:i})});b.dataset.dig=i}}for(let i=0;i<25;i++){const b=sand.children[i],found=s.dug.includes(i);b.textContent=found?(t.buried.includes(i)?'🦴':'·'):'🟨';b.setAttribute('aria-label','Sable case '+(i+1)+(found?' dégagée':''));graphics.attach(b,'tactile.fossils.'+(found?t.buried.includes(i)?'found':'cleared':'sand'))}sand.onpointerdown=e=>{if(e.target.dataset.dig!==undefined){painting=true;sand.setPointerCapture?.(e.pointerId);update({type:'dig',index:Number(e.target.dataset.dig)})}};sand.onpointermove=e=>{if(!painting||!e.buttons&&e.pointerType==='mouse')return;const b=document.elementFromPoint(e.clientX,e.clientY);if(b?.dataset.dig!==undefined&&!s.dug.includes(Number(b.dataset.dig)))update({type:'dig',index:Number(b.dataset.dig)})};sand.onpointerup=sand.onpointercancel=()=>{painting=false}}
 if(['dig','assemble'].includes(t.kind)){const parts=el('div',undefined,stage);parts.className='row';t.parts.forEach((name,i)=>{const b=btn(parts,glyph[id][i]+' '+name,()=>{selected=i;render()});b.disabled=s.placed.includes(i)||t.kind==='dig'&&!s.dug.includes(t.buried[i]);b.setAttribute('aria-pressed',String(selected===i));graphics.attach(b,'tactile.'+id+'.part.'+i);b.draggable=!b.disabled;b.ondragstart=e=>{selected=i;e.dataTransfer.setData('text/plain',String(i))}});
 const slots=el('div',undefined,stage);slots.className='assembly-grid';if(id==='space')el('p','☀️ Soleil →',slots);t.parts.forEach((name,i)=>{const b=btn(slots,s.placed.includes(i)?glyph[id][i]+' '+name:'□ '+(id==='space'?'Orbite '+(i+1):name),()=>{if(selected!==null){const p=selected;selected=null;update({type:'place',part:p,slot:i})}});b.disabled=s.placed.includes(i);if(s.placed.includes(i))graphics.attach(b,'tactile.'+id+'.part.'+i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(selected!==null)update({type:'place',part:selected,slot:i})}})}
 if(t.kind==='route'){const grid=el('div',undefined,stage);grid.className='touch-grid';for(let i=0;i<25;i++){const b=btn(grid,s.path.includes(i)?'👣':i===18?'🏫':t.path.includes(i)?'🟩':'🌳',()=>update({type:'walk',index:i}));b.setAttribute('aria-label','Case '+(i+1));graphics.attach(b,'tactile.geography.'+(i===18?'school':t.path.includes(i)?'path':'forest'))}}
 if(t.kind==='experiment'){const box=el('div',undefined,stage);box.className='assembly-grid';t.parts.forEach((name,i)=>{const b=btn(box,name,()=>update({type:'observe',index:i}));b.disabled=s.observed.includes(i);graphics.attach(b,'tactile.experiments.part.'+i);if(s.observed.includes(i)){const result=el('div',undefined,box);result.className='lesson-demo';el('p',['🧊 → 💧','💧 → 🥛','🟫〰️','〰️\n🪨','☀️ → ▫️ → 💡','☀️ → ▪️ → 🌑'][i],result);el('p',experiments[i],result)}})}
 }
 const up=()=>{painting=false};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);render();return ()=>{dead=true;graphics.close();window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)}
}
