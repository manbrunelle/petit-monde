import {speakRex,cancelLocalSpeech} from './speech-local.mjs';

// Each gesture changes the model. Only the last observation earns a card.
export const experiments={
 ice:{
  intro:'Le glaçon est solide. Déplace le soleil pour le réchauffer.',
  actions:['Rapproche le soleil','Fais fondre le reste','Remets l’eau au congélateur'],
  facts:['La chaleur fait fondre la surface. Des gouttes apparaissent.',
   'La glace est devenue de l’eau liquide. Elle prend la forme du récipient.',
   'Au congélateur, l’eau refroidit et redevient solide. On peut recommencer !']
 },
 magnet:{
  intro:'Approche l’aimant des objets. Regarde lesquels bougent.',
  actions:['Approche l’aimant','Éloigne l’aimant','Approche-le des deux clous'],
  facts:['Le trombone en acier se déplace avant même de toucher l’aimant.',
   'La force de l’aimant diminue avec la distance. Le trombone retombe.',
   'Les clous en fer sont attirés aussi. Le morceau de bois reste en place.']
 },
 seed:{
  intro:'Cette graine de haricot contient une toute petite plante.',
  actions:['Arrose la terre','Fais passer quelques jours','Ouvre les volets'],
  facts:['La graine absorbe de l’eau et gonfle. Elle a aussi besoin d’air et de chaleur.',
   'Une racine sort de la graine. Elle puise de l’eau dans la terre.',
   'La tige grandit au fil des jours. Les feuilles utilisent la lumière pour nourrir la plante.']
 },
 rainbow:{
  intro:'Le soleil est derrière toi. Fais tomber la pluie devant toi.',
  actions:['Fais tomber la pluie','Cache le soleil','Écarte le nuage'],
  facts:['La lumière traverse les gouttes, se réfléchit dedans et ressort en plusieurs couleurs.',
   'Le nuage bloque les rayons du soleil. Même avec la pluie, l’arc disparaît.',
   'La lumière revient. Regarde le rouge à l’extérieur de l’arc et le violet à l’intérieur.']
 }
};

const sun=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="36" fill="#ffce47" stroke="#fff4b7" stroke-width="12"/>';
function model(id,n,fraction=0){
 const mix=list=>list[n]+((list[n+1]??list[n])-list[n])*fraction;
 const sky='<rect width="480" height="280" rx="22" fill="#c6ecf6"/>';
 if(id==='ice'){
  const size=mix([108,66,0,124]),water=mix([0,24,64,0]);
  return sky+(n===3?'<text x="390" y="75" font-size="55" fill="#2479ab">❄</text>':sun(mix([420,336,240,535]),54))+
   '<path d="M92 104V240H388V104" fill="#f3fcff" stroke="#36799b" stroke-width="8" stroke-linejoin="round"/>'+
   '<rect x="96" y="'+(236-water)+'" width="288" height="'+water+'" fill="#329fd5"/>'+
   (size?'<rect x="'+(240-size/2)+'" y="'+(234-size-water/2)+'" width="'+size+'" height="'+size+'" rx="15" fill="#86d5fa" stroke="#287da9" stroke-width="4"/><path d="M224 197l25 -25m-3 32l14 -14" stroke="white" stroke-width="6" stroke-linecap="round"/>':'');
 }
 if(id==='magnet'){
  const x=mix([65,167,65,363]);
  return sky+'<rect y="234" width="480" height="46" fill="#bd8353"/>'+
   '<path d="M'+(x-28)+' 117v-50a28 28 0 0 1 56 0v50" fill="none" stroke="#d64242" stroke-width="22"/>'+
   '<path d="M'+(x-28)+' 112v18m56 -18v18" stroke="#455b70" stroke-width="22"/>'+
   '<rect x="244" y="192" width="53" height="41" rx="6" fill="#dda868" stroke="#905a30" stroke-width="4"/>'+
   '<path d="M253 204h32m-32 13h20" stroke="#a56c3b" stroke-width="3"/>'+
   '<g transform="translate('+(x>135&&x<195?'139 137':'163 174')+')"><path d="M0 17v29a10 10 0 0 0 20 0V11a7 7 0 0 0 -14 0v31a4 4 0 0 0 8 0V16" stroke="#304758" stroke-width="5" fill="none"/></g>'+
   [335,391].map(cx=>'<path transform="translate('+cx+' '+(x>330?134:180)+')" d="M-12 0h24M0 0v50" stroke="#53677a" stroke-width="7" stroke-linecap="round"/>').join('');
 }
 if(id==='seed'){
  return sky+(n===3?sun(405,60):'')+'<path d="M20 155Q125 141 240 155T460 155L428 280H52Z" fill="'+(n?'#86553a':'#ae805e')+'"/>'+
   (n===1?[170,212,260,305].map(x=>'<path d="M'+x+' 78l-8 26" stroke="#278cc2" stroke-width="8" stroke-linecap="round"/>').join(''):'')+
   (n>=2?'<path d="M240 180q-26 34 3 73m-11 -39l-29 17m32 -7l30 11" stroke="#ffedbc" stroke-width="6" fill="none"/>':'')+
   '<ellipse cx="240" cy="177" rx="'+(n?28:20)+'" ry="'+(n?18:13)+'" fill="#f6c484" stroke="#57361e" stroke-width="3"/>'+
   (n===3?'<path d="M240 170Q218 109 249 60" fill="none" stroke="#2b7037" stroke-width="9"/><path d="M232 124Q147 130 153 64Q216 62 232 124M239 94Q248 28 325 40Q314 109 239 94" fill="#499745" stroke="#286b36" stroke-width="4"/>':'');
 }
 const colors=['#dd3737','#f68b28','#ffdf36','#57a84d','#2678ca','#54469e','#914fb1'];
 return sky+(n===2?'<path d="M0 0H480V95H0Z" fill="#91abbd"/>':'')+
  (n?Array.from({length:36},(_,i)=>'<path d="M'+(18+i*103%450)+' '+(12+i*59%215)+'l-5 12" stroke="#3989bb" stroke-width="3"/>').join(''):'')+
  (n===1||n===3?colors.map((c,i)=>'<path d="M'+(38+i*12)+' 245a'+(202-i*12)+' '+(202-i*12)+' 0 0 1 '+(404-i*24)+' 0" fill="none" stroke="'+c+'" stroke-width="12"/>').join(''):'')+
  '<path d="M0 240Q114 195 241 247T480 228V280H0Z" fill="#70ae62"/>';
}

