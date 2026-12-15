import {bowlingScore,newBowlingClassic,bowlClassic} from './bowling-classic.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {MORE} from './more-games.mjs';
import {EXTRA,legalExtra,botExtra} from './extra-games.mjs';
import {GAMES,shuffledDeck} from './games.mjs';
import {createSession,advance,validateSession,createGameStore} from './game-session.mjs';
import {createRoom,createGuest} from './room.mjs';
import {privateView,readPrivateView} from './private-view.mjs';
import {legacyBot} from './solo.mjs';
import {newTournament,recordResult,standings,stats} from './tournaments.mjs';
import {createBackup,writeData} from './backup.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
check(GAMES.length===21);
for(const [game,def] of Object.entries(MORE))for(const variant of ['junior','classic']){
 let s=createSession(game,{players:def.max,seed:42,variant});
 check(s.state.players===def.max);check(legalExtra(s.state).length>0);
 for(let i=0;i<60&&!s.state.finished;i++){const a=botExtra(s.state);assert.ok(a,game);const t=advance(s,a);assert.notEqual(s,t,game);s=t}
 check(s.revision>0);check(JSON.stringify(validateSession(s))===JSON.stringify(s));check(advance(s,{type:'invalid',player:s.state.turn})===s);
}
let chess=createSession('chess',{seed:1});
check(legalExtra(chess.state).length===20);
for(const [from,to] of [[53,45],[12,28],[54,38],[3,39]])chess=advance(chess,{type:'move',from,to,player:chess.state.turn});
check(chess.state.finished&&chess.state.winners[0]===1);
let dots=createSession('dots',{variant:'junior'});
for(let i=0;i<4;i++){const [side,index]=[[0,0],[1,0],[0,3],[1,1]][i];dots=advance(dots,{type:'edge',side,index,player:dots.state.turn})}
check(dots.state.boxes[0]===1&&dots.state.scores[1]===1&&dots.state.turn===1);
let yams=createSession('yams',{seed:42});
yams=advance(yams,{type:'roll',player:0});check(yams.state.dice.every(x=>x>=1&&x<=6));
yams=advance(yams,{type:'hold',index:0,player:0});const kept=yams.state.dice[0];yams=advance(yams,{type:'roll',player:0});check(yams.state.dice[0]===kept);
yams=advance(yams,{type:'score',key:'chance',player:0});check(yams.state.turn===1&&yams.state.sheets[0].chance>0);
for(const game of ['memory','domino','naval','cards','guess','foosball']){
 const initial=createSession(game,game==='memory'?{deck:[0,1,0,1],players:2}:{seed:123,players:2});
 const v=privateView(initial,1);check(!('options'in v)&&!('actions'in v)&&!('seed'in v.state)&&!('rng'in v.state));
 check(readPrivateView(v,{game,role:1,capacity:2}).private===true);
 if(game==='memory')check(v.state.deck.every(x=>x===null));
 if(['cards','domino'].includes(game))check(v.state.hands[0]===null&&!('pile'in v.state));
 if(game==='naval')check(v.state.fleets[0].length===0);
 if(game==='guess')check(v.state.targets[0]===null);
 if(game==='foosball')check(v.state.shot===null);
 let room,guest,saves=0,hostSaves=0,wire=[];
 room=createRoom({session:initial,roomId:'a'.repeat(32),privateViews:true,save:()=>hostSaves++});
 guest=createGuest({privateViews:true,send:m=>room.receive('peer1',m),save:()=>saves++});
 room.attach('peer1',m=>{wire.push(m);guest.receive(m)});guest.accept();for(let i=0;i<5;i++)room.pulse();room.start();
 check(!guest.report().paused);check(guest.report().session.private===true);
 const a=game==='memory'?{type:'flip',index:0}:legalExtra(initial.state)[0];check(room.local(a));check(guest.report().session.revision===1);
 check(hostSaves>=1&&saves===0);check(wire.filter(m=>m.type==='snapshot').every(m=>m.session.private&&!m.session.options&&!m.session.actions));
 room.disconnect('peer1');guest.disconnect();room.reconnect('peer1',m=>guest.receive(m));for(let i=0;i<5;i++)room.pulse();check(!guest.report().paused&&guest.report().session.revision===1);
}
for(const game of ['morpion','connect4','memory','air']){
 let s=createSession(game,{solo:true,junior:true,...(game==='memory'?{deck:[0,1,0,1],players:2}:{})});
 if(game==='morpion')s=advance(s,{type:'move',index:0,player:'X'});
 if(game==='connect4')s=advance(s,{type:'drop',col:0,player:1});
 if(game==='memory'){s=advance(s,{type:'flip',index:0,player:0});s=advance(s,{type:'flip',index:1,player:0});s=advance(s,{type:'close',player:0})}
 const a=legacyBot(game,s.state,s.actions,true);check(!!a);s=advance(s,a);check(s.revision>0);check(validateSession(s).options.solo);throws(()=>createRoom({session:s,roomId:'a'.repeat(32)}));
}
let t=newTournament(['older','younger','adult1','adult2'],'morpion');check(t.matches.length===6);t=recordResult(t,0,'older');t=recordResult(t,1,'draw');check(standings(t)[0].id==='older'&&standings(t)[0].points===4);check(stats([t,t]).find(r=>r.id==='older').wins===2);throws(()=>recordResult(t,0,'adult2'));
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
writeData(storage,'tournaments',[t]);const store=createGameStore(storage);for(const game of Object.keys(MORE))store.save('older',createSession(game));
const b=createBackup(storage,async s=>createHash('sha256').update(s).digest('hex')),archive=await b.pack();check((await b.inspect(archive)).tournaments[0].matches[0].result==='older');check(Object.keys((await b.inspect(archive)).games).length===7);await b.restore(await b.pack({}),()=>true);check((await b.inspect(await b.pack())).tournaments.length===1);
check(bowlingScore([...Array.from({length:9},()=>[10]),[10,10,10]]).total===300);
check(bowlingScore([...Array.from({length:9},()=>[5,5]),[5,5,5]]).total===150);
check(bowlingScore(Array.from({length:10},()=>[3,4])).total===70);
check(bowlingScore([[10],[],[],[],[],[],[],[],[],[]]).score[0]===null);
let classic=newBowlingClassic({players:2,turn:0,scores:[0,0],finished:false,winners:[]});
for(let i=0;i<20;i++){bowlClassic(classic,10);if(i>=18){bowlClassic(classic,10);bowlClassic(classic,10)}}
check(classic.finished&&classic.scores.every(x=>x===300));
let bowling=createSession('bowling',{variant:'classic',rulesVersion:2,seed:42});check(bowling.state.rounds===10);check(createSession('bowling',{variant:'classic'}).state.rounds===5);
for(let i=0;i<15;i++)bowling=advance(bowling,{type:'bowl',aim:0,power:2,player:bowling.state.turn});check(validateSession(bowling).options.rulesVersion===2);
console.log(n+' tests extension, confidentialité, solo et tournois réussis');
