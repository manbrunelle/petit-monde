import {VEHICLES,GARAGE_PAINTS,GARAGE_RIMS,GARAGE_MISSIONS,newGarageProfile,validateGarageProfile,garageCarOptions,selectGarageVehicle,customizeGarage,recordGarageMission,configuredVehicle} from './garage.mjs';

// These are imaginary repairs on a toy model, never instructions for real vehicles.
const MISSIONS={
 wheel:{intro:'Oh ! Une roue de cette voiture miniature est abîmée. Trouve ce qui ne va pas.',answer:'wheel',part:'wheel',clue:'Une roue permet à la voiture de rouler.',spots:0},
 light:{intro:'Le phare de la voiture miniature ne s’allume plus. Trouve le bon élément.',answer:'light',part:'light',clue:'Le phare sert à éclairer la route.',spots:0},
 wash:{intro:'La voiture est pleine de boue ! Choisis l’objet qui permet de la nettoyer.',answer:'sponge',part:null,clue:'L’éponge sert à enlever la saleté.',spots:6},
 window:{intro:'On voit mal à travers la vitre. Choisis l’objet qui permet de la nettoyer.',answer:'cloth',part:null,clue:'Une vitre propre aide à mieux voir la route.',spots:4}
};
const choices={wheel:'Roue',light:'Phare',battery:'Batterie',sponge:'Éponge',cloth:'Chiffon doux',seat:'Siège'};
const wrongFacts={wheel:'La roue permet de rouler.',light:'Le phare éclaire la route.',battery:'La batterie fournit de l’électricité.',sponge:'L’éponge nettoie la carrosserie.',cloth:'Le chiffon nettoie les vitres.',seat:'Le siège permet de s’asseoir.'};
export const MUD_SPOTS=Object.freeze([[321,315],[382,345],[441,298],[507,332],[566,342],[700,316]]);
export const GLASS_SPOTS=Object.freeze([[350,260],[400,251],[478,254],[526,267]]);
export function newRepairMission(id){if(!Object.hasOwn(MISSIONS,id))throw Error('Mission inconnue');return {id,stage:'diagnose',cleaned:[],lifted:false,fixed:false,done:false,feedback:MISSIONS[id].intro}}
export function repairChoices(s){if(s.stage==='diagnose')return s.id==='wheel'?['light','wheel','battery']:s.id==='light'?['seat','battery','light']:s.id==='wash'?['wheel','sponge','light']:['battery','cloth','wheel'];if(s.stage==='choose')return s.id==='wheel'?['light','battery','wheel']:['light','wheel','seat'];return []}
export function repairStep(s,a){
 if(!a||s.done)return s;const m=MISSIONS[s.id];if(!m)return s;
 const change=(patch,feedback)=>({...s,...patch,feedback});
 const wrong=()=>change({},'Essaie encore. '+(wrongFacts[a.value]||'Observe la voiture.')+' '+m.clue);
 if(s.stage==='diagnose'&&a.type==='answer'){
  if(a.value!==m.answer)return wrong();
  return change({stage:s.id==='wheel'?'lift':m.spots?'scrub':'choose'},s.id==='wheel'?'Bravo ! Fais monter le pont virtuel.':m.spots?'Bravo ! Frotte les taches sur la voiture.':m.clue+' Choisis le phare de remplacement.');
 }
 if(s.stage==='lift'&&a.type==='lift')return change({lifted:true,stage:'choose'},'La voiture miniature est sur le pont. Trouve la bonne roue.');
 if(s.stage==='choose'&&a.type==='answer'){
  if(a.value!==m.part)return wrong();
  return change({stage:'fit'},'Parfait ! Dépose '+(s.id==='wheel'?'la roue':'le phare')+' sur la zone qui clignote, ou touche cette zone.');
 }
 if(s.stage==='fit'&&a.type==='fit'){
  if(a.value!==m.part)return change({},'Cherche la zone indiquée sur la voiture.');
  return change({fixed:true,stage:s.id==='wheel'?'lower':'test'},s.id==='wheel'?'Bravo, la roue miniature est en place ! Fais redescendre le pont.':'Le phare est à sa place. Teste la lumière.');
 }
 if(s.stage==='lower'&&a.type==='lower')return change({lifted:false,stage:'test'},'La voiture est au sol. Vérifie que sa roue tourne.');
 if(s.stage==='test'&&a.type==='test')return change({done:true,stage:'done'},'Bravo ! '+m.clue+' La voiture est prête pour une nouvelle aventure.');
 if(s.stage==='scrub'&&a.type==='scrub'&&Number.isInteger(a.index)&&a.index>=0&&a.index<m.spots&&!s.cleaned.includes(a.index)){
  const cleaned=[...s.cleaned,a.index];return change({cleaned,stage:cleaned.length===m.spots?'rinse':'scrub'},cleaned.length===m.spots?'Toutes les taches ont disparu ! Termine le nettoyage.':cleaned.length+' / '+m.spots+' taches nettoyées.');
 }
 if(s.stage==='rinse'&&a.type==='rinse')return change({fixed:true,done:true,stage:'done'},'Bravo ! '+m.clue+' La voiture est toute propre !');
 return s
}
const TARGETS={wheel:[644,370],light:[741,304]};
function rounded(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function ellipse(ctx,x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function polygon(ctx,points,color,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.lineWidth=2.5;ctx.strokeStyle=stroke;ctx.stroke()}}
function wheel(ctx,x,y,v,bad,rotation=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ellipse(ctx,0,0,46,bad?31:46,'#202930');ellipse(ctx,0,0,39,bad?25:39,'#353f46');ellipse(ctx,0,0,27,bad?19:27,'#c5ced1');ellipse(ctx,0,0,23,bad?15:23,'#626f76');const n=v.rims==='sport'?7:v.rims==='star'?5:4;
 for(let j=0;j<n;j++){ctx.save();ctx.rotate(j*Math.PI*2/n);polygon(ctx,[[-4,-7],[-7,-23],[5,-23],[4,-7]],'#dce4e4');ctx.restore()}ellipse(ctx,0,0,8,7,'#a7b5b8');ctx.restore()
}
// Shared model identity and color, exterior view without a cutaway.
export function drawExteriorCar(ctx,v,{brokenWheel=false,brokenLight=false,removeWheel=false,removeLight=false,lit=false,lift=0,rotation=0}={}){
 ctx.save();ctx.translate(0,-lift);
 const high=v.roof==='terrain'?189:v.roof==='sport'?227:205;
 ellipse(ctx,480,407,281,13,'#15323342');
 const body=ctx.createLinearGradient(0,high,0,390);body.addColorStop(0,v.color);body.addColorStop(.45,v.color);body.addColorStop(1,v.dark);
 ctx.beginPath();ctx.moveTo(185,345);ctx.quadraticCurveTo(187,292,229,280);ctx.lineTo(284,267);ctx.lineTo(320,high+20);ctx.quadraticCurveTo(341,high,395,high);ctx.lineTo(471,high);ctx.quadraticCurveTo(511,high+2,550,high+24);ctx.lineTo(606,265);ctx.quadraticCurveTo(676,270,730,287);ctx.quadraticCurveTo(758,296,766,330);ctx.lineTo(765,369);ctx.lineTo(693,382);ctx.lineTo(691,370);ctx.arc(644,370,48,0,Math.PI,true);ctx.lineTo(367,370);ctx.arc(320,370,48,0,Math.PI,true);ctx.lineTo(206,375);ctx.quadraticCurveTo(183,367,185,345);ctx.closePath();ctx.fillStyle=body;ctx.fill();ctx.strokeStyle='#243b43';ctx.lineWidth=3;ctx.stroke();
 const glass=ctx.createLinearGradient(0,high+10,0,280);glass.addColorStop(0,'#e1f4f4');glass.addColorStop(1,'#6fa0b0');
 polygon(ctx,[[299,270],[335,high+16],[394,high+12],[396,270]],glass,'#375c6d');
 polygon(ctx,[[410,high+12],[473,high+12],[505,high+24],[559,270],[410,270]],glass,'#375c6d');
 ctx.strokeStyle='#ffffff99';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(345,high+24);ctx.lineTo(375,high+24);ctx.moveTo(430,high+23);ctx.lineTo(473,high+23);ctx.stroke();
 ctx.strokeStyle=v.dark;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(402,274);ctx.lineTo(400,357);ctx.lineTo(380,365);ctx.moveTo(565,278);ctx.lineTo(576,353);ctx.stroke();
 rounded(ctx,379,285,22,6,3,'#e0e5e3');rounded(ctx,536,285,21,6,3,'#e0e5e3');
 rounded(ctx,535,266,30,11,5,v.dark,'#2d4d56');rounded(ctx,186,315,18,26,6,'#a93438','#633038');
 if(v.stripes){ctx.fillStyle='#fff4ce';ctx.fillRect(214,316,503,7);ctx.fillRect(214,327,503,3)}
 if(lit&&!brokenLight&&!removeLight){const beam=ctx.createLinearGradient(744,303,900,303);beam.addColorStop(0,'#fff3b7c9');beam.addColorStop(1,'#fff3b700');polygon(ctx,[[741,297],[900,254],[900,352],[741,314]],beam)}
 rounded(ctx,723,292,35,22,7,removeLight?'#263840':brokenLight?'#8b9597':'#fff0a5','#394e58');
 rounded(ctx,191,354,35,14,7,'#425056');rounded(ctx,727,355,37,14,6,'#435158');
 wheel(ctx,320,370,v,false,rotation);if(!removeWheel)wheel(ctx,644,370,v,brokenWheel,rotation);else ellipse(ctx,644,370,10,10,'#687d86');
 ctx.restore()
}
function drawGarage(ctx,car,mission,lift,phase,mode){
 const wash=mission?.id==='wash'||mission?.id==='window',work=mode==='mission',s=work?mission:null;
 ctx.clearRect(0,0,900,490);const wall=ctx.createLinearGradient(0,0,0,360);wall.addColorStop(0,'#e6eee8');wall.addColorStop(1,'#aac1bc');ctx.fillStyle=wall;ctx.fillRect(0,0,900,370);
 ctx.fillStyle='#7c9691';ctx.fillRect(0,351,900,19);const floor=ctx.createLinearGradient(0,370,0,490);floor.addColorStop(0,'#8e9b9b');floor.addColorStop(1,'#ccd5cf');ctx.fillStyle=floor;ctx.fillRect(0,370,900,120);
 ctx.strokeStyle='#738c8b66';ctx.lineWidth=2;for(let i=-1;i<10;i++){ctx.beginPath();ctx.moveTo(450+(i-4)*55,370);ctx.lineTo(i*160-200,490);ctx.stroke()}
 rounded(ctx,205,18,586,337,12,'#617c80','#3c5a60');rounded(ctx,216,28,564,325,8,'#c6d2cf');
 for(let y=53;y<351;y+=38){ctx.fillStyle='#a1b3b0';ctx.fillRect(218,y,560,4);ctx.fillStyle='#e7efec';ctx.fillRect(218,y+4,560,2)}
 for(const x of [271,402,533,664])rounded(ctx,x,48,83,27,6,'#e9f4ee','#66878d');
 rounded(ctx,25,25,140,175,10,'#bccdc5','#748d88');
 for(let y=43;y<189;y+=18)for(let x=39;x<156;x+=18){ellipse(ctx,x,y,2,2,'#80928b')}
 // Tool silhouettes and drawer unit clearly read as a workshop.
 ctx.strokeStyle='#516870';ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(51,66);ctx.lineTo(91,106);ctx.moveTo(86,65);ctx.lineTo(128,115);ctx.moveTo(58,145);ctx.lineTo(109,145);ctx.stroke();ellipse(ctx,49,65,11,11,'#627e87');rounded(ctx,101,135,36,19,4,'#c6944f');
 rounded(ctx,25,215,140,142,8,'#38666a','#264b52');for(let y=225;y<352;y+=31){rounded(ctx,32,y,126,24,3,'#5e8a90');rounded(ctx,82,y+6,25,4,2,'#dfe5df')}
 rounded(ctx,25,353,140,9,3,'#304d54');ctx.fillStyle='#2e4247';ctx.fillRect(36,362,14,11);ctx.fillRect(140,362,14,11);
 // Two columns and moving platform; car genuinely rises with the platform.
 for(const x of [171,791]){rounded(ctx,x,110,24,318,5,'#c76b47','#713f35');rounded(ctx,x+5,126,14,264,3,'#8f4937');rounded(ctx,x-8,426,40,9,4,'#59666a')}
 ctx.fillStyle='#4b6067';ctx.fillRect(225,417-lift,507,13);ctx.fillStyle='#dca747';for(let x=229;x<731;x+=28){polygon(ctx,[[x,418-lift],[x+10,418-lift],[x+19,429-lift],[x+9,429-lift]],'#e4b54e')}
 const missingWheel=s?.id==='wheel'&&s.stage==='fit',missingLight=s?.id==='light'&&s.stage==='fit';
 drawExteriorCar(ctx,car,{lift,brokenWheel:s?.id==='wheel'&&!s.fixed,brokenLight:s?.id==='light'&&!s.fixed,removeWheel:missingWheel,removeLight:missingLight,lit:s?.id==='light'&&s.done,rotation:s?.id==='wheel'&&s.done?phase*5:0});
 if(s&&wash){const spots=s.id==='wash'?MUD_SPOTS:GLASS_SPOTS;spots.forEach(([x,y],i)=>{if(s.cleaned.includes(i))return;ctx.save();ctx.translate(x,y-lift);ctx.rotate(i*.53);ellipse(ctx,0,0,23,11,s.id==='wash'?'#765039dd':'#b0a68ac9');ellipse(ctx,12,-7,11,7,s.id==='wash'?'#956741dc':'#c6bda8d0');ellipse(ctx,-15,6,9,6,s.id==='wash'?'#573e30cc':'#aa9f83bd');ctx.restore()})}
 if(s?.stage==='fit'){const [x,y]=TARGETS[MISSIONS[s.id].part];ctx.strokeStyle=phase%1<.5?'#ffe481':'#fff9e0';ctx.lineWidth=5;ctx.setLineDash([9,7]);ctx.beginPath();ctx.arc(x,y-lift, s.id==='wheel'?50:31,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}
 if(s?.stage==='scrub'){const spots=s.id==='wash'?MUD_SPOTS:GLASS_SPOTS;for(const [i,[x,y]] of spots.entries()){if(s.cleaned.includes(i))continue;ctx.strokeStyle='#f8eabd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-lift,28,0,Math.PI*2);ctx.stroke()}}
 if(s?.done){ctx.fillStyle='#fff4c2';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText('✓',850,76)}
}
export function mountGarageWorkshop(root,{load=()=>newGarageProfile(),save=()=>{},back,drive,valid=()=>true,speak=()=>{}}){
 let profile=validateGarageProfile(load()),mission=null,mode='menu',dead=false,lift=0,animation=0,lastTime=0,phase=0,activePointer=null,pendingSave=false;
 const alive=()=>!dead&&root.isConnected&&valid();
 const el=(tag,text,p=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;p.append(n);return n};
 const btn=(p,label,fn,action)=>{const b=el('button',label,p);b.type='button';if(action)b.dataset.missionAction=action;b.onclick=()=>{if(alive())fn()};return b};
 root.classList.add('garage-workshop');
 const heading=el('h2','Mon garage interactif');heading.className='garage-workshop-title';
 const picker=el('div');picker.className='garage-car-picker';for(const v of VEHICLES){const b=btn(picker,v.name,()=>{if(commit(selectGarageVehicle(profile,v.id))){if(mode==='mission')startMission(mission.id);else render()}});b.dataset.car=v.id}
 const scene=el('div');scene.className='garage-shop-scene';const board=el('canvas',undefined,scene);board.width=900;board.height=490;board.className='garage-shop-board';board.setAttribute('aria-label','Voiture miniature dans le garage');board.style.touchAction='none';
 const panel=el('section');panel.className='garage-shop-panel';const sub=el('h3','',panel);const status=el('p','',panel);status.setAttribute('aria-live','polite');const actions=el('div',undefined,panel);actions.className='garage-shop-actions';
 const nav=el('div');nav.className='garage-shop-nav';btn(nav,'Retour au garage',back);btn(nav,'Mes missions',()=>{mode='menu';mission=null;pendingSave=false;render()},'menu');btn(nav,'Écouter Rex',()=>speak(status.textContent),'voice');btn(nav,'Essayer ma voiture',()=>drive(profile.selected),'drive');
 const ctx=board.getContext('2d');const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function commit(p){try{save(validateGarageProfile(p));profile=p;return true}catch(e){status.textContent='Sauvegarde impossible. Réessaie.';return false}}
 function say(msg,voice=true){status.textContent=msg;if(voice)speak(msg)}
 function startMission(id){mission=newRepairMission(id);mode='mission';pendingSave=false;render();speak(mission.feedback)}
 function act(a){if(!mission||pendingSave)return;const next=repairStep(mission,a);if(next===mission)return;mission=next;if(mission.done&&!commit(recordGarageMission(profile,mission.id)))pendingSave=true;render();if(!pendingSave&&(a.type!=='scrub'||mission.stage==='rinse'))speak(mission.feedback)}
 function paintFrame(){
  const target=mission?.lifted&&mode==='mission'?100:0;lift=reduced?target:lift+(target-lift)*.20;if(Math.abs(target-lift)<.5)lift=target;
  drawGarage(ctx,configuredVehicle(profile),mission,lift,phase,mode);
  board.dataset.car=profile.selected;board.dataset.paint=configuredVehicle(profile).paint;board.dataset.rims=configuredVehicle(profile).rims;board.dataset.lift=String(Math.round(lift));board.dataset.stage=mission?.stage||mode;board.dataset.cleaned=String(mission?.cleaned.length||0);
 }
 function loop(t){if(!alive())return;phase+=(lastTime?Math.min(.1,(t-lastTime)/1000):0);lastTime=t;const target=mission?.lifted&&mode==='mission'?100:0;if(lift!==target||(!reduced&&(mission?.stage==='fit'||mission?.id==='wheel'&&mission?.done)))paintFrame();animation=requestAnimationFrame(loop)}
 function point(e){const r=board.getBoundingClientRect();return [(e.clientX-r.left)*board.width/r.width,(e.clientY-r.top)*board.height/r.height+lift]}
 function hit(e,fit=true){if(mode!=='mission'||!mission)return;const [x,y]=point(e);
  if(mission.stage==='scrub'){const spots=mission.id==='wash'?MUD_SPOTS:GLASS_SPOTS;for(const [i,p] of spots.entries())if(Math.hypot(x-p[0],y-p[1])<38&&!mission.cleaned.includes(i)){act({type:'scrub',index:i});break}}
  else if(fit&&mission.stage==='fit'){const p=TARGETS[MISSIONS[mission.id].part];if(Math.hypot(x-p[0],y-p[1])<60)act({type:'fit',value:MISSIONS[mission.id].part})}
 }
 board.onpointerdown=e=>{if(!alive()||activePointer!==null)return;activePointer=e.pointerId;try{board.setPointerCapture(e.pointerId)}catch{};e.preventDefault();hit(e)};
 board.onpointermove=e=>{if(alive()&&activePointer===e.pointerId)hit(e,false)};
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=()=>{activePointer=null};
 function optionButton(key){const b=btn(actions,choices[key],()=>act({type:'answer',value:key}),'answer');b.dataset.option=key;return b}
 function render(){if(!alive())return;root.dataset.shopMode=mode;picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.car===profile.selected)));actions.replaceChildren();sub.textContent=mode==='customize'?'Personnalise ta voiture':mode==='mission'?GARAGE_MISSIONS[mission.id]:'Choisis une mission';paintFrame();
  if(mode==='menu'){say('À toi de jouer dans ce garage de voitures miniatures.',false);for(const [id,name] of Object.entries(GARAGE_MISSIONS)){const b=btn(actions,name,()=>startMission(id),'mission');b.dataset.repair=id;if(profile.completed.includes(id)){b.dataset.complete='true';b.setAttribute('aria-label',name+', déjà réussie')}}btn(actions,'Peinture et jantes',()=>{mode='customize';mission=null;render()},'customize');return}
  if(mode==='customize'){say('Choisis la couleur, les jantes et les bandes de ta voiture.',false);const opts=garageCarOptions(profile);const colors=el('div',undefined,actions);colors.className='garage-paint-options';for(const [key,p] of Object.entries(GARAGE_PAINTS)){const b=btn(colors,p.name,()=>{if(commit(customizeGarage(profile,profile.selected,{paint:key})))render()},'paint');b.dataset.paint=key;b.style.setProperty('--swatch',p.color||configuredVehicle(newGarageProfile(),profile.selected).color);b.setAttribute('aria-pressed',String(opts.paint===key))}
   const rims=el('div',undefined,actions);rims.className='garage-rim-options';for(const [key,label] of Object.entries(GARAGE_RIMS)){const b=btn(rims,label,()=>{if(commit(customizeGarage(profile,profile.selected,{rims:key})))render()},'rims');b.dataset.rim=key;b.setAttribute('aria-pressed',String(opts.rims===key))}
   const stripes=btn(actions,opts.stripes?'Retirer les bandes':'Ajouter des bandes',()=>{if(commit(customizeGarage(profile,profile.selected,{stripes:!opts.stripes})))render()},'stripes');stripes.setAttribute('aria-pressed',String(opts.stripes));return
  }
  say(pendingSave?'Sauvegarde impossible. Réessaie.':mission.feedback,false);
  const stage=mission.stage;
  if(stage==='diagnose'||stage==='choose'){for(const k of repairChoices(mission))optionButton(k)}
  else if(stage==='lift')btn(actions,'Monter le pont virtuel',()=>act({type:'lift'}),'lift');
  else if(stage==='fit'){
   const part=MISSIONS[mission.id].part;let ignoreClick=false;const b=btn(actions,part==='wheel'?'Placer la roue':'Placer le phare',()=>{if(!ignoreClick)act({type:'fit',value:part});ignoreClick=false},'fit');b.style.touchAction='none';let drag=null;
   b.onpointerdown=e=>{ignoreClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId)}catch{}};
   b.onpointerup=e=>{if(!drag)return;const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12;drag=null;if(moved){e.preventDefault();ignoreClick=true;hit(e)}};b.onpointercancel=()=>{drag=null};
  }
  else if(stage==='lower')btn(actions,'Redescendre le pont',()=>act({type:'lower'}),'lower');
  else if(stage==='test')btn(actions,mission.id==='wheel'?'Tester la roue':'Allumer le phare',()=>act({type:'test'}),'test');
  else if(stage==='scrub')btn(actions,'Nettoyer la tache suivante',()=>{const count=MISSIONS[mission.id].spots,i=Array.from({length:count},(_,i)=>i).find(i=>!mission.cleaned.includes(i));if(i!==undefined)act({type:'scrub',index:i})},'scrub');
  else if(stage==='rinse')btn(actions,'Terminer le nettoyage',()=>act({type:'rinse'}),'rinse');
  else if(stage==='done'){if(pendingSave)btn(actions,'Réessayer la sauvegarde',()=>{if(commit(recordGarageMission(profile,mission.id))){pendingSave=false;render();speak(mission.feedback)}},'retry');else{btn(actions,'Nouvelle mission',()=>{mode='menu';mission=null;render()},'next');btn(actions,'Conduire ma voiture',()=>drive(profile.selected),'drive-now')}}
 }
 render();animation=requestAnimationFrame(loop);return ()=>{dead=true;cancelAnimationFrame(animation);root.classList.remove('garage-workshop')};
}
