import {createFamily} from './profiles.mjs';
async function runTests(createFamily){
 let n=0;const check=(x,msg)=>{if(!x)throw Error(msg);n++};const fails=async(fn)=>{let hit=false;try{await fn()}catch{hit=true}check(hit,"expected rejection")};
 const map=new Map([["childName","legacy"],["drawing","keep"]]);const storage={getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,v)};let clock=1000;
 const derive=async(p,s)=>p.padEnd(64,"0");const random=()=>"a".repeat(32);
 const make=()=>createFamily({storage,derive,random,now:()=>clock});
 const f=make();check(f.profiles().length===4,"profiles");check(f.current()===null,"initial");
 await fails(()=>f.select("adult1"));await fails(()=>f.select("other"));await fails(()=>f.read());
 f.select("older");f.complete();f.complete();check(f.read().completed===2,"older");
 f.select("younger");check(f.read().completed===0,"isolation");f.complete();check(f.read().completed===1,"younger");
 f.select("older");check(f.read().completed===2,"older restored");check(make().remembered()==="older","remembered");
 await fails(()=>f.rename("older","name"));await fails(()=>f.setupPin("123","123"));await fails(()=>f.setupPin("123456","654321"));
 check(await f.setupPin("123456","123456"),"setup");check(!f.authorized(),"setup no authorization");await fails(()=>f.setupPin("654321","654321"));
 check(await f.unlock("123456"),"unlock");f.select("adult1");check(f.current()==="adult1","adult");await fails(()=>f.complete());
 f.rename("older","  Test  ");check(f.profiles()[0].name==="Test","rename");await fails(()=>f.rename("older",""));await fails(()=>f.rename("bad","Test"));
 check(make().current()===null,"adult not remembered");await fails(()=>make().select("adult1"));
 clock+=300001;check(f.current()===null,"expiry");await fails(()=>f.rename("older","X"));
 check(await f.unlock("123456"),"reauth");f.select("adult2");f.select("younger");check(!f.authorized(),"switch locks");await fails(()=>f.select("adult2"));
 for(let i=0;i<5;i++)check(!(await f.unlock("000000")),"wrong pin");
 check(!(await make().unlock("123456")),"persistent cooldown");clock+=60001;check(await f.unlock("123456"),"cooldown ends");f.lock();check(!f.authorized(),"manual lock");
 check(map.get("childName")==="legacy"&&map.get("drawing")==="keep","legacy keys untouched");
 check([...map.keys()].filter(k=>!["childName","drawing"].includes(k)).every(k=>k.startsWith("notre-univers:v1:")),"namespace");
 check(!JSON.parse(map.get("notre-univers:v1:pin")).pin,"no raw pin field");
 return n;
}
console.log((await runTests(createFamily))+' tests profils réussis');

{
 const assert=(await import('node:assert/strict')).default;const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};let clock=1000,n=0;const pending=[];const random=()=> 'a'.repeat(32),make=()=>createFamily({storage,random,now:()=>clock,derive:pin=>new Promise(resolve=>pending.push(()=>resolve(pin.padEnd(64,'0'))))});
 const a=make(),b=make();let promise=a.setupPin('123456','123456');pending.shift()();await promise;
 for(let i=0;i<2;i++){const x=a.unlock('000000'),y=b.unlock('000000');pending.shift()();pending.shift()();assert.equal(await x,false);n++;assert.equal(await y,false);n++}
 assert.equal(JSON.parse(map.get('notre-univers:v1:attempts')).count,4);n++;
 const wrong=a.unlock('000000'),correct=b.unlock('123456');pending.shift()();assert.equal(await wrong,false);n++;pending.shift()();assert.equal(await correct,false);n++;assert.equal(JSON.parse(map.get('notre-univers:v1:attempts')).count,5);n++;assert.equal(b.authorized(),false);n++;
 assert.equal(await b.unlock('123456'),false);n++;clock+=60001;const good=b.unlock('123456');pending.shift()();assert.equal(await good,true);n++;assert.equal(b.authorized(),true);n++;
 b.lock();const stale=b.unlock('123456');map.set('notre-univers:v1:pin',JSON.stringify({salt:'b'.repeat(32),hash:'9'.repeat(64)}));pending.shift()();assert.equal(await stale,false);n++;assert.equal(b.authorized(),false);n++;
 map.set('notre-univers:v1:attempts',JSON.stringify({count:5,until:0}));await assert.rejects(()=>a.unlock('123456'));n++;
 console.log(n+' contrôles des tentatives parentales concurrentes réussis');
}
