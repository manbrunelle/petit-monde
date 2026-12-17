import {graphicsSession} from './graphics-binding.mjs';
import {startAdventure,validateAdventure,answerAdventure,adventureCard,collectAdventure} from './adventures.mjs';
import {WORLDS} from './collection.mjs';
import {createDirectLink} from './direct-link.mjs';
import {mountQR} from './qr-ui.mjs';
// Private, supervised one-host protocol, no names or personal data on the wire.
export function createAdventureHost(world,{save=()=>{},initial=null}={}){
 let state=initial?validateAdventure(initial):startAdventure(world);if(state.world!==world)throw Error('Parcours incompatible');
 return {state:()=>({...state}),answer(role,index,revision){const n=answerAdventure(state,role,index,revision);if(!n)return false;save(n);state=n;return true}}
}
export function receiveAdventure(previous,wire){
 const n=validateAdventure(wire);if(previous&&(n.world!==previous.world||n.revision<previous.revision))throw Error('État obsolète');return n
}
export function mountCoop(root,{load,save,authorize,profile,loadCheckpoint=()=>null,saveCheckpoint=()=>{},commitHost=null,valid=()=>true}){
 const graphics=graphicsSession();let dead=false,link=null,host=null,state=null,role=null,qrStop=()=>{},busy=false,ready=false,pending=null;
 const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 const status=el('p','Un adulte confirme chaque appareil. Aucune découverte publique.'),setup=el('div'),board=el('div');setup.className='pairing-panel';board.className='coop-play-board';el('h2','Connexion des appareils',setup);
 const btn=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=async()=>{if(dead||!valid()||busy)return;busy=true;try{await fn()}catch(e){if(!dead)status.textContent=e.message}finally{busy=false}};return b};
 const persist=s=>{if(!valid()||dead)throw Error('Profil indisponible');const next=collectAdventure(load(),s);if(profile==='older'&&commitHost)commitHost(next,s);else{save(next);if(profile==='older')saveCheckpoint(s)}};
 const world=el('select',undefined,setup);for(const [k,v] of Object.entries(WORLDS)){const o=el('option',v,world);o.value=k}
 const codes=el('details',undefined,setup);el('summary','Codes de connexion (avec un adulte)',codes);const input=el('textarea',undefined,codes),output=el('textarea',undefined,codes);input.placeholder='Code reçu';output.readOnly=true;output.placeholder='Code à transmettre';
 const verification=el('p','',setup);
 function publish(){if(role===0&&ready){state=host.state();render();link.send({type:'adventure-state',state})}}
 function render(){board.replaceChildren();if(pending){el('p','Sauvegarde locale interrompue. Reprends-la avant de répondre.',board);btn(board,'Réessayer la sauvegarde',()=>{persist(pending);state=pending;pending=null;render();if(ready)link.send({type:'adventure-request'})});return}if(!ready||!state){el('p','En attente du jumelage.',board);return}if(state.done){el('h2','Aventure terminée ensemble !',board);return}const c=adventureCard(state);graphics.attach(el('h2',c.icon+' '+c.name,board),'collection.card.'+c.id);el('p','Étape '+(state.index+1)+' · '+(state.turn===0?'Grand frère':'Petite sœur'),board);el('p',state.turn===0?c.a:c.j,board);if(role!==state.turn){el('p','Attends le tour de ton partenaire.',board);return}
 btn(board,'Un indice',()=>{status.textContent=role===0?c.fact:'Observe le symbole : '+c.icon});const revision=state.revision;(role===0?c.options:c.junior).forEach((v,i)=>btn(board,v,()=>{if(!ready||pending||!state||revision!==state.revision)return;if(role===0){if(!host.answer(0,i,revision)){status.textContent='Essaie encore';return}publish()}else link.send({type:'adventure-answer',index:i,revision})}));
 }
 function fresh(r){const previousLink=link;link=null;previousLink?.close();ready=false;role=r;state=null;pending=null;const l=createDirectLink({onState:s=>{if(dead||!valid()||link!==l)return;verification.textContent=s.code?'Comparer les codes : '+s.code:'';const was=ready;ready=s.ready;if(ready&&!was){if(role===0&&host)publish();else if(role===1)l.send({type:'adventure-request'})}if(!ready||role===1)render()},onMessage:m=>{if(dead||link!==l||!valid()||!ready||!m)return;try{if(role===0&&m.type==='adventure-request'){publish()}else if(role===0&&m.type==='adventure-answer'){if(host.answer(1,m.index,m.revision))publish();else{publish();l.send({type:'adventure-retry'})}}else if(role===1&&m.type==='adventure-state'){const n=receiveAdventure(pending||state,m.state);try{persist(n)}catch(e){pending=n;render();throw e}pending=null;state=n;render()}else if(role===1&&m.type==='adventure-retry')status.textContent='Essaie encore'}catch(e){status.textContent=e.message}}});link=l;return l}
 if(profile==='older')btn(setup,'Créer une aventure (grand frère)',async()=>{if(!await authorize()||dead||!valid())return;const w=world.value;const previous=loadCheckpoint();if(previous&&!previous.done&&!confirm('Commencer un nouveau parcours à la place du parcours en cours ?'))return;host=createAdventureHost(w,{save:persist});persist(host.state());const l=fresh(0);const code=await l.makeOffer();if(!dead&&valid()&&link===l)output.value=code});
 if(profile==='younger')btn(setup,'Rejoindre (petite sœur)',async()=>{if(!await authorize()||dead||!valid())return;const l=fresh(1);const code=await l.acceptOffer(input.value);if(!dead&&valid()&&link===l)output.value=code});
 if(profile==='older')btn(setup,'Reprendre une aventure sauvegardée',async()=>{if(!await authorize()||dead||!valid())return;const initial=loadCheckpoint();if(!initial)throw Error('Aucun parcours sauvegardé');host=createAdventureHost(initial.world,{initial,save:persist});const l=fresh(0);const code=await l.makeOffer();if(!dead&&valid()&&link===l)output.value=code});
 if(profile==='older')btn(setup,'Lire la réponse',async()=>{if(!link||role!==0)throw Error('Invitation absente');await link.acceptAnswer(input.value)});
 btn(setup,'Les codes sont identiques',async()=>{const l=link;if(!l||!await authorize()||dead||!valid()||link!==l)return;l.approve()});
 qrStop=mountQR(setup,{output,input,notice:status});render();
 const hide=()=>{if(document.hidden){const l=link;link=null;l?.close();ready=false;output.value='';input.value='';verification.textContent='';render();status.textContent='Aventure interrompue. Reprends le parcours puis confirme un nouveau jumelage.'}};document.addEventListener('visibilitychange',hide);
 return ()=>{dead=true;graphics.close();document.removeEventListener('visibilitychange',hide);qrStop();link?.close()}
}
