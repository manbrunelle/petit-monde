import assert from 'node:assert/strict';
import {createLocalSpeaker,speechInfo,voiceId,normalizeRexVoice,readRexVoice,saveRexVoice,DEFAULT_REX_VOICE,REX_VOICE_KEY,YOUNG_REX_VOICE} from './speech-local.mjs';
let n=0,voices=[],listener,spoken=[],errors=[],started=0,ended=0,id=0,resumed=0,cancels=0;const tasks=new Map();
const synth={getVoices:()=>voices,addEventListener:(event,fn)=>{listener=fn},removeEventListener:(event,fn)=>{if(listener===fn)listener=null},cancel(){cancels++},resume(){resumed++},speak(u){spoken.push(u)}};
const env={speechSynthesis:synth,SpeechSynthesisUtterance:class{constructor(text){this.text=text}}};
const player=createLocalSpeaker(env,{schedule:(fn,ms)=>{tasks.set(++id,{fn,ms});return id},cancel:k=>tasks.delete(k)});
const check=(value,expected)=>{assert.deepEqual(value,expected);n++};const speak=(text,valid=()=>true)=>player.speak(text,{valid,onStart:()=>started++,onEnd:()=>ended++,onError:e=>errors.push(e)});
const fire=()=>{const [key,task]=tasks.entries().next().value;tasks.delete(key);task.fn()};
check(speechInfo(env).local,0);check(speak('ancienne'),true);check(spoken.length,0);check(speak('nouvelle'),true);check(tasks.size,1);
voices=[{lang:'fr-FR',localService:false},{lang:'fr-FR',localService:true}];listener();check(spoken.length,1);check(spoken[0].text,'nouvelle');check(spoken[0].voice.localService,true);check(resumed,1);check(listener,null);spoken[0].onstart();check(started,1);check(tasks.size,1);spoken[0].onend();check(ended,1);check(tasks.size,0);
check(speak('bloquée'),true);fire();check(errors,['start-timeout']);check(tasks.size,0);
voices=[];check(speak('attente'),true);player.stop();check(listener,null);check(tasks.size,0);check(spoken.length,2);
check(speak('pas de voix'),true);while(tasks.size)fire();check(errors,['start-timeout','no-local-voice']);
voices=[{lang:'fr-FR',localService:false}];check(speak('privé'),true);check(spoken.length,2);fire();voices.push({lang:'fr_CA',localService:true});fire();check(spoken.length,3);check(spoken.at(-1).voice.localService,true);spoken.at(-1).onstart();fire();check(errors.at(-1),'end-timeout');check(tasks.size,0);
voices=[{lang:'en-US',localService:false}];check(speak('privé sans voix'),true);while(tasks.size)fire();check(spoken.length,3);check(errors.at(-1),'no-local-voice');
voices=[];let valid=true;check(speak('ancien écran',()=>valid),true);valid=false;voices=[{lang:'fr-FR',localService:true}];listener();check(spoken.length,3);check(tasks.size,0);check(listener,null);
check(speechInfo({speechSynthesis:{getVoices:()=>[{lang:'fr-FR',localService:true}]}},'fr-FR').local,1);

const preferred={name:'Camille',voiceURI:'local-camille',lang:'fr-FR',localService:true};
const other={name:'Thomas',voiceURI:'local-thomas',lang:'fr-FR',localService:true};
const network={...preferred,localService:false};
voices=[network,other,preferred];
check(speechInfo(env,'fr',voiceId(preferred)).voice,preferred);
check(speechInfo(env,'fr',voiceId({name:'missing',lang:'fr-FR'})).voice,other);
check(speechInfo(env,'fr').localVoices,[other,preferred]);
check(player.speak('Bonjour Rex',{voiceId:voiceId(preferred),rate:1.1,pitch:.8}),true);
check(spoken.at(-1).voice,preferred);check(spoken.at(-1).rate,1.1);check(spoken.at(-1).pitch,.8);player.stop();
voices=[other,network];check(player.speak('Voix retirée',{voiceId:voiceId(preferred)}),true);
check(spoken.at(-1).voice,other);check(spoken.at(-1).rate,.85);check(spoken.at(-1).pitch,1);player.stop();
voices=[network];check(player.speak('Pas de réseau',{voiceId:voiceId(preferred)}),true);while(tasks.size)fire();check(spoken.at(-1).text,'Voix retirée');
const data=new Map([['notre-univers:v1:snapshot','untouched']]);const storageEnv={localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}};
check(readRexVoice(storageEnv),DEFAULT_REX_VOICE);
const chosen={voiceId:voiceId(preferred),rate:1.05,pitch:1.2};check(saveRexVoice(chosen,storageEnv),chosen);check(readRexVoice(storageEnv),chosen);check(data.get('notre-univers:v1:snapshot'),'untouched');
data.set(REX_VOICE_KEY,'invalid json');check(readRexVoice(storageEnv),DEFAULT_REX_VOICE);check(readRexVoice({}),DEFAULT_REX_VOICE);
check(normalizeRexVoice({voiceId:123,rate:20,pitch:-2}),{voiceId:'',rate:1.2,pitch:.75});
check(normalizeRexVoice({rate:NaN,pitch:Infinity}),DEFAULT_REX_VOICE);
check(normalizeRexVoice({...chosen,...YOUNG_REX_VOICE}),{voiceId:chosen.voiceId,rate:1.05,pitch:1.65});
check(normalizeRexVoice({pitch:9}).pitch,1.8);
voices=[preferred];check(player.speak('Petit Rex',{...YOUNG_REX_VOICE}),true);check(spoken.at(-1).pitch,1.65);check(spoken.at(-1).rate,1.05);player.stop();
console.log(n+' contrôles voix locales Android simulées, annulation et délai réussis.');

