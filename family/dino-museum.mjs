import {catalog} from './dino-catalog.mjs';
import {speakRex,cancelLocalSpeech} from './speech-local.mjs';

const sources={
 tri:'https://www.smithsonianmag.com/science-nature/the-littlest-dinosaur-expert-15561094/',
 fossil:'https://www.nps.gov/subjects/fossils/dinosaurs-in-the-fossil-record.htm',
 diplo:'https://www.nhm.ac.uk/discover/quick-questions/what-did-diplodocus-eat.html',
 trex:'https://www.fieldmuseum.org/collection-item-iconic/sue',
 egg:'https://www.amnh.org/explore/ology/paleontology/going-gobi2/going-gobi-roy-chapman-andrews'
};
const stories={
 egg:[
 ['Pourquoi un oviraptoridé était-il assis sur son nid, les bras écartés ?','Pour couver','Pour chasser','Pour creuser','On a retrouvé un adulte dans la même position qu’un oiseau qui protège sa couvée.'],
 ['Que signifie le nom Oviraptor ?','Voleur d’œufs','Gardien du nid','Coureur du désert','Au début, les chercheurs le croyaient en train de voler le repas d’un autre. Il pouvait en réalité protéger sa propre ponte !'],
 ['Où les explorateurs ont-ils trouvé le premier Oviraptor ?','En Mongolie','Au Canada','En France','Dans le désert de Gobi, les falaises rouges ont conservé des nids pendant des millions d’années.'],
 ['Quelle trouvaille permet de reconnaître le petit avant sa naissance ?','Un embryon','Une empreinte','Un nid vide','Les minuscules os conservés dans la coquille permettent de comparer le petit avec les adultes.','https://www.amnh.org/dinosaurs/dinosaur-eggs']
 ],
 fossil:[
 ['Que peut-on estimer en mesurant la distance entre deux pas et la taille des pieds ?','La vitesse','La couleur','L’âge exact','À taille égale, des pas plus espacés peuvent indiquer que le dinosaure avançait plus vite.'],
 ['Quelle trace un dinosaure peut-il laisser sans perdre un morceau de son corps ?','Une piste de pas','Une dent cassée','Un os du pied','Une piste raconte une action. Les empreintes peuvent même nous indiquer dans quel sens il allait.'],
 ['Qu’est-ce qu’un coprolithe ?','Une crotte fossile','Une griffe fossile','Une plume fossile','On peut parfois y retrouver de minuscules fragments du dernier repas.']
 ],
 tri:[
 ['Chez le tricératops adulte, où poussaient les deux plus longues cornes ?','Au-dessus des yeux','Sur le museau','Sous le menton','La corne sur le nez était en général plus courte que les deux autres.'],
 ['Quelle forme avaient les petits os du bord de la collerette du jeune tricératops ?','Des triangles','Des anneaux','Des spirales','Ces pointes s’aplatissaient à mesure que le jeune grandissait.'],
 ['Quelle partie du tricératops soutenait sa grande collerette ?','Le crâne','Les épaules','La colonne du dos','Ce large éventail osseux prolongeait l’arrière de sa tête.']
 ],
 diplo:[
 ['En combien de temps une dent de Diplodocus pouvait-elle être remplacée ?','Environ 35 jours','Environ 2 jours','Environ 5 ans','Les chercheurs ont compté les fines lignes de croissance dans les dents. Une nouvelle dent arrivait en un peu plus d’un mois.'],
 ['Combien de dents avait un diplodocus comme Dippy dans la bouche ?','Environ 42','Environ 8','Environ 400','En perdant et en remplaçant ses dents, Dippy aurait utilisé bien plus de dents pendant toute sa vie.'],
 ['Où étaient regroupées les dents du diplodocus ?','Tout à l’avant','Tout au fond','Sur le palais','Ses dents fines formaient comme un peigne pour détacher les feuilles.']
 ],
 trex:[
 ['Au musée de Chicago, quelle partie du T. rex SUE a été remplacée par une copie sur le squelette ?','Le crâne','La queue entière','Les deux bras','La vraie tête est exposée à part. Tu peux ainsi la regarder de beaucoup plus près !'],
 ['Pourquoi ce tyrannosaure a-t-il reçu le surnom de SUE ?','Pour sa découvreuse','Pour une rivière','Pour un village','Sue Hendrickson a trouvé ses os en 1990. On ignore encore si ce dinosaure était un mâle ou une femelle.'],
 ['Où a-t-on trouvé le squelette de SUE ?','Au Dakota du Sud','En Alaska','En Floride','La découverte a eu lieu près de la ville de Faith, aux États-Unis.']
 ]
};
const regions=[
 ['Amérique du Nord','USA','Canada'],['Amérique du Sud','Argentina','Brazil'],
 ['Asie','China','Mongolia','Japan','Kazakhstan','India'],['Océanie','Australia'],
 ['Europe','France','Germany','Romania','Spain','United Kingdom'],
 ['Afrique','Egypt','Madagascar','Morocco','Niger','Tanzania','Zimbabwe']
];
const countries='États-Unis|Canada|Argentine|Brésil|Chine|Mongolie|Japon|Kazakhstan|Inde|Australie|France|Allemagne|Roumanie|Espagne|Royaume-Uni|Égypte|Madagascar|Maroc|Niger|Tanzanie|Zimbabwe'.split('|');
const place=Object.fromEntries(regions.flatMap(([continent,...names])=>names.map(name=>[name,[countries.shift(),continent]])));
const groups={
 0:['Sauropodes','Ces géants ou leurs cousins plus petits avaient un long cou et marchaient sur quatre pattes.'],
 1:['Théropodes','Les oiseaux actuels appartiennent eux aussi à cette grande branche des dinosaures.'],
 3:['Thyréophores','Ces dinosaures portaient dans leur peau des plaques ou des pointes en os.'],
 4:['Cératopsiens','On les reconnaît notamment à un petit os spécial à la pointe de leur bec supérieur.'],
 5:['Ornithopodes','Le nom de ce groupe signifie « pieds d’oiseau ». Ces dinosaures se nourrissaient de plantes.']
};
const size=x=>x<1?Math.round(x*100)+' cm':Number(x.toFixed(1)).toLocaleString('fr-FR')+' m';
const dates={C:'Crétacé',J:'Jurassique',T:'Trias'};
const reference=catalog.flatMap(([name,country,period,group,length],i)=>{
 const [where,continent]=place[country], [family,detail]=groups[group];
 const source='https://www.nhm.ac.uk/discover/dino-directory/'+name.toLowerCase()+'.html';
 const make=(q,a,other,extra)=>[q,a,...other,extra,source];
 const alternatives=Object.values(groups).filter(([g])=>g!==family).map(([g])=>g);
 const elsewhere=regions.filter(([area])=>area!==continent).map(([area])=>area);
 return [
 make('Sur quel continent a-t-on retrouvé des restes de '+name+' ?',continent,[elsewhere[i%5],elsewhere[(i+2)%5]],'Un lieu de découverte de '+name+' se trouve dans ce pays actuel : '+where+'. Les continents ont bougé depuis cette époque.'),
 make('Quand vivait '+name+' ?',dates[period],Object.values(dates).filter(x=>x!==dates[period]),name+' vivait au '+dates[period]+'. '+(period==='C'?'Cette période est la dernière du temps des dinosaures non aviens.':'Cette période se situe entre le Trias et le Crétacé.')),
 make('À quel groupe appartient '+name+' ?',family,[alternatives[i%4],alternatives[(i+1)%4]],name+' fait partie des '+family+'. '+detail),
 make('Quelle longueur estime-t-on pour '+name+', du museau au bout de la queue ?',size(length),length<3?[size(length*4),size(length*9)]:length>10?[size(length/8),size(length/3)]:[size(length/4),size(length*3)],'Le musée de Londres indique environ '+size(length)+' pour '+name+'. '+(length>=3?'Imagine '+Math.round(length/1.5)+' grands pas de 1,50 m mis bout à bout.':'Compare avec une règle de 30 cm. Il faudrait à peu près '+Math.round(length/.3)+' règles.'))
 ];
});
// A new animal and a different type of investigation at each step.
export const expeditions=catalog.flatMap((_,i)=>[0,1,2,3].map(k=>reference[4*((i+37*k)%catalog.length)+k]));
export const introductions=Object.fromEntries(Object.entries(stories).map(([id,rows])=>[id,rows.map(row=>row.length===6?row:[...row,sources[id]])]));

