import {graphicsSession} from './graphics-binding.mjs';
import {TOPICS,rexAnswer,localRecognition} from './rex.mjs';
import {localSpeech} from './media-ui.mjs';
export function mountRex(root,{authorized,enabled}){
 const graphics=graphicsSession();let dead=false,recognition=null,epoch=0,timer=null;
 const valid=()=>!dead&&authorized()&&enabled();
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;root.append(n);return n};
 const slots={'Poser ma question':'rex.control.ask','Écouter la réponse':'rex.control.speak','🎙️ Question vocale locale':'rex.control.listen','Arrêter le microphone':'rex.control.stop'};
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';if(slots[t])graphics.attach(b,slots[t]);b.onclick=()=>{if(valid())fn()};return b};
 const mascot=el('h2','🦖 Dis, Rex !');graphics.attach(mascot,'rex.neutral');el('p','Un adulte reste avec toi. Je connais quelques sujets et je fonctionne sans Internet. Je ne suis pas un adulte ni une IA conversationnelle.');
 const input=el('textarea');input.maxLength=240;input.placeholder='Pose une question ou choisis un sujet';input.setAttribute('aria-label','Question à Rex');input.autocomplete='off';const output=el('p','');output.setAttribute('aria-live','polite');let answer='';
 function ask(q){if(!valid())return;stop();globalThis.speechSynthesis?.cancel();const r=rexAnswer(q);graphics.attach(mascot,r.kind==='adult'?'rex.feedback.encourage':'rex.answer');answer=r.answer+(r.task?' '+r.task:'');output.textContent=answer;input.value=''}
 btn('Poser ma question',()=>ask(input.value));btn('Écouter la réponse',()=>{if(answer){graphics.attach(mascot,'rex.read');if(!localSpeech(answer))output.textContent=answer+' (Voix française locale indisponible.)'}});
 for(const t of TOPICS)btn(t.label,()=>ask(t.keys[0]));btn('Comment choisir un sujet ?',()=>{stop();globalThis.speechSynthesis?.cancel();answer='';graphics.attach(mascot,'rex.hint');output.textContent='Choisis un thème ou écris une question avec ton adulte.'});btn('J’ai compris',()=>{stop();globalThis.speechSynthesis?.cancel();graphics.attach(mascot,'rex.feedback.bravo');output.textContent='Bravo pour tes efforts !';answer=''})
 function stop(){epoch++;clearTimeout(timer);try{recognition?.abort()}catch{}recognition=null}
 btn('🎙️ Question vocale locale',async()=>{stop();const e=epoch;output.textContent='Vérification de la reconnaissance locale…';const r=await localRecognition();if(!valid()||e!==epoch)return;if(!r){output.textContent='Reconnaissance vocale locale indisponible. Écris ta question ou demande à un adulte.';return}recognition=r;r.onresult=ev=>{if(valid()&&e===epoch){input.value=String(ev.results[0][0].transcript).slice(0,240);output.textContent='Vérifie la question avec ton adulte avant de l’envoyer.'}};r.onerror=()=>{if(valid()&&e===epoch)output.textContent='Micro indisponible.'};r.onend=()=>{if(recognition===r){clearTimeout(timer);recognition=null}};try{r.start();timer=setTimeout(stop,15000)}catch{stop();output.textContent='Micro indisponible.'}});
 btn('Arrêter le microphone',stop);
 const guard=setInterval(()=>{if(!valid()){stop();answer='';input.value='';root.replaceChildren();globalThis.speechSynthesis?.cancel()}},500);
 const hide=()=>{if(document.hidden){stop();globalThis.speechSynthesis?.cancel()}};document.addEventListener('visibilitychange',hide);
 return ()=>{dead=true;graphics.close();clearInterval(guard);document.removeEventListener('visibilitychange',hide);stop();answer='';input.value='';globalThis.speechSynthesis?.cancel()}
}
