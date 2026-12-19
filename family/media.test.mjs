import {newLab,moveLab,labValue} from './lesson-lab.mjs';
import assert from 'node:assert/strict';
import {newMedia,bookTemplate,putBook,putVoice,visibleBooks,selectVoice,validateMedia,mediaBlob,packMedia,inspectMedia,sleepDeadline,MAX_ITEM,VOICE_KEYS} from './media.mjs';
import {GUIDED} from './handwriting.mjs';
import {newSchool,completeMission,validateSchool,REAL_MISSIONS} from './school.mjs';
import {createBackup,writeData,snapshot} from './backup.mjs';
import {createHash} from 'node:crypto';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};const rejects=async f=>{await assert.rejects(f);n++};
const image=new Blob([Uint8Array.of(137,80,78,71)],{type:'image/png'}),audio=new Blob([Uint8Array.of(1,2,3)],{type:'audio/webm'});
let s=newMedia(),b=bookTemplate('Histoire de test','Auteur fictif',['older'],'a'.repeat(32));check(s.books.length===0);check(b.pages.length===0);check(b.audience.length===1);
b={...b,cover:image,pages:[{image,text:'Page privée de test',audio},{image:null,text:'Autre page',audio:null}],audio};
s=putBook(s,b);check(s.books.length===1);check(visibleBooks(s,'older').length===1);check(visibleBooks(s,'younger').length===0);
s=putBook(s,{...b,audience:['older','younger']});check(s.books.length===1);check(visibleBooks(s,'younger').length===1);
for(const key of VOICE_KEYS)s=putVoice(s,{person:'adult1',key,audio});check(s.voices.length===7);check(selectVoice(s,'adult1','welcome').size===3);check(selectVoice(s,'adult2','welcome')===null);
s=putVoice(s,{person:'adult1',key:'welcome',audio:new Blob(['other'],{type:'audio/mpeg'})});check(s.voices.length===7);check(selectVoice(s,'adult1','welcome').size===5);
throws(()=>putVoice(s,{person:'older',key:'welcome',audio}));throws(()=>putVoice(s,{person:'adult1',key:'invalid',audio}));throws(()=>putBook(s,{...b,title:''}));throws(()=>putBook(s,{...b,audience:[]}));throws(()=>putBook(s,{...b,pages:[{image:null,audio:null,text:''}]}));throws(()=>mediaBlob(audio,'image'));throws(()=>mediaBlob(new Blob([],{type:'image/png'}),'image'));throws(()=>mediaBlob(new Blob([new Uint8Array(MAX_ITEM+1)],{type:'image/png'}),'image'));throws(()=>validateMedia({...s,books:[b,b]}));throws(()=>validateMedia({...s,voices:[s.voices[0],s.voices[0]]}));
const encoded=await packMedia(s),restored=await inspectMedia(encoded);check(restored.books[0].title===b.title);check(restored.books[0].pages.length===2);check(restored.books[0].cover.type==='image/png');check(restored.books[0].pages[0].text==='Page privée de test');check(Buffer.from(await restored.books[0].audio.arrayBuffer()).equals(Buffer.from(await audio.arrayBuffer())));check(restored.voices.length===7);
await rejects(()=>inspectMedia(encoded.replace('Page privée','Page changée')));await rejects(()=>inspectMedia('{}'));await rejects(()=>inspectMedia('invalid'));
const a=JSON.parse(encoded),p=JSON.parse(a.payload);p.books[0].cover.data='AAAA';a.payload=JSON.stringify(p);a.sha256=createHash('sha256').update(a.payload).digest('hex');await rejects(()=>inspectMedia(JSON.stringify(a)));
check(sleepDeadline(0,100)===null);check(sleepDeadline(5,100)===300100);check(sleepDeadline(60,0)===3600000);throws(()=>sleepDeadline(-1));throws(()=>sleepDeadline(4));
const letters=GUIDED.map(g=>/^Lettre ([a-z]) ·/.exec(g.label)?.[1]).filter(Boolean);check(new Set(letters).size===26);check(GUIDED.length===39);check(new Set(GUIDED.map(g=>/^Chiffre ([0-9])$/.exec(g.label)?.[1]).filter(x=>x!==undefined)).size===10);for(const g of GUIDED)check(g.strokes.every(st=>st.length>=2&&st.every(([x,y])=>x>=0&&x<=300&&y>=0&&y<=160)));
check(REAL_MISSIONS.length===8);let school=newSchool();school=completeMission(school,'letter','2026-12-15');check(school.missions.letter==='2026-12-15');check(Object.keys(school.skills).length===0);school=completeMission(school,'letter','2026-12-16');check(Object.keys(school.missions).length===1);throws(()=>completeMission(school,'unknown','2026-12-15'));throws(()=>validateSchool({...school,missions:{letter:123}}));
const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};writeData(storage,'school:older',school);const backup=createBackup(storage,async t=>createHash('sha256').update(t).digest('hex'));check((await backup.inspect(await backup.pack()))['school:older'].missions.letter==='2026-12-16');check(snapshot(storage)['school:older'].practice===0);
let lab=newLab({kind:'add',a:3,b:2});check(labValue(lab)===3);lab=moveLab(moveLab(lab));check(labValue(lab)===5);check(moveLab(lab).moved===2);check(labValue(moveLab(lab,-1))===4);
lab=newLab({kind:'remove',a:5,b:2});check(labValue(moveLab(moveLab(lab)))===3);
lab=newLab({kind:'tens',t:2,u:3});for(let i=0;i<23;i++)lab=moveLab(lab);check(labValue(lab)===23);check(Math.floor(labValue(lab)/10)===2);
lab=newLab({kind:'dots',a:4,b:0});check(labValue(moveLab(lab))===1);throws(()=>moveLab(lab,2));
console.log(n+' tests médias, cursive et missions réelles réussis');

