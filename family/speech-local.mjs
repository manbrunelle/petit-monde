// Device-only speech. Some Android engines populate getVoices asynchronously.
// Never submit private story text or Rex questions to a non-local voice.
export function speechInfo(env=globalThis,lang='fr'){
 const synth=env.speechSynthesis;let voices=[];
 try{voices=synth?.getVoices?.()||[]}catch{}
 const matching=voices.filter(v=>v.localService===true&&String(v.lang).toLowerCase().split(/[-_]/)[0]===lang);
 return {available:!!(synth&&env.SpeechSynthesisUtterance),voices:voices.length,local:matching.length,voice:matching.find(v=>v.default)||matching[0]||null,paused:!!synth?.paused};
}
export function createLocalSpeaker(env=globalThis,{schedule=setTimeout,cancel=clearTimeout,waitMs=1800,startMs=4500}={}){
 let current=null;
 function stop(){
  const old=current;current=null;old?.dispose();old?.onCancel();
  try{env.speechSynthesis?.cancel()}catch{}
 }
 function speak(text,{lang='fr',onStart=()=>{},onEnd=()=>{},onError=()=>{},onCancel=()=>{},valid=()=>true}={}){
  stop();const synth=env.speechSynthesis,U=env.SpeechSynthesisUtterance;
  if(!text||!valid()||!synth||!U)return false;
  let timer=null,listener=null,utterance=null,started=false;
  const entry={onCancel,dispose(){if(timer!==null)cancel(timer);timer=null;if(listener)synth.removeEventListener?.('voiceschanged',listener);listener=null;if(utterance){utterance.onstart=utterance.onend=utterance.onerror=null}}};
  current=entry;
  const live=()=>current===entry&&valid();
  const finish=(reason)=>{if(current!==entry)return;const notify=valid();current=null;entry.dispose();if(reason)try{synth.cancel()}catch{}if(notify){if(reason)onError(reason);else onEnd()}};
  function start(voice){if(!live()){if(current===entry)stop();return false}entry.dispose();try{
   utterance=new U(String(text));utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.85;
   utterance.onstart=()=>{if(!live()||started)return;started=true;if(timer!==null)cancel(timer);timer=null;onStart()};
   utterance.onend=()=>finish(null);utterance.onerror=e=>finish(e?.error||'speech-error');
   synth.resume?.();timer=schedule(()=>finish('start-timeout'),startMs);synth.speak(utterance);return true;
  }catch{finish('speech-error');return false}}
  const info=speechInfo(env,lang);if(info.voice)return start(info.voice);
  if(info.voices){finish('no-local-voice');return false}
  listener=()=>{if(!live()){if(current===entry)stop();return}const next=speechInfo(env,lang);if(next.voice)start(next.voice);else if(next.voices)finish('no-local-voice')};
  synth.addEventListener?.('voiceschanged',listener);
  timer=schedule(()=>{const next=speechInfo(env,lang);if(next.voice)start(next.voice);else finish('no-local-voice')},waitMs);
  // Recheck after listener registration, covering the initialization race.
  listener();return current===entry;
 }
 return {speak,stop};
}
const deviceSpeaker=createLocalSpeaker();
export const speakLocal=(text,options)=>deviceSpeaker.speak(text,options);
export const cancelLocalSpeech=()=>deviceSpeaker.stop();
export function speechErrorMessage(reason){return reason==='no-local-voice'?'Aucune voix locale compatible. Active une voix hors connexion dans les paramètres de synthèse vocale Android.':reason==='not-allowed'||reason==='start-timeout'?'La lecture ne démarre pas. Touche Écouter pour réessayer et vérifie le volume multimédia.':'La voix locale est indisponible. Réessaie ou demande de l’aide à un adulte.'}
