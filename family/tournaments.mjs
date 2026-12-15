import {validateSession,rolesFor} from './game-session.mjs';
const ids=['older','younger','adult1','adult2'];
const fail=()=>{throw Error('Tournoi invalide')};
export function newTournament(players,game){
 if(!Array.isArray(players)||players.length<2||players.length>4||new Set(players).size!==players.length||players.some(p=>!ids.includes(p))||typeof game!=='string'||!/^[a-z0-9]{2,20}$/.test(game))fail();
 const matches=[];for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++)matches.push({a:players[i],b:players[j],result:null});
 return {schema:1,game,players:players.slice(),matches};
}
export function validateTournament(t){
 if(t?.schema!==1)fail();const base=newTournament(t.players,t.game);if(!Array.isArray(t.matches)||t.matches.length!==base.matches.length)fail();
 for(let i=0;i<t.matches.length;i++){const m=t.matches[i],b=base.matches[i];if(!m||m.a!==b.a||m.b!==b.b||![null,'draw',b.a,b.b].includes(m.result))fail();b.result=m.result;if(m.session!==undefined){const session=validateSession(m.session);if(session.game!==t.game||session.options.solo||rolesFor(session).length!==2||resultFor(session,b)!==m.result)fail();b.session=session}}return base
}
export function recordResult(t,index,result){const s=validateTournament(t),m=s.matches[index];if(!Number.isInteger(index)||!m||![null,'draw',m.a,m.b].includes(result))fail();if(m.session&&result!==m.result)fail();m.result=result;return s}
export function standings(t){
 const s=validateTournament(t),rows=s.players.map(id=>({id,played:0,wins:0,draws:0,losses:0,points:0}));
 for(const m of s.matches){if(m.result===null)continue;for(const id of [m.a,m.b]){const r=rows.find(x=>x.id===id);r.played++;if(m.result==='draw'){r.draws++;r.points++}else if(m.result===id){r.wins++;r.points+=3}else r.losses++}}
 return rows.sort((a,b)=>b.points-a.points||b.wins-a.wins||a.id.localeCompare(b.id))
}
export function stats(tournaments){
 const rows=ids.map(id=>({id,played:0,wins:0,draws:0,losses:0,points:0}));
 for(const t of tournaments)for(const x of standings(t)){const r=rows.find(v=>v.id===x.id);for(const k of ['played','wins','draws','losses','points'])r[k]+=x[k]}return rows
}
export function validateTournaments(v){if(!Array.isArray(v)||v.length>100)fail();return v.map(validateTournament)}

export function resultFor(session,match){
 const s=session.state;if(s.draw)return 'draw';
 if(session.game==='morpion')return s.winner?s.winner==='X'?match.a:match.b:null;
 if(session.game==='connect4')return s.winner?s.winner===1?match.a:match.b:null;
 if(!s.finished)return null;
 const winners=s.winners||s.scores.flatMap((v,i)=>v===Math.max(...s.scores)?[i]:[]);
 return winners.length!==1?'draw':winners[0]===0?match.a:match.b
}
export function saveTournamentMatch(t,index,session){
 const next=validateTournament(t),m=next.matches[index],s=validateSession(session);
 if(!m||s.game!==next.game||s.options.solo||rolesFor(s).length!==2)fail();
 if(m.session&&(s.revision<m.session.revision||m.result!==null&&JSON.stringify(m.session)!==JSON.stringify(s)||s.game!=='air'&&JSON.stringify(s.actions.slice(0,m.session.actions.length))!==JSON.stringify(m.session.actions)))fail();
 if(!m.session&&m.result!==null)fail();
 m.session=s;m.result=resultFor(s,m);return next
}