const portraits={
 Triceratops:'collection.card.tri',Diplodocus:'collection.card.diplo',Tyrannosaurus:'collection.card.trex',
 Velociraptor:'atlas.03-dinos.velociraptor',Stegosaurus:'atlas.03-dinos.stegosaure',
 Ankylosaurus:'atlas.03-dinos.ankylosaure',Parasaurolophus:'atlas.03-dinos.parasaurolophus',Iguanodon:'atlas.03-dinos.iguanodon'
};
const examples={0:'Diplodocus',1:'Tyrannosaurus',3:'Stegosaurus',4:'Triceratops',5:'Iguanodon'};
const subjects={tri:'Triceratops',diplo:'Diplodocus',trex:'Tyrannosaurus',egg:'Oviraptor',fossil:'Stegosaurus'};
const extras={
 Triceratops:'Ses deux plus grandes cornes poussaient au-dessus de ses yeux. Sa collerette était un prolongement du crâne.',
 Diplodocus:'Ses dents formaient un peigne à l’avant de sa bouche. Une nouvelle dent pouvait en remplacer une autre en 35 jours environ.',
 Tyrannosaurus:'À Chicago, le squelette surnommé SUE porte une copie du crâne. Le vrai crâne est exposé à part.',
 Oviraptor:'Son nom signifie « voleur d’œufs ». Pourtant, des fossiles de ses proches parents montrent des adultes installés sur leur nid comme des oiseaux.'
};
function locationText(where){
 if(where==='États-Unis')return 'aux États-Unis';
 if(where==='Madagascar')return 'à Madagascar';
 return (['Royaume-Uni','Canada','Kazakhstan','Maroc','Brésil','Niger','Zimbabwe','Japon'].includes(where)?'au ':'en ')+where;
}
export const pages=catalog.map(([name,country,period,group,length],i)=>{
 const [where,continent]=place[country], [family,detail]=groups[group];
 const model=Object.hasOwn(portraits,name)?name:examples[group];
 const facts=[['Époque',dates[period]],['Longueur estimée',size(length)],['Fossiles',where+' · '+continent],['Groupe',family]];
 const note=extras[name]||detail;
 const location=locationText(where)+', en '+continent;
 const distance=size(length).replace(/ cm$/,' centimètres').replace(/ m$/,length===1?' mètre':' mètres');
 const ofName=(/^[AEIOUY]/.test(name)?'d’':'de ')+name;
 const lines=[
  name+' vivait au '+dates[period]+'. On a retrouvé ses fossiles '+location+'. Du museau au bout de la queue, il mesurait environ '+distance+'.',
  'Direction l’'+continent+' ! C’est '+locationText(where)+' que l’on a découvert des restes '+ofName+'. Il vivait au '+dates[period]+' et mesurait près de '+distance+'.',
  'Imagine un dinosaure de '+distance+' de long. Voici '+name+' ! Il vivait au '+dates[period]+'. Des chercheurs ont retrouvé ses fossiles '+location+'.'
 ];
 const speech=lines[i%lines.length]+' Il fait partie des '+family.toLowerCase()+'. '+note;
 return {name,facts,note,speech,model,slot:portraits[model]};
}).sort((a,b)=>Number(b.model===b.name)-Number(a.model===a.name));

