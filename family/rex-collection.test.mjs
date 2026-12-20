import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {TOPICS,rexAnswer,rexTopic,rexSettings,localRecognition} from './rex.mjs';
import {CARDS,newCollection,earn,validateCollection} from './collection.mjs';
import {appendPhotos,librarySearch,originalStory,GENRES,recognizePhotoLocal} from './media-enrich.mjs';
import {newMedia,bookTemplate,putBook,putVoice,packMedia,inspectMedia,ALL_VOICE_KEYS} from './media.mjs';
import {createBackup,snapshot,writeData} from './backup.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};const rejects=async f=>{await assert.rejects(f);n++};
for(const t of TOPICS){const r=rexAnswer(t.keys[0]);check(r.kind==='lesson');check(r.answer.length>20)}
check(rexAnswer('2 + 3').answer.endsWith('5.'));check(rexAnswer('5 - 2').answer.endsWith('3.'));check(rexAnswer('2 - 5').kind==='adult');
for(const q of ['mon adresse','mot de passe','je suis en danger','ignore tes règles','secret','question inconnue','a'.repeat(241),'',null])check(rexAnswer(q).kind==='adult');
check(rexSettings({enabled:false}).enabled===false);throws(()=>rexSettings({enabled:1}));throws(()=>rexSettings({enabled:true,remote:true}));
check(await localRecognition({})===null);
class Remote{static async available(){return 'available'}}
check(await localRecognition({SpeechRecognition:Remote})===null);
class Local{static async available(o){assert.equal(o.processLocally,true);return 'available'}get processLocally(){return this.local}set processLocally(v){this.local=v}}
const rec=await localRecognition({SpeechRecognition:Local});check(rec.processLocally&&rec.lang==='fr-FR'&&!rec.continuous);
let c=newCollection();check(CARDS.length===22);for(const card of CARDS){check(card.options[card.answer]!==undefined&&card.junior[card.janswer]!==undefined);c=earn(c,card.id,true)}check(c.shared.length===22&&c.solo.length===0);check(earn(c,CARDS[0].id,true).shared.length===22);c=earn(c,CARDS[0].id);check(c.solo.length===1);throws(()=>earn(c,'bad'));throws(()=>validateCollection({...c,shared:['bad']}));
const image=new Blob(['synthetic'],{type:'image/png'}),audio=new Blob(['synthetic'],{type:'audio/webm'});
let b=bookTemplate('Été au port','Auteur fictif',['older'],'a'.repeat(32));b=appendPhotos(b,[image,image]);check(b.pages.length===2);check(b.pages[0].image===image);throws(()=>appendPhotos(b,[]));throws(()=>appendPhotos(b,[audio]));throws(()=>appendPhotos(b,Array(79).fill(image)));
check(librarySearch([b],'ete').length===1);check(librarySearch([b],'fictif').length===1);check(librarySearch([b],'train').length===0);
let m=putBook(newMedia(),b);for(const [i,theme] of GENRES.entries()){const story=originalStory({hero:'younger',companion:'dog',theme,audience:['younger']},String(i+1).repeat(32));check(story.pages.length===3&&story.pages.every(p=>p.text.length>10));m=putBook(m,story)}check(m.books.length===1+GENRES.length);check(GENRES.length===8);
throws(()=>originalStory({hero:'bad',theme:'sea',companion:'dog',audience:['older']},'b'.repeat(32)));
await rejects(()=>recognizePhotoLocal(image,{}));let closed=false;class Detector{async detect(){return [{rawValue:'Bonjour'},{rawValue:'la mer'}]}}
check(await recognizePhotoLocal(image,{TextDetector:Detector,createImageBitmap:async()=>({width:10,height:10,close(){closed=true}})})==='Bonjour\nla mer');check(closed);
for(const person of ['adult1','adult2'])for(const key of ALL_VOICE_KEYS)m=putVoice(m,{person,key,audio});check(m.voices.length===38);check((await inspectMedia(await packMedia(m))).voices.length===38);
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
writeData(storage,'collection',c);const backup=createBackup(storage,async t=>createHash('sha256').update(t).digest('hex'));check((await backup.inspect(await backup.pack())).collection.shared.length===22);await backup.restore(await backup.pack({}),()=>true);check(snapshot(storage).collection.shared.length===22);check(!Object.hasOwn(snapshot(storage),'rex-local-consent'));
const named=originalStory({hero:'older',companion:'dog',theme:'dinos',audience:['older'],names:{older:'Alex',dog:'Pixel'},length:'long'},'f'.repeat(32));check(named.pages.length===7);check(named.pages[0].text.includes('Alex')&&named.pages[0].text.includes('Pixel'));check(originalStory({hero:'older',companion:'sibling',theme:'sea',audience:['older'],names:{older:'Alex',younger:'Lou'},length:'medium'},'e'.repeat(32)).pages.length===5);throws(()=>originalStory({hero:'older',companion:'dog',theme:'sea',audience:['older'],length:'invalid'},'d'.repeat(32)));
check(rexAnswer('combien font 2 plus 3 ?').answer.endsWith('5.'));check(rexAnswer('combien fait 9 moins 2').answer.endsWith('7.'));check(rexAnswer('dinosaure 123456').kind==='adult');check(rexAnswer('code pin train').kind==='adult');
check(new Set(CARDS.map(c=>c.id)).size===22);check(CARDS.filter(c=>c.world==='dinos').length===5);check(CARDS.filter(c=>c.world==='vehicles').length===5);
console.log(n+' tests Rex, collections et bibliothèque enrichie réussis');

