const ids=['older','younger','adult1','adult2'];
const fail=()=>{throw Error('Tournoi invalide')};
export function newTournament(players,game){
 if(!Array.isArray(players)||players.length<2||players.length>4||new Set(players).size!==players.length||players.some(p=>!ids.includes(p))||typeof game!=='string'||!/^[a-z0-9]{2,20}$/.test(game))fail();
 const matches=[];for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++)matches.push({a:players[i],b:players[j],result:null});
 return {schema:1,game,players:players.slice(),matches};
}
export function validateTournament(t){
 if(t?.schema!==1)fail();const base=newTournament(t.players,t.game);if(!Array.isArray(t.matches)||t.matches.length!==base.matches.length)fail();
 for(let i=0;i<t.matches.length;i++){const m=t.matches[i],b=base.matches[i];if(!m||m.a!==b.a||m.b!==b.b||![null,'draw',b.a,b.b].includes(m.result))fail();b.result=m.result}return base
}
export function recordResult(t,index,result){const s=validateTournament(t),m=s.matches[index];if(!Number.isInteger(index)||!m||![null,'draw',m.a,m.b].includes(result))fail();m.result=result;return s}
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
