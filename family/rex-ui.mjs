import {mountSprite} from './sprite-player.mjs';
import {graphicsSession} from './graphics-binding.mjs';
import {TOPICS,rexAnswer,rexTopic,localRecognition} from './rex.mjs';
import {speakLocal,speakRex,cancelLocalSpeech,speechErrorMessage,speechInfo,voiceId,readRexVoice,saveRexVoice,DEFAULT_REX_VOICE,YOUNG_REX_VOICE} from './speech-local.mjs';
import {REX_SOUNDS,readRexSounds,saveRexSounds,playRexSound,stopRexSound} from './rex-sounds.mjs';
export function mountRex(root,{authorized,enabled}){
 const graphics=graphicsSession();let dead=false,recognition=null,epoch=0,timer=null,animationStop=()=>{},animationEpoch=0;
 const valid=()=>!dead&&authorized()&&enabled();
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;root.append(n);return n};
 const slots={'Poser ma question':'rex.control.ask','Écouter la réponse':'rex.control.speak','🎙️ Question vocale locale':'rex.control.listen','Arrêter le microphone':'rex.control.stop'};
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';if(slots[t])graphics.attach(b,slots[t]);b.onclick=()=>{if(valid())fn()};return b};
 const mascot=el('h2','🦖 Dis, Rex !');graphics.attach(mascot,'rex.neutral');const animation=el('canvas');animation.hidden=true;animation.style.display='none';animation.style.maxWidth='160px';animation.style.height='auto';animation.setAttribute('aria-hidden','true');function stopAnimation(){mascot.dataset.speaking='false';animationEpoch++;animationStop();animationStop=()=>{};animation.hidden=true;animation.style.display='none'}async function animate(slot){stopAnimation();const e=animationEpoch;try{const resource=await graphics.resource(slot);if(!resource||!valid()||e!==animationEpoch)return;const stop=await mountSprite(animation,resource.asset,resource.blob,{valid:()=>valid()&&e===animationEpoch&&animation.isConnected});if(!valid()||e!==animationEpoch){stop();return}animationStop=stop;animation.hidden=false;animation.style.display='block'}catch{}}animate('animation.00-commun.rex-salue');el('p','Un adulte reste avec toi. Je connais quelques sujets et je fonctionne sans Internet. Je ne suis pas un adulte ni une IA conversationnelle.');
 const input=el('textarea');input.maxLength=240;input.placeholder='Pose une question ou choisis un sujet';input.setAttribute('aria-label','Question à Rex');input.autocomplete='off';const output=el('p','');output.setAttribute('aria-live','polite');let answer='';
 let speechEpoch=0;
 function readAnswer(){if(!answer||!valid())return;const generation=++speechEpoch;cancelLocalSpeech();const current=()=>valid()&&generation===speechEpoch&&answer===text;const text=answer;output.textContent=text;mascot.dataset.speaking='false';const finish=()=>{if(generation!==speechEpoch)return;mascot.dataset.speaking='false';stopAnimation()};let reported=false;const fail=reason=>{if(!current())return;reported=true;finish();if(current())output.textContent=text+' ('+speechErrorMessage(reason)+')'};if(!speakRex(text,{valid:current,onWait:()=>{if(!current())return;output.textContent=text+' (Préparation de la voix locale…)';},onStart:()=>{if(!current())return;output.textContent=text;animate('animation.00-commun.rex-salue');mascot.dataset.speaking='true'},onEnd:finish,onCancel:finish,onError:fail})&&!reported)fail('no-local-voice')}
 function show(r){if(!valid())return;stopAnimation();stop();cancelLocalSpeech();graphics.attach(mascot,r.kind==='adult'?'rex.feedback.encourage':'rex.answer');answer=r.answer+(r.task?' '+r.task:'');output.textContent=answer;input.value='';readAnswer()}
 const ask=q=>show(rexAnswer(q));btn('Poser ma question',()=>ask(input.value));btn('Écouter la réponse',()=>{if(answer){graphics.attach(mascot,'rex.read');readAnswer()}});
 for(const t of TOPICS)btn(t.label,()=>show(rexTopic(t.id)));btn('Comment choisir un sujet ?',()=>{stop();cancelLocalSpeech();answer='';stopAnimation();graphics.attach(mascot,'rex.hint');output.textContent='Choisis un thème ou écris une question avec ton adulte.'});btn('J’ai compris',()=>{stop();cancelLocalSpeech();graphics.attach(mascot,'rex.feedback.bravo');animate('animation.00-commun.rex-bravo-boucle');output.textContent='Bravo pour tes efforts !';answer='';void playRexSound('laugh',{valid})})
 btn('🦖 Fais ton petit rugissement, Rex !',()=>{cancelLocalSpeech();animate('animation.00-commun.rex-salue');void playRexSound('roar',{valid,onStart:()=>{mascot.dataset.speaking='true'},onEnd:stopAnimation,onCancel:stopAnimation})});
 function stop(){epoch++;clearTimeout(timer);try{recognition?.abort()}catch{}recognition=null}
 btn('🎙️ Question vocale locale',async()=>{stop();const e=epoch;output.textContent='Vérification de la reconnaissance locale…';const r=await localRecognition();if(!valid()||e!==epoch)return;if(!r){output.textContent='Reconnaissance vocale locale indisponible. Écris ta question ou demande à un adulte.';return}recognition=r;r.onresult=ev=>{if(valid()&&e===epoch){input.value=String(ev.results[0][0].transcript).slice(0,240);output.textContent='Vérifie la question avec ton adulte avant de l’envoyer.'}};r.onerror=()=>{if(valid()&&e===epoch)output.textContent='Micro indisponible.'};r.onend=()=>{if(recognition===r){clearTimeout(timer);recognition=null}};try{r.start();timer=setTimeout(stop,15000)}catch{stop();output.textContent='Micro indisponible.'}});
 btn('Arrêter le microphone',stop);
 const guard=setInterval(()=>{if(!valid()){stopAnimation();stop();answer='';input.value='';root.replaceChildren();cancelLocalSpeech()}},500);
 const hide=()=>{if(document.hidden){speechEpoch++;stopAnimation();stop();cancelLocalSpeech()}};document.addEventListener('visibilitychange',hide);
 return ()=>{dead=true;stopAnimation();graphics.close();clearInterval(guard);document.removeEventListener('visibilitychange',hide);stop();answer='';input.value='';cancelLocalSpeech()}
}