export function mountExperiment(root,card,{graphics,valid,back,complete}){
 let step=0,closed=false;
 root.replaceChildren();
 root.dataset.stage='experiment';
 root.dataset.world='science';
 const lab=experiments[card.id];
 function add(parent,tag,cls,text=''){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node;
 }
 const scene=add(root,'section','bench-scene');
 graphics.attach(scene,'school.skill.science');
 add(scene,'h2','bench-title',card.name);
 const view=add(scene,'div','bench-model');
 const panel=add(root,'section','bench-panel');
 const guide=add(panel,'div','bench-guide');
 graphics.attach(guide,'rex.neutral');
 const voice=add(guide,'button','','Écouter Rex');
 const fact=add(panel,'p','bench-fact');
 fact.setAttribute('aria-live','polite');
 const slide=add(panel,'input','bench-slider');
 slide.type='range';slide.min=0;slide.max=100;slide.step=1;
 slide.oninput=()=>{
  if(!live()||slide.hidden)return;
  const f=Number(slide.value)/100;
  view.innerHTML='<svg viewBox="0 0 480 280" aria-hidden="true">'+model(card.id,step,f)+'</svg>';
 };
 slide.onchange=()=>{if(!slide.hidden&&Number(slide.value)>=95)action.click()};
 const action=add(panel,'button','primary bench-action');
 const exit=add(panel,'button','','Retour');
 const live=()=>!closed&&valid()&&panel.isConnected;
 function describe(){
  if(!live())return;
  speakRex([fact.textContent,lab.actions[step]].filter(Boolean).join(' '),{valid:live});
 }
 function render(){
  view.innerHTML='<svg viewBox="0 0 480 280" aria-hidden="true">'+model(card.id,step)+'</svg>';
  slide.hidden=!['ice','magnet'].includes(card.id)||step===lab.actions.length;
  slide.value=0;
  if(!slide.hidden)slide.setAttribute('aria-label',lab.actions[step]);
  if(step&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const svg=view.firstElementChild;
   const target=card.id==='seed'?svg.lastElementChild:card.id==='rainbow'?svg:null;
   if(target)target.animate([{opacity:.3},{opacity:1}],{duration:650});
  }
  fact.textContent=step?lab.facts[step-1]:lab.intro;
  action.textContent=lab.actions[step]||'Observation terminée';
  action.disabled=step===lab.actions.length;
  describe();
 }
 voice.onclick=describe;
 exit.onclick=()=>{if(live())back()};
 action.onclick=()=>{
  if(!live()||action.disabled)return;
  step++;
  render();
  if(step===lab.actions.length)complete(panel,voice,action);
 };
 render();
 return ()=>{closed=true;cancelLocalSpeech()};
}
