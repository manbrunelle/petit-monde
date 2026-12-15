import {EXTRA,legalExtra} from './extra-games.mjs';
export const isPrivate=game=>game==='memory'||!!EXTRA[game]?.hidden;
const copy=v=>JSON.parse(JSON.stringify(v));
export function privateView(session,role){
 const s=session.state,g=session.game;
 if(!isPrivate(g)||!Number.isInteger(role)||role<0||role>=s.players)throw Error('Vue privée invalide');
 let state;
 if(g==='memory')state={players:s.players,turn:s.turn,open:s.open,matched:s.matched,scores:s.scores,finished:s.finished,deck:s.deck.map((v,i)=>s.open.includes(i)||s.matched.includes(i)?v:null)};
 else{
  state={game:g,players:s.players,variant:s.variant,turn:s.turn,finished:s.finished,winners:s.winners,message:s.message,scores:s.scores};
  const only=(a)=>a.map((v,i)=>i===role?v:null);
  if(g==='foosball')Object.assign(state,{phase:s.phase,attacker:s.attacker,target:s.target,shot:null});
  if(g==='domino')Object.assign(state,{hands:only(s.hands),counts:s.hands.map(h=>h.length),chain:s.chain,pileCount:s.pile.length});
  if(g==='cards')Object.assign(state,{hands:only(s.hands),counts:s.hands.map(h=>h.length),discard:[s.discard.at(-1)],pileCount:s.pile.length});
  if(g==='naval')Object.assign(state,{size:s.size,fleets:s.fleets.map((f,i)=>i===role?f:f.filter(x=>s.shots[role].includes(x))),shots:only(s.shots)});
  if(g==='guess')Object.assign(state,{targets:only(s.targets),candidates:only(s.candidates),asked:only(s.asked),answers:only(s.answers)});
  state.legal=s.turn===role&&!s.finished?legalExtra(s):[];
 }
 return copy({schema:1,game:g,revision:session.revision,private:true,role,state});
}
// A private projection is display-only, never an authoritative save or replay.
export function readPrivateView(v,invitation){
 if(!v||v.private!==true||v.schema!==1||v.game!==invitation.game||v.role!==invitation.role||!isPrivate(v.game)||!Number.isSafeInteger(v.revision)||v.revision<0)throw Error('Vue privée incompatible');
 const s=v.state,p=v.role,g=v.game;
 if(!s||s.players!==invitation.capacity||!Number.isInteger(s.turn)||s.turn<0||s.turn>=s.players||typeof s.finished!=='boolean'||!Array.isArray(s.scores)||s.scores.length!==s.players||s.scores.some(x=>!Number.isFinite(x)||x<0))throw Error('Vue privée invalide');
 if(Object.hasOwn(v,'options')||Object.hasOwn(v,'actions')||Object.hasOwn(s,'seed')||Object.hasOwn(s,'rng')||Object.hasOwn(s,'pile'))throw Error('Données privées interdites');
 const only=a=>Array.isArray(a)&&a.length===s.players&&a.every((x,i)=>i===p?x!==null:x===null);
 if(g==='memory'){if(!Array.isArray(s.deck)||s.deck.length>32||!Array.isArray(s.open)||!Array.isArray(s.matched)||s.deck.some((x,i)=>s.open.includes(i)||s.matched.includes(i)?!Number.isInteger(x)||x<0||x>15:x!==null))throw Error('Cartes secrètes exposées')}
 else{
  if(!Array.isArray(s.legal)||s.legal.length>256||!Array.isArray(s.winners)||s.game!==g||typeof s.message!=='string')throw Error('Vue privée invalide');
  if(g==='foosball'&&s.shot!==null)throw Error('Tir secret exposé');
  if((g==='cards'||g==='domino')&&!only(s.hands))throw Error('Main adverse exposée');
  if(g==='guess'&&![s.targets,s.candidates,s.asked,s.answers].every(only))throw Error('Personnage adverse exposé');
  if(g==='naval'&&(!only(s.shots)||!Array.isArray(s.fleets)||s.fleets.length!==2||!Array.isArray(s.shots[p])||!Array.isArray(s.fleets[1-p])||s.fleets[1-p].some(x=>!s.shots[p].includes(x))))throw Error('Flotte adverse exposée');
 }
 return copy(v)
}