// Adult-only device settings, independent from recordings and child progress.
export function mountRexVoiceSettings(root,{authorized,env=globalThis,preview=speakLocal}){
 const live=()=>root.isConnected&&authorized()&&!closed;
 let closed=false;
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 root.className='game-tile rex-voice-settings';
 el('h2','La voix de Rex');
 el('p','Choisis une voix française installée sur cet appareil, règle sa vitesse et sa tonalité, puis écoute-la avant de l’enregistrer. Les voix de Papa et Maman et les histoires restent inchangées.');
 let draft=readRexVoice(env);
 const label=el('label','Voix française locale');label.htmlFor='rex-voice-choice';
 const select=el('select');select.id=label.htmlFor;select.style.maxWidth='100%';
 const availability=el('p','');availability.setAttribute('role','status');
 const button=(text,handler)=>{const b=el('button',text);b.type='button';b.style.minHeight='44px';b.onclick=()=>{if(live())handler()};return b};
 const sliders={};
 for(const [key,name,min,max] of [['rate','Vitesse',.65,1.2],['pitch','Tonalité',.75,1.8]]){
  const l=el('label',name);l.htmlFor='rex-voice-'+key;
  const input=el('input');input.type='range';input.id=l.htmlFor;input.min=min;input.max=max;input.step=.05;input.value=draft[key];input.style.width='100%';
  const display=el('output',String(draft[key]));display.htmlFor=input.id;
  sliders[key]={input,display};
  input.oninput=()=>{if(!live())return;draft={...draft,[key]:Number(input.value)};display.textContent=String(draft[key])};
 }
 const status=el('p','');status.setAttribute('role','status');
 function applyVoiceDraft(value){draft=value;for(const [key,{input,display}] of Object.entries(sliders)){input.value=draft[key];display.textContent=String(draft[key])}refresh()}
 button('Voix de petit Rex',()=>{applyVoiceDraft({...draft,...YOUNG_REX_VOICE});status.textContent='Tonalité plus aiguë et débit plus enjoué. Écoute puis enregistre. Le résultat dépend de la voix Android choisie.'});
 function refresh(){
  if(!live())return;
  const info=speechInfo(env),voices=info.localVoices;select.replaceChildren();
  const automatic=el('option','Automatique · meilleure voix locale',select);automatic.value='';
  const seen=new Set();
  for(const voice of voices){const id=voiceId(voice);if(seen.has(id))continue;seen.add(id);const choice=el('option',(voice.name||'Voix française')+' · '+voice.lang,select);choice.value=id}
  if(draft.voiceId&&!seen.has(draft.voiceId)){const missing=el('option','Voix enregistrée indisponible sur cet appareil',select);missing.value=draft.voiceId}
  select.value=draft.voiceId;
  availability.textContent=voices.length?voices.length+' voix française(s) locale(s) détectée(s).'+(draft.voiceId&&!seen.has(draft.voiceId)?' Rex utilisera la voix automatique en attendant.':''):'Aucune voix française locale détectée. Dans les paramètres Android, active ou télécharge une voix française hors connexion, puis actualise.';
 }
 select.onchange=()=>{if(live()){draft={...draft,voiceId:select.value};refresh()}};
 button('Actualiser les voix',refresh);
 button('Écouter un exemple de Rex',()=>{status.textContent='Préparation de la voix locale…';preview('Bonjour, je suis Rex ! Prêt pour une nouvelle aventure ? On va apprendre et s’amuser ensemble.',{...draft,valid:live,onStart:()=>{status.textContent='Rex parle…'},onEnd:()=>{status.textContent='Écoute terminée.'},onCancel:()=>{if(live())status.textContent='Écoute arrêtée.'},onError:r=>{status.textContent=speechErrorMessage(r)}})});
 button('Enregistrer la voix de Rex',()=>{try{draft=saveRexVoice(draft,env);status.textContent='Voix de Rex enregistrée sur cet appareil.'}catch{status.textContent='Impossible d’enregistrer ce réglage sur cet appareil.'}});
 button('Réglages par défaut',()=>{draft={...DEFAULT_REX_VOICE,YOUNG_REX_VOICE};for(const [key,{input,display}] of Object.entries(sliders)){input.value=draft[key];display.textContent=String(draft[key])}refresh();status.textContent='Réglages par défaut sélectionnés. Enregistre pour les appliquer.'});
 el('h3','Les petits bruits de Rex');
 let soundDraft=readRexSounds(env),soundEpoch=0;
 const soundLabel=el('label','Activer les petits bruits de Rex');soundLabel.htmlFor='rex-sounds-enabled';
 const soundEnabled=el('input');soundEnabled.type='checkbox';soundEnabled.id=soundLabel.htmlFor;soundEnabled.checked=soundDraft.enabled;
 const volumeLabel=el('label','Volume des bruits de Rex');volumeLabel.htmlFor='rex-sounds-volume';
 const volume=el('input');volume.type='range';volume.id=volumeLabel.htmlFor;volume.min=0;volume.max=.6;volume.step=.05;volume.value=soundDraft.volume;volume.style.width='100%';
 const level=el('output',Math.round(soundDraft.volume*100)+' %');level.htmlFor=volume.id;
 soundEnabled.onchange=()=>{if(live())soundDraft={...soundDraft,enabled:soundEnabled.checked}};
 volume.oninput=()=>{if(live()){soundDraft={...soundDraft,volume:Number(volume.value)};level.textContent=Math.round(soundDraft.volume*100)+' %'}};
 const soundsStatus=el('p','');soundsStatus.setAttribute('role','status');
 const soundGrid=el('div');soundGrid.className='row';
 for(const [id,title] of Object.entries(REX_SOUNDS)){
  const b=el('button',title,soundGrid);b.type='button';b.style.minHeight='44px';
  b.onclick=async()=>{if(!live())return;const token=++soundEpoch;cancelLocalSpeech();soundsStatus.textContent='Écoute de '+title.toLowerCase()+'…';const ok=await playRexSound(id,{settings:{...soundDraft,enabled:true},valid:()=>live()&&soundEpoch===token,onEnd:()=>{soundsStatus.textContent='Écoute terminée.'}});if(!ok&&live()&&soundEpoch===token)soundsStatus.textContent=soundDraft.volume?'Son indisponible sur cet appareil. Vérifie le volume multimédia.':'Monte le volume pour entendre le son.'};
 }
 button('Enregistrer les sons de Rex',()=>{try{soundDraft=saveRexSounds(soundDraft,env);if(!soundDraft.enabled||!soundDraft.volume){soundEpoch++;stopRexSound()}soundsStatus.textContent='Bruits de Rex enregistrés sur cet appareil.'}catch{soundsStatus.textContent='Impossible d’enregistrer les bruits de Rex.'}});
 env.speechSynthesis?.addEventListener?.('voiceschanged',refresh);refresh();
 const timer=setInterval(()=>{if(!live()){cancelLocalSpeech();root.replaceChildren();close()}},500);
 function close(){if(closed)return;closed=true;clearInterval(timer);env.speechSynthesis?.removeEventListener?.('voiceschanged',refresh);cancelLocalSpeech()}
 return close;
}
