import {prepareRexSound,playRexSound,stopRexSound,readRexSounds} from './rex-sounds.mjs';
// Device-only speech. Some Android engines populate getVoices asynchronously.
// Never submit private story text or Rex questions to a non-local voice.
export const REX_VOICE_KEY='notre-univers:v1:rex-voice-preference';
export const YOUNG_REX_VOICE=Object.freeze({rate:1.05,pitch:1.65});
export const DEFAULT_REX_VOICE=Object.freeze({voiceId:'',rate:.85,pitch:1});
export function voiceId(voice){return JSON.stringify([String(voice.voiceURI||voice.name||''),String(voice.lang||'')])}
export function normalizeRexVoice(value){
 const bounded=(n,min,max,fallback)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
 return {voiceId:typeof value?.voiceId==='string'&&value.voiceId.length<=1024?value.voiceId:'',rate:bounded(value?.rate,.65,1.2,.85),pitch:bounded(value?.pitch,.75,1.8,1)};
}
export function readRexVoice(env=globalThis){try{return normalizeRexVoice(JSON.parse(env.localStorage.getItem(REX_VOICE_KEY)||'null'))}catch{return {...DEFAULT_REX_VOICE}}}
export function saveRexVoice(value,env=globalThis){const preference=normalizeRexVoice(value);env.localStorage.setItem(REX_VOICE_KEY,JSON.stringify(preference));return preference}
export function speechInfo(env=globalThis,lang='fr',preferredVoiceId=''){
 const synth=env.speechSynthesis;let voices=[];
 try{voices=synth?.getVoices?.()||[]}catch{}
 const language=String(lang).toLowerCase().split(/[-_]/)[0];const matching=voices.filter(v=>v.localService===true&&String(v.lang).toLowerCase().split(/[-_]/)[0]===language);
 const rank=v=>{const locale=String(v.lang).toLowerCase().replace('_','-');const male=/\b(male|homme|masculin|thomas|henri|paul|nicolas|guillaume)\b/i.test(v.name||'')&&!/female|féminin/i.test(v.name||'');return (locale==='fr-fr'?100:0)+(male?20:0)+(v.default?1:0)};
 matching.sort((a,b)=>rank(b)-rank(a));
 return {available:!!(synth&&env.SpeechSynthesisUtterance),voices:voices.length,local:matching.length,voice:matching.find(v=>preferredVoiceId&&voiceId(v)===preferredVoiceId)||matching[0]||null,localVoices:matching,paused:!!synth?.paused};
}
export function createLocalSpeaker(env=globalThis,{schedule=setTimeout,cancel=clearTimeout,waitMs=2200,pollMs=200,startMs=4500}={}){
 let current=null;
 function stop(){
  const old=current;current=null;old?.dispose();old?.onCancel();
  try{env.speechSynthesis?.cancel()}catch{}
 }
 function speak(text,{lang='fr',voiceId:preferredVoiceId='',rate=.85,pitch=1,onWait=()=>{},onStart=()=>{},onEnd=()=>{},onError=()=>{},onCancel=()=>{},valid=()=>true}={}){
  stop();const synth=env.speechSynthesis,U=env.SpeechSynthesisUtterance;
  if(!text||!valid())return false;
  if(!synth||!U){onError('speech-unavailable');return false;}
  let timer=null,listener=null,utterance=null,started=false;
  const entry={onCancel,dispose(){if(timer!==null)cancel(timer);timer=null;if(listener)synth.removeEventListener?.('voiceschanged',listener);listener=null;if(utterance){utterance.onstart=utterance.onend=utterance.onerror=null}}};
  current=entry;
  const live=()=>current===entry&&valid();
  const finish=(reason)=>{if(current!==entry)return;const notify=valid();current=null;entry.dispose();if(reason)try{synth.cancel()}catch{}if(notify){if(reason)onError(reason);else onEnd()}};
  function start(voice){if(!live()){if(current===entry)stop();return false}entry.dispose();try{
   utterance=new U(String(text));utterance.voice=voice;utterance.lang=voice.lang;const settings=normalizeRexVoice({rate,pitch});utterance.rate=settings.rate;utterance.pitch=settings.pitch;
   utterance.onstart=()=>{if(!live()||started)return;started=true;if(timer!==null)cancel(timer);timer=schedule(()=>finish('end-timeout'),Math.min(2147483647,15000+String(text).length*180));onStart()};
   utterance.onend=()=>finish(null);utterance.onerror=e=>finish(e?.error||'speech-error');
   synth.resume?.();timer=schedule(()=>finish('start-timeout'),startMs);synth.speak(utterance);return true;
  }catch{finish('speech-error');return false}}
  const info=speechInfo(env,lang,preferredVoiceId);if(info.voice)return start(info.voice);
  // Some Android engines expose network voices before the offline voices, or
  // never dispatch voiceschanged. Poll within the same bounded initialization window.
  let waited=0;onWait();
  function check(){if(!live()){if(current===entry)stop();return}const next=speechInfo(env,lang,preferredVoiceId);if(next.voice){start(next.voice);return}if(waited>=waitMs){finish('no-local-voice');return}if(timer===null){const delay=Math.min(Math.max(50,pollMs),waitMs-waited);timer=schedule(()=>{timer=null;waited+=delay;check()},delay)}}
  listener=check;synth.addEventListener?.('voiceschanged',listener);check();
  return current===entry;
 }
 return {speak,stop};
}
const deviceSpeaker=createLocalSpeaker();
export const speakLocal=(text,options)=>{stopRexSound();return deviceSpeaker.speak(text,options)};
// Only Rex-designated narration uses these device-local preferences. Stories and
// prerecorded parent voices continue to use their existing playback settings.
export function speakRex(text,options={}){
 const {reaction,onReactionStart,onReactionEnd,onEnd,onError,valid=()=>true,...rest}=options;
 const effects=readRexSounds();if(reaction&&effects.enabled&&effects.volume&&valid())prepareRexSound();
 const react=()=>{if(reaction&&valid())void playRexSound(reaction,{settings:effects,valid,onStart:onReactionStart,onEnd:onReactionEnd,onCancel:onReactionEnd})};
 return speakLocal(text,{...readRexVoice(),...rest,valid,onEnd:()=>{onEnd?.();react()},onError:reason=>{onError?.(reason);react()}});
}
export const cancelLocalSpeech=()=>{deviceSpeaker.stop();stopRexSound()};
export function speechErrorMessage(reason){return reason==='speech-unavailable'?'La synthèse vocale est indisponible dans ce navigateur. Vérifie le moteur vocal Android.':reason==='no-local-voice'?'Aucune voix locale compatible. Active une voix hors connexion dans les paramètres de synthèse vocale Android.':reason==='end-timeout'?'La lecture locale a été interrompue. Touche Écouter pour recommencer.':reason==='not-allowed'||reason==='start-timeout'?'La lecture ne démarre pas. Touche Écouter pour réessayer et vérifie le volume multimédia.':'La voix locale est indisponible. Réessaie ou demande de l’aide à un adulte.'}