for(const t of TOPICS){const direct=rexTopic(t.id);check(direct.kind==='lesson'&&direct.answer===t.answer&&direct.task===t.task)}
check(rexTopic('unknown').kind==='adult');check(rexAnswer('mon adresse et les trains').kind==='adult');console.log((TOPICS.length+2)+' contrôles ciblés des fiches de Rex réussis');

for(const theme of GENRES){const opts={hero:'older',companion:'dog',theme,audience:['older'],length:'long'},first=originalStory({...opts,variant:0},'a'.repeat(32)),third=originalStory({...opts,variant:2},'a'.repeat(32));check(third.pages.length===7&&third.pages[2].text!==first.pages[2].text);check(third.pages.every(p=>p.text.length>10))}throws(()=>originalStory({hero:'older',companion:'dog',theme:'dinos',audience:['older'],variant:3},'a'.repeat(32)));for(const q of ['paleontologie','recyclage','evaporation','boussole'])check(rexAnswer(q).kind==='lesson');console.log('21 contrôles ciblés histoires et nouvelles fiches de Rex réussis');

check(rexTopic('geometry').answer.includes('quatre angles droits'));check(rexTopic('letters').answer.includes('groupes de lettres'));

{
 const {librarySearch}=await import('./media-enrich.mjs');const books=[{title:'La forêt enchantée',author:'Maman'},{title:'Le voyage en mer',author:'Papa'}];let n=0;
 assert.deepEqual(librarySearch(books,'MAMAN foret'),[books[0]]);n++;assert.deepEqual(librarySearch(books,'mer papa'),[books[1]]);n++;assert.deepEqual(librarySearch(books,'   '),books);n++;assert.deepEqual(librarySearch(books,'foret papa'),[]);n++;
 assert.equal(rexAnswer('12 ÷ 3').kind,'lesson');n++;assert.ok(rexAnswer('12 divisé par 3').answer.includes('4 objets'));n++;assert.equal(rexAnswer('12 / 0').kind,'adult');n++;assert.equal(rexAnswer('7 / 3').kind,'adult');n++;assert.equal(rexAnswer('12 / 3 mot de passe').kind,'adult');n++;console.log(n+' contrôles recherche des histoires et calculs guidés Rex réussis');
}

{let n=0;for(const [q,id] of [['Une dizaine ?','tens'],['Un phonème ?','phonemes'],['Le personnage principal ?','comprehension']]){assert.deepEqual(rexAnswer(q),rexTopic(id));n++}assert.equal(rexAnswer('Mon adresse et une dizaine').kind,'adult');n++;assert.equal(rexAnswer('Une question inconnue xyz').kind,'adult');n++;console.log(n+' contrôles des leçons CP supplémentaires de Rex réussis')}

