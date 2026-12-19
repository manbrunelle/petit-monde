import {graphicsSession} from './graphics-binding.mjs';
import {startAdventure,validateAdventure,answerAdventure,adventureCard,collectAdventure,adventureScene,ROUTES} from './adventures.mjs';
import {WORLDS} from './collection.mjs';
import {createDirectLink} from './direct-link.mjs';
import {mountQR} from './qr-ui.mjs';
import {speakLocal,cancelLocalSpeech} from './speech-local.mjs';
// Private, supervised one-host protocol, no names or personal data on the wire.
export function createAdventureHost(world,{save=()=>{},initial=null}={}){
 let state=initial?validateAdventure(initial):startAdventure(world);if(state.world!==world)throw Error('Parcours incompatible');
 function submit(role,index,revision){if(state.done||role!==state.turn||revision!==state.revision)return 'stale';const n=answerAdventure(state,role,index,revision);if(!n)return 'wrong';save(n);state=n;return 'accepted'}
 return {state:()=>({...state}),submit,answer(role,index,revision){return submit(role,index,revision)==='accepted'}}
}
export function receiveAdventure(previous,wire){
 const n=validateAdventure(wire);if(previous&&(n.world!==previous.world||n.revision<previous.revision))throw Error('État obsolète');return n
}
export function mountCoop(root,{load,save,authorize,profile,loadCheckpoint=()=>null,saveCheckpoint=()=>{},commitHost=null,names={},valid=()=>true}){
 const graphics=graphicsSession();let dead=false,link=null,host=null,state=null,role=null,qrStop=()=>{},busy=false,ready=false,pending=null,pendingAnswer=null,answerTimer=null,lastSpoken=null;
 const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 const status=el('p','Un adulte confirme chaque appareil. Aucune découverte publique.'),setup=el('div'),board=el('div');setup.className='pairing-panel';board.className='coop-play-board';el('h2','Connexion des appareils',setup);
 const btn=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=async()=>{if(dead||!valid()||busy)return;busy=true;try{await fn()}catch(e){if(!dead)status.textContent=e.message}finally{busy=false}};return b};
 const persist=s=>{if(!valid()||dead)throw Error('Profil indisponible');const next=collectAdventure(load(),s);if(profile==='older'&&commitHost)commitHost(next,s);else{save(next);if(profile==='older')saveCheckpoint(s)}};
 const world=el('select',undefined,setup);for(const [k,v] of Object.entries(WORLDS)){const o=el('option',v,world);o.value=k}
 const codes=el('details',undefined,setup);el('summary','Codes de connexion (avec un adulte)',codes);const input=el('textarea',undefined,codes),output=el('textarea',undefined,codes);input.placeholder='Code reçu';output.readOnly=true;output.placeholder='Code à transmettre';
 const verification=el('p','',setup);verification.setAttribute('role','status');const connection=el('p','Pas encore connecté',setup);connection.setAttribute('role','status');connection.dataset.coopConnection='idle';const checkpointInfo=el('p','',setup);checkpointInfo.dataset.coopCheckpoint='';let resumeButton=null;
 function showCheckpoint(){if(profile!=='older')return;const c=loadCheckpoint();checkpointInfo.textContent=c?(c.done?'Parcours sauvegardé · terminé':'Parcours sauvegardé · '+WORLDS[c.world]+' · étape '+(c.index+1)+' / '+ROUTES[c.world].length):'Aucun parcours sauvegardé';if(resumeButton)resumeButton.disabled=!c}
 function connectionState(kind,message){connection.dataset.coopConnection=kind;connection.textContent=message}
 function clearAnswerWait(){clearTimeout(answerTimer);answerTimer=null;pendingAnswer=null}
 function speakTurn(prompt,revision){speakLocal(prompt,{valid:()=>!dead&&valid()&&ready&&state?.revision===revision&&root.isConnected})}
 function publish(){if(role===0&&ready){state=host.state();showCheckpoint();render();link.send({type:'adventure-state',state})}}
 function render(){
  board.replaceChildren();
  if(pending){cancelLocalSpeech();el('p','Sauvegarde locale interrompue. Reprends-la avant de répondre.',board);btn(board,'Réessayer la sauvegarde',()=>{persist(pending);state=pending;pending=null;render();if(ready)link.send({type:'adventure-request'})});return}
  if(!ready||!state){cancelLocalSpeech();el('p',state?'Parcours conservé · il faut rétablir la connexion.':'En attente du jumelage.',board);return}
  adventureScene(board,state,graphics,names);
  if(state.done){cancelLocalSpeech();el('h2','Aventure terminée ensemble !',board);el('p',ROUTES[state.world].length+' découvertes partagées.',board);return}
  const c=adventureCard(state),revision=state.revision,prompt=state.turn===0?c.a:c.j;
  graphics.attach(el('h2',c.icon+' '+c.name,board),'collection.card.'+c.id);el('p','Étape '+(state.index+1)+' / '+ROUTES[state.world].length,board);el('p',prompt,board);
  if(role!==state.turn){cancelLocalSpeech();el('p','Attends le tour de ton partenaire.',board);return}
  btn(board,'Écouter la consigne',()=>speakTurn(prompt,revision));
  if(lastSpoken!==revision){lastSpoken=revision;speakTurn(prompt,revision)}
  btn(board,'Un indice',()=>{status.textContent=role===0?c.fact:'Observe le symbole : '+c.icon});
  const answers=el('div',undefined,board);answers.className='coop-answers';
  for(const [i,v] of (role===0?c.options:c.junior).entries()){
   const b=btn(answers,v,()=>{if(!ready||pending||pendingAnswer!==null||!state||revision!==state.revision)return;
    if(role===0){const result=host.submit(0,i,revision);if(result==='wrong'){status.textContent='Essaie encore';return}publish()}
    else{pendingAnswer=revision;try{link.send({type:'adventure-answer',index:i,revision})}catch(e){clearAnswerWait();throw e}render();
     answerTimer=setTimeout(()=>{if(dead||!valid()||pendingAnswer!==revision)return;clearAnswerWait();status.textContent='Réponse en attente. Vérification du parcours…';if(ready)try{link.send({type:'adventure-request'})}catch{}render()},3000)}
   });b.dataset.answer=String(i);b.disabled=pendingAnswer!==null
  }
  if(pendingAnswer!==null)el('p','Envoi de la réponse…',board).setAttribute('role','status')
 }
 function fresh(r){
  if(pending)throw Error('Réessaye d’abord la sauvegarde en attente.');const previousLink=link;link=null;previousLink?.close();ready=false;role=r;state=null;clearAnswerWait();lastSpoken=null;output.value='';input.value='';verification.textContent='';codes.open=true;connectionState('pairing','Nouveau jumelage · confirmation parentale requise.');
  const l=createDirectLink({onState:s=>{if(dead||!valid()||link!==l)return;verification.textContent=s.code?'Comparer les codes : '+s.code:'';const was=ready;ready=s.ready;
   if(ready&&!was){if(role===0&&host)publish();else if(role===1)l.send({type:'adventure-request'})}
   if(!ready){clearAnswerWait();lastSpoken=null;const lost=['disconnected','failed','closed'].includes(s.transport)||s.channel==='closed';connectionState(lost?'interrupted':'pairing',lost?'Connexion interrompue. Le parcours est sauvegardé : créez un nouveau jumelage.':'Jumelage en cours · comparez les codes sur les deux appareils.')}else connectionState('connected','Appareils jumelés · vous pouvez jouer.');if(was!==ready||!ready)render()
  },onMessage:m=>{if(dead||link!==l||!valid()||!ready||!m)return;try{
   if(role===0&&m.type==='adventure-request')publish();
   else if(role===0&&m.type==='adventure-answer'){const result=host.submit(1,m.index,m.revision);publish();if(result==='wrong')l.send({type:'adventure-retry',revision:m.revision})}
   else if(role===1&&m.type==='adventure-state'){const n=receiveAdventure(pending||state,m.state);if(pendingAnswer!==null&&n.revision>pendingAnswer)clearAnswerWait();if(!pending&&state?.revision===n.revision)return;
    try{persist(n)}catch(e){pending=n;render();throw e}pending=null;state=n;render()}
   else if(role===1&&m.type==='adventure-retry'&&pendingAnswer!==null&&state?.revision===pendingAnswer&&(m.revision===undefined||m.revision===pendingAnswer)){clearAnswerWait();status.textContent='Essaie encore';render()}
  }catch(e){status.textContent=e.message}}});link=l;return l
 }
 if(profile==='older')btn(setup,'Créer une aventure (grand frère)',async()=>{if(!await authorize()||dead||!valid())return;if(pending)throw Error('Réessaye d’abord la sauvegarde en attente.');const w=world.value;const previous=loadCheckpoint();if(previous&&!previous.done&&!confirm('Commencer un nouveau parcours à la place du parcours en cours ?'))return;host=createAdventureHost(w,{save:persist});persist(host.state());showCheckpoint();const l=fresh(0);const code=await l.makeOffer();if(!dead&&valid()&&link===l)output.value=code});
 if(profile==='younger')btn(setup,'Rejoindre (petite sœur)',async()=>{if(!await authorize()||dead||!valid())return;const offer=input.value;const l=fresh(1);const code=await l.acceptOffer(offer);if(!dead&&valid()&&link===l)output.value=code});
 if(profile==='older')resumeButton=btn(setup,'Reprendre une aventure sauvegardée',async()=>{if(!await authorize()||dead||!valid())return;const initial=loadCheckpoint();if(!initial)throw Error('Aucun parcours sauvegardé');host=createAdventureHost(initial.world,{initial,save:persist});const l=fresh(0);const code=await l.makeOffer();if(!dead&&valid()&&link===l)output.value=code});
 if(profile==='older')btn(setup,'Lire la réponse',async()=>{if(!link||role!==0)throw Error('Invitation absente');await link.acceptAnswer(input.value)});
 btn(setup,'Les codes sont identiques',async()=>{const l=link;if(!l||!await authorize()||dead||!valid()||link!==l)return;l.approve()});
 btn(setup,'Déconnecter les appareils',()=>{const l=link;link=null;l?.close();ready=false;clearAnswerWait();lastSpoken=null;output.value='';input.value='';verification.textContent='';connectionState('interrupted','Connexion fermée. Reprenez le parcours sauvegardé avec un nouveau jumelage.');showCheckpoint();render()});
 qrStop=mountQR(setup,{output,input,notice:status});showCheckpoint();render();
 const hide=()=>{if(document.hidden){const l=link;link=null;l?.close();ready=false;clearAnswerWait();lastSpoken=null;output.value='';input.value='';verification.textContent='';connectionState('interrupted','Appareil en veille · nouveau jumelage nécessaire.');showCheckpoint();render();status.textContent='Aventure interrompue. Reprends le parcours puis confirme un nouveau jumelage.'}};document.addEventListener('visibilitychange',hide);
 return ()=>{dead=true;clearAnswerWait();cancelLocalSpeech();graphics.close();document.removeEventListener('visibilitychange',hide);qrStop();link?.close()}
}

