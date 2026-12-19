import {CYCLE_SKILLS,cycleExercise} from './cycle-content.mjs';
import {EXTENDED,expandedExercise} from './school-content.mjs';
// Local pedagogical prototype. Levels are internal, never selected by the child.
export const ORIGINAL_SKILLS=Object.freeze({
 number:{label:'Nombres et quantités',area:'Mathématiques',icon:'🦖'},
 addition:{label:'Additionner',area:'Mathématiques',icon:'➕'},
 subtraction:{label:'Retirer',area:'Mathématiques',icon:'➖'},
 patterns:{label:'Suites et formes',area:'Mathématiques',icon:'🔷'},
 letters:{label:'Lettres et écriture',area:'Lecture',icon:'🔤'},
 syllables:{label:'Syllabes',area:'Langage',icon:'👏'},
 sounds:{label:'Sons des mots',area:'Langage',icon:'👂'},
 reading:{label:'Comprendre des mots et phrases',area:'Lecture',icon:'📖'},
 trace:{label:'Graphisme et geste d’écriture',area:'Écriture',icon:'✏️'}
});
export const SKILLS=Object.freeze({...ORIGINAL_SKILLS,...EXTENDED,...CYCLE_SKILLS});
export const STAGES=['GS','CP','CE1','CE2'];
const own=(o,k)=>Object.hasOwn(o,k),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,dayOK=x=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const d=new Date(x+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===x};
export const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const REAL_MISSIONS=Object.freeze([{id:'letter',title:'Chasseur de lettres',task:'Avec un adulte, trouve trois objets dont le nom commence par le son m.'},{id:'measure',title:'Petit architecte',task:'Compare la longueur de deux objets avec des cubes ou une règle.'},{id:'sort',title:'Explorateur des formes',task:'Trie des objets sans danger selon leur forme.'},{id:'story',title:'Grand frère conteur',task:'Invente une courte histoire et raconte-la à quelqu’un de ta famille.'},{id:'nature',title:'Naturaliste',task:'Observe un animal ou une plante avec un adulte et décris ce que tu vois.'},{id:'paper',title:'Atelier papier',task:'Trace des boucles puis une lettre sur du papier avec un adulte.'},{id:'shop',title:'Marchand',task:'Joue à acheter deux objets avec de fausses pièces.'},{id:'boat',title:'Capitaine',task:'Dessine un bateau et explique comment il flotte, avec un adulte.'}]);
export function completeMission(s,id,day){if(!REAL_MISSIONS.some(m=>m.id===id)||!dayOK(day))fail();const missions={...(s.missions||{}),[id]:day};return validateSchool({...s,missions})}
export function newSchool(){return {schema:1,settings:{gate:2,stage:'GS'},skills:{},daily:{day:'',done:0,override:false},practice:0}}
export function addDays(day,n){if(!dayOK(day)||!Number.isInteger(n)||n<0||n>365)fail();const d=new Date(day+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==day)fail();d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function dueSkills(s,day){if(!dayOK(day))fail();return Object.keys(s.skills).filter(k=>s.skills[k].due&&s.skills[k].due<=day).sort((a,b)=>s.skills[a].due.localeCompare(s.skills[b].due))}
function fail(){throw Error('Données pédagogiques invalides')}
export function validateSchool(s){
 if(s?.schema!==1||!int(s.settings?.gate,0,2)||!STAGES.includes(s.settings?.stage)||!s.skills||typeof s.skills!=='object'||Array.isArray(s.skills)||!int(s.practice,0,10000000)||!s.daily||!(s.daily.day===''||dayOK(s.daily.day))||!int(s.daily.done,0,2)||typeof s.daily.override!=='boolean')fail();
 for(const [k,v] of Object.entries(s.skills)){if(!own(SKILLS,k)||k==='trace'||!int(v?.level,0,5)||!int(v.total,0,10000000)||!int(v.correct,0,v.total)||!int(v.helped,0,v.total)||!int(v.autonomous,0,v.correct)||!Array.isArray(v.recent)||v.recent.length>9||v.recent.some(x=>!int(x,0,2))||!(v.last===''||dayOK(v.last))||v.due!==undefined&&!dayOK(v.due)||v.interval!==undefined&&!int(v.interval,1,30)||v.practiceRecent!==undefined&&(!Array.isArray(v.practiceRecent)||v.practiceRecent.length>4||v.practiceRecent.some(x=>!int(x,0,2)))||v.lastQuestion!==undefined&&(typeof v.lastQuestion!=='string'||v.lastQuestion.length>8192||!v.lastQuestion.length)||v.questionHistory!==undefined&&(!Array.isArray(v.questionHistory)||v.questionHistory.length>4||new Set(v.questionHistory).size!==v.questionHistory.length||v.questionHistory.some(q=>typeof q!=='string'||!q.length||q.length>8192)))fail()}
 if(s.missions!==undefined&&(!s.missions||typeof s.missions!=='object'||Array.isArray(s.missions)||Object.entries(s.missions).some(([k,v])=>!REAL_MISSIONS.some(m=>m.id===k)||!dayOK(v))))fail();
 return JSON.parse(JSON.stringify(s))
}
const empty=()=>({level:0,total:0,correct:0,helped:0,autonomous:0,recent:[],last:''});
export function progress(s,k){if(!own(SKILLS,k)||k==='trace')fail();return s.skills[k]||empty()}
export function levelFor(s,k){return Math.min(progress(s,k).level,[2,3,4,5][STAGES.indexOf(s.settings.stage)])}
// The long-term mastery score is unchanged; recent responses quietly adjust the next practice.
export function practiceLevel(s,k){const p=progress(s,k),level=levelFor(s,k),cap=[2,3,4,5][STAGES.indexOf(s.settings.stage)],recent=p.practiceRecent||p.recent;if(recent.length>=2&&recent.slice(-2).every(v=>v!==2))return Math.max(0,level-1);if(recent.length>=4&&recent.slice(-4).every(v=>v===2))return Math.min(cap,level+1);return level}
export function questionSignature(e){return JSON.stringify([e.prompt,e.listen??null,e.answer,e.visual??null])}
export function freshExercise(s,k,seed,previous=progress(s,k).lastQuestion||'',ceiling=5){if(!int(ceiling,0,5))fail();const level=Math.min(ceiling,practiceLevel(s,k)),p=progress(s,k),avoid=new Set([...(p.questionHistory||[]),p.lastQuestion,previous].filter(Boolean));let e=exerciseFor(k,level,seed>>>0),fallback=e;for(let n=0;n<=24;n++){if(n)e=exerciseFor(k,level,(seed+Math.imul(n,2654435761))>>>0);const sig=questionSignature(e);if(!avoid.has(sig))return e;if(sig!==previous&&sig!==p.lastQuestion)fallback=e}return fallback}
export function normalizeDay(s,day){if(!dayOK(day))fail();return s.daily.day===day?s:{...s,daily:{day,done:0,override:false}}}
export function unlocked(s,day){const d=normalizeDay(s,day).daily;return d.override||d.done>=s.settings.gate}
export function configure(s,settings,authorized){if(!authorized)throw Error('Accès parent requis');return validateSchool({...s,settings:{...s.settings,...settings}})}
export function overrideDay(s,day,authorized){if(!authorized)throw Error('Accès parent requis');s=normalizeDay(s,day);return {...s,daily:{...s.daily,override:true}}}
export function recordPractice(s){return validateSchool({...s,practice:s.practice+1})}
export function record(s,k,{correct,assisted,day,gate=false,signature}){
 if(typeof correct!=='boolean'||typeof assisted!=='boolean'||!own(SKILLS,k)||k==='trace'||signature!==undefined&&(typeof signature!=='string'||!signature.length||signature.length>8192))fail();
 s=normalizeDay(s,day);const old=progress(s,k),recent=[...old.recent,correct&&!assisted?2:correct?1:0];let practiceRecent=[...(old.practiceRecent||old.recent),recent[recent.length-1]].slice(-4);let level=old.level;
 if(recent.length===10){const n=recent.filter(x=>x===2).length;if(n>=9)level=Math.max(level,Math.min(5,[2,3,4,5][STAGES.indexOf(s.settings.stage)],level+1));else if(n<=3)level=Math.max(0,level-1);recent.length=0;if(level!==old.level)practiceRecent=[]}
 const autonomous=correct&&!assisted;const interval=!autonomous?1:!old.due?1:day>=old.due?Math.min(30,(old.interval||1)*2):old.interval||1;const due=autonomous&&old.due&&day<old.due?old.due:addDays(day,interval);
 const v={level,total:old.total+1,correct:old.correct+Number(correct),helped:old.helped+Number(assisted),autonomous:old.autonomous+Number(correct&&!assisted),recent,practiceRecent,last:day,due,interval,...(signature!==undefined?{lastQuestion:signature,questionHistory:[...(old.questionHistory||[old.lastQuestion].filter(Boolean)).filter(q=>q!==signature),signature].slice(-4)}:old.lastQuestion?{lastQuestion:old.lastQuestion,...(old.questionHistory?{questionHistory:old.questionHistory}:{})}:{})};
 return validateSchool({...s,skills:{...s.skills,[k]:v},daily:{...s.daily,done:gate?Math.min(s.settings.gate,s.daily.done+1):s.daily.done}})
}
export function reviewPlan(s,day,limit=3){validateSchool(s);if(!dayOK(day)||!Number.isInteger(limit)||limit<1||limit>10)fail();return dueSkills(s,day).slice().sort((a,b)=>{const x=progress(s,a),y=progress(s,b);return x.due.localeCompare(y.due)||x.autonomous/Math.max(1,x.total)-y.autonomous/Math.max(1,y.total)}).slice(0,limit)}
export const DAILY_SKILLS=Object.freeze({
 GS:['number','letters','addition','patterns','sounds'],
 CP:['number','letters','addition','subtraction','phonemes','blend','reading','dictation','tens','problems'],
 CE1:['reading','comprehension','dictation','addition','subtraction','tens','problems','measures','grammar'],
 CE2:['comprehension','dictation','grammar','problems','multiplication','measures','tens','reading']
});
// Three short activities at the configured school stage, with diversity of skills and no new gate.
export function personalizedPlan(s,day,limit=3){
 validateSchool(s);if(!dayOK(day)||!Number.isInteger(limit)||limit<1||limit>5)fail();
 const due=k=>{const p=progress(s,k);return !!p.due&&p.due<=day};
 const ranked=DAILY_SKILLS[s.settings.stage].slice().sort((a,b)=>{const x=progress(s,a),y=progress(s,b);return Number(due(b))-Number(due(a))||Number(x.last===day)-Number(y.last===day)||(due(a)&&due(b)?x.due.localeCompare(y.due):0)||x.total-y.total||x.autonomous/Math.max(1,x.total)-y.autonomous/Math.max(1,y.total)});
 const chosen=[],areas=new Set();
 while(chosen.length<limit&&ranked.length){const eligibleDue=due(ranked[0]);const fresh=ranked.findIndex(k=>due(k)===eligibleDue&&!areas.has(SKILLS[k].area));const k=ranked.splice(fresh<0?0:fresh,1)[0];chosen.push(k);areas.add(SKILLS[k].area)}
 return chosen;
}

export function schoolSummary(s,day){validateSchool(s);if(!dayOK(day))fail();const areas={};for(const [k,v] of Object.entries(SKILLS)){if(k==='trace')continue;const a=areas[v.area]||(areas[v.area]={skills:0,practiced:0,total:0,autonomous:0,helped:0,due:0});const p=progress(s,k);a.skills++;a.practiced+=Number(p.total>0);a.total+=p.total;a.autonomous+=p.autonomous;a.helped+=p.helped;a.due+=Number(!!p.due&&p.due<=day)}return {areas,stage:s.settings.stage,review:reviewPlan(s,day),trace:s.practice}}
export function nextSkill(s,day,gate=false){
 if(!dayOK(day))fail();const keys=gate?DAILY_SKILLS[s.settings.stage]:Object.keys(SKILLS).filter(k=>k!=='trace');
 return keys.slice().sort((a,b)=>{const x=progress(s,a),y=progress(s,b);return (x.last===day?1:0)-(y.last===day?1:0)||Number(!!y.due&&y.due<=day)-Number(!!x.due&&x.due<=day)||x.total-y.total})[0]
}
const words=[['chat','cha'],['lapin','la'],['vélo','vé'],['moto','mo'],['bateau','ba'],['papa','pa'],['tortue','tor'],['dino','di']];
const syll=[['chat',1],['moto',2],['vélo',2],['chocolat',3],['éléphant',3],['lapin',2],['papa',2],['ananas',3]];
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function rng(seed){let n=seed>>>0;return max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max)}}
function choices(answer,others,r){const a=[...new Set([answer,...others])].slice(0,3);for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export function exerciseFor(k,level,seed=1){
 if(!own(SKILLS,k)||k==='trace'||!int(level,0,5))fail();const r=rng(seed),max=[5,10,10,20,100,1000][level];let prompt,answer,options,lesson,visual=null,listen=null;
 if(own(CYCLE_SKILLS,k))return cycleExercise(k,level,r,choices);
 if(own(EXTENDED,k))return expandedExercise(k,level,r,choices);
 const numbers=(n)=>choices(n,[n+1,n>0?n-1:n+2],r);
 if(k==='number'){const n=1+r(max);answer=n;options=numbers(n);if(level<2){prompt='Combien vois-tu de dinosaures ?';visual={kind:'dots',a:n,b:0};lesson='Touche chaque dinosaure une seule fois, en comptant de un en un.'}else{prompt='Quel nombre vient juste après '+(n-1)+' ?';lesson='Avance d’une case sur la bande numérique.'}}
 if(k==='addition'||k==='subtraction'){let a=1+r(Math.max(1,Math.floor(max/2))),b=1+r(Math.max(1,Math.floor(max/2)));if(k==='subtraction'){a+=b;answer=a-b}else answer=a+b;options=numbers(answer);prompt=level<2?(k==='addition'?'Combien de dinosaures en tout ?':'Combien reste-t-il de dinosaures ?'):a+(k==='addition'?' + ':' − ')+b+' = ?';visual=level<2?{kind:k==='addition'?'add':'remove',a,b}:null;lesson=k==='addition'?'Réunis les deux groupes, puis compte tous les objets. '+a+' plus '+b+' font '+answer+'.':'Commence avec '+a+' objets, retire '+b+' objets, puis compte ceux qui restent.'}
 if(k==='patterns'){const a=['🔵','🟡','🔺','🟩'],x=r(4),y=(x+1+r(3))%4;const pattern=level<2?[a[x],a[y]]:[a[x],a[x],a[y]];const count=level<2?5:7;answer=pattern[count%pattern.length];prompt='Quel symbole continue la suite ?';visual={kind:'pattern',items:Array.from({length:count},(_,i)=>pattern[i%pattern.length])};options=choices(answer,a,r);lesson='Repère le petit motif qui se répète : '+pattern.join(' ')+' .'}
 if(k==='letters'){const i=r(26),upper=alphabet[i];if(level===0){answer=upper;prompt='Retrouve la lettre '+upper;options=choices(answer,[alphabet[(i+1)%26],alphabet[(i+7)%26]],r)}else if(level<3){answer=level===1?upper:upper.toLowerCase();prompt=level===1?'Quelle est la majuscule de '+upper.toLowerCase()+' ?':'Quelle est la minuscule de '+upper+' ?';options=choices(answer,[alphabet[(i+1)%26],alphabet[(i+7)%26]].map(v=>level===2?v.toLowerCase():v),r)}else{const j=r(24)+1;answer=alphabet[j];prompt='Quelle lettre manque ? '+alphabet[j-1]+' _ '+alphabet[j+1];options=choices(answer,[alphabet[j-1],alphabet[j+1]],r)}lesson='Observe les formes des lettres et récite doucement l’alphabet.'}
 if(k==='syllables'){const list=level<2?syll.slice(0,6):[...syll,['hippopotame',4],['hélicoptère',4],['crocodile',3],['ordinateur',4]];const [w,n]=list[r(list.length)];answer=n;listen=w;prompt='Combien de syllabes entends-tu dans ce mot ?';options=numbers(n);lesson='Prononce le mot lentement et frappe dans tes mains à chaque syllabe.'}
 if(k==='sounds'){if(level<3){const [w,start]=words[r(words.length)];answer=start;listen=w;prompt='Quelle syllabe entends-tu au début du mot ?';options=choices(start,['mi','lou','ra','fi'],r);lesson='Écoute le début du mot, avant de prononcer la suite.'}else{const pairs=[['chat','rat',['loup','vélo']],['bateau','château',['lapin','souris']],['moto','photo',['chat','lion']],['lapin','sapin',['vélo','chat']]];const [w,a,b]=pairs[r(pairs.length)];listen=w;answer=a;prompt='Quel mot rime avec le mot entendu ?';options=choices(a,b,r);lesson='Écoute la fin de chaque mot. Deux mots riment lorsque leur fin se ressemble.'}}
 if(k==='reading'){const items=[['Le chat dort.','chat',['chien','lapin']],['Le vélo roule.','vélo',['train','bateau']],['Le bateau flotte.','bateau',['moto','camion']],['Le dino mange une feuille.','feuille',['pomme','pain']]];if(level<3){const [phrase,a,b]=items[r(items.length)];answer=a;prompt=level<2?'Retrouve le mot entendu.':'Lis : '+phrase+' Quel mot se trouve dans cette phrase ?';listen=level<2?a:null;options=choices(a,b,r)}else{const stories=[['Lina prend son vélo pour aller au parc.','Où va Lina ?','au parc',['à la plage','à la piscine']],['Un petit dinosaure mange des feuilles près de la rivière.','Que mange le dinosaure ?','des feuilles',['du poisson','des pierres']],['Le bateau part le matin et revient le soir.','Quand revient le bateau ?','le soir',['le matin','à midi']]];const [phrase,q,a,b]=stories[r(stories.length)];answer=a;prompt=phrase+' '+q;options=choices(a,b,r)}lesson='Relis doucement et cherche dans la phrase les mots qui répondent à la question.'}
 return {skill:k,level,prompt,answer,options,lesson,visual,listen}
}
export const TRACE_PATHS=[{label:'Ligne horizontale',points:[[20,80],[280,80]]},{label:'Ligne brisée',points:[[20,130],[90,30],[160,130],[230,30],[280,130]]},{label:'Ponts',points:[[20,130],[20,70],[45,40],[70,70],[70,130],[70,70],[95,40],[120,70],[120,130]]},{label:'Lettre A',points:[[60,140],[150,20],[240,140]]},{label:'Lettre L',points:[[80,20],[80,140],[240,140]]}];
