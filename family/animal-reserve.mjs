import {ANIMALS,HABITATS,animalById} from './animal-catalog.mjs';
import {ANIMAL_ACTIVITIES,newReserveProgress,validateReserveProgress,activityProgress,animalRound,markAnimal,finishAnimalRound} from './animal-learning.mjs';
import {speakRex,cancelLocalSpeech,speechErrorMessage} from './speech-local.mjs';

export function mountAnimalReserve(root,{graphics,load=()=>newReserveProgress(),save=()=>{},back=null,valid=()=>true}={}){
 let dead=false,progress=validateReserveProgress(load()),audio=null,audioUrl=null,timer=0,epoch=0,mediaEpoch=0;
 const alive=()=>!dead&&root.isConnected&&valid();
 const el=(tag,txt,parent=root,cls='')=>{const n=document.createElement(tag);if(txt!==null&&txt!==undefined)n.textContent=txt;if(cls)n.className=cls;parent.append(n);return n};
 const btn=(parent,text,fn,cls='')=>{const b=el('button',text,parent,cls);b.type='button';b.onclick=()=>{if(alive())fn()};return b};
 const stopAudio=()=>{mediaEpoch++;if(audio){audio.pause();audio.src='';audio=null}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}};
 const stopMedia=()=>{clearTimeout(timer);timer=0;cancelLocalSpeech();stopAudio()};
 const speak=(text,onError)=>{if(!alive())return;const token=epoch;stopAudio();return speakRex(text,{lang:'fr',onError,valid:()=>alive()&&epoch===token})};
 const playSound=async(a,feedback)=>{if(!a.sound||!alive())return;cancelLocalSpeech();stopAudio();const token=mediaEpoch;try{const response=await fetch(a.sound);if(!response.ok)throw Error('Son indisponible');const blob=await response.blob();if(!alive()||token!==mediaEpoch)return;audioUrl=URL.createObjectURL(blob);audio=new Audio(audioUrl);audio.volume=.65;await audio.play()}catch{if(alive()&&token===mediaEpoch&&feedback)feedback.textContent='Son indisponible. Réessaie ou écoute Rex.'}};
 const photo=(parent,a,cls='animal-photo')=>{const img=el('img',null,parent,cls);img.src=a.photo;img.alt=a.name;img.decoding='async';img.draggable=false;return img};
 const store=next=>{save(validateReserveProgress(next));progress=next};
 root.classList.add('animal-reserve');root.dataset.stage='reserve';
 function reset(stage){stopMedia();epoch++;root.replaceChildren();root.dataset.reserveStage=stage;root.classList.add('animal-reserve');root.dataset.stage='reserve'}
 function header(title,go=null){
  const h=el('div',null,root,'animal-header');
  if(go)btn(h,'← Retour',go,'animal-back');
  el('h2',title,h);
  const c=el('span',progress.seen.length+' / '+ANIMALS.length+' découverts',h,'animal-count');c.setAttribute('aria-label','Animaux découverts');
  return h;
 }
 function credit(parent,meta,label){
  const line=el('p',null,parent);
  el('span',label+' : '+meta.author+' · '+meta.license+' ',line);
  const a=el('a','Source',line);a.href=meta.source;a.target='_blank';a.rel='noopener noreferrer';
  if(meta.licenseUrl){line.append(' · ');const l=el('a','Licence',line);l.href=meta.licenseUrl;l.target='_blank';l.rel='noopener noreferrer'}
 }
 function home(){
  reset('home');header('Réserve des animaux',back);
  const intro=el('section',null,root,'animal-intro');
  const backdrop=el('div',null,intro,'animal-reserve-backdrop');graphics?.attach(backdrop,'school.skill.animals');
  const rex=el('div','🦖',intro,'animal-rex');graphics?.attach(rex,'rex.neutral');
  const introWords=el('div',null,intro);el('strong','Explore les animaux avec Rex',introWords);
  el('p','Découvre les milieux naturels, les vraies photographies et les sons des animaux.',introWords);
  const modes=el('div',null,intro,'animal-home-modes');
  btn(modes,'Rex raconte',()=>storyChoose());
  btn(modes,'Les ateliers',activities);
  btn(modes,'Grand quiz',()=>startRound('quiz'));
  const grid=el('div',null,root,'animal-habitats');
  for(const [id,h] of Object.entries(HABITATS)){
   const tile=btn(grid,'',()=>habitat(id),'animal-habitat-card');tile.dataset.habitat=id;photo(tile,animalById.get(h.cover));
   const words=el('div',null,tile);el('strong',h.name,words);const members=ANIMALS.filter(a=>a.habitat===id);el('small',members.filter(a=>progress.seen.includes(a.id)).length+' / '+members.length+' découverts',words);
  }
  const all=btn(grid,'Toutes les espèces',()=>browse(),'animal-habitat-card animal-all');all.dataset.habitat='all';el('small','Chercher par nom ou groupe',all);
 }
 const PAGE_SIZE=8;
 function pageControls(parent,items,page,onChange){
  const pages=Math.max(1,Math.ceil(items.length/PAGE_SIZE)),nav=el('div',null,parent,'animal-page-controls');
  nav.setAttribute('aria-label','Pages des animaux');
  const previous=btn(nav,'←',()=>onChange(page-1),'animal-page-prev');previous.setAttribute('aria-label','Page précédente');previous.disabled=page<=0;
  const count=el('span',(page+1)+' / '+pages,nav);count.setAttribute('aria-live','polite');
  const next=btn(nav,'→',()=>onChange(page+1),'animal-page-next');next.setAttribute('aria-label','Page suivante');next.disabled=page>=pages-1;
 }
 function habitat(id,page=0){
  const h=HABITATS[id];if(!h)return home();reset('habitat');header(h.name,home);
  const deck=ANIMALS.filter(a=>a.habitat===id);page=Math.max(0,Math.min(page,Math.ceil(deck.length/PAGE_SIZE)-1));
  const tools=el('div',null,root,'animal-toolbar');el('p',deck.length+' animaux à découvrir',tools);
  btn(tools,'Rex raconte ce milieu',()=>detail(deck,0,()=>habitat(id,page)));
  pageControls(tools,deck,page,p=>habitat(id,p));
  const grid=el('div',null,root,'animal-species-grid');
  deck.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).forEach((a,i)=>speciesTile(grid,a,()=>detail(deck,page*PAGE_SIZE+i,()=>habitat(id,page))));
 }
 function speciesTile(grid,a,go){const tile=btn(grid,'',go,'animal-species-card');tile.dataset.animal=a.id;photo(tile,a);el('strong',a.name,tile);el('small',a.group+(progress.seen.includes(a.id)?' · ✓ Découvert':''),tile);return tile}
 function browse(initial={search:'',group:'',page:0}){
  reset('browse');header('Toutes les espèces',home);
  const tools=el('div',null,root,'animal-toolbar'),search=el('input',null,tools);search.type='search';search.placeholder='Rechercher un animal';search.setAttribute('aria-label','Rechercher un animal');search.value=initial.search;
  const select=el('select',null,tools);select.setAttribute('aria-label','Groupe animal');const all=el('option','Tous les groupes',select);all.value='';for(const g of [...new Set(ANIMALS.map(a=>a.group))]){const o=el('option',g,select);o.value=g}select.value=initial.group;
  const pager=el('div',null,tools,'animal-pager'),grid=el('div',null,root,'animal-species-grid animal-browser-grid');
  function filter(page=0){
   const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
   const deck=ANIMALS.filter(a=>(!select.value||a.group===select.value)&&(!search.value||norm(a.name).includes(norm(search.value))));
   page=Math.max(0,Math.min(page,Math.ceil(deck.length/PAGE_SIZE)-1));pager.replaceChildren();pageControls(pager,deck,page,filter);grid.replaceChildren();
   deck.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).forEach((a,i)=>speciesTile(grid,a,()=>detail(deck,page*PAGE_SIZE+i,()=>browse({search:search.value,group:select.value,page}))));
   if(!deck.length)el('p','Aucun animal trouvé.',grid);
  }
  search.oninput=()=>filter();select.onchange=()=>filter();filter(initial.page);
 }
 function storyChoose(){reset('story');header('Rex raconte les animaux',home);el('p','Choisis un milieu. Rex te racontera les animaux, un par un.');const grid=el('div',null,root,'animal-habitats');for(const [id,h] of Object.entries(HABITATS)){const deck=ANIMALS.filter(a=>a.habitat===id);const tile=btn(grid,'',()=>detail(deck,0,storyChoose),'animal-habitat-card');photo(tile,animalById.get(h.cover));el('strong',h.name,tile)}btn(grid,'Tous les animaux',()=>detail(ANIMALS,0,storyChoose),'animal-habitat-card animal-all')}
 function narration(a){return a.name+'. Groupe : '+a.group+'. Milieu de vie : '+HABITATS[a.habitat].name+'. Il vit dans les régions suivantes : '+a.region+'. Son régime alimentaire est '+a.diet.toLowerCase()+'. Il mange : '+a.food.toLowerCase()+'. Son petit : '+a.young.toLowerCase()+'. '+(a.repro==='Ovipare'?'Ovipare : il pond des œufs.':'Vivipare : ses petits naissent vivants.')+' '+a.trait+' Dans la nature : '+a.role}
 function detail(deck,index,go){
  const a=deck[index];if(!a)return go();
  reset('detail');let warning='';
  if(!progress.seen.includes(a.id)){try{store(markAnimal(progress,a.id))}catch{warning='La découverte n’a pas pu être sauvegardée.'}}
  header(a.name,go);
  const body=el('div',null,root,'animal-detail-layout');const visual=el('section',null,body,'animal-detail-visual');photo(visual,a);
  const listen=el('div',null,visual,'animal-voice-tools');
  const readAll=()=>{status.textContent=warning;speak(narration(a),reason=>{if(status.isConnected)status.textContent=[warning,speechErrorMessage(reason)].filter(Boolean).join(' ')})};
  btn(listen,'Réécouter Rex',readAll);
  if(a.sound)btn(listen,'Écouter le vrai son',()=>playSound(a,status));
  const status=el('p',warning,visual,'animal-inline-status');status.setAttribute('aria-live','polite');
  const facts=el('div',null,body,'animal-facts');
  for(const [label,value] of [['Groupe',a.group],['Milieu',HABITATS[a.habitat].name],['Régions',a.region],['Alimentation',a.diet+' · '+a.food],['Petit',a.young],['Naissance',a.repro==='Ovipare'?'Ovipare : œufs pondus':'Vivipare : naissance de petits vivants']]){
   const f=el('section',null,facts,'animal-fact');el('strong',label,f);el('p',value,f);
  }
  const more=el('section',null,facts,'animal-fact animal-fact-wide');el('strong','Le savais-tu ?',more);el('p',a.trait,more);
  const role=el('section',null,facts,'animal-fact animal-fact-wide');el('strong','Son rôle dans la nature',role);el('p',a.role,role);
  const foot=el('div',null,root,'animal-detail-footer');
  const prev=btn(foot,'← Précédent',()=>detail(deck,index-1,go));prev.disabled=index===0;el('span',(index+1)+' / '+deck.length,foot);
  btn(foot,index+1<deck.length?'Suivant →':'Retour aux animaux',()=>index+1<deck.length?detail(deck,index+1,go):go());
  const attribution=el('details',null,root,'animal-credits');el('summary','Crédits et sources',attribution);credit(attribution,a.photoCredit,'Photographie');
  if(a.soundCredit){credit(attribution,a.soundCredit,'Son réel (extrait converti en MP3)');}
  const link=el('a','Lire la référence encyclopédique (adulte)',attribution);link.href=a.reference;link.target='_blank';link.rel='noopener noreferrer';
  readAll();
 }
 function activities(){
  reset('activities');header('Ateliers de la réserve',home);
  const grid=el('div',null,root,'animal-activity-grid');
  for(const a of ANIMAL_ACTIVITIES){const p=activityProgress(progress,a.id);const tile=btn(grid,'',()=>startRound(a.id),'animal-activity-card');tile.dataset.animalActivity=a.id;
   const body=el('div',null,tile);el('strong',a.name,body);el('p',a.desc,body);el('small','Niveau '+(p.level+1)+' · '+p.streak+'/3 réussites',tile)}
 }
 function startRound(id){
  const descriptor=ANIMAL_ACTIVITIES.find(x=>x.id===id);if(!descriptor)return activities();
  const prior=activityProgress(progress,id),questions=animalRound(id,prior.level,prior.rounds);let index=0,errors=0,finished=false;
  function show(){
   reset('quiz');header(descriptor.name,activities);
   const q=questions[index];
   const meta=el('div',null,root,'animal-round-meta');el('strong','Niveau '+(prior.level+1)+' · Question '+(index+1)+' / '+questions.length,meta);
   const bar=el('progress',null,meta);bar.max=questions.length;bar.value=index;bar.setAttribute('aria-label','Progression de l’atelier');
   const layout=el('div',null,root,'animal-question-layout');const clue=el('div',null,layout,'animal-clue');if(q.animal)photo(clue,animalById.get(q.animal));
   if(q.sound){btn(clue,'Écouter le son de l’animal',()=>playSound(animalById.get(q.sound),feedback),'animal-sound-button')}
   if(!q.animal&&!q.sound){const rex=el('div','🦖',clue,'animal-question-rex');graphics?.attach(rex,'rex.neutral')}
   const right=el('section',null,layout,'animal-question-panel');el('h3',q.prompt,right);
   const controls=el('div',null,right,'animal-question-tools');btn(controls,'Écouter la question',()=>speak(q.prompt));
   const choices=el('div',null,right,'animal-choices'+(q.options.some(o=>o.animal)?' with-photos':''));const feedback=el('p','',right,'animal-feedback');feedback.setAttribute('aria-live','polite');
   let answered=false;
   const next=btn(right,'Continuer',advance,'animal-next');next.hidden=true;
   function advance(){if(!alive()||!answered||!right.isConnected)return;clearTimeout(timer);if(++index>=questions.length)complete();else show()}
   function schedule(){clearTimeout(timer);timer=setTimeout(()=>{if(!alive()||!right.isConnected)return;if(document.hidden){schedule();return}advance()},9000)}
   q.options.forEach((o,i)=>{
    const b=btn(choices,'',()=>{if(answered||!choices.isConnected||b.disabled)return;
      if(i!==q.correct){
       errors++;b.disabled=true;b.dataset.result='wrong';feedback.dataset.result='wrong';
       feedback.textContent='Attention, ce n’est pas '+o.label.toLowerCase()+'. '+q.explanation;
       speak(feedback.textContent);return;
      }
      answered=true;b.dataset.result='correct';for(const other of choices.querySelectorAll('button'))other.disabled=true;
      feedback.dataset.result='correct';feedback.textContent='Bravo ! '+q.explanation;bar.value=index+1;next.hidden=false;
      speak(feedback.textContent);schedule();
    },'animal-answer');b.dataset.choice=String(i);if(o.animal)photo(b,animalById.get(o.animal));el('span',o.label,b)
   });
   speak(q.prompt);
  }
  function complete(){
   reset('result');header('Atelier terminé',activities);
   const panel=el('section',null,root,'animal-result');const figure=el('div','🦖',panel,'animal-result-rex');graphics?.attach(figure,'rex.feedback.bravo');
   el('strong','Ton bilan : '+questions.length+' questions',panel);el('p',errors===0?'Aucune erreur !':errors+' erreur'+(errors>1?'s':'')+' corrigée'+(errors>1?'s':''),panel);
   const result=el('p','',panel,'animal-result-message');
   const replay=btn(panel,'Nouveau parcours',()=>startRound(id));replay.hidden=true;
   function commit(){
    if(finished)return;
    const candidate=finishAnimalRound(progress,id,{errors,total:questions.length});
    try{store(candidate)}catch{result.textContent='Sauvegarde impossible. Réessaie.';retry.hidden=false;return}
    finished=true;retry.hidden=true;replay.hidden=false;const p=activityProgress(progress,id);
    result.textContent=p.level>prior.level?'Bravo ! Tu passes au niveau '+(p.level+1)+' !':p.level<prior.level?'On va réessayer un niveau plus simple.':errors<=2?'Bravo ! '+(p.streak?p.streak+' réussite'+(p.streak>1?'s':'')+' sur 3.':'Trois réussites !'):'Tu as appris de nouvelles choses. Réessaie à ton rythme !';
    speak(result.textContent);
   }
   const retry=btn(panel,'Réessayer la sauvegarde',commit);retry.hidden=true;commit();
  }
  show();
 }
 const visibility=()=>{if(document.hidden){stopAudio();cancelLocalSpeech()}};
 document.addEventListener('visibilitychange',visibility);
 home();
 return ()=>{dead=true;stopMedia();document.removeEventListener('visibilitychange',visibility);root.classList.remove('animal-reserve');delete root.dataset.reserveStage}
}
