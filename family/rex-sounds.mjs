// Original, locally generated cartoon-dinosaur sounds. No recordings, external
// assets or network access. The small, tapered mono clips are deliberately gentle.
export const REX_SOUND_KEY='notre-univers:v1:rex-sound-preference';
export const REX_SOUND_DEFAULT=Object.freeze({enabled:true,volume:.30});
export const REX_SOUNDS=Object.freeze({roar:'Petit rugissement',laugh:'Petit rire',think:'Petit grognement curieux',joy:'Cri de joie',yawn:'Bâillement'});
export function normalizeRexSounds(value){return {enabled:typeof value?.enabled==='boolean'?value.enabled:true,volume:typeof value?.volume==='number'&&Number.isFinite(value.volume)?Math.max(0,Math.min(.6,value.volume)):.30}}
export function readRexSounds(env=globalThis){try{return normalizeRexSounds(JSON.parse(env.localStorage.getItem(REX_SOUND_KEY)||'null'))}catch{return {...REX_SOUND_DEFAULT}}}
export function saveRexSounds(value,env=globalThis){const p=normalizeRexSounds(value);env.localStorage.setItem(REX_SOUND_KEY,JSON.stringify(p));return p}
// [start, duration, low pitch, high pitch, ending pitch, throat resonance, breath, gain]
// These original vocal contours are intentionally playful rather than threatening.
const phrases={
 roar:[[0,.59,160,265,185,720,.21,1],[.48,.21,210,310,230,1100,.11,.44]],
 laugh:[[0,.16,280,350,240,1250,.12,.68],[.20,.17,300,390,265,1200,.12,.89],[.41,.2,330,435,270,1350,.14,.67]],
 think:[[0,.32,188,225,172,510,.10,.65],[.40,.26,165,245,210,780,.14,.70]],
 joy:[[0,.25,270,410,365,1200,.10,.72],[.27,.34,360,485,290,1450,.12,.89]],
 yawn:[[0,.78,178,280,122,680,.29,.86]]
};
export function renderRexSound(kind,sampleRate=24000){
 if(!Object.hasOwn(phrases,kind)||!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>96000)throw Error('Son de Rex indisponible');
 const notes=phrases[kind],duration=Math.max(...notes.map(n=>n[0]+n[1]))+.025,pcm=new Float32Array(Math.ceil(duration*sampleRate));
 let seed=kind.split('').reduce((n,c)=>Math.imul(n,33)+c.charCodeAt(0),17)>>>0;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
 const tau=2*Math.PI;
 for(const [start,len,f0,f1,f2,formant,breath,gain] of notes){
  let phase=0,air=0;
  for(let i=0;i<Math.floor(len*sampleRate);i++){
   const u=i/(len*sampleRate),t=i/sampleRate;
   const shift=u<.45?(f0+(f1-f0)*Math.sin(u/.45*Math.PI/2)):(f2+(f1-f2)*Math.cos((u-.45)/.55*Math.PI/2));
   const f=shift*(1+.035*Math.sin(t*tau*17)+.016*Math.sin(t*tau*37));
   phase+=tau*f/sampleRate;air=.86*air+.14*noise();
   let vowel=0;
   for(let h=1;h<=8;h++){
    const resonance=.16+Math.exp(-(((h*f-formant)/(formant*.42))**2))+.32*Math.exp(-(((h*f-1750)/620)**2));
    vowel+=Math.sin(phase*h+.15*Math.sin(t*tau*11)*h)*resonance/h;
   }
   const flutter=.77+.23*Math.sin(t*tau*24),envelope=Math.min(1,u/.12,(1-u)/.2)**1.5;
   pcm[Math.floor(start*sampleRate)+i]+=gain*envelope*(vowel*.62*flutter+air*breath+Math.sin(phase/2)*.12);
  }
 }
 let peak=0;for(const x of pcm)peak=Math.max(peak,Math.abs(x));
 if(peak)for(let i=0;i<pcm.length;i++)pcm[i]=pcm[i]*.62/peak;
 return pcm;
}
export function createRexSoundPlayer(env=globalThis){
 let context=null,source=null,epoch=0;const buffers=new Map();
 function stop(){epoch++;if(source){const s=source;source=null;try{s.node.stop()}catch{}try{s.node.disconnect();s.gain.disconnect()}catch{}if(s.valid())s.onCancel()}}
 function prepare(){
  try{const Audio=env.AudioContext||env.webkitAudioContext;if(!Audio)return Promise.resolve(false);context=context||new Audio();if(context.state!=='suspended')return Promise.resolve(context.state==='running');
   // Android may leave resume pending without a gesture. Do not leave previews waiting indefinitely.
   return new Promise(resolve=>{let settled=false;const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok)},timer=setTimeout(()=>finish(false),1200);Promise.resolve(context.resume()).then(()=>finish(context.state==='running'),()=>finish(false))})}catch{return Promise.resolve(false)}
 }
 async function play(kind,{settings=readRexSounds(env),valid=()=>true,onStart=()=>{},onEnd=()=>{},onCancel=()=>{}}={}){
  stop();const token=epoch,p=normalizeRexSounds(settings);
  if(!p.enabled||!p.volume||!valid()||!Object.hasOwn(REX_SOUNDS,kind))return false;
  if(!await prepare()||token!==epoch||!valid())return false;
  try{
   let buffer=buffers.get(kind);if(!buffer){const pcm=renderRexSound(kind,Math.round(context.sampleRate));buffer=context.createBuffer(1,pcm.length,context.sampleRate);buffer.getChannelData(0).set(pcm);buffers.set(kind,buffer)}
   const node=context.createBufferSource(),gain=context.createGain();node.buffer=buffer;gain.gain.value=p.volume;node.connect(gain);gain.connect(context.destination);const entry={node,gain,valid,onCancel};source=entry;
   node.onended=()=>{try{node.disconnect();gain.disconnect()}catch{}if(source===entry){source=null;if(token===epoch&&valid())onEnd()}};
   node.start();onStart();return true;
  }catch{stop();return false}
 }
 return {prepare,play,stop};
}
const player=createRexSoundPlayer();
export const prepareRexSound=()=>player.prepare();
export const playRexSound=(kind,options)=>player.play(kind,options);
export const stopRexSound=()=>player.stop();
