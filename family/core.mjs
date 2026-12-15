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
