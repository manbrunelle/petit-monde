import {ANIMALS,HABITATS,animalById} from './animal-catalog.mjs';

export const ANIMAL_ACTIVITIES=Object.freeze([
 {id:'traces',name:'Sur les traces',desc:'Reconnaître les indices des animaux.'},
 {id:'food',name:'À table !',desc:'Découvrir les régimes alimentaires.'},
 {id:'babies',name:'Les bébés animaux',desc:'Associer petits et parents.'},
 {id:'habitat',name:'Chacun chez soi',desc:'Retrouver les milieux naturels.'},
 {id:'cycles',name:'Cycles de vie',desc:'Œufs, naissances et métamorphoses.'},
 {id:'sounds',name:'Écoute la nature',desc:'Reconnaître les cris et chants réels.'},
 {id:'taxonomy',name:'Petit zoologiste',desc:'Classer les animaux par groupe.'},
 {id:'chain',name:'Chaîne alimentaire',desc:'Comprendre qui mange quoi.'},
 {id:'care',name:'Soigneur animalier',desc:'Observer et protéger les animaux.'},
 {id:'safari',name:'Safari photo',desc:'Identifier les espèces et leurs indices.'},
 {id:'quiz',name:'Grand quiz',desc:'Réviser toutes les connaissances.'}
]);
const ids=new Set(ANIMAL_ACTIVITIES.map(a=>a.id));
export const MAX_RESERVE_LEVEL=5;
const blank=()=>({level:0,streak:0,rounds:0});
export const newReserveProgress=()=>({schema:1,seen:[],activities:{}});
export function validateReserveProgress(p){
 if(!p||p.schema!==1||Object.keys(p).length!==3||!Array.isArray(p.seen)||p.seen.length>ANIMALS.length||new Set(p.seen).size!==p.seen.length||!p.seen.every(id=>animalById.has(id))||!p.activities||typeof p.activities!=='object'||Array.isArray(p.activities))throw Error('Carnet animalier invalide');
 for(const [id,v] of Object.entries(p.activities)){
  if(!ids.has(id)||!v||Object.keys(v).length!==3||![v.level,v.streak,v.rounds].every(Number.isInteger)||v.level<0||v.level>MAX_RESERVE_LEVEL||v.streak<0||v.streak>2||v.rounds<0||v.rounds>100000)throw Error('Progression animalier invalide');
 }
 return p;
}
export function legacyReserve(p,solo=[]){validateReserveProgress(p);return validateReserveProgress({...p,seen:[...new Set([...p.seen,...solo.filter(id=>animalById.has(id))])]})}
export function markAnimal(p,id){validateReserveProgress(p);if(!animalById.has(id))throw Error('Animal inconnu');return validateReserveProgress({...p,seen:[...new Set([...p.seen,id])]})}
export function activityProgress(p,id){validateReserveProgress(p);if(!ids.has(id))throw Error('Atelier inconnu');return p.activities[id]||blank()}
export function finishAnimalRound(p,id,{errors,total}){
 let {level,streak,rounds}=activityProgress(p,id);
 if(!Number.isInteger(errors)||errors<0||errors>100000||!Number.isInteger(total)||total<1||total>10)throw Error('Bilan invalide');
 if(errors<=2){if(++streak===3){level=Math.min(MAX_RESERVE_LEVEL,level+1);streak=0}}
 else {streak=0;if(errors>Math.max(3,Math.floor(total/2)))level=Math.max(0,level-1)}
 return validateReserveProgress({...p,activities:{...p.activities,[id]:{level,streak,rounds:Math.min(100000,rounds+1)}}});
}
const classFacts={
 Mammifère:'Les mammifères allaitent leurs petits avec du lait.',
 Oiseau:'Les oiseaux ont des plumes, un bec et pondent des œufs.',
 Reptile:'Les reptiles ont une peau écailleuse ou une carapace et respirent avec des poumons.',
 Amphibien:'Les amphibiens ont généralement une peau nue et beaucoup vivent une métamorphose.',
 Insecte:'Les insectes adultes possèdent six pattes et trois grandes parties du corps.',
 Annélide:'Les annélides, comme le ver de terre, ont un corps formé de segments.',
 Mollusque:'Les mollusques ont un corps mou ; beaucoup possèdent une coquille.',
 Poisson:'Les poissons vivent dans l’eau et respirent généralement grâce à des branchies.',
 Arachnide:'Les arachnides adultes ont généralement huit pattes, comme les araignées.',
 Crustacé:'Les crustacés possèdent généralement un exosquelette et des pattes articulées.'
};
const diets={Herbivore:'Il consomme surtout des végétaux ou leurs produits.',Carnivore:'Il se nourrit surtout d’autres animaux.',Omnivore:'Il consomme des aliments d’origine végétale et animale.',Détritivore:'Il se nourrit de matière organique en décomposition.'};
const classList=Object.keys(classFacts),dietList=Object.keys(diets);
const option=(label,animal=null)=>({label,animal});
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function shuffle(list,r){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pickUnique(correct,others,n,r){
 const seen=new Set([correct.label]);const available=shuffle(others,r).filter(x=>{if(seen.has(x.label))return false;seen.add(x.label);return true});
 if(available.length<n-1)throw Error('Pas assez de réponses distinctes');
 const options=shuffle([correct,...available.slice(0,n-1)],r);
 return {options,correct:options.indexOf(correct)};
}
function speciesOptions(a,pool,n,r){return pickUnique(option(a.name,a.id),pool.filter(x=>x.id!==a.id).map(x=>option(x.name,x.id)),n,r)}
function texts(correct,pool,n,r){return pickUnique(option(correct),pool.map(x=>option(x)),Math.min(n,new Set([correct,...pool]).size),r)}
// Each scenario has an unambiguous answer and a contextual explanation in the child's own language.
const care=[
 ['Un chien revient d’une promenade. Que faut-il lui proposer ?','De l’eau fraîche','Un bol de chocolat','Du lait sucré','Un chien a besoin d’eau propre, particulièrement après un effort.','dog'],
 ['Un animal sauvage est dans la réserve. Comment l’observer ?','À distance, sans le déranger','En le poursuivant','En lui donnant des biscuits','Les animaux sauvages doivent garder leur tranquillité. Observe-les sans les toucher.','fox'],
 ['Tu aperçois un oisillon blessé. Que faire ?','Prévenir un adulte','Le garder dans sa chambre','Le nourrir au hasard','Un adulte pourra contacter un centre de soins spécialisé.','blackbird'],
 ['Un cheval doit passer la nuit dans un abri. Que vérifier ?','Un endroit sec, de l’eau et du foin adapté','Un abri sombre sans eau','Un seau de bonbons','Un cheval a besoin d’un abri adapté, d’eau et de nourriture fibreuse.','horse'],
 ['Tu vois un hérisson dans le jardin. Que peux-tu faire ?','Le laisser tranquille et prévenir un adulte si nécessaire','Le prendre dans tes bras','Lui donner du lait','Le hérisson est sauvage. Le lait peut lui faire du mal.','hedgehog'],
 ['Pour aider les abeilles sauvages, que peut-on planter ?','Des fleurs variées','Uniquement de l’herbe rase','Des plantes en plastique','Les fleurs fournissent du pollen et du nectar.','bee'],
 ['Une mare est pleine de têtards. Que doit faire un visiteur ?','Observer sans déplacer les têtards','Vider la mare','Les emmener dans un seau','Les têtards ont besoin de leur eau et de leur milieu naturel.','frog'],
 ['La loutre nage dans une rivière. Comment protéger son milieu ?','Ne pas jeter de déchets dans l’eau','Jeter des emballages au bord','Troubler ses abris','Une rivière propre protège les animaux et leurs proies.','otter'],
 ['Le paresseux se repose dans un arbre. Comment le respecter ?','Respecter son espace et les arbres','Secouer sa branche','Essayer de le faire courir','Ce mammifère vit dans les arbres et doit pouvoir se reposer.','sloth'],
 ['Un lapin domestique doit manger. Quel aliment de base est adapté ?','Du foin de qualité','Du pain sucré','Des biscuits salés','Le foin est important pour ses dents et sa digestion.','rabbit'],
 ['Un enfant veut caresser un chien inconnu. Que doit-il faire ?','Demander d’abord à un adulte et au propriétaire','Le serrer immédiatement','Le surprendre par derrière','Il faut respecter l’espace de l’animal et demander l’autorisation.','dog'],
 ['Une tortue sauvage traverse un sentier. Que faire ?','L’observer sans la ramener à la maison','La prendre comme animal domestique','Frapper sa carapace','La tortue a besoin de son milieu naturel et ne doit pas être dérangée.','turtle'],
 ['Un chat est-il un animal à nourrir uniquement avec des carottes ?','Non, il lui faut une alimentation adaptée','Oui, toutes les carottes lui conviennent','Oui, seulement des fruits','Le chat est carnivore : il a besoin de nutriments adaptés, surtout d’origine animale.','cat'],
 ['Comment regarder un lion dans une réserve ?','Depuis un endroit sécurisé avec un adulte','S’approcher seul','Ouvrir une clôture','Les grands animaux sauvages doivent être observés dans des conditions sûres.','lion'],
 ['Que faire avant de remplir l’abreuvoir d’un animal domestique ?','Vérifier que l’eau et le récipient sont propres','Ajouter beaucoup de sucre','Ne jamais nettoyer le récipient','L’eau doit rester propre et accessible.','cow']
];
const chain=[
 ['L’herbe pousse, le zèbre la mange. Qui peut chasser le zèbre ?','lion',['elephant','giraffe','rhino'],'Herbe → zèbre → lion. Le lion est un prédateur.'],
 ['Une noisette est oubliée dans la terre. Quel animal a pu la cacher ?','squirrel',['owl','wolf','bear'],'L’écureuil cache des graines ; certaines graines oubliées germent.'],
 ['Les fleurs ont besoin de pollinisation. Qui transporte du pollen ?','bee',['earthworm','snail','cat'],'Les abeilles transportent souvent du pollen d’une fleur à une autre.'],
 ['Une feuille morte se décompose. Qui contribue au recyclage dans le sol ?','earthworm',['butterfly','blackbird','dog'],'Le ver de terre transforme la matière organique et mélange le sol.'],
 ['Quel animal chasse des rongeurs la nuit, depuis un arbre ?','owl',['deer','squirrel','badger'],'La chouette est un prédateur qui mange notamment les rongeurs.'],
 ['Sur la banquise arctique, quel animal chasse surtout les phoques ?','polar-bear',['penguin','muskox','reindeer'],'Poisson → phoque → ours polaire. Le manchot empereur vit au pôle Sud.'],
 ['Quel grand mammifère broute les feuilles des arbres les plus hauts ?','giraffe',['lion','zebra','hyena'],'Les girafes consomment des feuilles, tandis que les lions chassent des animaux.'],
 ['Un tronc est rongé et un barrage apparaît dans une rivière. Qui modifie son milieu ?','beaver',['otter','duck','kingfisher'],'Le castor coupe des végétaux et peut créer des zones humides.'],
 ['Un insecte volant est capturé près d’une mare par un autre insecte. Qui est le prédateur ?','dragonfly',['bee','butterfly','snail'],'La libellule adulte chasse d’autres insectes.'],
 ['Dans une forêt tropicale, quel oiseau mange des fruits et disperse des graines ?','toucan',['owl','penguin','ostrich'],'Le toucan avale des fruits et peut semer leurs graines ailleurs.'],
 ['Quel animal peut manger des carcasses et même certains os ?','hyena',['elephant','giraffe','zebra'],'La hyène tachetée chasse, mais elle peut aussi consommer des carcasses.'],
 ['Un petit poisson nage sous un perchoir. Quel oiseau peut plonger pour le capturer ?','kingfisher',['blackbird','ostrich','chicken'],'Le martin-pêcheur plonge pour capturer notamment de petits poissons.'],
 ['En hiver, quel animal arctique se nourrit notamment de lichens ?','reindeer',['polar-bear','seal','snowy-owl'],'Le renne est herbivore et les lichens font partie de son alimentation.'],
 ['Quel prédateur de la jungle peut aussi nager très bien ?','jaguar',['sloth','toucan','orangutan'],'Le jaguar chasse des mammifères et d’autres animaux, y compris près de l’eau.'],
 ['Quel animal du jardin aide à contrôler les invertébrés et se roule en boule ?','hedgehog',['bee','snail','butterfly'],'Le hérisson mange notamment des insectes et possède des piquants.']
];
const cycles=[
 ['Quel animal devient une grenouille adulte après le stade de têtard ?','frog',['turtle','duck','beaver'],'L’œuf donne un têtard, puis une jeune grenouille et enfin un adulte.'],
 ['Quelle succession est correcte pour un papillon ?','Œuf → chenille → chrysalide → papillon',['Œuf → papillon → chenille','Chenille → œuf → papillon','Chrysalide → chenille → œuf'],'La chenille devient une chrysalide avant de se transformer en papillon.','butterfly'],
 ['Quelle succession est correcte pour la libellule ?','Œuf → larve aquatique → libellule adulte',['Œuf → adulte → larve','Larve → chrysalide → œuf','Adulte → têtard → œuf'],'La larve de libellule se développe dans l’eau avant de sortir pour devenir adulte.','dragonfly'],
 ['Quel mâle couve un œuf sur ses pieds sous un repli de peau ?','penguin',['ostrich','kingfisher','duck'],'Chez le manchot empereur, le mâle protège l’œuf du froid.'],
 ['Que devient le faon en grandissant ?','Cerf élaphe',['Renard roux','Sanglier','Loup gris'],'Le faon est le petit du cerf ou d’un autre cervidé.','deer'],
 ['Quelle est la première étape du cycle de la poule ?','L’œuf',['Le poussin','La poule adulte','Le plumage adulte'],'Le poussin se développe dans l’œuf puis éclot.','chicken'],
 ['Quel groupe allaite ses petits avec du lait ?','Mammifères',['Oiseaux','Reptiles','Insectes'],'Les mammifères produisent du lait pour nourrir leurs petits.',null],
 ['La grenouille adulte respire notamment grâce à ses poumons et à sa peau. Où vit le têtard au début ?','Dans l’eau',['Dans un nid en haut d’un arbre','Sur une branche sèche','Dans un terrier sec'],'Le têtard vit dans l’eau et respire d’abord par des branchies.','frog']
];
const babies=ANIMALS.filter(a=>!/^Petit|^Petite|^Jeune/.test(a.young));
const soundAnimals=ANIMALS.filter(a=>a.sound);
function fromAnimal(type,a,level,r){
 const n=level>=3?4:3,same=ANIMALS.filter(x=>x.habitat===a.habitat);
 switch(type){
  case 'traces':{
   const q=speciesOptions(a,level>=2?same:ANIMALS,n,r);
   return {prompt:'Quel animal a pu laisser cet indice ? '+a.trace,explanation:a.name+' : '+a.trace+' '+a.trait,animal:null,...q};
  }
  case 'food':return {prompt:'Quel est le régime alimentaire de '+a.name.toLowerCase()+' ?',animal:a.id,explanation:a.name+' mange notamment : '+a.food.toLowerCase()+'. '+diets[a.diet],...texts(a.diet,dietList,n,r)};
  case 'babies':return {prompt:'Comment appelle-t-on le petit de cet animal : '+a.name+' ?',animal:a.id,explanation:'Le petit de '+a.name.toLowerCase()+' est appelé '+a.young.toLowerCase()+'.',...texts(a.young,babies.map(x=>x.young),n,r)};
  case 'habitat':return {prompt:'Dans quel milieu de notre réserve retrouve-t-on '+a.name.toLowerCase()+' ?',animal:a.id,explanation:a.name+' : '+HABITATS[a.habitat].name+'. On peut l’observer dans les régions suivantes : '+a.region+'.',...texts(HABITATS[a.habitat].name,Object.values(HABITATS).map(h=>h.name),n,r)};
  case 'cycles':return {prompt:'Comment naissent généralement les petits de '+a.name.toLowerCase()+' ?',animal:a.id,explanation:a.name+' est '+a.repro.toLowerCase()+'. '+(a.repro==='Ovipare'?'Les petits se développent dans des œufs pondus.':'Les petits se développent dans le corps de leur mère et naissent vivants.'),...texts(a.repro==='Ovipare'?'Ils sortent d’œufs pondus':'Ils naissent vivants',['Ils sortent d’œufs pondus','Ils naissent vivants'],2,r)};
  case 'sounds':return {prompt:'Écoute le vrai cri ou chant. Quel animal entends-tu ?',sound:a.id,explanation:'Tu as entendu '+a.name.toLowerCase()+' ! '+a.trait,...speciesOptions(a,soundAnimals,n,r)};
  case 'taxonomy':return {prompt:'À quel groupe appartient '+a.name.toLowerCase()+' ?',animal:a.id,explanation:a.name+' appartient au groupe : '+a.group.toLowerCase()+'. '+classFacts[a.group],...texts(a.group,classList,n,r)};
  case 'safari':return level>=2?{prompt:'Quel animal possède cette particularité ? '+a.trait,explanation:a.name+' : '+a.trait, ...speciesOptions(a,level>=4?same:ANIMALS,n,r)}:{prompt:'Quel animal est représenté sur cette vraie photographie ?',animal:a.id,explanation:'C’est '+a.name.toLowerCase()+' ! '+a.trait,...texts(a.name,(level===1?same:ANIMALS).map(x=>x.name),n,r)};
  default:throw Error('Atelier inconnu');
 }
}
function scenarioQuestion(type,entry,level,r){
 if(type==='care'){
  const [prompt,correct,...rest]=entry,[a,b,explanation,animal]=rest;
  return {prompt,animal,explanation,...texts(correct,[a,b],3,r)};
 }
 if(type==='chain'){
  const [prompt,id,other,explanation]=entry,a=animalById.get(id);
  return {prompt,explanation,...speciesOptions(a,other.map(k=>animalById.get(k)),level>=3?4:3,r)};
 }
 const [prompt,correct,other,explanation,animal]=entry;
 if(animalById.has(correct))return {prompt,explanation,...speciesOptions(animalById.get(correct),other.map(id=>animalById.get(id)),Math.min(level>=3?4:3,other.length+1),r)};
 return {prompt,animal:animal||null,explanation,...texts(correct,other,Math.min(level>=3?4:3,other.length+1),r)};
}
function getPool(type,level,r,limit=7){
 const a=type==='babies'?babies:type==='sounds'?soundAnimals:ANIMALS;
 if(type==='care'||type==='chain')return shuffle(type==='care'?care:chain,r).map(e=>scenarioQuestion(type,e,level,r));
 if(type==='cycles')return shuffle([...shuffle(a,r).slice(0,8).map(x=>fromAnimal(type,x,level,r)),...cycles.map(e=>scenarioQuestion(type,e,level,r))],r);
 return shuffle(a,r).slice(0,limit).map(x=>fromAnimal(type,x,level,r));
}
export function animalRound(activity,level=0,round=0){
 if(!ids.has(activity)||!Number.isInteger(level)||level<0||level>MAX_RESERVE_LEVEL||!Number.isInteger(round)||round<0)throw Error('Niveau animalier invalide');
 const r=rng((round+1)*9319+(level+1)*1717+[...ids].indexOf(activity)*1379);
 const count=5+Math.floor(level/2);
 if(activity==='quiz'){
  const types=shuffle(ANIMAL_ACTIVITIES.filter(a=>a.id!=='quiz').map(a=>a.id),r);
  return Array.from({length:count},(_,i)=>getPool(types[i%types.length],level,r,1)[0]);
 }
 return getPool(activity,level,r,count).slice(0,count);
}
