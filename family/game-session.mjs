import {EXTRA,extraOptions} from './extra-games.mjs';
import {snapshot,writeData} from './backup.mjs';
import {GAMES,newGame,applyAction} from './games.mjs';
const PREFIX='notre-univers:games:v1:';
const fail=m=>{throw Error(m)};
const copy=v=>JSON.parse(JSON.stringify(v));
const slots=['older','younger','adult1','adult2'];
const finite=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
export function createSession(game,options={}){
 if(options.solo!==undefined&&typeof options.solo!=='boolean')fail('Mode solo invalide');if(game==='memory'&&options.solo&&(options.players??2)!==2)fail('Mode solo à deux');
 const state=newGame(game,options);
 return {schema:1,game,options:game==='memory'?{deck:state.deck,players:state.players,...(options.solo?{solo:true,junior:!!options.junior}:{})}:Object.hasOwn(EXTRA,game)?extraOptions(game,options):options.solo?{solo:true,junior:!!options.junior}:{},revision:0,actions:[],state};
}
export function advance(session,action){
 if(!action||typeof action!=='object'||Array.isArray(action)||Object.keys(action).length>8||Object.entries(action).some(([k,v])=>!['type','player','index','col','x','y','side','key','from','to','aim','power'].includes(k)||!['string','number'].includes(typeof v)||typeof v==='string'&&v.length>32||typeof v==='number'&&!Number.isFinite(v)))return session;
 const state=applyAction(session.game,session.state,action);
 if(state===session.state)return session;
 if(!Number.isSafeInteger(session.revision)||session.revision>=Number.MAX_SAFE_INTEGER)fail('Révision invalide');
 const actions=session.game==='air'?[]:[...session.actions,copy(action)];
 if(actions.length>4096)fail('Partie trop longue');
 return {...session,revision:session.revision+1,actions,state};
}
export function validateSession(raw){
 if(!raw||raw.schema!==1||!GAMES.includes(raw.game)||!Number.isSafeInteger(raw.revision)||raw.revision<0||!Array.isArray(raw.actions)||raw.actions.length>4096)fail('Partie invalide');
 if(raw.game==='air'){
  const s=raw.state;
  if(raw.actions.length||!s||!Array.isArray(s.scores)||s.scores.length!==2||s.scores.some(v=>!Number.isInteger(v)||v<0||v>5)||s.scores.every(v=>v===5)||s.finished!==s.scores.some(n=>n===5)||!s.puck||!finite(s.puck.x,0,600)||!finite(s.puck.y,10,350)||!finite(s.puck.vx,-11,11)||!finite(s.puck.vy,-11,11)||!Array.isArray(s.paddles)||s.paddles.length!==2||s.paddles.some((p,i)=>!p||!finite(p.x,i?320:20,i?580:280)||!finite(p.y,20,340)))fail('État air palet invalide');
  return {schema:1,game:'air',options:raw.options?.solo===true?{solo:true,junior:!!raw.options.junior}:{},revision:raw.revision,actions:[],state:copy({puck:s.puck,paddles:s.paddles,scores:s.scores,finished:s.finished})};
 }
 if(raw.revision!==raw.actions.length)fail('Historique incohérent');
 let s=createSession(raw.game,raw.options);
 for(const a of raw.actions){const next=advance(s,a);if(next===s)fail('Coup invalide');s=next}
 if(JSON.stringify(s.state)!==JSON.stringify(raw.state))fail('État de partie incohérent');
 return s;
}
export function createGameStore(storage){
 const key=(profile,game)=>{if(!slots.includes(profile)||!GAMES.includes(game))fail('Profil ou jeu invalide');return profile+':'+game};
 return {
  save(profile,session){const valid=validateSession(session);writeData(storage,'games',{...(snapshot(storage).games||{}),[key(profile,valid.game)]:valid})},
  load(profile,game){const raw=snapshot(storage).games?.[key(profile,game)];return raw===undefined?null:validateSession(raw)},
  remove(profile,game){const games={...(snapshot(storage).games||{})};delete games[key(profile,game)];writeData(storage,'games',games)}
 };
}
export function rolesFor(s){return s.game==='morpion'?['X','O']:s.game==='connect4'?[1,2]:Array.from({length:s.state.players||2},(_,i)=>i)}
// Authoritative host: the transport must authenticate peerId separately.
export function createHost(session,assignments){
 let current=validateSession(session),paused=false;
 const peers=new Map(Object.entries(assignments)),lastSeq=new Map();
 const valid=rolesFor(current);
 if(peers.size!==valid.length||new Set(peers.values()).size!==valid.length||[...peers.values()].some(p=>!valid.includes(p)))fail('Joueurs invalides');
 return {
  snapshot:()=>copy(current),resetPeerSequence:id=>lastSeq.delete(id),pause:()=>{paused=true},resume:()=>{paused=false},
  receive(peerId,message,beforeCommit=null){
   if(paused)return {ok:false,reason:'paused',revision:current.revision};
   if(!peers.has(peerId)||!message||!message.action||message.action.type==='tick')return {ok:false,reason:'invalid-or-stale',revision:current.revision};
   if(current.game==='air'){
    if(message.action.type!=='paddle'||!Number.isSafeInteger(message.seq)||message.seq<1||message.seq<=(lastSeq.get(peerId)||0)||!Number.isSafeInteger(message.revision)||message.revision<Math.max(0,current.revision-180)||message.revision>current.revision)return {ok:false,reason:'invalid-or-stale',revision:current.revision};
   }else if(message.revision!==current.revision)return {ok:false,reason:'invalid-or-stale',revision:current.revision};
   const player=peers.get(peerId);
   if(message.action.player!==player)return {ok:false,reason:'wrong-player',revision:current.revision};
   const next=advance(current,message.action);
   if(next===current)return {ok:false,reason:'illegal-move',revision:current.revision};
   if(beforeCommit){try{beforeCommit(copy(next))}catch(e){return {ok:false,reason:'save-failed',error:e?.message||'Sauvegarde impossible',revision:current.revision}}}if(current.game==='air')lastSeq.set(peerId,message.seq);current=next;return {ok:true,snapshot:copy(current)};
  },
  tick(){if(!paused&&current.game==='air')current=advance(current,{type:'tick'});return copy(current)}
 };
}
