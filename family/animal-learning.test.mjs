import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ANIMALS,HABITATS,animalById} from './animal-catalog.mjs';
import {ANIMAL_ACTIVITIES,newReserveProgress,validateReserveProgress,legacyReserve,markAnimal,activityProgress,finishAnimalRound,animalRound} from './animal-learning.mjs';
test('280 separate real photo assets, 7 habitats, 40 animals each, credits and real recording files',async()=>{
 assert.equal(ANIMALS.length,280);assert.equal(animalById.size,280);assert.equal(Object.keys(HABITATS).length,7);
 const hashes=new Set();let sounds=0;
 for(const id of Object.keys(HABITATS))assert.equal(ANIMALS.filter(a=>a.habitat===id).length,40);
 for(const a of ANIMALS){
  assert.ok(a.photoCredit.source.startsWith('https://commons.wikimedia.org/'));assert.match(a.photoCredit.license,/CC BY|CC0|Public domain/i);assert.ok(a.photoCredit.author);
  for(const field of ['name','group','diet','young','repro','food','region','trait','trace','role','reference'])assert.ok(a[field],a.id+' '+field);
  const bytes=await readFile(new URL(a.photo,import.meta.url));assert.equal(bytes[0],255);assert.equal(bytes[1],216);assert.ok(bytes.length>1000);
  hashes.add(createHash('sha256').update(bytes).digest('hex'));
  if(a.sound){sounds++;const b=await readFile(new URL(a.sound,import.meta.url));assert.ok(b.length>1000);assert.ok(a.soundCredit.source.startsWith('https://commons.wikimedia.org/'));assert.match(a.soundCredit.license,/CC BY|CC0|Public domain/i)}
 }
 assert.equal(hashes.size,280);assert.equal(sounds,15);
});
test('all eleven workshops generate varied, bounded, unambiguous exercises at every level',()=>{
 assert.equal(ANIMAL_ACTIVITIES.length,11);
 for(const a of ANIMAL_ACTIVITIES)for(let l=0;l<=5;l++){
  const first=animalRound(a.id,l,0);assert.notDeepEqual(first,animalRound(a.id,l,1));
  for(let r=0;r<4;r++){
   const qs=animalRound(a.id,l,r);assert.equal(qs.length,5+Math.floor(l/2));
   for(const q of qs){assert.ok(q.prompt&&q.explanation);assert.ok(q.correct>=0&&q.correct<q.options.length);assert.equal(new Set(q.options.map(x=>x.label)).size,q.options.length);for(const opt of q.options){assert.ok(opt.label);if(opt.animal)assert.ok(animalById.has(opt.animal))}if(q.animal)assert.ok(animalById.has(q.animal));if(q.sound)assert.ok(animalById.get(q.sound).sound)}
  }
 }
});
test('three successes with at most two errors advance; failure breaks streak; separate workshop progress',()=>{
 let p=newReserveProgress();p=legacyReserve(p,['dog','bee','fossil']);assert.deepEqual(p.seen,['dog','bee']);p=markAnimal(p,'deer');p=markAnimal(p,'deer');assert.deepEqual(p.seen,['dog','bee','deer']);
 for(let i=0;i<3;i++)p=finishAnimalRound(p,'safari',{errors:i,total:5});
 assert.deepEqual(activityProgress(p,'safari'),{level:1,streak:0,rounds:3});assert.deepEqual(activityProgress(p,'food'),{level:0,streak:0,rounds:0});
 p=finishAnimalRound(p,'safari',{errors:1,total:5});p=finishAnimalRound(p,'safari',{errors:4,total:5});assert.equal(activityProgress(p,'safari').level,0);assert.equal(activityProgress(p,'safari').streak,0);assert.throws(()=>validateReserveProgress({...p,seen:['fake']}));assert.throws(()=>finishAnimalRound(p,'missing',{errors:0,total:5}));
 for(let i=0;i<30;i++)p=finishAnimalRound(p,'food',{errors:0,total:5});assert.equal(activityProgress(p,'food').level,5);for(const a of ANIMALS)p=markAnimal(p,a.id);assert.equal(p.seen.length,280);assert.equal(activityProgress(p,'food').level,5);
});
test('offline shell precaches every real asset and the reserve modules',async()=>{
 const sw=await readFile(new URL('./sw.js',import.meta.url),'utf8');
 for(const a of ANIMALS){assert.ok(sw.includes("'"+a.photo.slice(2)+"'"));if(a.sound)assert.ok(sw.includes("'"+a.sound.slice(2)+"'"))}
 for(const module of ['animal-learning.mjs','animal-reserve.mjs','animal-catalog.mjs','animal-catalog-extra.mjs'])assert.ok(sw.includes("'"+module+"'"));
});
