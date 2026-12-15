import {EXTRA,newExtra,applyExtra} from './extra-games.mjs';
import {newBoard,playMove} from './core.mjs';
export const GAMES=Object.freeze(['morpion','connect4','memory','air',...Object.keys(EXTRA)]);
const range=(n)=>Array.from({length:n},(_,i)=>i);
const safe=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
export function newConnect(){return {cells:Array(42).fill(null),turn:1,winner:null,draw:false}}
export function drop(s,col,player){
 if(!Number.isInteger(col)||col<0||col>6||s.winner||s.draw||s.turn!==player)return s;
 let row=5;while(row>=0&&s.cells[row*7+col]!==null)row--;if(row<0)return s;
 const cells=s.cells.slice();cells[row*7+col]=player;
 const win=[[0,1],[1,0],[1,1],[1,-1]].some(([dr,dc])=>{
  let count=1;for(const sign of [-1,1])for(let n=1;n<4;n++){const r=row+dr*n*sign,c=col+dc*n*sign;if(r<0||r>5||c<0||c>6||cells[r*7+c]!==player)break;count++}return count>=4;
 });
 return {cells,turn:3-player,winner:win?player:null,draw:!win&&cells.every(c=>c!==null)};
}
export function newMemory(deck,players=2){
 if(!Number.isInteger(players)||players<2||players>4||!Array.isArray(deck)||deck.length<4||deck.length>32||deck.length%2||deck.some(x=>!Number.isInteger(x)||x<0||x>15))throw Error('Paquet invalide');
 const counts=new Map();for(const x of deck)counts.set(x,(counts.get(x)||0)+1);if([...counts.values()].some(n=>n!==2))throw Error('Paires invalides');
 return {deck:deck.slice(),players,turn:0,open:[],matched:[],scores:Array(players).fill(0),finished:false};
}
export function flip(s,index,player){
 if(s.finished||s.turn!==player||!Number.isInteger(index)||index<0||index>=s.deck.length||s.open.length===2||s.open.includes(index)||s.matched.includes(index))return s;
 const open=[...s.open,index];
 if(open.length===1)return {...s,open};
 if(s.deck[open[0]]!==s.deck[open[1]])return {...s,open};
 const matched=[...s.matched,...open],scores=s.scores.slice();scores[player]++;
 return {...s,open:[],matched,scores,finished:matched.length===s.deck.length};
}
export function closePair(s,player){
 return s.turn===player&&s.open.length===2?{...s,open:[],turn:(s.turn+1)%s.players}:s;
}
// Coordinates in a 600 x 360 field. Fixed-step local simulation (60 Hz).
export function newAir(scores=[0,0],direction=1){
 return {puck:{x:300,y:180,vx:3.6*direction,vy:1.6},paddles:[{x:100,y:180},{x:500,y:180}],scores:scores.slice(),finished:scores.some(n=>n>=5)};
}
export function movePaddle(s,player,x,y){
 if(s.finished||![0,1].includes(player)||!safe(x,0,600)||!safe(y,0,360))return s;
 const paddles=s.paddles.slice();paddles[player]={x:Math.max(player?320:20,Math.min(player?580:280,x)),y:Math.max(20,Math.min(340,y))};
 return {...s,paddles};
}
export function tickAir(s){
 if(s.finished)return s;
 let {x,y,vx,vy}=s.puck;x+=vx;y+=vy;
 if(y<10){y=10;vy=Math.abs(vy)}if(y>350){y=350;vy=-Math.abs(vy)}
 if(x<10||x>590){
  if(y>=125&&y<=235){const scores=s.scores.slice(),winner=x<10?1:0;scores[winner]++;return newAir(scores,x<10?-1:1)}
  x=Math.max(10,Math.min(590,x));vx=x===10?Math.abs(vx):-Math.abs(vx);
 }
 for(const p of s.paddles){let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);if(d<30){if(d<.001){dx=1;dy=0;d=1}const nx=dx/d,ny=dy/d,dot=vx*nx+vy*ny;x=p.x+nx*30;y=p.y+ny*30;if(dot<0){vx-=2*dot*nx;vy-=2*dot*ny;const speed=Math.hypot(vx,vy),target=Math.min(11,Math.max(4,speed*1.04));vx*=target/speed;vy*=target/speed}}}
 return {...s,puck:{x:Math.max(0,Math.min(600,x)),y:Math.max(10,Math.min(350,y)),vx,vy}};
}
export function newGame(game,options={}){
 if(game==='morpion')return newBoard();
 if(game==='connect4')return newConnect();
 if(game==='memory')return newMemory(options.deck,options.players??2);
 if(game==='air')return newAir();
 if(Object.hasOwn(EXTRA,game))return newExtra(game,options);
 throw Error('Jeu inconnu');
}
export function applyAction(game,state,action){
 if(!action||typeof action!=='object')return state;
 if(Object.hasOwn(EXTRA,game))return applyExtra(state,action);
 if(game==='morpion'&&action.type==='move')return playMove(state,action.index,action.player);
 if(game==='connect4'&&action.type==='drop')return drop(state,action.col,action.player);
 if(game==='memory'&&action.type==='flip')return flip(state,action.index,action.player);
 if(game==='memory'&&action.type==='close')return closePair(state,action.player);
 if(game==='air'&&action.type==='paddle')return movePaddle(state,action.player,action.x,action.y);
 if(game==='air'&&action.type==='tick')return tickAir(state);
 return state;
}
export function shuffledDeck(pairs=6,random=Math.random){
 if(!Number.isInteger(pairs)||pairs<2||pairs>16)throw Error('Nombre de paires invalide');
 const a=range(pairs).flatMap(i=>[i,i]);for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
