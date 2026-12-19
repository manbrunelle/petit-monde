import {speakLocal,cancelLocalSpeech} from './speech-local.mjs';
import {graphicsSession} from './graphics-binding.mjs';
// Safe virtual observations, simplified models, not quantitative experiments.
export const newScience=()=>({temperature:-10,object:'cork',light:'glass',lamp:false});
export function scienceState(s,a){if(a?.type==='heat'&&Number.isInteger(a.value)&&a.value>=-20&&a.value<=40)return {...s,temperature:a.value};if(a?.type==='object'&&['cork','stone','wood'].includes(a.value))return {...s,object:a.value};if(a?.type==='light'&&['glass','cardboard'].includes(a.value))return {...s,light:a.value};if(a?.type==='lamp'&&typeof a.value==='boolean')return {...s,lamp:a.value};return s}
export function observations(s){return {water:s.temperature<0?'solid':s.temperature===0?'transition':'liquid',floats:s.object!=='stone',lightPasses:s.lamp&&s.light==='glass'}}
export function scienceAnimations(s){const v=observations(s);return {temperature:v.water==='transition'||v.water==='liquid'?'animation.07-sciences.glace-fond':null,water:s.object==='cork'?'animation.07-sciences.liege-flotte':s.object==='stone'?'animation.07-sciences.pierre-coule':null,light:v.lightPasses?'animation.07-sciences.lumiere-traverse':null}}
// Record observations only from an actual manipulation, not a hypothesis click.
export function scienceObservationIds(before,after,action){
 if(after===before)return [];
 if(action.type==='heat'){
  if(after.temperature<0)return [0];
  if(after.temperature>0)return before.temperature<=0?[0,1]:[1];
  return before.temperature<0?[0]:[];
 }
 if(action.type==='object')return after.object==='cork'?[2]:after.object==='stone'?[3]:[];
 if((action.type==='lamp'||action.type==='light')&&after.lamp)return after.light==='glass'?[4]:[5];
 return [];
}
// The advanced missions test the opposite case, without penalising a hypothesis.
export function scienceMission(level=0){
 return [
  {id:'heat',title:'Fonte de la glace',question:'Quand la température dépasse 0 °C, la glace…',answers:['reste solide','devient liquide'],correct:1},
  level>=1?{id:'object',title:'Flottabilité',question:'Quand on place un bouchon de liège dans le bac, il…',answers:['flotte','coule'],correct:0,target:'cork'}:{id:'object',title:'Flottabilité',question:'Quand on place une pierre dans le bac, elle…',answers:['flotte','coule'],correct:1,target:'stone'},
  level>=2?{id:'light',title:'Lumière',question:'Quand la lampe éclaire le carton opaque, la lumière…',answers:['traverse','est bloquée'],correct:1,target:'cardboard'}:{id:'light',title:'Lumière',question:'Quand la lampe éclaire la vitre, la lumière…',answers:['traverse','est bloquée'],correct:0,target:'glass'}
 ]
}
export function mountScience(root,{onObservation=()=>{},onSpeaking=()=>{},difficulty=0}={}){let s=newScience(),dead=false;root.classList.add('science-lab','science-focused');const graphics=graphicsSession();const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
const slider=el('input');slider.type='range';slider.min=-20;slider.max=40;slider.value=s.temperature;slider.setAttribute('aria-label','Température virtuelle');const temp=el('p'),tempText=el('span','',temp);const choices=(label,items,initial,action)=>{const group=el('div');group.setAttribute('role','group');group.setAttribute('aria-label',label);group.style.cssText='display:flex;flex-wrap:wrap;gap:6px';const buttons=[];for(const [value,title] of items){const button=el('button',title,group);button.type='button';button.style.cssText='min-height:44px;flex:1;padding:6px';button.setAttribute('aria-pressed',String(value===initial));buttons.push([value,button]);button.onclick=()=>{for(const [v,b] of buttons)b.setAttribute('aria-pressed',String(v===value));manipulate({type:action,value})}}return group};const obj=choices('Objet dans l’eau',[['cork','🟫 Liège'],['stone','🪨 Pierre'],['wood','🪵 Bois']],s.object,'object');const water=el('p'),waterText=el('span','',water);const material=choices('Obstacle à la lumière',[['glass','▫️ Vitre'],['cardboard','▪️ Carton']],s.light,'light');const lamp=el('button','Allumer la lampe');lamp.type='button';const ray=el('p'),rayText=el('span','',ray);const tempMotion=el('div'),waterMotion=el('div'),lightMotion=el('div');for(const panel of [tempMotion,waterMotion,lightMotion]){panel.className='science-device';panel.style.cssText='min-height:120px;display:flex;justify-content:center;align-items:center;background:#e6f1f5;border-radius:16px';}const vessel=el('div',undefined,tempMotion);vessel.style.cssText='position:relative;width:140px;height:110px;border:3px solid #6498ae;border-top:0;border-radius:0 0 15px 15px;overflow:hidden';const liquid=el('div',undefined,vessel);liquid.dataset.science='liquid';liquid.style.cssText='position:absolute;bottom:0;width:100%;background:#76cce8;transition:height .6s';const ice=el('span','🧊',vessel);ice.dataset.science='ice';ice.style.cssText='position:absolute;left:30%;bottom:8%;font-size:48px;transition:transform .6s,opacity .6s';const optics=el('div',undefined,lightMotion);optics.style.cssText='position:relative;width:240px;height:100px;background:#243348;border-radius:12px;overflow:hidden';const bulb=el('span','💡',optics);bulb.style.cssText='position:absolute;left:4%;top:30%;font-size:32px';const barrier=el('div',undefined,optics);barrier.style.cssText='position:absolute;left:49%;top:10%;width:12px;height:80%;z-index:2';const beam=el('div',undefined,optics);beam.dataset.science='beam';beam.style.cssText='position:absolute;left:18%;top:42%;height:16%;background:#ffe17a;box-shadow:0 0 12px #ffe17a;transition:width .3s';const tank=el('div',undefined,waterMotion);tank.style.cssText='position:relative;width:180px;height:110px;border:3px solid #6498ae;border-top:0;background:linear-gradient(transparent 15%,#81cbe5 15%);overflow:hidden';const floating=el('span','',tank);floating.dataset.science='floating';floating.style.cssText='position:absolute;left:45%;font-size:30px;transition:top .65s ease';temp.after(tempMotion);water.after(waterMotion);ray.after(lightMotion);const lastGraphics=new WeakMap();function attachOnce(node,slot){if(lastGraphics.get(node)===slot)return;lastGraphics.set(node,slot);graphics.attach(node,slot)}function paint(){const v=observations(s);const melt=v.water==='solid'?0:v.water==='transition'?.5:1;liquid.style.height=(melt*55)+'%';ice.style.transform='scale('+(1-melt*.85)+')';ice.style.opacity=String(1-melt);barrier.style.background=s.light==='glass'?'#9ddce899':'#96633e';beam.style.width=!s.lamp?'0%':v.lightPasses?'80%':'31%';beam.style.opacity=s.lamp?'1':'0';tempText.textContent=s.temperature+' °C : '+({solid:'🧊 glace',transition:'🧊 💧 changement d’état',liquid:'💧 eau liquide'})[v.water];floating.textContent=s.object==='stone'?'🪨':s.object==='wood'?'🪵':'🟫';floating.style.top=v.floats?'4%':'65%';waterText.textContent=v.floats?'L’objet flotte à la surface.':'L’objet coule au fond.';rayText.textContent=!s.lamp?'Lampe éteinte.':v.lightPasses?'💡 → ▫️ → lumière transmise':'💡 → ▪️ lumière bloquée';lamp.textContent=s.lamp?'Éteindre la lampe':'Allumer la lampe';attachOnce(temp,'science.water.'+(v.water==='liquid'?'liquid':'solid'));attachOnce(water,'science.float.'+s.object);attachOnce(ray,'science.light.'+(!s.lamp?'off':v.lightPasses?'through':'blocked'));const a=scienceAnimations(s);graphics.attachAnimation(tempMotion,active==='heat'?a.temperature:null);graphics.attachAnimation(waterMotion,active==='object'?a.water:null);graphics.attachAnimation(lightMotion,active==='light'?a.light:null)}const stationNav=el('nav');stationNav.className='science-navigation';stationNav.setAttribute('aria-label','Postes du laboratoire');const stations=el('div');stations.className='science-stations';
const footer=el('div');footer.className='science-feedback-bar';const feedback=el('p','Choisis une hypothèse, puis manipule l’expérience.',footer);feedback.className='science-verdict';feedback.setAttribute('aria-live','polite');const replay=el('button','🔊 Réécouter Rex',footer);replay.type='button';replay.disabled=true;
const predictions=new Map(),groups=new Map(),panels=new Map(),tabs=new Map(),notes=new Map(),seen=new Set();let active='heat';
const speak=text=>{if(dead)return;const requested=performance.now();feedback.dataset.audioStatus='requested';delete feedback.dataset.audioDelay;const stop=()=>onSpeaking(false);const ok=speakLocal(text,{valid:()=>!dead&&root.isConnected,onStart:()=>{feedback.dataset.audioStatus='started';feedback.dataset.audioDelay=String(Math.round(performance.now()-requested));onSpeaking(true)},onEnd:()=>{feedback.dataset.audioStatus='ended';stop()},onError:()=>{feedback.dataset.audioStatus='error';stop()},onCancel:stop});if(!ok)feedback.dataset.audioStatus='unavailable'};
replay.onclick=()=>speak(feedback.textContent);
const mission=scienceMission(difficulty),verification=new Map(mission.map(p=>[p.id,p]));
const controlsById={heat:[slider,tempMotion,temp],object:[obj,waterMotion,water],light:[material,lamp,lightMotion,ray]};
const plans=mission.map(p=>[p.id,p.title,p.question,p.answers,p.correct,controlsById[p.id]]);
const required={heat:[0,1],object:[2,3],light:[4,5]};
function selectStation(id){
 if(dead||!panels.has(id))return;active=id;cancelLocalSpeech();onSpeaking(false);
 for(const [key,panel] of panels){panel.hidden=key!==id;tabs.get(key).setAttribute('aria-pressed',String(key===id))}
 feedback.textContent=notes.get(id)||verification.get(id).question;replay.disabled=false;paint()
}

for(const [id,title,question,answers,correct,controls] of plans){
 const station=el('section',undefined,stations);station.className='science-station';station.dataset.experiment=id;station.setAttribute('aria-label',title);panels.set(id,station);
 const tab=el('button',title,stationNav);tab.type='button';tab.dataset.station=id;tab.setAttribute('aria-pressed','false');tabs.set(id,tab);tab.onclick=()=>{selectStation(id);speak(feedback.textContent)};
 const controlsPanel=el('div',undefined,station);controlsPanel.className='science-controls';el('p',question,controlsPanel).className='science-question';
 const group=el('div',undefined,controlsPanel);group.className='science-hypothesis';group.setAttribute('role','group');group.setAttribute('aria-label','Hypothèse : '+title);groups.set(id,group);
 answers.forEach((answer,i)=>{const button=el('button',answer,group);button.type='button';button.setAttribute('aria-pressed','false');button.onclick=()=>{predictions.set(id,i);for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));group.dataset.result='pending';notes.set(id,'Hypothèse enregistrée. Manipule le dispositif pour vérifier.');feedback.textContent=notes.get(id);replay.disabled=true;cancelLocalSpeech();onSpeaking(false)}});
 for(const control of controls){if(control.classList.contains('science-device'))station.prepend(control);else controlsPanel.append(control)}
}
function report(id,explanation,verified){
 const group=groups.get(id),prediction=predictions.get(id),correct=verification.get(id).correct;
 if(verified&&prediction!==undefined){group.dataset.result=prediction===correct?'confirmed':'revised';feedback.textContent=(prediction===correct?'Ton hypothèse est confirmée ! ':'Ton hypothèse a changé grâce à l’expérience. ')+explanation}
 else feedback.textContent=explanation;
 notes.set(id,feedback.textContent);replay.disabled=false;speak(feedback.textContent);
}
function manipulate(action){
 const before=s;s=scienceState(s,action);paint();
 if(s===before)return;
 const ids=scienceObservationIds(before,s,action);
 if(action.type==='heat'){
  // Avoid restarting speech continuously while dragging the temperature slider.
  const a=observations(before).water,b=observations(s).water;
  if(a!==b)report('heat',b==='liquid'?'La glace fond et devient liquide.':b==='solid'?'Dans ce modèle, l’eau redevient solide sous zéro degré.':'À zéro degré, on observe le changement d’état.',b==='liquid');
 }else if(action.type==='object')report('object',s.object==='stone'?'La pierre coule au fond du bac.':s.object==='cork'?'Le liège flotte à la surface.':'Ce morceau de bois flotte dans notre simulation.',s.object===verification.get('object').target);
 else if(s.lamp)report('light',s.light==='glass'?'La vitre transparente laisse passer la lumière.':'Le carton opaque bloque le faisceau lumineux.',s.light===verification.get('light').target);
 for(const id of ids){seen.add(id);onObservation(id)}for(const [key,requiredIds] of Object.entries(required))if(requiredIds.every(id=>seen.has(id))){tabs.get(key).dataset.complete='true';tabs.get(key).setAttribute('aria-label',verification.get(key).title+' · observations réalisées')}
}
slider.oninput=()=>manipulate({type:'heat',value:Number(slider.value)});lamp.onclick=()=>manipulate({type:'lamp',value:!s.lamp});
paint();selectStation(active);return ()=>{dead=true;cancelLocalSpeech();onSpeaking(false);graphics.close();root.classList.remove('science-lab','science-focused')}
}
