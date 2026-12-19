import {graphicsSession} from './graphics-binding.mjs';
import {speakLocal,cancelLocalSpeech} from './speech-local.mjs';
import {CARDS,WORLDS,earn} from './collection.mjs';
export const newHome=()=>({schema:1,theme:'forest',rooms:{dinos:[],vehicles:[]}});
export const THEMES={forest:'Forêt',sea:'Bord de mer',space:'Espace'};
export const FURNITURE={dinos:['Vitrine','Table de fouilles','Panneau','Statue'],vehicles:['Pont élévateur','Établi','Panneau','Parking']};
export function validateHome(h){
 if(h?.schema!==1||!Object.hasOwn(THEMES,h.theme)||!h.rooms||Object.keys(h.rooms).length!==2)throw Error('Maison invalide');
 for(const k of ['dinos','vehicles'])if(!Array.isArray(h.rooms[k])||new Set(h.rooms[k]).size!==h.rooms[k].length||h.rooms[k].some(x=>!Number.isInteger(x)||x<0||x>=FURNITURE[k].length))throw Error('Salle invalide');
 return h
}
export function place(h,world,index,collection){
 validateHome(h);if(!Object.hasOwn(FURNITURE,world)||!Number.isInteger(index)||index<0||index>=4)throw Error('Objet inconnu');
 const count=CARDS.filter(c=>c.world===world&&collection.solo.includes(c.id)).length;if(index>=count)throw Error('Découvre encore un objet de cet univers');
 const old=h.rooms[world];return validateHome({...h,rooms:{...h.rooms,[world]:old.includes(index)?old.filter(x=>x!==index):[...old,index]}})
}
export function mountHome(root,{load,save,collection,valid=()=>true}){
 const graphics=graphicsSession();let dead=false,h=load()||newHome();
 const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 function button(p,t,fn){const b=el('button',t,p);b.onclick=()=>{if(dead||!valid())return;try{fn()}catch(e){el('p',e.message)}};return b}
 function render(){root.replaceChildren();el('h2','Mon village explorateur');el('p','Personnalise ton décor et expose les découvertes. Aucun achat ni hasard.');
 const themes=el('div');for(const [k,v] of Object.entries(THEMES))button(themes,v,()=>{const n=validateHome({...h,theme:k});save(n);h=n;render()});
 const scene=el('div',({forest:'🌳 🏠 🌲',sea:'🌊 🏠 ⛵',space:'🌙 🏠 ⭐'})[h.theme]);scene.className='school-visual';graphics.attach(scene,'explorer.theme.'+h.theme);
 for(const world of ['dinos','vehicles']){const box=el('section');box.className='game-tile';el('h3',WORLDS[world],box);const c=collection();const cards=CARDS.filter(x=>x.world===world&&c.solo.includes(x.id));el('p',cards.length+' découvertes exposables',box);el('p',cards.map(x=>x.icon).join(' '),box);
 FURNITURE[world].forEach((item,i)=>{const b=button(box,(h.rooms[world].includes(i)?'✓ Retirer : ':'Installer : ')+item,()=>{const n=place(h,world,i,collection());save(n);h=n;render()});b.disabled=i>=cards.length;graphics.attach(b,'explorer.furniture.'+world+'.'+i)})}
 }
 render();return ()=>{dead=true;graphics.close()}
}
export const ROUTES={dinos:['tri','fossil','diplo','trex','egg'],vehicles:['fire','train','dig','ambulance','excavator'],fishing:['oct','boat','fish','lighthouse'],animals:['dog','frog','bee','turtle'],science:['ice','magnet','seed','rainbow']};
export function startAdventure(world){if(!Object.hasOwn(ROUTES,world))throw Error('Aventure inconnue');return {schema:1,world,index:0,turn:0,revision:0,done:false}}
export function validateAdventure(s){const base=startAdventure(s?.world),n=ROUTES[base.world].length;if(s.schema!==1||!Number.isInteger(s.index)||s.index<0||s.index>n||![0,1].includes(s.turn)||s.revision!==s.index*2+s.turn||s.done!==(s.index===n)||s.done&&s.turn!==0)throw Error('Aventure invalide');return {schema:1,world:s.world,index:s.index,turn:s.turn,revision:s.revision,done:s.done}}
export function adventureCard(s){validateAdventure(s);return s.done?null:CARDS.find(c=>c.id===ROUTES[s.world][s.index])}
export function answerAdventure(s,role,index,revision){s=validateAdventure(s);if(s.done||role!==s.turn||revision!==s.revision||!Number.isInteger(index)||index<0||index>2)return null;const c=adventureCard(s);if(index!==(role===0?c.answer:c.janswer))return null;if(role===0)return {...s,turn:1,revision:s.revision+1};const next=s.index+1;return {...s,index:next,turn:0,revision:s.revision+1,done:next===ROUTES[s.world].length}}
export function collectAdventure(collection,s){s=validateAdventure(s);return ROUTES[s.world].slice(0,s.index).reduce((a,id)=>earn(a,id,true),collection)}

