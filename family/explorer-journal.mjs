import {schoolSummary,SKILLS} from './school.mjs';
import {validateCollection} from './collection.mjs';
import {validateLabProgress} from './discovery-labs.mjs';
// Pure read-only projection of existing progress. No invented currency, streaks or writes.
export function explorerJournal(s,day,collection,labs){
 const summary=schoolSummary(s,day),cards=validateCollection(collection),work=validateLabProgress(labs);
 const areas=Object.entries(summary.areas).map(([name,a])=>({name,explored:a.practiced,autonomous:a.autonomous,helped:a.helped,total:a.total}));
 const autonomous=areas.reduce((n,a)=>n+a.autonomous,0),explored=areas.reduce((n,a)=>n+a.explored,0),attempts=areas.reduce((n,a)=>n+a.total,0);
 const badges=[
 {id:'first',title:'Premier pas',description:'Terminer une activité scolaire',value:attempts,target:1,icon:'🧭',slot:'school.control.9'},
 {id:'autonomy',title:'Je me lance',description:'Réussir cinq exercices sans aide',value:autonomous,target:5,icon:'⭐',slot:'rex.feedback.bravo'},
 {id:'curiosity',title:'Curieux de tout',description:'Explorer cinq compétences',value:explored,target:5,icon:'📚',slot:'shell.control.5'},
 {id:'collector',title:'Chercheur de trésors',description:'Découvrir cinq cartes personnelles',value:cards.solo.length,target:5,icon:'🦕',slot:'shell.collection'},
 {id:'builder',title:'Mains de chercheur',description:'Terminer trois manipulations différentes',value:(work.tactile||[]).length,target:3,icon:'🔧',slot:'lab.heading.mechanic'},
 {id:'team',title:'Aventure en équipe',description:'Découvrir trois cartes ensemble',value:cards.shared.length,target:3,icon:'🤝',slot:'shell.control.7'}
 ].map(b=>({...b,earned:b.value>=b.target}));
 const due=summary.review[0],tip=due?{message:'On peut retrouver une découverte : '+SKILLS[due].label+'.',target:'school'}:attempts===0?{message:'Choisis une première petite mission, je t’accompagne !',target:'school'}:cards.solo.length===0?{message:'Et si nous découvrions une première carte dans un nouvel univers ?',target:'map'}:{message:'Choisis une aventure qui te plaît. Tu peux demander de l’aide à tout moment.',target:'map'};
 return {areas,autonomous,explored,attempts,personal:cards.solo.length,shared:cards.shared.length,manipulations:(work.tactile||[]).length,badges,tip};
}
