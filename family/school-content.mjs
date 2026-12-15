// First expanded GS-to-CP bank; all content local, no external service.
export const EXTENDED=Object.freeze({
 phonemes:{label:'Les sons des lettres',area:'Langage',icon:'👂'},
 blend:{label:'Construire les syllabes',area:'Lecture',icon:'🧩'},
 dictation:{label:'Petites dictées',area:'Écriture',icon:'📝'},
 vocabulary:{label:'Les mots et leurs familles',area:'Langage',icon:'💬'},
 comprehension:{label:'Comprendre une histoire',area:'Lecture',icon:'📚'},
 tens:{label:'Dizaines et unités',area:'Mathématiques',icon:'🔟'},
 problems:{label:'Petits problèmes',area:'Mathématiques',icon:'🦕'},
 geometry:{label:'Formes et solides',area:'Mathématiques',icon:'🔺'},
 money:{label:'La petite boutique',area:'Mathématiques',icon:'🪙'},
 time:{label:'L’heure et la journée',area:'Mathématiques',icon:'🕐'},
 space:{label:'Se repérer dans l’espace',area:'Mathématiques',icon:'🧭'},
 dinos:{label:'Île des dinosaures',area:'Découverte',icon:'🦖'},
 vehicles:{label:'Garage des véhicules',area:'Découverte',icon:'🚒'},
 fishing:{label:'Port de pêche',area:'Découverte',icon:'🐟'},
 animals:{label:'Réserve des animaux',area:'Découverte',icon:'🐾'},
 science:{label:'Laboratoire des sciences',area:'Découverte',icon:'🔬'}
});
const bank={
 phonemes:[
 ['Quel mot commence par le son /m/ ?','moto','chat','vélo','Écoute le début : mmmoto.'],
 ['Quel mot commence par le son /f/ ?','fusée','lapin','bateau','Le son f se souffle doucement.'],
 ['Quel mot commence par le son /s/ ?','soleil','papa','vélo','Écoute sss au début de soleil.'],
 ['Quel mot se termine par le son /i/ ?','souris','chat','bateau','Prononce les mots et écoute leur dernier son.'],
 ['Quel mot commence par le son /ʃ/ (ch) ?','chat','rat','train','Les lettres ch produisent ici le son de chat.'],
 ['Quel mot contient le son /u/ (ou) ?','roue','vélo','papa','Dans roue, on entend ou.']],
 blend:[
 ['M + A : quelle syllabe ?','ma','la','mi','Prononce m puis a en les rapprochant.'],
 ['L + I : quelle syllabe ?','li','lu','mi','Fais glisser l vers i.'],
 ['P + O : quelle syllabe ?','po','pa','mo','Assemble les deux sons.'],
 ['RA + DI : quelles syllabes assemblées ?','radi','dira','rida','Lis les syllabes dans l’ordre.'],
 ['MO + TO : quel mot ?','moto','tomo','moti','Lis mo puis to.'],
 ['LA + PIN : quel mot ?','lapin','pinla','lapon','Lis la puis pin.']],
 dictation:[
 ['Écoute et choisis la lettre.','a','o','i','Écoute le son a.','a'],
 ['Écoute et choisis la syllabe.','ma','mi','la','Écoute m puis a.','ma'],
 ['Écoute et choisis la syllabe.','lu','li','ru','Écoute l puis u.','lu'],
 ['Écoute et retrouve le mot.','moto','motoa','mota','Le mot contient mo et to.','moto'],
 ['Écoute et retrouve le mot.','vélo','vilo','véla','Écoute vé puis lo.','vélo'],
 ['Écoute et retrouve le mot.','salade','salide','saladee','On entend sa, la, de.','salade']],
 vocabulary:[
 ['Quel objet sert à se protéger de la pluie ?','parapluie','fourchette','coussin','Un parapluie protège de la pluie.'],
 ['Quel animal appartient à la famille des oiseaux ?','poule','chien','chat','Les oiseaux ont des plumes.'],
 ['Quel mot désigne un véhicule ?','camion','pomme','chaise','Un camion transporte des choses.'],
 ['Quel est le contraire de grand ?','petit','long','haut','Grand et petit sont des contraires.'],
 ['Quel mot est proche de joyeux ?','content','fatigué','fâché','Joyeux signifie content.'],
 ['Quel objet sert à mesurer une longueur ?','règle','bol','brosse','Une règle permet de mesurer.']],
 comprehension:[
 ['Léo met ses bottes car il pleut. Pourquoi met-il ses bottes ?','il pleut','il neige','il dort','Cherche ce qui explique son choix.'],
 ['Le chien attend devant la porte. Où est-il ?','devant la porte','dans le lit','sur le toit','Repère le lieu dans la phrase.'],
 ['Mina apporte une pomme à son frère. Que donne-t-elle ?','une pomme','un livre','un ballon','Repère ce que Mina apporte.'],
 ['Le bateau rentre au port avant la nuit. Où revient-il ?','au port','au garage','à l’école','Repère le lieu du retour.'],
 ['Le petit chat se cache sous la table quand il entend un bruit. Pourquoi se cache-t-il ?','il entend un bruit','il veut manger','il a chaud','Relie les deux événements.'],
 ['Lina a oublié son manteau. Elle retourne à la maison pour le prendre. Que cherche-t-elle ?','son manteau','son vélo','son sac','Comprends ce que remplace le mot le.']],
 geometry:[
 ['Quelle forme a trois côtés ?','triangle','carré','cercle','Un triangle possède trois côtés.'],
 ['Quelle forme est ronde, sans coin ?','cercle','triangle','rectangle','Le cercle n’a pas de sommet.'],
 ['Quel solide ressemble à un ballon ?','sphère','cube','cône','Une sphère est ronde dans toutes les directions.'],
 ['Quel solide ressemble à un dé ?','cube','sphère','cylindre','Un cube a six faces carrées.'],
 ['Combien de côtés a un rectangle ?',4,3,5,'Compte les quatre segments.'],
 ['Quel solide a deux bases circulaires ?','cylindre','cube','pyramide','Observe les deux faces rondes du cylindre.']],
 space:[
 ['Le chat est sous la table. Où est-il ?','en dessous','au-dessus','à côté','Sous veut dire en dessous.'],
 ['Le camion est devant la maison. Où est-il ?','devant','derrière','dedans','Imagine la façade de la maison.'],
 ['Quel sens indique la flèche ← ?','gauche','droite','haut','La pointe indique la direction.'],
 ['Quel sens indique la flèche ↑ ?','haut','bas','droite','La pointe montre le haut.'],
 ['Tu avances de deux cases, puis d’une case. Combien de cases ?',3,2,4,'Additionne les déplacements.'],
 ['Tu regardes vers le haut et tournes à droite. Quelle flèche suis-tu ?','→','←','↓','Imagine un quart de tour vers la droite.']],
 dinos:[
 ['Quel dinosaure avait trois cornes ?','Tricératops','Diplodocus','Tyrannosaure','Le Tricératops avait trois cornes sur la tête.'],
 ['Que mangeait surtout le Diplodocus ?','des plantes','des poissons','des pierres','Ses dents étaient adaptées à une nourriture végétale.'],
 ['Comment appelle-t-on un reste ancien conservé dans la roche ?','fossile','nuage','graine','Un fossile est une trace ou un reste d’un organisme ancien.'],
 ['Quels animaux vivent encore aujourd’hui et descendent de dinosaures ?','les oiseaux','les chiens','les requins','Les oiseaux appartiennent à la lignée des dinosaures.'],
 ['Quel métier étudie les fossiles ?','paléontologue','pompier','pâtissier','Un paléontologue étudie les traces des organismes anciens.'],
 ['À quoi servait le très long cou du Diplodocus ?','atteindre des plantes','respirer sous l’eau','voler','Son cou lui permettait d’atteindre des végétaux.']],
 vehicles:[
 ['Quel véhicule transporte des malades ?','ambulance','tracteur','train','Une ambulance transporte des personnes qui ont besoin de soins.'],
 ['Quel véhicule roule sur des rails ?','train','vélo','bateau','Le train suit des rails.'],
 ['Qui utilise souvent un camion-citerne pour éteindre un feu ?','pompiers','boulangers','dentistes','Les pompiers transportent de l’eau pour intervenir.'],
 ['Que faut-il attacher en voiture ?','ceinture','lacets','chapeau','La ceinture protège les passagers.'],
 ['Quel engin peut creuser avec un godet ?','pelle mécanique','ambulance','vélo','Une pelle mécanique déplace de la terre.'],
 ['Quel véhicule permet de transporter beaucoup de passagers sur la route ?','autobus','trottinette','vélo','Un autobus transporte de nombreux passagers.']],
 fishing:[
 ['Où un bateau de pêche s’abrite-t-il souvent ?','au port','au garage','à la gare','Un port accueille les bateaux.'],
 ['Combien de bras a un poulpe ?',8,6,10,'Un poulpe a huit bras.'],
 ['Avec quoi beaucoup de poissons respirent-ils ?','branchies','poumons','oreilles','Les branchies utilisent l’oxygène dissous dans l’eau.'],
 ['Que faire d’un déchet trouvé sur la plage ?','le mettre à la poubelle avec un adulte','le jeter en mer','le laisser dans le sable','Protéger la mer commence par éviter les déchets.'],
 ['À quoi sert un phare ?','aider les bateaux à se repérer','nourrir les poissons','réparer les filets','Un phare envoie un signal lumineux.']],
 animals:[
 ['Quel animal nourrit ses petits avec du lait ?','chien','poule','tortue','Le chien est un mammifère.'],
 ['Quel animal a six pattes ?','fourmi','araignée','chat','Les insectes ont six pattes.'],
 ['Que devient un têtard ?','grenouille','poisson','canard','La grenouille grandit en se transformant.'],
 ['De quoi un animal domestique a-t-il besoin ?','eau et nourriture adaptées','bonbons','jouets seulement','Un adulte veille à ses besoins et à sa santé.']],
 science:[
 ['Que devient la glace quand elle se réchauffe ?','eau liquide','sable','bois','La glace fond et devient liquide.'],
 ['De quoi une plante verte a-t-elle notamment besoin ?','lumière et eau','bonbons','plastique','L’eau et la lumière aident les plantes à grandir.'],
 ['Quel objet est attiré par un aimant ordinaire ?','trombone en acier','papier','bois','Certains métaux, notamment le fer, sont attirés.'],
 ['Pourquoi voit-on notre ombre ?','notre corps bloque la lumière','le sol brille','le vent souffle','La lumière est arrêtée par un objet opaque.']]
};
export function expandedExercise(k,level,r,choices){
 let prompt,answer,options,lesson,visual=null,listen=null,steps=[];
 const nums=n=>choices(n,[n+1,n>0?n-1:n+2],r);
 if(bank[k]){const rows=bank[k],start=level<2?0:Math.min(2,rows.length-1),end=level<2?Math.min(rows.length,3):rows.length;const [p,a,b,c,l,v]=rows[start+r(end-start)];prompt=p;answer=a;options=choices(a,[b,c],r);lesson=l;listen=v||null}
 else if(k==='tens'){const t=1+r(level<2?2:level<4?5:9),u=r(10);answer=t*10+u;prompt='Combien font '+t+' dizaine(s) et '+u+' unité(s) ?';visual={kind:'tens',t,u};options=choices(answer,[answer+1,answer+10],r);lesson='Une dizaine contient dix unités. '+t+' × 10 + '+u+' = '+answer+'.';steps=['Regroupe dix cubes pour former une barre.', 'Compte les barres, puis les cubes isolés.']}
 else if(k==='problems'){const a=1+r(level<2?5:level<4?10:50),b=1+r(level<2?4:level<4?10:50),minus=r(2)===0;answer=minus?a:a+b;prompt=minus?'Il y a '+(a+b)+' poissons. '+b+' repartent dans la mer. Combien restent ?':'Un pêcheur compte '+a+' poissons puis '+b+' autres. Combien en tout ?';options=nums(answer);visual=level<2?{kind:minus?'remove':'add',a:minus?a+b:a,b}:null;lesson=minus?'On enlève '+b+' à '+(a+b)+'.':'On réunit '+a+' et '+b+'.';steps=['Cherche les nombres dans l’histoire.','Décide si on ajoute ou si on retire.']}
 else if(k==='money'){const a=[1,2,5][r(3)],b=[1,2,5][r(3)];answer=a+b;prompt='Tu as '+a+' € et '+b+' €. Combien as-tu ?';options=nums(answer);visual={kind:'coins',items:[a,b]};lesson='Additionne les valeurs des pièces ou billets.';steps=['Lis la valeur de chaque monnaie.','Compte la somme.']}
 else if(k==='time'){const h=1+r(12),m=level<2?0:30;answer=h+' h'+(m?' 30':'');const hh=h===12?1:h+1;options=choices(answer,[hh+' h'+(m?' 30':''),h+' h'+(m?'':' 30')],r);prompt='Quelle heure indique cette horloge ?';visual={kind:'clock',h,m};lesson='La petite aiguille indique les heures. La grande indique '+(m?'30 minutes.':'0 minute.');steps=['Regarde la petite aiguille.','Regarde la grande aiguille.']}
 else throw Error('Compétence inconnue');
 return {skill:k,level,prompt,answer,options,lesson,visual,listen,steps:steps.length?steps:[lesson,'Essaie maintenant avec ces trois réponses.']}
}
export const ADVENTURES=Object.freeze(['dinos','vehicles','fishing','animals','science']);