// Shared visual turn indicator. Names are local UI only, never sent to a peer.
export function adventureScene(root,state,graphics,names={}){
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const strip=el('div');strip.className='adventure-turns';strip.setAttribute('aria-label','Tours des deux enfants');
 for(const [role,id,fallback] of [[0,'older','Grand frère'],[1,'younger','Petite sœur']]){const card=el('div',undefined,strip);card.className='adventure-child';card.dataset.turn=String(!state.done&&role===state.turn);graphics.attach(el('span',role===0?'🧒':'👧',card),'village.avatar.'+id);el('strong',names[id]||fallback,card);if(card.dataset.turn==='true')el('span','À toi !',card).className='adventure-active'}
 const progress=el('progress');progress.max=ROUTES[state.world].length;progress.value=state.index;progress.setAttribute('aria-label','Découvertes réalisées ensemble');
 return strip
}
// Shared screen: the two children alternate, with a separate checkpoint from network games.
export function mountLocalAdventure(root,{load,save,checkpoint=()=>null,commit,valid=()=>true,names={}}){const graphics=graphicsSession();let dead=false,state=checkpoint(),view='menu';const live=()=>!dead&&valid();const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};const btn=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=()=>{if(!live())return;try{fn()}catch(e){el('p',e.message)}};return b};function clear(){cancelLocalSpeech();root.replaceChildren()}function say(t){const revision=state?.revision;speakLocal(t,{valid:()=>live()&&view==='play'&&state?.revision===revision&&root.isConnected})}function persist(next){if(!live())throw Error('Profil indisponible');const collection=collectAdventure(load(),next);if(commit)commit(collection,next);else save(collection,next);state=next}function menu(){view='menu';clear();el('h2','Aventure à deux sur le même écran');el('p','Chacun son tour : une question pour le grand frère, puis une pour la petite sœur.');if(state&&!state.done)btn(root,'Reprendre le parcours',play);for(const [world] of Object.entries(ROUTES))btn(root,WORLDS[world],()=>{if(state&&!state.done&&!confirm('Remplacer le parcours en cours sur cet écran ?'))return;persist(startAdventure(world));play()})}function play(){view='play';clear();btn(root,'Retour aux parcours',menu);if(!state||state.done){el('h2','Bravo, aventure terminée ensemble !');if(state)el('p',ROUTES[state.world].length+' découvertes partagées.');return}const c=adventureCard(state),junior=state.turn===1;adventureScene(root,state,graphics,names);graphics.attach(el('h2',c.icon+' '+c.name),'collection.card.'+c.id);el('p','Étape '+(state.index+1)+' / '+ROUTES[state.world].length+' · À '+(junior?names.younger||'la petite sœur':names.older||'le grand frère'));const prompt=junior?c.j:c.a;el('p',prompt);btn(root,'Écouter la consigne',()=>say(prompt));say(prompt);const out=el('p','');out.setAttribute('aria-live','polite');btn(root,'Un indice',()=>{out.textContent=junior?c.icon:c.fact});const revision=state.revision,role=state.turn;for(const [i,t] of (junior?c.junior:c.options).entries())btn(root,t,()=>{if(view!=='play'||state.revision!==revision)return;const next=answerAdventure(state,role,i,revision);if(!next){out.textContent='Essaie encore.';return}persist(next);play()})}menu();return ()=>{dead=true;cancelLocalSpeech();graphics.close()}}

