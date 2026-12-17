import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {parseSignal,encodeSignal,verificationCode,createDirectLink} from './direct-link.mjs';
import {createRoom,createGuest} from './room.mjs';
import {createSession,advance,createGameStore} from './game-session.mjs';
import {createBackup,snapshot,DATA_KEY,RESCUE_KEY} from './backup.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};const rejects=async f=>{await assert.rejects(f);n++};
const sdp='v=0\r\na=fingerprint:sha-256 '+Array(32).fill('AA').join(':')+'\r\n';
const offer={type:'offer',sdp},answer={type:'answer',sdp:sdp.replace('AA','BB')};
check(parseSignal(encodeSignal(offer),'offer').sdp===sdp);throws(()=>parseSignal(encodeSignal(offer),'answer'));throws(()=>parseSignal('x','offer'));throws(()=>parseSignal(encodeSignal({...offer,sdp:'v=0\r\n'}),'offer'));throws(()=>parseSignal('x'.repeat(65000),'offer'));
const code=await verificationCode(offer,answer,webcrypto);check(/^[A-F0-9]{4}( [A-F0-9]{4}){3}$/.test(code));check(code===await verificationCode(offer,answer,webcrypto));check(code!==await verificationCode(offer,{...answer,sdp},webcrypto));
class FakeRTC{constructor(config){this.config=config;this.connectionState='new';this.iceGatheringState='complete'}close(){this.connectionState='closed'}}
const direct=createDirectLink({RTC:FakeRTC});check(!direct.state().ready);throws(()=>direct.send({}));throws(()=>direct.approve());direct.close();check(!direct.state().ready);
const roomId='a'.repeat(32);
let saved=null,room,guest;
room=createRoom({session:createSession('morpion'),roomId,save:s=>saved=s});
guest=createGuest({send:m=>room.receive('peer1',m)});
room.attach('peer1',m=>guest.receive(m));check(guest.report().invitation.game==='morpion');check(!guest.report().accepted);throws(()=>room.start());check(!guest.action({type:'move',index:0}));
guest.accept();check(guest.report().accepted);for(let i=0;i<5;i++)room.pulse();check(room.report().players[1].quality==='excellent');room.start();check(!guest.report().paused);check(saved.revision===0);
check(room.local({type:'move',index:0}));check(guest.report().session.state.cells[0]==='X');check(guest.action({type:'move',index:4}));check(room.report().session.state.cells[4]==='O');check(saved.revision===2);
room.disconnect('peer1');guest.disconnect();check(room.report().paused);check(guest.report().paused);check(!room.local({type:'move',index:1}));
room.attach('peer1',m=>guest.receive(m));check(!guest.report().accepted);guest.accept();for(let i=0;i<5;i++)room.pulse();check(!room.report().paused);check(guest.report().session.revision===2);check(room.local({type:'move',index:1}));check(guest.report().session.revision===3);
room.disconnect('peer1');guest.disconnect();room.reconnect('peer1',m=>guest.receive(m));check(guest.report().accepted);check(guest.report().paused);for(let i=0;i<5;i++)room.pulse();check(!guest.report().paused);check(guest.report().session.revision===3);
room.pause();check(guest.report().paused);room.pause(false);check(!guest.report().paused);check(!room.receive('peer1',{type:'action',roomId:'b'.repeat(32),revision:3,action:{type:'move',index:2,player:'O'}}));
throws(()=>room.attach('peer2',()=>{}));throws(()=>createRoom({session:createSession('morpion'),roomId:'bad'}));
const four=createRoom({session:createSession('memory',{deck:[0,1,0,1],players:4}),roomId:'b'.repeat(32)});const guests=[];
for(let i=1;i<=3;i++){const id='peer'+i,g=createGuest({send:m=>four.receive(id,m)});guests.push(g);four.attach(id,m=>g.receive(m));g.accept()}
for(let i=0;i<5;i++)four.pulse();check(four.report().players.length===4);four.start();check(guests.every(g=>!g.report().paused));check(four.local({type:'flip',index:0}));check(guests.every(g=>g.report().session.revision===1));check(four.local({type:'flip',index:1}));check(four.local({type:'close'}));check(guests[0].action({type:'flip',index:0}));check(four.report().session.state.turn===1);
let time=1000;const watch=createGuest({send:()=>{},clock:()=>time});watch.receive({type:'invite',roomId,game:'morpion',role:'O',capacity:2});watch.accept();watch.receive({type:'snapshot',roomId,role:'O',session:createSession('morpion'),paused:false,started:true});time+=6000;watch.watchdog();check(watch.report().paused);
const hash=async s=>createHash('sha256').update(s).digest('hex');
const original=advance(createSession('morpion'),{type:'move',index:0,player:'X'}),map=new Map([['notre-univers:games:v1:older:morpion',JSON.stringify(original)],['drawing','legacy']]);const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const store=createGameStore(storage),backup=createBackup(storage,hash);check(store.load('older','morpion').revision===1);check(snapshot(storage).games['older:morpion'].revision===1);
const archive=await backup.pack();check((await backup.inspect(archive)).games['older:morpion'].revision===1);
store.save('younger',createSession('connect4'));check(store.load('younger','connect4')!==null);await backup.restore(archive,()=>true);check(store.load('younger','connect4')===null);check(store.load('older','morpion').revision===1);await backup.recover(()=>true);check(store.load('younger','connect4')!==null);backup.release(()=>true);
const old=await backup.pack({'name:older':'Synthetic'});await backup.restore(old,()=>true);check(store.load('younger','connect4')!==null);check(map.get('drawing')==='legacy');check(map.has('notre-univers:games:v1:older:morpion'));await rejects(()=>backup.pack({games:{'older:air':original}}));check(map.has(RESCUE_KEY));check(map.has(DATA_KEY));
let blocked=false,stored=null;const safe=createRoom({session:createSession('morpion'),roomId:'c'.repeat(32),save:s=>{if(blocked)throw Error('quota');stored=s}});const sg=createGuest({send:m=>safe.receive('peer1',m)});safe.attach('peer1',m=>sg.receive(m));sg.accept();for(let i=0;i<5;i++)safe.pulse();safe.start();blocked=true;check(!safe.local({type:'move',index:0}));check(safe.report().session.revision===0&&stored.revision===0);check(safe.report().paused&&sg.report().paused);blocked=false;safe.pause(false);check(!safe.report().paused);check(safe.local({type:'move',index:0}));check(stored.revision===1&&sg.report().session.revision===1);blocked=true;sg.action({type:'move',index:4});check(safe.report().session.revision===1&&safe.report().paused);blocked=false;safe.pause(false);check(sg.action({type:'move',index:4}));check(stored.revision===2);
let guestBlocked=true,guestWrites=0,clock=100;const guarded=createGuest({send:()=>{},clock:()=>clock,save:()=>{if(guestBlocked)throw Error('quota invité');guestWrites++}});guarded.receive({type:'invite',roomId,game:'morpion',role:'O',capacity:2});guarded.accept();const initial=createSession('morpion'),packet={type:'snapshot',roomId,role:'O',session:initial,paused:false,started:true};check(guarded.receive(packet));check(!!guarded.report().saveError);check(!guarded.action({type:'move',index:0}));check(!guarded.retrySave());guestBlocked=false;check(guarded.retrySave()&&guestWrites===1);check(!guarded.report().saveError);check(!guarded.receive({...packet,session:{bad:true}}));check(!guarded.receive({...packet,paused:'false'}));check(guarded.report().session.revision===0);clock+=6000;guarded.receive({...packet,session:{bad:true}});guarded.watchdog();check(guarded.report().paused);const conflicting=createSession('morpion',{seed:42});if(JSON.stringify(conflicting)!==JSON.stringify(initial))check(!guarded.receive({...packet,session:conflicting}));
console.log(n+' tests transport, salons et sauvegarde des parties réussis');

