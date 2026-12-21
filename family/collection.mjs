import {mountFishingWorkshop} from './fishing-workshop.mjs';
import {newFishingProgress,validateFishingProgress} from './fishing-trip.mjs';
import {mountAnimalReserve} from './animal-reserve.mjs';
import {newReserveProgress,validateReserveProgress,legacyReserve} from './animal-learning.mjs';
import {mountMuseum} from './dino-museum.mjs';
import {mountExperiment} from './discovery-lab.mjs';
import {mountAtlas} from './atlas.mjs';
import {graphicsSession} from './graphics-binding.mjs';
// Shared local cooperative collection. No ranking, purchases, random rewards or network.
export const CARDS=Object.freeze([
 {id:'tri',world:'dinos',icon:'🦕',name:'Tricératops',fact:'Il avait trois cornes.',a:'Combien de cornes ?',options:['2','3','4'],answer:1,j:'Retrouve le dinosaure',junior:['🚗','🦕','🐟'],janswer:1},
 {id:'fossil',world:'dinos',icon:'🦴',name:'Fossile',fact:'Une trace ou un reste ancien préservé.',a:'Où trouve-t-on souvent un fossile ?',options:['Dans la roche','Dans un nuage','Dans un ballon'],answer:0,j:'Retrouve un os',junior:['🦴','🍎','🚲'],janswer:0},
 {id:'diplo',world:'dinos',icon:'🌿',name:'Diplodocus',fact:'Il mangeait surtout des plantes.',a:'Que mangeait-il ?',options:['Des pierres','Des plantes','Du métal'],answer:1,j:'Retrouve une feuille',junior:['🐟','🚒','🌿'],janswer:2},
 {id:'fire',world:'vehicles',icon:'🚒',name:'Camion de pompiers',fact:'Il transporte des équipements de secours.',a:'Qui utilise ce camion ?',options:['Pompiers','Boulangers','Dentistes'],answer:0,j:'Retrouve le camion rouge',junior:['🚒','🚲','🚂'],janswer:0},
 {id:'train',world:'vehicles',icon:'🚂',name:'Train',fact:'Il circule sur des rails.',a:'Sur quoi roule-t-il ?',options:['Eau','Rails','Sable'],answer:1,j:'Retrouve le train',junior:['🐱','🚂','🦋'],janswer:1},
 {id:'dig',world:'vehicles',icon:'🚜',name:'Tracteur',fact:'Il aide notamment à travailler les champs.',a:'Où peut-il travailler ?',options:['Dans un champ','Au fond de la mer','Dans une fusée'],answer:0,j:'Retrouve le tracteur',junior:['🐙','🚜','🚁'],janswer:1},
 {id:'oct',world:'fishing',icon:'🐙',name:'Poulpe',fact:'Il possède huit bras.',a:'Combien de bras ?',options:['6','10','8'],answer:2,j:'Retrouve le poulpe',junior:['🐙','🐶','🚗'],janswer:0},
 {id:'boat',world:'fishing',icon:'⛵',name:'Bateau',fact:'Il flotte grâce à la poussée de l’eau.',a:'Où peut-il s’abriter ?',options:['Gare','Port','Garage'],answer:1,j:'Retrouve le bateau',junior:['🌳','🦖','⛵'],janswer:2},
 {id:'dog',world:'animals',icon:'🐶',name:'Chien',fact:'Le chien est un mammifère.',a:'De quoi a-t-il besoin ?',options:['Eau et nourriture adaptée','Bonbons','Seulement des jouets'],answer:0,j:'Retrouve le chien',junior:['🐱','🐶','🐠'],janswer:1},
 {id:'frog',world:'animals',icon:'🐸',name:'Grenouille',fact:'Elle grandit en passant par le stade de têtard.',a:'Que devient un têtard ?',options:['Grenouille','Train','Oiseau'],answer:0,j:'Retrouve la grenouille',junior:['🐸','🚗','🌙'],janswer:0},
 {id:'ice',world:'science',icon:'🧊',name:'Glace',fact:'La glace fond quand elle se réchauffe.',a:'Que devient la glace ?',options:['Bois','Eau liquide','Sable'],answer:1,j:'Retrouve le glaçon',junior:['🍎','🧊','🐶'],janswer:1},
 {id:'magnet',world:'science',icon:'🧲',name:'Aimant',fact:'Il attire notamment le fer.',a:'Quel objet est attiré ?',options:['Papier','Bois','Trombone en acier'],answer:2,j:'Retrouve l’aimant',junior:['🚲','🌿','🧲'],janswer:2},
 {id:'trex',world:'dinos',icon:'🦖',name:'Tyrannosaure',fact:'Il marchait sur deux pattes et mangeait des animaux.',a:'Combien de pattes utilisait-il pour marcher ?',options:['Deux','Quatre','Six'],answer:0,j:'Montre le dinosaure',junior:['🚗','🦖','🍎'],janswer:1},
 {id:'egg',world:'dinos',icon:'🥚',name:'Œuf de dinosaure',fact:'Les dinosaures pondaient des œufs.',a:'Comment naissaient les petits dinosaures ?',options:['Dans un œuf','Dans une graine','Dans un coquillage'],answer:0,j:'Montre un œuf',junior:['🥚','🚂','🌿'],janswer:0},
 {id:'ambulance',world:'vehicles',icon:'🚑',name:'Ambulance',fact:'Elle permet de transporter des personnes qui ont besoin de soins.',a:'À quoi sert une ambulance ?',options:['Transporter des malades','Cultiver la terre','Transporter du sable'],answer:0,j:'Montre l’ambulance',junior:['🚜','🚑','🚲'],janswer:1},
 {id:'excavator',world:'vehicles',icon:'🏗️',name:'Pelle mécanique',fact:'Son godet sert à creuser et déplacer des matériaux.',a:'À quoi sert le godet ?',options:['À creuser','À écrire','À nager'],answer:0,j:'Montre le chantier',junior:['🐶','🏗️','🐟'],janswer:1},
 {id:'fish',world:'fishing',icon:'🐟',name:'Poisson',fact:'La plupart des poissons respirent avec des branchies.',a:'Avec quoi respirent-ils ?',options:['Des branchies','Des ailes','Des pattes'],answer:0,j:'Montre le poisson',junior:['🐟','🚒','🐱'],janswer:0},
 {id:'lighthouse',world:'fishing',icon:'💡',name:'Phare',fact:'Sa lumière aide les navigateurs à se repérer.',a:'Que fait un phare ?',options:['Il éclaire pour se repérer','Il fabrique des poissons','Il tire les bateaux'],answer:0,j:'Montre la lumière',junior:['🐟','🚲','💡'],janswer:2},
 {id:'bee',world:'animals',icon:'🐝',name:'Abeille',fact:'Elle participe à la pollinisation de nombreuses plantes.',a:'Où trouve-t-elle du nectar ?',options:['Dans les fleurs','Dans les pierres','Dans le métal'],answer:0,j:'Montre l’abeille',junior:['🐝','🐠','🚗'],janswer:0},
 {id:'turtle',world:'animals',icon:'🐢',name:'Tortue',fact:'Sa carapace est une partie de son squelette.',a:'Que porte-t-elle sur son dos ?',options:['Une carapace','Un chapeau','Une plume'],answer:0,j:'Montre la tortue',junior:['🚜','🐢','🐶'],janswer:1},
 {id:'seed',world:'science',icon:'🌱',name:'Graine',fact:'Une graine peut germer quand les conditions lui conviennent.',a:'Qu’est-ce qui aide beaucoup de graines à germer ?',options:['De l’eau','Du plastique','Du sel en grande quantité'],answer:0,j:'Montre la jeune plante',junior:['🚂','🌱','🐟'],janswer:1},
 {id:'rainbow',world:'science',icon:'🌈',name:'Arc-en-ciel',fact:'La lumière du Soleil est déviée et séparée par des gouttes d’eau.',a:'Qu’est-ce qui participe à sa formation ?',options:['Lumière et gouttes d’eau','Du sable seul','Du papier'],answer:0,j:'Montre l’arc-en-ciel',junior:['🐙','🌈','🚒'],janswer:1}
]);
export const WORLDS={dinos:'Musée des dinosaures',vehicles:'Garage des véhicules',fishing:'Port de pêche',animals:'Réserve des animaux',science:'Laboratoire',space:'Espace',body:'Corps humain',geography:'Paysages et labyrinthes'};
// World scenery is not a school skill illustration (e.g. space is a direction arrow at school).
export const WORLD_BACKDROPS=Object.freeze({
 dinos:'school.skill.dinos',vehicles:'school.skill.vehicles',fishing:'school.skill.fishing',
 animals:'school.skill.animals',science:'school.skill.science',space:'lab.heading.space',
 body:'lab.heading.body',geography:'lab.heading.geography'
});
export const WORLD_WORKSHOPS=Object.freeze({dinos:'fossils',vehicles:'mechanic',science:'experiments',space:'space',body:'body',geography:'geography'});
const WORKSHOP_LINKS={dinos:['Fouilles de fossiles','Déterre les os puis reconstitue un dinosaure.'],vehicles:['Atelier mécanique','Assemble une voiture pièce par pièce.'],science:['Expériences scientifiques','Manipule, observe et découvre.'],space:['Mission espace','Replace les planètes autour du Soleil.'],body:['Le corps humain','Replace les organes sur le corps.'],geography:['Labyrinthes','Retrouve le chemin à travers les paysages.']};
export const ENCYCLOPEDIA={
 tri:['Crétacé supérieur','Herbivore','Ses cornes et sa grande collerette sont caractéristiques.'],
 diplo:['Jurassique supérieur','Herbivore','Son long cou et sa longue queue lui donnaient une silhouette particulière.'],
 trex:['Crétacé supérieur','Carnivore','Il possédait de puissantes mâchoires.'],
 fossil:['Paléontologie','Trace du passé','Les scientifiques étudient les fossiles pour comprendre les êtres vivants anciens.'],
 egg:['Reproduction','Œufs','Les fossiles de nids permettent de découvrir certaines habitudes des dinosaures.'],
 fire:['Secours','Route','Le camion transporte notamment des tuyaux et du matériel.'],
 train:['Transport','Rails','Un train peut transporter des voyageurs ou des marchandises.'],
 dig:['Agriculture','Champs','Un tracteur peut tirer différents outils agricoles.'],
 ambulance:['Secours','Route','Des professionnels accompagnent les patients.'],
 excavator:['Travaux','Chantier','Un bras articulé déplace le godet.'],
 oct:['Mollusque','Milieu marin','Le poulpe peut changer de couleur et se cacher.'],
 boat:['Navigation','Flottabilité','Un bateau déplace de l’eau et reçoit une poussée vers le haut.'],
 fish:['Vertébré','Milieu aquatique','Les nageoires aident de nombreux poissons à se déplacer.'],
 lighthouse:['Navigation','Lumière','Les signaux lumineux aident les marins à reconnaître les lieux.'],
 dog:['Mammifère','Animal domestique','Le chien a besoin de soins adaptés et de promenades.'],
 frog:['Amphibien','Mare et zones humides','Les têtards vivent généralement dans l’eau.'],
 bee:['Insecte','Pollinisation','Les abeilles transportent du pollen entre les fleurs.'],
 turtle:['Reptile','Milieux variés','Sa carapace est reliée à son squelette.'],
 ice:['Physique','Changement d’état','La glace fond lorsqu’elle reçoit suffisamment de chaleur.'],
 magnet:['Physique','Magnétisme','Le fer peut être attiré par un aimant.'],
 seed:['Botanique','Germination','Une graine contient une jeune plante en développement.'],
 rainbow:['Optique','Lumière','Les gouttes d’eau séparent les couleurs de la lumière.']
};
export const newCollection=()=>({schema:1,solo:[],shared:[]});
export function validateCollection(s){if(s?.schema!==1||Object.keys(s).some(k=>!['schema','solo','shared','reserve','fishing'].includes(k))||!['solo','shared'].every(k=>Array.isArray(s[k])&&new Set(s[k]).size===s[k].length&&s[k].every(id=>CARDS.some(c=>c.id===id))))throw Error('Collection invalide');if(Object.hasOwn(s,'reserve'))validateReserveProgress(s.reserve);if(Object.hasOwn(s,'fishing'))validateFishingProgress(s.fishing);return s}
export function earn(s,id,shared=false){validateCollection(s);if(!CARDS.some(c=>c.id===id))throw Error('Carte inconnue');const k=shared?'shared':'solo';return validateCollection({...s,[k]:[...new Set([...s[k],id])]})}
export function mountCollection(root,{load,save,valid=()=>true,profile,initialWorld=null,older='Grand frère',younger='Petite sœur',loadVisits=()=>({}),saveVisits=()=>{},openLab=null,openGarage=null}){
 root.classList.add('collection-stage');const graphics=graphicsSession();let s=load()||newCollection(),dead=false,stopAtlas=()=>{};const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 const btn=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=()=>{if(!dead&&valid())try{fn()}catch(e){el('p',e.message)}};return b};
 let timer,stopExperiment=()=>{},remaining=[];
 function stopFlow(){
  clearTimeout(timer);
  stopExperiment();stopExperiment=()=>{};
 }
 function start(c,shared){
  stopFlow();
  const deck=CARDS.filter(item=>item.world===c.world);
  const index=deck.indexOf(c);
  remaining=deck.slice(index+1).concat(deck.slice(0,index));
  openCard(c,shared);
 }
 function continueAfter(container,c,shared,button,voice){
  let used=false;
  const advance=()=>{
   if(used||dead||!valid()||!container.isConnected)return;
   used=true;
   stopFlow();
   const next=remaining.shift();
   if(next)openCard(next,false);else worldMenu(c.world,shared);
  };
  if(shared||profile!=='older'){button.onclick=()=>worldMenu(c.world,shared);return}
  button.onclick=advance;
  button.textContent='Continuer';
  button.disabled=false;
  const schedule=()=>{
   clearTimeout(timer);
   timer=setTimeout(()=>{
    if(document.hidden){schedule();return}
    advance();
   },9000);
  };
  if(voice)voice.addEventListener('click',schedule);
  schedule();
 }
 function openCard(c,shared,mode='quiz'){
  if(c.world==='dinos'&&(shared||profile==='older')){
   stopExperiment=mountMuseum(root,c.id,{
    graphics,mode,valid:()=>!dead&&valid(),back:()=>worldMenu(c.world,shared),
    partner:shared?()=>{stopFlow();question(c,true,1)}:null,
    earn:key=>{const current=load()||newCollection();if(!current.solo.includes(key)){s=earn(current,key);save(s)}}
   });
   return;
  }
  if(shared||profile!=='older'||c.world!=='science'){question(c,shared,0);return}
  stopExperiment=mountExperiment(root,c,{
   graphics,valid:()=>!dead&&valid(),
   back:()=>worldMenu(c.world,false),
   complete(panel,voice,action){
    const commit=()=>{
     if(dead||!valid()||!panel.isConnected)return;
     try{
      const next=earn(load()||newCollection(),c.id);
      save(next);s=next;
      action.classList.add('bench-next');
      continueAfter(panel,c,false,action,voice);
     }catch(e){
      action.disabled=false;action.textContent='Réessayer la sauvegarde';action.onclick=commit;
     }
    };
    commit();
   }
  });
 }
 function menu(){stopFlow();delete root.dataset.world;root.dataset.stage='menu';stopAtlas();stopAtlas=()=>{};root.replaceChildren();el('h2','Mes collections');btn(root,'Atlas des découvertes',()=>{stopAtlas();stopAtlas=mountAtlas(root,{back:menu,valid:()=>!dead&&valid(),profile,loadVisits,saveVisits})});btn(root,'Encyclopédie interactive',()=>encyclopedia());el('p','Explore à ton rythme, sans classement ni récompense aléatoire.');for(const [world,name] of Object.entries(WORLDS)){if(!CARDS.some(c=>c.world===world)&&(profile!=='older'||!openLab))continue;const tile=el('section',undefined);tile.className='game-tile';el('h3',name,tile);el('p',CARDS.filter(c=>c.world===world&&s.solo.includes(c.id)).length+' découvertes personnelles',tile);if(profile==='older')btn(tile,'Explorer',()=>worldMenu(world,false));if(CARDS.some(c=>c.world===world))btn(tile,'Aventure à deux',()=>worldMenu(world,true))}el('p',s.shared.length+' découvertes faites ensemble.')}
 function encyclopedia(){delete root.dataset.world;root.dataset.stage='encyclopedia';root.replaceChildren();el('h2','Mon encyclopédie');btn(root,'Retour',menu);const query=el('input');query.placeholder='Rechercher une découverte';query.setAttribute('aria-label','Rechercher une découverte');const results=el('div');function render(){results.replaceChildren();const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const q=norm(query.value);for(const c of CARDS.filter(c=>norm(c.name+' '+WORLDS[c.world]).includes(q))){const tile=el('section',undefined,results);tile.className='game-tile';graphics.attach(el('h3',c.icon+' '+c.name,tile),'collection.card.'+c.id);el('p',c.fact,tile);for(const t of ENCYCLOPEDIA[c.id]||[])el('p',t,tile);btn(tile,'Écouter la fiche',()=>{const voice=globalThis.speechSynthesis?.getVoices().find(v=>v.localService&&/^fr([-_]|$)/i.test(v.lang));if(!voice){el('p','Voix locale indisponible',tile);return}const u=new SpeechSynthesisUtterance([c.name,c.fact,...(ENCYCLOPEDIA[c.id]||[])].join('. '));u.voice=voice;u.lang=voice.lang;speechSynthesis.cancel();speechSynthesis.speak(u)})}}query.oninput=render;render()}
 function worldMenu(world,shared){stopFlow();root.replaceChildren();root.dataset.world=world;
 if(world==='animals'&&!shared&&profile==='older'){
  stopExperiment=mountAnimalReserve(root,{graphics,valid:()=>!dead&&valid(),back:initialWorld?null:menu,
   load:()=>{const current=load()||newCollection();return legacyReserve(current.reserve||newReserveProgress(),current.solo)},
   save:reserve=>{const current=load()||newCollection();const next=validateCollection({...current,reserve});save(next);s=next}});
  return;
 }
 root.dataset.stage='explore';const scene=el('section');scene.className='collection-landscape';graphics.attach(scene,WORLD_BACKDROPS[world]);el('h2',WORLDS[world],scene);const guide=el('div',undefined,scene);guide.className='collection-rex-guide';graphics.attach(guide,'rex.neutral');
 if(profile!=='older'||!initialWorld)btn(root,'Retour',menu);
 if(!shared&&profile==='older'&&openLab&&WORLD_WORKSHOPS[world]){
  const links=el('section');links.className='world-activity-list';
  const activity=(name,desc,fn,attr,value)=>{const b=btn(links,'',fn);b.className='world-activity';b.dataset[attr]=value;el('strong',name,b);el('span',desc,b);return b};
  const [name,desc]=WORKSHOP_LINKS[world];activity(name,desc,()=>openLab(world,WORLD_WORKSHOPS[world]),'worldLab',WORLD_WORKSHOPS[world]);
  if(world==='vehicles'&&openGarage){activity('Missions du garage','Répare, lave et personnalise ta voiture.',()=>openGarage('workshop'),'garageMode','workshop');activity('Découvre ta voiture','Explore ses composants avec Rex.',()=>openGarage('explore'),'garageMode','explore');activity('Piste de conduite','Suis la route, freine et gare-toi.',()=>openGarage('drive'),'garageMode','drive');activity('Camions, tracteurs et motos','Assemble et conduis des véhicules différents.',()=>openGarage('fleet'),'garageMode','fleet')}
 }
 if(world==='fishing'&&!shared&&profile==='older'){
  const links=el('section');links.className='world-activity-list';
  const launch=btn(links,'',()=>{
   stopFlow();root.dataset.stage='fishing';
   stopExperiment=mountFishingWorkshop(root,{
    valid:()=>!dead&&valid(),back:()=>worldMenu(world,false),
    load:()=>{const current=load()||newCollection();return current.fishing||newFishingProgress()},
    save:fishing=>{const current=load()||newCollection();const next=validateCollection({...current,fishing});save(next);s=next}
   });
  });launch.dataset.fishingWorkshop='';launch.className='world-activity';
  el('strong','Une journée de pêche avec Papa',launch);
  el('span','Monte le filet, embarque, navigue, démaille et rembase.',launch);
 }
 if(world==='dinos'&&!shared&&profile==='older'){
  const modes=el('div','',scene);modes.className='museum-modes';
  for(const [label,mode] of [['Découvre les dinosaures','book'],['Rex raconte','story'],['Quiz mélangé','quiz']]){
   btn(modes,label,()=>{stopFlow();openCard({world,id:null},false,mode)});
  }
  return;
 }
 btn(guide,'Saluer Rex',async()=>{if(!guide.isConnected)return;guide.classList.remove('rex-animated');const ok=await graphics.attachAnimation(guide,'animation.00-commun.rex-salue',{once:true});if(ok&&guide.isConnected)guide.classList.add('rex-animated')});
 if(world==='vehicles'&&!shared&&profile==='older')el('h3','Les autres véhicules');
 const grid=el('div');grid.className='collection-grid';for(const c of CARDS.filter(c=>c.world===world)){const tile=btn(grid,'',()=>start(c,shared));tile.className='collection-discovery';const art=el('span',c.icon,tile);art.className='discovery-art';graphics.attach(art,'collection.card.'+c.id);el('strong',c.name,tile);if((shared?s.shared:s.solo).includes(c.id))el('small','✓ Découvert',tile)}}
 function question(c,shared,step){root.replaceChildren();root.dataset.world=c.world;root.dataset.stage='question';const stage=el('section');stage.className='collection-question';const backdrop=el('div',undefined,stage);backdrop.className='collection-backdrop';graphics.attach(backdrop,WORLD_BACKDROPS[c.world]);const figure=el('div',undefined,stage);figure.className='collection-figure';graphics.attach(figure,'collection.card.'+c.id);el('h2',c.name,stage);const motion={trex:'03-dinos.dino-marche',egg:'03-dinos.oeuf-eclosion',train:'04-vehicules.train-roule',boat:'05-mer.bateau-flotte',fish:'05-mer.poisson-nage',oct:'05-mer.poulpe-nage',dog:'06-animaux.chien-marche',frog:'06-animaux.grenouille-saute',bee:'06-animaux.abeille-vole',ice:'07-sciences.glace-fond',seed:'07-sciences.graine-germe',magnet:'07-sciences.aimant-attire'}[c.id];if(motion){let animating=false;const animate=async()=>{if(animating||!figure.isConnected||dead||!valid())return;animating=true;try{graphics.stopAnimations();figure.classList.remove('rex-animated');const ok=await graphics.attachAnimation(figure,'animation.'+motion,{once:true});if(ok&&figure.isConnected)figure.classList.add('rex-animated')}finally{animating=false}};const replay=btn(stage,'Animer',animate);replay.className='discovery-motion';figure.setAttribute('role','button');figure.setAttribute('tabindex','0');figure.setAttribute('aria-label','Animer '+c.name);figure.onclick=animate;figure.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();animate()}};if(c.world==='dinos'&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)void animate()}btn(root,'Retour',()=>worldMenu(c.world,shared));if(shared)el('p',step===0?'À '+older+' de jouer.':'À '+younger+' de jouer.');const junior=shared&&step===1;el('p',junior?c.j:c.a).className='collection-prompt';let helped=false;btn(root,'Un indice',()=>{helped=true;status.textContent=junior?'Cherche '+c.icon:c.fact});const status=el('p','');status.setAttribute('aria-live','polite');const answers=el('div');answers.className='collection-answers';(junior?c.junior:c.options).forEach((o,i)=>btn(answers,o,()=>{if(!answers.isConnected||dead||!valid())return;if(i!==(junior?c.janswer:c.answer)){status.textContent='Essaie encore, tu peux demander de l’aide.';return}if(shared&&!junior){question(c,true,1);return}const next=earn(load()||newCollection(),c.id,shared);save(next);s=next;root.replaceChildren();root.dataset.stage='success';const reward=el('section');reward.className='collection-question collection-reward';const scenery=el('div',undefined,reward);scenery.className='collection-backdrop';graphics.attach(scenery,'school.skill.'+c.world);el('h2','🌟 Découverte enregistrée !',reward);el('p',c.icon+' '+c.fact,reward);const celebration=el('div',undefined,reward);celebration.className='collection-rex-celebration';graphics.attach(celebration,'rex.neutral');graphics.attachAnimation(celebration,'animation.00-commun.rex-bravo-boucle',{once:true}).then(ok=>{if(ok&&celebration.isConnected)celebration.classList.add('rex-animated')});const replay=btn(reward,'🦖 Fêter avec Rex',()=>{if(dead||!valid()||!celebration.isConnected)return;graphics.stopAnimations();celebration.classList.remove('rex-animated');graphics.attachAnimation(celebration,'animation.00-commun.rex-bravo-boucle',{once:true}).then(ok=>{if(ok&&celebration.isConnected)celebration.classList.add('rex-animated')})});replay.setAttribute('aria-label','Rejouer la célébration de Rex');continueAfter(reward,c,shared,btn(root,'Continuer',()=>{}),replay)}))}
 if(profile==='older'&&Object.hasOwn(WORLDS,initialWorld))worldMenu(initialWorld,false);else menu();return ()=>{dead=true;stopFlow();stopAtlas();graphics.close();globalThis.speechSynthesis?.cancel()}
}
