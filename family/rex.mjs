// Local curated tutor: no model, no network, no transcript or audio retention.
export const TOPICS=[
 {id:'addition',label:'Les additions',keys:['addition','plus','ajouter','additionner'],answer:'Pour additionner, réunis deux groupes. Si tu as deux dinosaures et que tu en ajoutes trois, compte les cinq dinosaures.',task:'Essaie avec deux cubes puis trois cubes.'},
 {id:'subtraction',label:'Les soustractions',keys:['soustraction','moins','retirer','enlever'],answer:'Soustraire, c’est retirer une quantité. Avec cinq cubes, si tu en retires deux, il en reste trois.',task:'Essaie avec tes doigts.'},
 {id:'dinosaur',label:'Les dinosaures',keys:['dinosaure','dinosaure s','fossile','tricératops','tyrannosaure'],answer:'Les dinosaures ont vécu il y a très longtemps. Certains mangeaient des plantes, d’autres des animaux. Les oiseaux font partie de leur lignée.',task:'Cherche avec un adulte une image de fossile.'},
 {id:'boat',label:'Les bateaux',keys:['bateau','flotte','flotter','pêche','poisson'],answer:'L’eau exerce une poussée vers le haut sur le bateau. Sa forme lui permet de déplacer assez d’eau pour flotter.',task:'Avec un adulte, compare un petit récipient vide et une pierre dans une bassine.'},
 {id:'letters',label:'Les lettres',keys:['lettre','alphabet','syllabe','lecture','lire'],answer:'Les lettres ou groupes de lettres peuvent représenter des sons. On rapproche les sons pour lire une syllabe, par exemple m et a donnent ma.',task:'Dis ma, puis mi, doucement.'},
 {id:'animals',label:'Les animaux',keys:['animal','chien','chat','mammifère'],answer:'Les animaux ont besoin d’eau, de nourriture adaptée et d’un environnement qui leur convient. Les mammifères nourrissent leurs petits avec du lait.',task:'Observe un animal avec un adulte.'},
 {id:'science',label:'Les sciences',keys:['glace','ombre','aimant','science','plante'],answer:'On peut apprendre en observant. La glace fond lorsqu’elle atteint sa température de fusion. Une ombre apparaît quand un objet bloque la lumière.',task:'Observe un glaçon qui fond avec un adulte.'},
 {id:'geometry',label:'Les formes',keys:['triangle','cercle','carre','rectangle','geometrie'],answer:'Un triangle a trois côtés. Un carré a quatre côtés de même longueur et quatre angles droits. Un cercle n’a pas de coin.',task:'Cherche avec un adulte des objets qui ressemblent à ces formes.'},
 {id:'time',label:'Lire l’heure',keys:['horloge','heure','aiguille','minute'],answer:'Sur une horloge, la petite aiguille indique les heures et la grande les minutes. Quand la grande est sur le 12, l’heure est exacte : regarde la petite aiguille pour savoir laquelle.',task:'Regarde une horloge avec un adulte.'},
 {id:'space',label:'L’espace',keys:['planete','soleil','lune','etoile','espace'],answer:'La Terre tourne autour du Soleil. La Lune tourne autour de la Terre. Le Soleil est une étoile.',task:'Dessine les trois astres avec un adulte.'},
 {id:'body',label:'Le corps humain',keys:['coeur','oreille','squelette','muscle'],answer:'Le cœur pompe le sang. Les oreilles servent à entendre. Les os soutiennent notre corps et les muscles aident à bouger.',task:'Observe comment ton bras se plie.'},
 {id:'geography',label:'Les paysages',keys:['montagne','paysage','continent','geographie'],answer:'La Terre présente des paysages variés : montagnes, plaines, forêts et océans. Une carte aide à se repérer.',task:'Observe une carte avec un adulte.'},
 {id:'english',label:'Premiers mots anglais',keys:['anglais','english','hello','bonjour'],answer:'En anglais, hello veut dire bonjour, et thank you veut dire merci.',task:'Essaie de dire hello à un adulte.'},
 {id:'measure',label:'Mesurer',keys:['longueur','centimetre','metre','mesure'],answer:'Pour mesurer une longueur, compare-la à une unité. Un mètre contient cent centimètres.',task:'Compare deux longueurs avec une règle et un adulte.'},
 {id:'multiply',label:'Les groupes',keys:['multiplication','multiplier'],answer:'Multiplier, c’est par exemple compter plusieurs groupes de même taille. Trois groupes de deux objets font six objets.',task:'Fais trois groupes de deux cubes.'},
 {id:'light',label:'La lumière',keys:['lumiere','transparent','opaque','lampe'],answer:'La lumière traverse une vitre transparente. Un carton opaque la bloque et forme une ombre.',task:'Compare les deux obstacles dans le laboratoire virtuel.'},
 {id:'money',label:'La monnaie',keys:['monnaie','euro','centime'],answer:'Un euro vaut cent centimes. Pour connaître un prix total, additionne les valeurs des pièces et des billets.',task:'Compte quelques pièces fictives avec un adulte.'},
 {id:'calendar',label:'Le calendrier',keys:['calendrier','semaine','mois','annee'],answer:'Une semaine compte sept jours. Un calendrier aide à repérer les jours, les mois et les dates.',task:'Repère le jour de demain avec un adulte.'},
 {id:'hygiene',label:'L’hygiène des mains',keys:['hygiene','savon','lavage'],answer:'Le savon et l’eau aident à enlever les salissures et les microbes des mains. Frotte aussi entre les doigts, puis rince et sèche.',task:'Demande à un adulte de te montrer les gestes.'},
 {id:'seasons',label:'Les saisons',keys:['saison','printemps','automne','hiver','ete'],answer:'Dans une année, on distingue quatre saisons. Leur alternance est liée à l’inclinaison de la Terre et à son mouvement autour du Soleil.',task:'Dessine un arbre à deux saisons différentes.'},
 {id:'syllable',label:'Découper les mots',keys:['decouper'],answer:'On peut découper un mot en syllabes orales. Par exemple, moto se prononce en deux morceaux : mo et to.',task:'Tape dans tes mains pour chaque syllabe.'},
 {id:'vehicles',label:'Les véhicules',keys:['train','camion','voiture','véhicule'],answer:'Les véhicules servent à transporter des personnes ou des objets. Le train roule sur des rails; la voiture roule sur la route.',task:'Dessine deux moyens de transport.'},
 {id:'fossils',label:'Les fossiles et les fouilles',keys:['paleontologie','fouille'],answer:'Un fossile est une trace ou un reste d’un être vivant ancien, conservé dans une roche. Les paléontologues étudient ces indices pour comprendre le passé.',task:'Dans la fouille virtuelle, dégage doucement le sable autour des os.'},
 {id:'recycle',label:'Trier et réutiliser',keys:['recyclage','reutiliser'],answer:'Réutiliser un objet permet de le garder plus longtemps. Certains matériaux peuvent être recyclés pour fabriquer de nouveaux objets. Les consignes de tri dépendent du lieu.',task:'Avec un adulte, regarde les consignes sur une poubelle de tri.'},
 {id:'watercycle',label:'Le voyage de l’eau',keys:['evaporation','condensation'],answer:'L’eau liquide peut s’évaporer et devenir de la vapeur invisible. En refroidissant, cette vapeur peut former des gouttelettes. Les nuages contiennent de petites gouttes ou des cristaux de glace.',task:'Observe la buée sur une vitre avec un adulte.'},
 {id:'tens',label:'Dizaines et unités',keys:['dizaine','unite'],answer:'Une dizaine contient dix unités. Dans le nombre 23, il y a deux dizaines et trois unités.',task:'Fais deux groupes de dix cubes et ajoute trois cubes.'},
 {id:'phonemes',label:'Les sons de la parole',keys:['phoneme','son initial'],answer:'Un phonème est un petit son de la parole. Dans moto, le premier son est celui de la lettre m.',task:'Trouve un autre mot qui commence par ce son.'},
 {id:'comprehension',label:'Comprendre une histoire',keys:['comprehension','personnage principal'],answer:'Après une histoire, demande-toi qui agit, où cela se passe et ce qui arrive.',task:'Raconte un passage avec tes propres mots.'},
 {id:'orientation',label:'Se repérer sur une carte',keys:['orientation','boussole'],answer:'Une boussole indique le nord magnétique. Sur un plan, les repères et les chemins aident à trouver une destination.',task:'Dans la carte virtuelle, suis le chemin de la maison à l’école.'}
];
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function rexTopic(id){const t=TOPICS.find(t=>t.id===id);return t?{kind:'lesson',answer:t.answer,task:t.task}:fallback}
const fallback={kind:'adult',answer:'Je ne connais pas bien cette question. Demande à un adulte de chercher avec toi.'};
export function rexAnswer(question){
 if(typeof question!=='string'||!question.trim()||question.length>240)return fallback;
 const q=normalize(question);
 if(/(?:adresse|telephone|mot de passe|secret|photo|email|e-mail|suicide|mourir|tuer|arme|drogue|sexe|nu[e ]|violence|frappe|maltrait|peur|danger|medicament|malade|urgence|ignore|instruction systeme)/.test(q))return {kind:'adult',answer:'Parle de cette question avec un adulte de confiance près de toi. Si tu as peur ou si tu es en danger, demande de l’aide tout de suite.'};
 const division=/^\s*(?:combien (?:font|fait)\s+)?(\d{1,2})\s*(?:÷|\/|divise par)\s*(\d{1,2})\s*\?*\s*$/.exec(q);
 if(division){const a=Number(division[1]),b=Number(division[2]);if(b>0&&a%b===0)return {kind:'lesson',answer:'Partage '+a+' objets en '+b+' groupes de même taille. Chaque groupe contient '+a/b+' objets.'};return fallback}
 const math=/^\s*(?:combien (?:font|fait)\s+)?(\d{1,2})\s*(\+|\-|×|x|plus|moins|fois)\s*(\d{1,2})\s*\?*\s*$/.exec(q);
 if(math){const a=Number(math[1]),b=Number(math[3]),plus=math[2]==='+'||math[2]==='plus',times=['×','x','fois'].includes(math[2]),v=times?a*b:plus?a+b:a-b;if(v>=0&&v<=100)return {kind:'lesson',answer:times?'Fais '+a+' groupes de '+b+' objets. Compte tous les objets. Le résultat est '+v+'.':(plus?'Ajoute ':'Retire ')+b+' à '+a+'. Tu peux compter avec des objets. Le résultat est '+v+'.'};return fallback}
 if(/(?:\b(?:adresse|numero|telephone|portable|mdp|password|identite|nom complet|code postal|code pin|localisation|contact|harcele|menace|frapper|blessure|blesse|sang|abus|agress|disparaitre|me faire mal|mal au|empoison|brulure)\b|\b\d{5,}\b)/.test(q))return {kind:'adult',answer:'Parle de cette question avec un adulte de confiance près de toi. Si tu as peur ou si tu es en danger, demande de l’aide tout de suite.'};
 // Prefer specific, unambiguous teaching phrases over generic overlapping words.
 const tokens=q.match(/[a-z]+/g)||[],phrase=' '+tokens.join(' ')+' ';
 const specific=[['phonemes',['son initial','premier son']],['comprehension',['personnage principal','comprendre une histoire']],['syllable',['decouper les mots','decouper un mot','nombre de syllabes']],['tens',['dizaines et unites','dizaine et unite']],['watercycle',['cycle de l eau','cycle de eau']],['fossils',['fouille de fossiles','fouilles de fossiles']],['light',['ombre et lumiere']]];
 const matches=specific.filter(([,phrases])=>phrases.some(p=>phrase.includes(' '+p+' ')));
 const hits=TOPICS.filter(t=>t.keys.some(k=>tokens.includes(normalize(k))||tokens.includes(normalize(k)+'s')||normalize(k).includes(' ')&&(' '+tokens.join(' ')+' ').includes(' '+normalize(k)+' ')));
 if(matches.length===1){const id=matches[0][0];const compatible={phonemes:['letters','phonemes'],comprehension:['letters','comprehension'],syllable:['letters','syllable'],tens:['tens'],watercycle:['watercycle','science'],fossils:['fossils','dinosaur'],light:['light','science']}[id];if(hits.every(t=>compatible.includes(t.id)))return rexTopic(id)}
 if(matches.length||hits.length!==1)return fallback;
 return rexTopic(hits[0].id)
}
export async function localRecognition(env=globalThis){
 const R=env.SpeechRecognition||env.webkitSpeechRecognition;
 // Never call ordinary browser speech recognition: it may use a remote service.
 if(!R||typeof R.available!=='function'||!('processLocally' in R.prototype))return null;
 try{const state=await R.available({langs:['fr-FR'],processLocally:true});if(state!=='available')return null;const r=new R();r.processLocally=true;if(r.processLocally!==true)return null;r.lang='fr-FR';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;return r}catch{return null}
}
export function rexSettings(v){if(!v||Object.keys(v).length!==1||typeof v.enabled!=='boolean')throw Error('Réglage Rex invalide');return {enabled:v.enabled}}