const {REX_SOUNDS,renderRexSound,createRexSoundPlayer,normalizeRexSounds,readRexSounds,saveRexSounds,REX_SOUND_KEY}=await import('./rex-sounds.mjs');
const lengths=new Set(), signatures=new Set();
for(const kind of Object.keys(REX_SOUNDS)){
 const pcm=renderRexSound(kind,24000);check(pcm instanceof Float32Array,true);
 check(pcm.length>5000&&pcm.length<24000,true);check(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=.621),true);
 check(Math.abs(pcm[0]),0);check(Math.abs(pcm.at(-1)),0);check(pcm.some(x=>Math.abs(x)>.2),true);check(renderRexSound(kind,24000),pcm);
 lengths.add(pcm.length);signatures.add(JSON.stringify(Array.from(pcm.slice(3000,3020))));
}
check(signatures.size,5);check(lengths.size>=4,true);
assert.throws(()=>renderRexSound('unknown'));n++;
check(normalizeRexSounds({enabled:false,volume:2}),{enabled:false,volume:.6});
check(normalizeRexSounds({enabled:'false',volume:NaN}),{enabled:true,volume:.3});
check(readRexSounds(storageEnv),{enabled:true,volume:.3});check(saveRexSounds({enabled:false,volume:.15},storageEnv),{enabled:false,volume:.15});
check(readRexSounds(storageEnv),{enabled:false,volume:.15});check(data.get('notre-univers:v1:snapshot'),'untouched');
check(data.get(REX_VOICE_KEY),'invalid json');
const created=[];let gains=[],resumeResolve;
class FakeAudio{
 state='running';sampleRate=24000;destination={};
 createBuffer(ch,len,rate){const values=new Float32Array(len);return {getChannelData:()=>values}}
 createBufferSource(){const node={started:false,stopped:false,connect(){},disconnect(){},start(){this.started=true},stop(){this.stopped=true}};created.push(node);return node}
 createGain(){const g={gain:{value:0},connect(){},disconnect(){}};gains.push(g);return g}
}
const sounds=createRexSoundPlayer({AudioContext:FakeAudio});const soundOptions={settings:{enabled:true,volume:.2}};
check(await sounds.play('roar',soundOptions),true);check(created[0].started,true);check(gains[0].gain.value,.2);
let endedSound=0;check(await sounds.play('laugh',{...soundOptions,onEnd:()=>endedSound++}),true);check(created[0].stopped,true);created[0].onended();check(endedSound,0);created[1].onended();check(endedSound,1);
check(await sounds.play('joy',{settings:{enabled:false,volume:.3}}),false);check(await sounds.play('joy',{settings:{enabled:true,volume:0}}),false);
check(await sounds.play('joy',{...soundOptions,valid:()=>false}),false);check(created.length,2);
check(await createRexSoundPlayer({}).play('joy',soundOptions),false);
class SuspendedAudio extends FakeAudio{state='suspended';resume(){return new Promise(resolve=>{resumeResolve=()=>{this.state='running';resolve()}})}}
const pendingPlayer=createRexSoundPlayer({AudioContext:SuspendedAudio});const pending=pendingPlayer.play('joy',soundOptions);pendingPlayer.stop();resumeResolve();check(await pending,false);check(created.length,2);
console.log(n+' contrôles cumulés voix, sons originaux, préférences et annulation audio réussis.');