let transportDown=false;const unreliable=createGuest({send:()=>{if(transportDown)throw Error('transport fermé')}});unreliable.receive({type:'invite',roomId,game:'morpion',role:'O',capacity:2});transportDown=true;throws(()=>unreliable.accept());check(!unreliable.report().accepted&&unreliable.report().paused);transportDown=false;unreliable.accept();unreliable.receive({type:'snapshot',roomId,role:'O',session:createSession('morpion'),paused:false,started:true});transportDown=true;check(!unreliable.action({type:'move',index:0}));check(unreliable.report().paused);check(!unreliable.request());throws(()=>unreliable.decline());check(!unreliable.report().accepted&&unreliable.report().paused);console.log('7 contrôles ciblés des coupures de transport réussis');

for(const game of ['pong-arcade','racing-arcade','foosball-arcade']){let host,client;host=createRoom({session:createSession(game),roomId});client=createGuest({send:m=>host.receive('peer1',m)});host.attach('peer1',m=>client.receive(m));client.accept();for(let i=0;i<5;i++)host.pulse();host.start();const a=game==='racing-arcade'?{type:'control',lane:2,speed:5}:{type:'control',y:100};check(host.local(a,1));check(client.action(a));host.tick();host.sync();check(client.report().session.revision===1);check(game==='racing-arcade'?client.report().session.state.distance.every(x=>x>0):client.report().session.state.players.every(x=>x===100));host.disconnect('peer1');host.tick();check(host.report().session.revision===1);check(host.report().paused);store.save('older',host.report().session);check(store.load('older',game).revision===1)}console.log('21 contrôles arcade réseau réussis');