export const pool=[
 ...Object.entries(introductions).flatMap(([card,rows])=>rows.map(row=>({card,row,name:subjects[card]}))),
 ...reference.map((row,i)=>({row,name:catalog[Math.floor(i/4)][0]}))
];
export function shuffle(items){
 const copy=items.slice();
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
export function newRound(last=''){
 const ids=shuffle(pool.map((_,i)=>i));
 for(let i=0;i<ids.length;i++){
  if(pool[ids[i]].name===last){
   const j=ids.findIndex((v,k)=>k>i&&pool[v].name!==last);
   if(j>=0)[ids[i],ids[j]]=[ids[j],ids[i]];
  }
  last=pool[ids[i]].name;
 }
 return ids;
}
export function mountMuseum(root,id,{graphics,valid,back,earn,partner,mode='quiz'}){
 let timer,closed=false,panel,version=0;
 const read=k=>{try{return localStorage.getItem('nu-museum-older-v1-'+k)}catch{return null}};
 const write=(k,n)=>{try{localStorage.setItem('nu-museum-older-v1-'+k,String(n))}catch{}};
 let deck=[];
 try{const saved=JSON.parse(read('mixed'));if(Array.isArray(saved)&&new Set(saved).size===saved.length&&saved.every(i=>Number.isInteger(i)&&pool[i]))deck=saved}catch{}
 const active=()=>!closed&&valid()&&root.isConnected;
 function reset(stage){
  version++;clearTimeout(timer);cancelLocalSpeech();graphics.stopAnimations();root.replaceChildren();
  root.dataset.stage=stage;
  panel=document.createElement('section');panel.className=stage==='book'?'dino-book':'dino-enquiry';root.append(panel);
 }
 function add(tag,label,parent=panel){
  const el=document.createElement(tag);el.textContent=label;parent.append(el);return el
 }
 function button(label,fn,parent){
  const b=add('button',label,parent);b.type='button';b.onclick=()=>{if(active()&&b.isConnected)fn()};return b
 }
 function later(fn,ms){
  const token=version;
  clearTimeout(timer);
  timer=setTimeout(()=>{if(!active()||version!==token)return;if(document.hidden)later(fn,ms);else fn()},ms);
 }
 function book(name,auto=false){
  reset('book');
  const i=Math.max(0,pages.findIndex(p=>p.name===name)),page=pages[i],token=version;
  const live=()=>active()&&version===token;
  write('book',page.name);
  const step=n=>book(pages[(i+n+pages.length)%pages.length].name,auto);
  const actions=add('div','');actions.className='dino-actions';
  button('Retour',back,actions);
  const picker=add('select','',actions);picker.setAttribute('aria-label','Choisir un dinosaure');
  for(const entry of [...pages].sort((a,b)=>a.name.localeCompare(b.name)))add('option',entry.name,picker);
  picker.value=page.name;picker.onchange=()=>{if(live())book(picker.value,auto)};
  button('Quiz mélangé',()=>quiz(),actions);
  const info=add('article','');
  add('small',auto?'Rex raconte':'Découvre les dinosaures',info);
  add('h2',page.name,info);
  const list=add('dl','',info);
  for(const [key,value] of page.facts){add('dt',key,list);add('dd',value,list)}
  const art=add('figure','');
  const picture=add('div','',art);
  const caption=add('figcaption',page.name===page.model?page.name:'Même groupe · '+page.model,art);
  graphics.attach(picture,page.slot).then(ok=>{if(!ok&&live()){picture.textContent='🦕';caption.textContent='Illustration indisponible'}});
  add('p',page.note);
  const controls=add('div','');controls.className='dino-actions';
  button('Précédent',()=>step(-1),controls);
  button(auto?'Pause':'Rex raconte',()=>book(page.name,!auto),controls);
  button('Continuer',()=>step(1),controls);
  if(auto){
   const advance=ms=>{if(live())later(()=>step(1),ms)};
   speakRex(page.speech,{valid:live,onEnd:()=>advance(3500),onError:()=>advance(20000)});
  }
 }
 function quiz(selected){
  reset('mystery');
  if(!deck.length)deck=newRound(read('last'));
  const entry=selected||pool[deck[0]],{card,row,name}=entry;
  const [prompt,answer,b,c,detail,source]=row;
  const opts=shuffle([answer,b,c]);
  const actions=add('div','');actions.className='dino-actions';
  button('Retour',back,actions);
  function reveal(){
   if(partner){partner();return}
   const position=deck.indexOf(pool.indexOf(entry));
   if(position>=0)deck.splice(position,1);
   write('mixed',JSON.stringify(deck));write('last',name);
   if(card){write(card,Number(read(card)||0)+1);earn(card)}
   reset('discovery');
   const token=version,live=()=>active()&&version===token;
   const nav=add('div','');nav.className='dino-actions';
   button('Retour',back,nav);button('Voir la fiche',()=>book(name),nav);
   button('Rex raconte',()=>book(name,true),nav);
   const art=add('div','');art.className='dino-art';
   graphics.attach(art,card?'collection.card.'+card:portraits[name]||'rex.neutral');
   add('h2',answer).setAttribute('aria-live','polite');
   add('p',detail);
   add('small',new URL(source).hostname.replace(/^www\./,''));
   const controls=add('div','');controls.className='dino-actions';
   const schedule=()=>{if(live())later(quiz,14000)};
   button('Écouter Rex',()=>{clearTimeout(timer);speakRex(answer+'. '+detail,{valid:live,onEnd:schedule,onError:schedule})},controls);
   button('🦖 Fêter avec Rex',()=>{schedule();graphics.stopAnimations();graphics.attachAnimation(art,'animation.00-commun.rex-bravo-boucle',{once:true})},controls);
   button('Continuer',()=>quiz(),controls);
   schedule();
  }
  button('Écouter Rex',()=>speakRex(prompt+' '+opts.join('. '),{valid:active}),actions);
  if(!partner)button('Rex raconte',()=>book(name,true),actions);
  add('strong','?').className='dino-secret';
  add('h2',prompt);
  const choices=add('div','');choices.className='dino-choices';
  const feedback=add('p','');feedback.setAttribute('role','status');
  for(const opt of opts)button(opt,()=>{if(opt===answer)reveal();else feedback.textContent='Essaie une autre piste !'},choices);
 }
 if(mode==='quiz'){
  const topic=id?pool.filter(item=>item.card===id):[];
  quiz(topic.length?topic[Number(read(id)||0)%topic.length]:undefined);
 }else book(read('book')||'Triceratops',mode==='story');
 return ()=>{closed=true;clearTimeout(timer);cancelLocalSpeech();graphics.stopAnimations()};
}
