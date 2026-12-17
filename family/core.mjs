// Prototype pur, sans stockage ni accès aux données historiques.
export function createProgress(){return {level:0,attempts:[],reviews:0}}

export function recordAnswer(state,answer){
  if(!state||!Number.isInteger(state.level)||state.level<0||state.level>5||!Array.isArray(state.attempts))throw Error("Invalid progress");
  if(typeof answer?.correct!=="boolean"||typeof answer?.assisted!=="boolean")throw Error("Invalid answer");
  const attempts=[...state.attempts,{correct:answer.correct,assisted:answer.assisted}];
  if(attempts.length<10)return {...state,attempts};
  const autonomous=attempts.filter(a=>a.correct&&!a.assisted).length;
  const level=autonomous>=9?Math.min(5,state.level+1):autonomous<=3?Math.max(0,state.level-1):state.level;
  return {level,attempts:[],reviews:(state.reviews||0)+(autonomous<8?1:0)};
}

export function newBoard(){return {cells:Array(9).fill(null),turn:"X",winner:null,draw:false}}

export function playMove(state,index,player){
  if(!Number.isInteger(index)||index<0||index>=9||state.winner||state.draw||state.turn!==player||state.cells[index]!==null)return state;
  const cells=state.cells.slice();cells[index]=player;
  const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner=lines.some(line=>line.every(i=>cells[i]===player))?player:null;
  return {cells,turn:player==="X"?"O":"X",winner,draw:!winner&&cells.every(c=>c!==null)};
}

// Notre Univers junior only: no reads or writes to the historical application.
export function newJuniorCounting(){return {level:0,successes:0,helped:0}}
export function validateJuniorCounting(s){if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).some(k=>!['level','successes','helped','round'].includes(k))||Object.hasOwn(s,'round')&&(!Number.isInteger(s.round)||s.round<0||s.round>3)||!Number.isInteger(s.level)||s.level<0||s.level>2||!Number.isInteger(s.successes)||s.successes<0||s.successes>2||!Number.isInteger(s.helped)||s.helped<0||s.helped>1||s.successes&&s.helped)throw Error('Progression junior invalide');return s}
export function juniorCountingQuestion(s,round){validateJuniorCounting(s);if(!Number.isSafeInteger(round)||round<0)throw Error('Tour invalide');const counts=[[2,1,3,2],[3,4,2,4],[4,5,3,5]][s.level];return {count:counts[round%4],options:Array.from({length:3+s.level},(_,i)=>i+1)}}
export function juniorCountingResult(s,helped){validateJuniorCounting(s);if(typeof helped!=='boolean')throw Error('Réponse junior invalide');if(helped){const n=s.helped+1;return n===2?{level:Math.max(0,s.level-1),successes:0,helped:0}:{level:s.level,successes:0,helped:n}}const n=s.successes+1;return n===3?{level:Math.min(2,s.level+1),successes:0,helped:0}:{level:s.level,successes:n,helped:0}}

// A counted round advances even when the child chooses to leave after a mistake.
export function juniorCountingAdvance(s,helped){const next=juniorCountingResult(s,helped);return {...next,round:((s.round??0)+1)%4}}