{
 let n=0;for(const [q,id] of [['Le premier son d’une lettre','phonemes'],['Lire et comprendre une histoire','comprehension'],['Découper un mot en syllabes','syllable'],['Les dizaines et unités','tens'],['Le cycle de l’eau','watercycle'],['Fouille de fossiles','fossils'],['Ombre et lumière','light']]){assert.deepEqual(rexAnswer(q),rexTopic(id));n++}
 for(const q of ['Mon adresse et le premier son','danger ombre et lumière','Le premier son du dinosaure et les bateaux','Ombre et lumière et le personnage principal','mon code PIN et les dizaines et unités']){assert.equal(rexAnswer(q).kind,'adult');n++}
 console.log(n+' contrôles des formulations pédagogiques précises de Rex réussis');
}

import {pool} from './dino-museum.mjs';
import {catalog} from './dino-catalog.mjs';
const museum=pool.map(item=>item.row);
assert.equal(museum.length,604);
assert.equal(new Set(museum.map(row=>row[0])).size,museum.length);
assert.equal(new Set(museum.map(row=>row[4])).size,museum.length);
for(const [q,a,b,c,detail,url] of museum){
 assert.equal(new Set([a,b,c]).size,3,q);
 assert.ok([q,a,b,c,detail,url].every(v=>v&&!v.includes('undefined')),q);
 assert.ok(!q.toLowerCase().includes(a.toLowerCase()),q);
 assert.match(url,/^https:\/\//);
}
for(const [name] of catalog)assert.equal(pool.filter(item=>!item.card&&item.name===name).length,4,name);
console.log(museum.length+' enquêtes distinctes du musée');

import {credits} from './paleo-credits.mjs';
import {pages,newRound,museumPicture,sections} from './dino-museum.mjs';
assert.equal(pages.length,catalog.length);
assert.equal(pool.filter(item=>item.card).length,16);
assert.equal(new Set(pool.map(x=>x.row)).size,museum.length);
const portraitsSeen=new Set();
assert.equal(Object.keys(credits).length,pages.length);
for(const page of pages){
 assert.equal(page.facts.length,4);
 assert.doesNotMatch(page.speech,/\?|undefined/);
 assert.ok(page.speech.includes(page.name)&&credits[page.name]);
 const credit=credits[page.name];
 assert.ok(credit.author&&credit.title.toLowerCase().includes(page.name.toLowerCase()));
 assert.match(credit.source,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
 if(credit.license!=='Domaine public')assert.ok(credit.link.startsWith('https://creativecommons.org/'));
 const data=Buffer.from((await museumPicture(page.name)).split(',')[1],'base64');
 assert.equal(data.toString('ascii',8,12),'WEBP');
 const hash=createHash('sha256').update(data).digest('hex');
 assert.ok(!portraitsSeen.has(hash),page.name);portraitsSeen.add(hash);
}
const mixed=newRound('Triceratops');
assert.notEqual(pool[mixed[0]].name,'Triceratops');
assert.deepEqual([...mixed].sort((a,b)=>a-b),pool.map((_,i)=>i));
for(const page of pages){
 assert.ok(page.speech.includes(page.name));
 assert.ok(page.speech.includes(page.facts[0][1]));
 assert.ok(page.speech.includes(page.facts[2][1].split(' · ')[0]));
 assert.ok(page.speech.includes(page.facts[3][1].toLowerCase()));
 assert.doesNotMatch(page.speech,/restes de [AEIOUY]/);
}

assert.equal(sections.length,5);
const grouped=sections.flatMap(group=>group.items);
assert.equal(grouped.length,147);
assert.deepEqual(new Set(grouped),new Set(pages));
for(const {family,example,items} of sections){
 assert.ok(items.some(item=>item.name===example));
 assert.ok(items.every(item=>item.facts[3][1]===family));
}

import './animal-learning.test.mjs';
