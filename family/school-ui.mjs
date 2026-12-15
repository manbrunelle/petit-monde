import {SKILLS,STAGES,newSchool,localDay,unlocked,nextSkill,progress,levelFor,exerciseFor,record,recordPractice,configure,overrideDay,TRACE_PATHS} from './school.mjs';
function speech(t){if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)return false;const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);return true}
export function mountSchool(root,{load,save,mode='home',onGames,valid=()=>true}){
 let disposed=false,state=load()||newSchool(),round=0;const day=()=>localDay();
 const el=(tag,t,p=root)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;p.append(e);return e};
 const btn=(p,t,f)=>{const b=el('button',t,p);b.type='button';b.onclick=()=>{if(disposed||!valid())return;try{f()}catch(e){el('p',e.message)}};return b};
 const store=s=>{if(!valid())throw Error('Profil indisponible');save(s);state=s};
 const clear=()=>{root.replaceChildren();globalThis.speechSynthesis?.cancel()};
 function home(){clear();el('h2','Mission explorateur');if(!unlocked(state,day())){el('p','Une petite mission avant les jeux. Tu peux demander de l’aide à tout moment.');btn(root,'Commencer la mission',()=>question(nextSkill(state,day(),true),true));btn(root,'Mon école',work);return}
  el('p','Ta mission du jour est prête !');btn(root,'📚 Mode travail',work);btn(root,'🎮 Mode détente',onGames);
 }
 function work(){clear();el('h2','Mon école');btn(root,'Retour',home);btn(root,'Ma mission personnalisée',()=>question(nextSkill(state,day()),false));const grid=el('div');grid.className='grid';for(const [k,v] of Object.entries(SKILLS))btn(grid,v.icon+' '+v.label,()=>k==='trace'?trace():question(k,false))}
 function question(k,gate){clear();const today=day();if(gate&&unlocked(state,today))return home();const e=exerciseFor(k,levelFor(state,k),((Date.now()>>>0)+progress(state,k).total*997+round++)>>>0);let assisted=false,attempted=false,finished=false;
  el('h2',SKILLS[k].label);btn(root,'Retour',gate?home:work);el('p',e.prompt);const feedback=el('p','');feedback.setAttribute('aria-live','polite');
  const voice=btn(root,'🔊 Écouter la consigne',()=>{if(!speech(e.prompt+(e.listen?' '+e.listen:''))){if(e.listen){assisted=true;feedback.textContent='Demande à un adulte de lire ce mot : '+e.listen}else feedback.textContent=e.prompt}});
  if(e.listen){const b=btn(root,'Écouter le mot',()=>{if(!speech(e.listen)){assisted=true;feedback.textContent='À faire lire par un adulte : '+e.listen}});b.setAttribute('aria-label','Écouter le mot de l’exercice')}
  const art=el('div');art.className='school-visual';if(e.visual){const v=e.visual;if(v.kind==='pattern')el('p',v.items.join(' ')+' ❓',art);else{for(let i=0;i<v.a;i++){const x=btn(art,v.kind==='remove'&&i>=v.a-v.b?'🦖 ✕':'🦖',()=>{x.classList.toggle('counted');x.setAttribute('aria-pressed',String(x.classList.contains('counted')))});x.setAttribute('aria-pressed','false')}if(v.kind==='add'){el('span',' + ',art);for(let i=0;i<v.b;i++){const x=btn(art,'🦕',()=>{x.classList.toggle('counted');x.setAttribute('aria-pressed',String(x.classList.contains('counted')))});x.setAttribute('aria-pressed','false')}}}}
  btn(root,'💡 Explique-moi',()=>{assisted=true;feedback.textContent=e.lesson;speech(e.lesson)});
  const choices=el('div');choices.className='row';function finish(correct){if(finished)return;store(record(state,k,{correct,assisted:assisted||attempted,day:today,gate}));finished=true;for(const b of choices.querySelectorAll('button'))b.disabled=true;feedback.textContent=correct?'Bravo !':'Tu pourras réessayer une autre fois. '+e.lesson;btn(root,'Continuer',()=>gate?(unlocked(state,day())?home():question(nextSkill(state,day(),true),true)):question(k,false))}
  for(const a of e.options)btn(choices,String(a),()=>{if(finished)return;if(a===e.answer){finish(true);return}attempted=true;assisted=true;feedback.textContent='Essaie encore. '+e.lesson;});btn(root,'Passer avec de l’aide',()=>{assisted=true;finish(false)});
 }
 function trace(){clear();el('h2','Atelier du geste');btn(root,'Retour',work);el('p','Suis le chemin avec ton doigt, puis reproduis-le sur du papier. Ce dessin est un entraînement, pas une note.');let idx=0,drawing=false;
  const label=el('p',''),canvas=el('canvas');canvas.width=300;canvas.height=160;canvas.className='trace-canvas';canvas.setAttribute('aria-label','Surface de tracé libre');const c=canvas.getContext('2d');
  function paint(){label.textContent=TRACE_PATHS[idx].label;c.clearRect(0,0,300,160);c.lineWidth=7;c.strokeStyle='#a5bab4';c.setLineDash([6,7]);c.beginPath();TRACE_PATHS[idx].points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();if(idx===3){c.beginPath();c.moveTo(98,90);c.lineTo(202,90);c.stroke()}c.setLineDash([]);c.strokeStyle='#216655';c.lineWidth=4;c.lineCap='round'}
  function xy(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*160/r.height]}
  canvas.onpointerdown=e=>{drawing=true;canvas.setPointerCapture(e.pointerId);c.beginPath();c.moveTo(...xy(e))};canvas.onpointermove=e=>{if(drawing){c.lineTo(...xy(e));c.stroke()}};canvas.onpointerup=canvas.onpointercancel=()=>{drawing=false};btn(root,'Effacer',paint);btn(root,'J’ai terminé',()=>{store(recordPractice(state));idx=(idx+1)%TRACE_PATHS.length;paint()});paint()
 }
 if(mode==='work')work();else home();
 return ()=>{disposed=true;globalThis.speechSynthesis?.cancel()}
}
export function mountSchoolParents(root,{load,save,authorized}){
 let s=load()||newSchool();const el=(tag,t,p=root)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;p.append(e);return e};
 const btn=(p,t,f)=>{const b=el('button',t,p);b.type='button';b.onclick=()=>{if(!authorized())return;try{f()}catch(e){el('p',e.message)}};return b};
 const store=x=>{if(!authorized())throw Error('Accès parent requis');save(x);s=x};
 function render(){root.replaceChildren();el('h2','Suivi pédagogique');el('p','Les réussites autonomes sont distinctes des réponses aidées. Les niveaux sont des indicateurs internes, pas une évaluation scolaire.');const stage=el('select');stage.setAttribute('aria-label','Horizon pédagogique');for(const v of STAGES){const o=el('option',v,stage);o.value=v}stage.value=s.settings.stage;const gate=el('select');gate.setAttribute('aria-label','Exercices de la mission quotidienne');for(const v of [0,1,2]){const o=el('option',v===0?'Mission désactivée':v+' exercice(s)',gate);o.value=v}gate.value=s.settings.gate;
 btn(root,'Enregistrer les réglages',()=>{store(configure(s,{stage:stage.value,gate:Number(gate.value)},authorized()));render()});btn(root,'Autoriser la détente aujourd’hui',()=>{store(overrideDay(s,localDay(),authorized()));render()});
 for(const [k,v] of Object.entries(SKILLS)){if(k==='trace')continue;const p=progress(s,k),box=el('section');box.className='game-tile';el('h3',v.label,box);el('p',p.total+' activités · '+p.autonomous+' réussites autonomes · '+p.helped+' avec aide',box);el('p','Niveau interne '+(levelFor(s,k)+1)+' / 6',box)}
 el('p','Entraînements de graphisme déclarés : '+s.practice);el('p','Mission : '+(unlocked(s,localDay())?'accessible':'à faire'))}
 render();return ()=>{}
}
