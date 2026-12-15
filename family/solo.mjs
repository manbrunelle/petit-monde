import {applyAction} from './games.mjs';
export const SOLO_RULES={morpion:'Aligne trois symboles avant ton adversaire.',connect4:'Aligne quatre jetons, horizontalement, verticalement ou en diagonale.',memory:'Retourne deux cartes. Une paire te permet de rejouer.',air:'Déplace le palet sur ta moitié. Premier à cinq buts.'};
export function legacyBot(game,s,history=[],junior=false){
 if(game==='air'){const target=s.puck.x>300?s.puck.y:180,p=s.paddles[1],step=junior?2:4;return {type:'paddle',player:1,x:Math.max(345,Math.min(560,s.puck.x+45)),y:Math.max(20,Math.min(340,p.y+Math.max(-step,Math.min(step,target-p.y))))}}
 if(s.winner||s.draw||s.finished)return null;
 if(game==='memory'){
  if(s.open.length===2)return {type:'close',player:1};const possible=s.deck.map((_,i)=>i).filter(i=>!s.matched.includes(i)&&!s.open.includes(i));
  const seen=new Set(history.filter(a=>a.type==='flip').map(a=>a.index));const last=new Map();history.forEach((a,j)=>{if(a.type==='flip')last.set(a.index,j)});possible.sort((a,b)=>(last.get(a)??-1)-(last.get(b)??-1));let i=possible[0];
  if(s.open.length===1){const match=possible.find(x=>seen.has(x)&&s.deck[x]===s.deck[s.open[0]]);if(match!==undefined&&(!junior||possible.every(x=>seen.has(x))))i=match;else i=possible.find(x=>!seen.has(x))??i}
  else {const pair=possible.find(x=>seen.has(x)&&possible.some(y=>y!==x&&seen.has(y)&&s.deck[x]===s.deck[y]));i=(pair!==undefined&&(!junior||possible.every(x=>seen.has(x)))?pair:possible.find(x=>!seen.has(x)))??i}
  return i===undefined?null:{type:'flip',index:i,player:1};
 }
 const player=game==='morpion'?'O':2,opponent=game==='morpion'?'X':1,actions=game==='morpion'?s.cells.flatMap((v,index)=>v===null?[{type:'move',index,player}]:[]):Array.from({length:7},(_,col)=>({type:'drop',col,player})).filter(a=>s.cells[a.col]===null);
 if(!actions.length)return null;
 const win=actions.find(a=>applyAction(game,s,a).winner===player);if(win)return win;
 const block=actions.find(a=>applyAction(game,{...s,turn:opponent},{...a,player:opponent}).winner===opponent);
 if(block&&!junior)return block;
 return actions.find(a=>(a.index??a.col)===(game==='morpion'?4:3))||actions[0];
}
