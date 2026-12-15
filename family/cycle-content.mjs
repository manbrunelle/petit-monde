// Additional progressive skills; stage caps remain in school.mjs.
export const CYCLE_SKILLS={
 english:{label:'English · mes premiers mots',area:'Langues',icon:'🇬🇧'},
 maps:{label:'Cartes et paysages',area:'Découverte',icon:'🌍'},
 measures:{label:'Longueurs et mesures',area:'Mathématiques',icon:'📏'},
 multiplication:{label:'Groupes et multiplication',area:'Mathématiques',icon:'✖️'},
 grammar:{label:'La phrase et les mots',area:'Lecture',icon:'📖'}
};
export function cycleExercise(k,level,r,choices){
 let prompt,answer,others,lesson,listen=null,listenLang=null,visual=null;
 if(k==='english'){
 const rows=[['cat','chat','chien','poisson'],['dog','chien','chat','oiseau'],['red','rouge','bleu','vert'],['blue','bleu','rouge','jaune'],['one','un','deux','trois'],['three','trois','cinq','un'],['Good morning','Bonjour','Bonne nuit','Merci'],['Thank you','Merci','Bonjour','Au revoir'],['I like apples','J’aime les pommes','Je vois un chat','J’ai un vélo'],['Where is the school?','Où est l’école ?','Quel âge as-tu ?','Quelle heure est-il ?']];
 const start=level<2?0:level<4?4:6,end=level<2?4:level<4?8:rows.length;const [word,a,b,c]=rows[start+r(end-start)];prompt='Écoute ou lis en anglais : '+word;answer=a;others=[b,c];listen=word;listenLang='en';lesson=word+' signifie « '+a+' ».';
 }else if(k==='maps'){
 const rows=[['Quel paysage montre une plage ?','bord de mer','montagne','ville'],['Quel repère indique le nord ?','N','S','O'],['Sur une carte, que représente souvent le bleu ?','l’eau','les routes','les bâtiments'],['Quelle direction est opposée au nord ?','sud','est','ouest'],['La France métropolitaine se situe sur quel continent ?','Europe','Asie','Amérique'],['Quel océan borde l’ouest de la France métropolitaine ?','Atlantique','Pacifique','Indien']];
 const [q,a,b,c]=rows[(level<2?0:level<4?2:4)+r(2)];prompt=q;answer=a;others=[b,c];lesson='Retenons : '+a+'.';
 }else if(k==='measures'){
 const a=1+r(level<2?5:level<4?20:100),b=a+1+r(5);if(level<2){prompt='Quelle bande est la plus longue ?';answer=b+' cubes';others=[a+' cubes','même longueur'];visual={kind:'measure',a,b};lesson='Compare le nombre de cubes de même taille.'}else if(level<4){prompt='Une ficelle de '+a+' cm et une de '+b+' cm mises bout à bout mesurent combien ?';answer=a+b;others=[answer-1,answer+1];lesson='Additionne les longueurs exprimées dans la même unité.'}else{prompt=a+' m = combien de cm ?';answer=a*100;others=[a*10,a*100+10];lesson='Un mètre contient cent centimètres.'}
 }else if(k==='multiplication'){const a=2+r(level<2?2:level<4?4:8),b=2+r(level<2?3:level<4?5:8);prompt=level<2?a+' groupes de '+b+' objets : combien en tout ?':a+' × '+b+' = ?';answer=a*b;others=[answer+1,answer-1];visual=level<2?{kind:'groups',a,b}:null;lesson='Additionne '+b+' exactement '+a+' fois.'}
 else if(k==='grammar'){const rows=[['Quelle phrase commence par une majuscule et finit par un point ?','Le chat dort.','le chat dort','Le chat dort'],['Combien de mots dans « Le chat dort » ?',3,2,4],['Dans « Le chat dort », quel mot indique l’action ?','dort','chat','Le'],['Quel est le pluriel de « un chat » ?','des chats','des chat','un chats'],['Quel adjectif décrit le chat dans « le petit chat » ?','petit','chat','le'],['Dans « Les chiens courent », quel est le sujet ?','Les chiens','courent','Les']];const [q,a,b,c]=rows[(level<2?0:level<4?2:4)+r(2)];prompt=q;answer=a;others=[b,c];lesson='Observe les mots et leur rôle dans la phrase. Réponse : '+a+'.';}
 else throw Error('Compétence inconnue');
 return {skill:k,level,prompt,answer,options:choices(answer,others,r),lesson,visual,listen,listenLang,steps:[lesson,'Essaie à ton tour.']}
}
