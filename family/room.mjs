import {isPrivate,privateView,readPrivateView} from './private-view.mjs';
import {EXTRA} from './extra-games.mjs';
import {createHost,validateSession,rolesFor,realtime} from './game-session.mjs';
import {createProbe,gameAvailability} from './network.mjs';
const copy=x=>JSON.parse(JSON.stringify(x));
export function createRoom({session,roomId,hostId='host',save=()=>{},changed=()=>{},clock=()=>Date.now(),privateViews=false,probeFactory=createProbe}){
 const base=validateSession(session),roles=rolesFor(base);if(EXTRA[base.game]?.hidden&&!privateViews||base.options.solo)throw Error('Mode connecté indisponible pour ce jeu');
 if(typeof roomId!=='string'||!/^[a-f0-9]{32}$/.test(roomId))throw Error('Salon invalide');
 const peers=new Map(),assignments={[hostId]:roles[0]};let engine=null,started=false,manualPause=false,saveError=null,lastCheckpoint=0,wasPlayable=false;
 const state=()=>engine?engine.snapshot():copy(base);
 const report=()=>({roomId,game:base.game,capacity:roles.length,started,paused:!canPlay(),manualPause,players:[{id:hostId,role:roles[0],connected:true,accepted:true},...[...peers].map(([id,p])=>({id,role:p.role,connected:p.connected,accepted:p.accepted,quality:p.probe.report().quality}))],session:state(),saveError});
 function canPlay(){return started&&!manualPause&&!saveError&&peers.size===roles.length-1&&[...peers.values()].every(p=>p.connected&&p.accepted&&gameAvailability(p.probe.report().quality,privateViews)[base.game])}
 function emit(){changed(report())}
 function send(p,m){if(!p.connected)return false;try{p.send({...m,roomId});return true}catch{p.connected=false;return false}}
 function checkpoint(){if(!started)return;try{save(state());lastCheckpoint=clock();saveError=null}catch(e){saveError=e.message||'Sauvegarde impossible';manualPause=true}}
 function beforeMove(next){save(next);lastCheckpoint=clock();saveError=null}
 function outcome(result){if(result.reason==='save-failed'){saveError=result.error;manualPause=true;sync();return false}if(result.ok){sync();return true}return false}
 function sync(){let paused=!canPlay();if(engine){if(paused){engine.pause();if(wasPlayable&&realtime(base.game)&&!manualPause&&!saveError)checkpoint()}else engine.resume()}wasPlayable=!paused;const s=state();
  for(const p of peers.values())if(p.accepted)send(p,{type:'snapshot',session:privateViews&&isPrivate(base.game)?privateView(s,p.role):s,paused,role:p.role,started});
  if(!paused&&!canPlay()){wasPlayable=false;engine?.pause();if(started)checkpoint();for(const p of peers.values())if(p.accepted&&p.connected)send(p,{type:'snapshot',session:privateViews&&isPrivate(base.game)?privateView(s,p.role):s,paused:true,role:p.role,started})}emit();
 }
 function attach(id,sendMessage){
  if(typeof id!=='string'||!/^peer[1-3]$/.test(id)||typeof sendMessage!=='function')throw Error('Pair invalide');
  let p=peers.get(id);
  if(!p){if(started||peers.size>=roles.length-1)throw Error('Salon complet');const role=roles[peers.size+1];assignments[id]=role;p={role,accepted:false};peers.set(id,p)}
  engine?.resetPeerSequence(id);p.connected=true;p.send=sendMessage;p.accepted=false;p.probe=probeFactory({send:m=>send(p,m)});
  send(p,{type:'invite',game:base.game,role:p.role,capacity:roles.length,private:privateViews&&isPrivate(base.game)});sync();
 }
 function reconnect(id,sendMessage){const p=peers.get(id);if(!p||typeof sendMessage!=='function')throw Error('Pair absent');p.connected=true;p.send=sendMessage;p.probe=probeFactory({send:m=>send(p,m)});if(!p.accepted)send(p,{type:'invite',game:base.game,role:p.role,capacity:roles.length,private:privateViews&&isPrivate(base.game)});sync()}
 function disconnect(id){const p=peers.get(id);if(p){p.connected=false;wasPlayable=false;if(started)checkpoint();sync()}}
 function receive(id,m){const p=peers.get(id);if(!p?.connected||!m||m.roomId!==roomId)return false;
  if(m.type==='ping'||m.type==='pong'){p.probe.receive(m);return true}
  if(m.type==='accept'){if(p.accepted)return true;p.accepted=true;sync();return true}
  if(m.type==='decline'){p.accepted=false;disconnect(id);return true}
  if(!p.accepted)return false;
  if(m.type==='request-state'){sync();return true}
  if(m.type==='action'&&canPlay()&&engine){if(!m.action||typeof m.action!=='object'||Array.isArray(m.action))return false;const result=engine.receive(id,m,realtime(base.game)?null:beforeMove);if(result.ok||result.reason==='save-failed')return outcome(result);else send(p,{type:'snapshot',session:privateViews&&isPrivate(base.game)?privateView(state(),p.role):state(),paused:!canPlay(),role:p.role,started});return result.ok}
  return false;
 }
 function start(){if(started||peers.size!==roles.length-1||![...peers.values()].every(p=>p.connected&&p.accepted&&gameAvailability(p.probe.report().quality,privateViews)[base.game]))throw Error('Joueurs ou liaison non prêts');engine=createHost(base,assignments);started=true;checkpoint();sync()}
 function local(action,seq){if(!engine||!canPlay())return false;const result=engine.receive(hostId,{revision:state().revision,action:{...action,player:roles[0]},seq},realtime(base.game)?null:beforeMove);return outcome(result)}
 function pulse(){for(const p of peers.values())if(p.connected)p.probe.ping();sync()}
 function pause(value=true){manualPause=value;wasPlayable=false;if(started)checkpoint();sync()}
 function tick(){if(engine&&realtime(base.game)&&canPlay()){engine.tick();if(clock()-lastCheckpoint>=1000){checkpoint();if(saveError)sync()}}}
 return {attach,reconnect,disconnect,receive,start,local,pulse,pause,tick,sync,checkpoint,report};
}
export function createGuest({send,changed=()=>{},save=()=>{},clock=()=>Date.now(),privateViews=false}){
 let invitation=null,session=null,paused=true,accepted=false,seq=0,saveError=null,lastSeen=0,lastSave=0,lastRevision=-1,started=false;
 const report=()=>({invitation,session,paused,accepted,saveError});
 const probe=createProbe({send:m=>{if(invitation)send({...m,roomId:invitation.roomId})}});
 const transmit=m=>{if(!invitation)throw Error('Invitation absente');send({...m,roomId:invitation.roomId})};
 function receive(m){
  if(!m||typeof m.roomId!=='string'||!/^[a-f0-9]{32}$/.test(m.roomId))return false;
  if(m.type==='invite'){
   const extra=Object.hasOwn(EXTRA,m.game)?EXTRA[m.game]:null;if(!['morpion','connect4','memory','air','pong-arcade','racing-arcade','foosball-arcade'].includes(m.game)&&(!extra||extra.hidden&&!privateViews))return false;if(!Number.isInteger(m.capacity)||m.capacity<2||m.capacity>(extra?.max||(m.game==='memory'?4:2)))return false;const roles=m.game==='morpion'?['X','O']:m.game==='connect4'?[1,2]:Array.from({length:m.capacity},(_,i)=>i);if(!roles.slice(1).includes(m.role)||!!m.private!==!!(privateViews&&isPrivate(m.game)))return false;
   if(invitation&&(invitation.roomId!==m.roomId||invitation.game!==m.game||invitation.role!==m.role))return false;
   lastSeen=clock();invitation={roomId:m.roomId,game:m.game,role:m.role,capacity:m.capacity,private:!!m.private};accepted=false;paused=true;changed(report());return true;
  }
  if(!invitation||m.roomId!==invitation.roomId)return false;
  if(m.type==='ping'||m.type==='pong'){const ok=probe.receive(m);if(ok)lastSeen=clock();return ok}
  if(m.type==='snapshot'&&accepted&&m.role===invitation.role){let s;try{s=invitation.private?readPrivateView(m.session,invitation):validateSession(m.session)}catch{return false}if(s.game!==invitation.game||session&&s.revision<session.revision||typeof m.started!=='boolean'||typeof m.paused!=='boolean')return false;if(session&&s.revision===session.revision&&!invitation.private&&JSON.stringify(s)!==JSON.stringify(session))return false;lastSeen=clock();session=s;started=m.started;paused=m.paused||!started;if(!invitation.private&&started&&(lastRevision!==s.revision||saveError)&&(!realtime(s.game)||paused||clock()-lastSave>=1000))persistGuest();changed(report());return true}
  return false;
 }
 function accept(){if(!invitation)throw Error('Invitation absente');accepted=true;try{transmit({type:'accept'})}catch(e){accepted=false;paused=true;changed(report());throw e}changed(report())}
 function decline(){accepted=false;paused=true;try{transmit({type:'decline'})}finally{changed(report())}}
 function persistGuest(){if(!session||!started||invitation?.private)return false;try{save(session);lastRevision=session.revision;lastSave=clock();saveError=null;return true}catch(e){saveError=e?.message||'Sauvegarde impossible';return false}}
 function retrySave(){const ok=persistGuest();changed(report());return ok}
 function action(a){if(!accepted||paused||!session||saveError)return false;try{transmit({type:'action',revision:session.revision,seq:++seq,action:{...a,player:invitation.role}});return true}catch{disconnect();return false}}
 function disconnect(){paused=true;if(session&&started&&!invitation.private)persistGuest();changed(report())}
 function watchdog(){if(!paused&&clock()-lastSeen>5000)disconnect()}
 return {receive,accept,decline,action,disconnect,watchdog,report,retrySave,request:()=>{try{transmit({type:'request-state'});return true}catch{disconnect();return false}}};
}