check(createSession('foosball',{variant:'junior'}).state.game!==createSession('foosball-arcade').state.game||createSession('foosball-arcade').state.frame===0);check(createSession('foosball-arcade').game==='foosball-arcade');check(!Object.hasOwn(createSession('foosball',{variant:'junior'}).state,'frame'));console.log('3 contrôles de séparation du baby-foot historique et arcade réussis');

for(const game of ['pong','racing','foosball']){const legacy=createSession(game,{variant:'junior',players:2}),arcade=createSession(game+'-arcade');check(legacy.state.players===2);check(arcade.state.game===game&&arcade.state.frame===0);store.save('younger',legacy);store.save('younger',arcade);check(store.load('younger',game).state.players===2&&store.load('younger',game+'-arcade').state.frame===0)}console.log('9 contrôles de coexistence des trois jeux historiques et des arcades réussis');

{
 let writes=0,now=1000,broken=false;
 const h=createRoom({session:createSession('racing-arcade'),roomId,clock:()=>now,save:()=>{writes++}});
 const g=createGuest({send:m=>h.receive('peer1',m),clock:()=>now});h.attach('peer1',m=>{if(broken)throw Error('coupure');g.receive(m)});g.accept();for(let i=0;i<5;i++)h.pulse();h.start();const initial=writes;
 assert.ok(h.local({type:'control',lane:1,speed:5},1));assert.equal(writes,initial);
 now+=1100;h.tick();assert.equal(writes,initial+1);
 broken=true;h.sync();assert.equal(h.report().paused,true);assert.equal(writes,initial+2);
 console.log('5 contrôles des sauvegardes arcade et coupures de liaison réussis');
}

{
 let quality='excellent',writes=0,stored=null,now=1000;
 const host=createRoom({session:createSession('racing-arcade'),roomId,clock:()=>now,probeFactory:()=>({report:()=>({quality}),ping(){},receive(){return true}}),save:s=>{writes++;stored=s}});
 const peer=createGuest({send:m=>host.receive('peer1',m),clock:()=>now});
 host.attach('peer1',m=>peer.receive(m));peer.accept();host.start();const initial=writes;
 assert.ok(host.local({type:'control',lane:1,speed:5},1));host.tick();assert.equal(host.report().session.revision,1);assert.equal(writes,initial);
 quality='weak';host.sync();assert.equal(host.report().paused,true);assert.equal(writes,initial+1);assert.equal(stored.revision,1);assert.equal(peer.report().paused,true);
 host.sync();assert.equal(writes,initial+1);host.tick();assert.equal(host.report().session.revision,1);
 quality='excellent';host.sync();assert.equal(host.report().paused,false);host.tick();assert.equal(host.report().session.revision,2);
 quality='weak';host.sync();assert.equal(stored.revision,2);assert.equal(writes,initial+2);
 console.log('13 contrôles des sauvegardes lors de la dégradation réseau réussis');
}
