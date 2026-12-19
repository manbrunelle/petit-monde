import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {newHome,validateHome,place,ROUTES,startAdventure,answerAdventure,adventureCard,collectAdventure} from './adventures.mjs';
import {createAdventureHost,receiveAdventure} from './adventure-coop.mjs';
import {newCollection,earn,ENCYCLOPEDIA} from './collection.mjs';
import {createBackup,writeData,snapshot} from './backup.mjs';
import {installOCR,ocrReady,ocrURLs} from './ocr-offline.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};const rejects=async f=>{await assert.rejects(f);n++};
let h=newHome(),c=newCollection();throws(()=>place(h,'dinos',0,c));c=earn(c,'tri');h=place(h,'dinos',0,c);check(h.rooms.dinos[0]===0);check(place(h,'dinos',0,c).rooms.dinos.length===0);throws(()=>place(h,'vehicles',0,c));throws(()=>validateHome({...h,theme:'bad'}));check(Object.keys(ENCYCLOPEDIA).length===22);
for(const [world,route] of Object.entries(ROUTES)){let s=startAdventure(world),saved=0;const host=createAdventureHost(world,{save:()=>saved++});for(const id of route){const card=adventureCard(s);check(card.id===id);check(!host.answer(1,card.janswer,s.revision));check(!host.answer(0,(card.answer+1)%3,s.revision));check(host.answer(0,card.answer,s.revision));let next=host.state();check(next.turn===1);check(!host.answer(1,card.janswer,s.revision));check(host.answer(1,card.janswer,next.revision));s=receiveAdventure(s,host.state());check(s.turn===0)}
 check(s.done);check(saved===route.length*2);check(collectAdventure(newCollection(),s).shared.length===route.length);check(collectAdventure(collectAdventure(newCollection(),s),s).shared.length===route.length);throws(()=>receiveAdventure(s,startAdventure(world)));check(answerAdventure(s,0,0,s.revision)===null)}
throws(()=>receiveAdventure(null,{...startAdventure('dinos'),revision:99}));throws(()=>receiveAdventure(startAdventure('dinos'),startAdventure('animals')));
const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};writeData(storage,'explorer-home',h);const b=createBackup(storage,async t=>createHash('sha256').update(t).digest('hex'));check((await b.inspect(await b.pack()))['explorer-home'].rooms.dinos[0]===0);await b.restore(await b.pack({}),()=>true);check(snapshot(storage)['explorer-home'].rooms.dinos[0]===0);
const cache=new Map(),caches={open:async()=>({match:async u=>cache.get(u),put:async(u,r)=>cache.set(u,r)})};let requests=0;const fetch=async u=>{requests++;assert.ok(ocrURLs().includes(u));return new Response('asset',{headers:{'content-type':'application/octet-stream'}})};
await rejects(()=>installOCR({caches,fetch,authorize:()=>false}));check(requests===0);check(!await ocrReady(caches));await installOCR({caches,fetch,authorize:()=>true});check(requests===5);check(await ocrReady(caches));cache.delete(ocrURLs()[0]);check(!await ocrReady(caches));await rejects(()=>installOCR({caches,fetch:async()=>new Response('error',{status:404}),authorize:()=>true}));
console.log(n+' tests ciblés village, aventures coopératives et préparation OCR réussis');


{
 const writes=[];const host=createAdventureHost('dinos',{save:s=>writes.push(s.revision)}),card=adventureCard(host.state());
 assert.equal(host.submit(0,(card.answer+1)%3,0),'wrong');assert.equal(host.submit(1,card.janswer,0),'stale');assert.equal(host.submit(0,card.answer,0),'accepted');assert.equal(host.submit(0,card.answer,0),'stale');assert.equal(host.submit(1,card.janswer,1),'accepted');assert.equal(host.submit(1,card.janswer,1),'stale');assert.deepEqual(writes,[1,2]);console.log('7 contrôles de réponses coopératives obsolètes, erronées et idempotentes réussis');
}