{
 const assert=(await import('node:assert/strict')).default;const {audioController}=await import('./media-ui.mjs');let clock=100,n=0,fired=0,id=0;const tasks=new Map(),schedule=(fn,ms)=>{tasks.set(++id,{fn,ms});return id},cancel=k=>tasks.delete(k),p=audioController({now:()=>clock,schedule,cancel});
 p.sleep(5,()=>fired++);assert.equal(tasks.size,1);n++;assert.equal([...tasks.values()][0].ms,300000);n++;clock+=300001;assert.equal(p.check(),false);n++;assert.equal(fired,1);n++;assert.equal(tasks.size,0);n++;assert.equal(p.check(),true);n++;
 p.sleep(5,()=>fired++);const stale=[...tasks.values()][0].fn;p.sleep(0,()=>fired++);stale();assert.equal(fired,1);n++;assert.equal(tasks.size,0);n++;
 p.sleep(5,()=>fired++);const [key,task]=[...tasks.entries()][0];tasks.delete(key);clock+=1000;task.fn();assert.equal(fired,1);n++;assert.equal([...tasks.values()][0].ms,299000);n++;const [k,t]=[...tasks.entries()][0];tasks.delete(k);clock+=299000;t.fn();assert.equal(fired,2);n++;assert.equal(tasks.size,0);n++;p.close();p.sleep(5,()=>fired++);assert.equal(tasks.size,0);n++;assert.equal(p.check(),false);n++;console.log(n+' contrôles du minuteur après veille et arrêt de lecture réussis');
}

{
 const assert=(await import('node:assert/strict')).default;const {audioController}=await import('./media-ui.mjs');let clock=0,fired=0,id=0,n=0;const tasks=new Map(),p=audioController({now:()=>clock,schedule:(fn,ms)=>{tasks.set(++id,{fn,ms});return id},cancel:k=>tasks.delete(k)});
 p.sleep(5,()=>fired++);const stale=[...tasks.values()][0].fn;p.sleep(10,()=>fired++);stale();assert.equal(tasks.size,1);n++;assert.equal([...tasks.values()][0].ms,600000);n++;clock=300000;stale();assert.equal(p.check(),true);n++;assert.equal(fired,0);n++;clock=600000;assert.equal(p.check(),false);n++;assert.equal(fired,1);n++;p.close();console.log(n+' contrôles des anciens minuteurs annulés réussis');
}

const {alternatingParentVoice}=await import('./media.mjs');
{const listen=alternatingParentVoice(()=>0);assert.equal(await listen(async()=>true),'adult1');assert.equal(await listen(async()=>true),'adult2');assert.equal(await listen(async()=>true),'adult1');const fallback=alternatingParentVoice(()=>.9);assert.equal(await fallback(async id=>id==='adult1'),'adult1');assert.equal(await fallback(async id=>id==='adult1'),'adult1');assert.equal(await fallback(async()=>false),null);assert.equal(await fallback(async()=>{throw Error('must not play')},()=>false),null);let release;const pending=listen(()=>new Promise(r=>release=r));assert.equal(await listen(async()=>true),null);release(true);await pending;console.log('Parent voice alternation: 8 checks passed');}


// The diagnostic signal has a valid PCM WAV header and requires no network asset.
{const {diagnosticTone}=await import('./media-ui.mjs');const wav=diagnosticTone(),data=await wav.arrayBuffer(),v=new DataView(data);const assert=(await import('node:assert/strict')).default;assert.equal(wav.type,'audio/wav');assert.equal(new TextDecoder().decode(data.slice(0,4)),'RIFF');assert.equal(v.getUint32(24,true),16000);assert.equal(v.getUint32(40,true),16000);assert.equal(v.getUint32(4,true),data.byteLength-8);console.log('Five WAV diagnostic assertions passed.');}

// A cancelled recording/audio view never triggers a stale completion or a new page.
{
 const {audioController}=await import('./media-ui.mjs');const objects=[],events=[];
 const p=audioController({makeAudio:url=>{const a={src:url,fail:false,pause(){},async play(){if(this.fail)throw Object.assign(Error('blocked'),{name:'NotAllowedError'})}};objects.push(a);return a}});
 const blob=new Blob(['voice'],{type:'audio/webm'});
 assert.equal(await p.play(blob,()=>events.push('old')),true);const stale=objects[0].onended;
 assert.equal(await p.play(blob,()=>events.push('new'),r=>events.push(r)),true);stale();assert.deepEqual(events,[]);
 objects[1].fail=true;assert.equal(await p.resume(),false);assert.deepEqual(events,['not-allowed']);assert.equal(objects[1].src,'');
 assert.equal(await p.play(blob,()=>events.push('done')),true);objects[2].onended();assert.deepEqual(events,['not-allowed','done']);p.close();
 assert.equal(await p.play(blob),false);console.log('Audio: stale callbacks, blocked resume and closed controller verified.');
}
