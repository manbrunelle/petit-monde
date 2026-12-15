import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {ORIGINAL_EXTRA as EXTRA,newExtra,legalExtra,applyExtra,botExtra} from './extra-games.mjs';
import {createSession,advance,validateSession,createGameStore} from './game-session.mjs';
import {createBackup} from './backup.mjs';
import {createRoom,createGuest} from './room.mjs';
import {gameAvailability} from './network.mjs';
import {qrMatrix,makeFrames,frameCollector} from './qr.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};const rejects=async f=>{await assert.rejects(f);n++};
const hash=x=>createHash('sha256').update(x).digest('hex');
check(Object.keys(EXTRA).length===10);
for(const [game,def] of Object.entries(EXTRA)){
 for(const variant of ['junior','classic']){
  let s=createSession(game,{players:def.max,seed:42,variant});
  check(s.state.players===def.max&&s.state.variant===variant);
  check(JSON.stringify(s)===JSON.stringify(createSession(game,{players:def.max,seed:42,variant})));
  check(advance(s,{type:'invalid',player:s.state.turn})===s);
  check(advance(s,{...legalExtra(s.state)[0],player:(s.state.turn+1)%s.state.players})===s);
  for(let i=0;i<80&&!s.state.finished;i++){const action=botExtra(s.state);assert.ok(action,'No action '+game);const next=advance(s,action);assert.notEqual(next,s,'Illegal bot action '+game);s=next}
  check(s.revision>0);check(JSON.stringify(validateSession(s))===JSON.stringify(s));
  throws(()=>validateSession({...s,state:{...s.state,turn:99}}));
 }
 throws(()=>createSession(game,{players:def.max+1}));
 throws(()=>createSession(game,{players:2,seed:-1}));
 const solo=createSession(game,{players:2,variant:'junior',solo:true});check(solo.options.solo&&solo.state.players===2);
 if(def.hidden){throws(()=>createRoom({session:solo,roomId:'a'.repeat(32)}));check(!gameAvailability('excellent')[game])}
 else check(gameAvailability('weak')[game]);
}
let h=newExtra('horses',{variant:'junior',seed:42});h=applyExtra(h,{type:'roll',player:0});check(h.die>=1&&h.die<=6);h=applyExtra(h,{type:'move',index:0,player:0});check(h.horses[0][0]===0);
let o=newExtra('goose',{variant:'junior'});o={...o,positions:[18,0],rng:0};o=applyExtra(o,{type:'roll',player:0});check(o.finished&&o.winners[0]===0);
let p=newExtra('pigs',{});p={...p,pot:50};p=applyExtra(p,{type:'bank',player:0});check(p.finished&&p.scores[0]===50);
let d=newExtra('domino',{variant:'junior'});d={...d,hands:[[[1,2]],[[0,0]]],chain:[[0,1]]};d=applyExtra(d,{type:'place',index:0,side:1,player:0});check(d.finished&&d.chain.at(-1)[1]===2);
let b=newExtra('naval',{variant:'junior'});const hit=b.fleets[1][0];b=applyExtra(b,{type:'shot',index:hit,player:0});check(b.scores[0]===1&&b.turn===1);
let c=newExtra('cards',{variant:'junior'});c={...c,hands:[[{c:0,v:1}],[{c:2,v:3}]],discard:[{c:0,v:0}]};c=applyExtra(c,{type:'place',index:0,player:0});check(c.finished&&c.winners[0]===0);
let v=newExtra('observe',{variant:'junior'});check(v.a.filter(x=>v.b.includes(x)).length===1);v=applyExtra(v,{type:'find',index:v.a.find(x=>v.b.includes(x)),player:0});check(v.scores[0]===1&&v.a.filter(x=>v.b.includes(x)).length===1);
let g=newExtra('guess',{variant:'junior'});g=applyExtra(g,{type:'ask',key:'hat',player:0});check(g.candidates[0].length===4&&g.turn===1);
let k=newExtra('draughts',{variant:'junior'});k={...k,board:Array(36).fill(0)};k.board[20]=1;k.board[13]=-1;const legal=legalExtra(k);check(legal.length===1&&legal[0].to===6);k=applyExtra(k,{...legal[0],player:0});check(k.finished&&k.board[13]===0);
let w=newExtra('bowling',{variant:'junior'});w=applyExtra(w,{type:'bowl',aim:0,power:2,player:0});check(w.scores[0]===10&&w.turn===1);
const mem=new Map([['drawing','legacy']]);const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},store=createGameStore(storage),backup=createBackup(storage,async x=>hash(x));
for(const game of Object.keys(EXTRA))store.save('younger',createSession(game,{variant:'junior'}));
const packed=await backup.pack();check(Object.keys((await backup.inspect(packed)).games).length===10);store.remove('younger','pigs');await backup.restore(packed,()=>true);check(store.load('younger','pigs')!==null);check(mem.get('drawing')==='legacy');
const roomId='c'.repeat(32);let room=createRoom({session:createSession('goose',{players:4,variant:'junior'}),roomId});const peers=[];
for(let i=1;i<=3;i++){const id='peer'+i,p=createGuest({send:m=>room.receive(id,m)});peers.push(p);room.attach(id,m=>p.receive(m));p.accept()}
for(let i=0;i<5;i++)room.pulse();room.start();check(peers.every(p=>!p.report().paused));check(room.local({type:'roll'}));check(peers.every(p=>p.report().session.revision===1));room.disconnect('peer2');check(room.report().paused);room.reconnect('peer2',m=>peers[1].receive(m));for(let i=0;i<5;i++)room.pulse();check(!room.report().paused);
const matrix=qrMatrix('NU1:example');check(matrix.length===57&&matrix.every(r=>r.length===57));check(hash(matrix.flat().map(x=>x?'1':'0').join(''))==='91dd88834793f836c5c4d27dec0d2979b86ee3388b4a0ef9621324f8cb56a7a5');throws(()=>qrMatrix('x'.repeat(272)));
const text='Invitation privée – '+('abc123 '.repeat(400)),frames=await makeFrames(text,webcrypto);check(frames.length>1);check(frames.every(x=>x.length<271));const collector=frameCollector(webcrypto);let result;
for(const f of frames.slice().reverse())result=await collector.add(f);check(result.text===text);check((await collector.add(frames[0])).text===text);collector.reset();await collector.add(frames[0]);const other=await makeFrames('another invitation',webcrypto);await rejects(()=>collector.add(other[0]));collector.reset();await rejects(()=>collector.add('invalid'));const tampered=frames.slice();tampered[0]=tampered[0].slice(0,-1)+(tampered[0].endsWith('A')?'B':'A');for(const f of tampered.slice(0,-1))await collector.add(f);await rejects(()=>collector.add(tampered.at(-1)));
const safeSession=createSession('goose',{seed:1});check(advance(safeSession,{type:'roll',player:0,extra:'x'})===safeSession);check(advance(safeSession,{type:'roll',player:0,index:Infinity})===safeSession);check(advance(safeSession,{type:'roll',player:0,index:{bad:1}})===safeSession);
const pre=new Map();const safeRoom=createRoom({session:createSession('goose'),roomId:'d'.repeat(32),save:s=>pre.set('s',s)});safeRoom.attach('peer1',()=>{});safeRoom.disconnect('peer1');check(pre.size===0);safeRoom.pause();check(pre.size===0);
const hidden=createSession('naval',{players:2});throws(()=>createRoom({session:hidden,roomId:'f'.repeat(32)}));const badGuest=createGuest({send:()=>{}});check(!badGuest.receive({type:'invite',roomId,game:'naval',role:1,capacity:2}));check(!badGuest.receive({type:'invite',roomId,game:'goose',role:0,capacity:2}));
console.log(n+' tests nouveaux jeux, salons et QR réussis');
