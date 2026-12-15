import {newBowlingClassic,bowlClassic} from './bowling-classic.mjs';
import {MORE,newMore,legalMore,applyMore,botMore} from './more-games.mjs';
// Original family variants. Deterministic state for validated replay; no real-money mechanics.
export const ORIGINAL_EXTRA=Object.freeze({
 horses:{label:'Petits chevaux',max:4,rule:'Lance le dé, avance un cheval. Un 6 permet de sortir et de rejouer. Ramène tous tes chevaux à la maison.'},
 goose:{label:"Jeu de l’oie",max:4,rule:'Lance le dé et avance. Les oies donnent un bonus, les obstacles font reculer. Arrive exactement à la dernière case.'},
 domino:{label:'Dominos',max:4,hidden:true,rule:'Pose un domino dont un côté correspond à une extrémité. Pioche si nécessaire. Vide ta main.'},
 pigs:{label:'Les petits cochons',max:4,rule:'Lance les deux cochons pour gagner des points. Tu peux conserver tes points ou risquer de perdre les points de ce tour.'},
 naval:{label:'Bataille navale',max:2,hidden:true,rule:'Choisis une case de la grille adverse. Trouve tous les bateaux cachés avant ton adversaire.'},
 cards:{label:'Cartes couleurs et chiffres',max:4,hidden:true,rule:'Pose une carte de même couleur ou de même chiffre, ou pioche. Le premier sans cartes gagne.'},
 observe:{label:'Œil de lynx',max:4,rule:'Trouve le symbole identique sur les deux cartes. Une bonne réponse rapporte un point.'},
 guess:{label:'Devine le personnage',max:2,hidden:true,rule:'Pose une question sur un attribut, élimine les possibilités puis devine le personnage mystère.'},
 draughts:{label:'Dames',max:2,rule:'Avance en diagonale, capture les pions adverses. Les prises sont obligatoires. Un pion arrivé au bout devient une dame.'},
 bowling:{label:'Bowling',max:4,rule:'Choisis la direction et la force du lancer. Fais tomber le plus de quilles en deux lancers par manche.'}
});
export const EXTRA=Object.freeze({...ORIGINAL_EXTRA,...MORE});
const range=n=>Array.from({length:n},(_,i)=>i);
const clone=x=>JSON.parse(JSON.stringify(x));
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const next=s=>{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng};
const random=(s,n)=>Math.floor(next(s)/4294967296*n);
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=random(s,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function end(s,winners){s.finished=true;s.winners=winners;return s}
function turn(s){s.turn=(s.turn+1)%s.players;return s}
function highest(scores){const m=Math.max(...scores);return range(scores.length).filter(i=>scores[i]===m)}
function lowest(scores){const m=Math.min(...scores);return range(scores.length).filter(i=>scores[i]===m)}
export function extraOptions(game,o={}){
 if(!Object.hasOwn(EXTRA,game))throw Error('Jeu inconnu');
 const players=o.players??2,variant=o.variant??'classic',seed=o.seed??1,solo=o.solo??false;
 if(!int(players,2,EXTRA[game].max)||!['junior','classic'].includes(variant)||!int(seed,0,4294967295)||typeof solo!=='boolean'||solo&&players!==2)throw Error('Options invalides');
 if(o.rulesVersion!==undefined&&(game!=='bowling'||variant!=='classic'||o.rulesVersion!==2))throw Error('Version de règles invalide');
 return {players,variant,seed,solo,...(o.rulesVersion===2?{rulesVersion:2}:{})};
}
const junior=s=>s.variant==='junior';
const people=range(16).map(i=>({id:i,hat:!!(i&1),glasses:!!(i&2),smile:!!(i&4),animal:!!(i&8)}));
export const PEOPLE=Object.freeze(people.map(Object.freeze));
export function newExtra(game,o){
 const options=extraOptions(game,o),s={game,...options,rng:options.seed,turn:0,finished:false,winners:[],message:'',scores:range(options.players).map(()=>0)};
 if(Object.hasOwn(MORE,game))return newMore(game,s);
 const j=junior(s);
 switch(game){
 case 'horses':return {...s,goal:j?12:24,horses:range(s.players).map(()=>Array(j?1:2).fill(-1)),die:0};
 case 'goose':return {...s,goal:j?20:63,positions:Array(s.players).fill(0),die:0};
 case 'pigs':return {...s,target:j?15:50,pot:0,last:[]};
 case 'domino':{const max=j?3:6,deck=shuffle(s,range(max+1).flatMap(a=>range(max+1).filter(b=>b>=a).map(b=>[a,b]))),hands=range(s.players).map(()=>deck.splice(0,j?2:5));return {...s,hands,pile:deck,chain:[],passes:0}}
 case 'naval':{const size=j?4:6,fleets=range(2).map(()=>shuffle(s,range(size*size)).slice(0,j?3:6));return {...s,size,fleets,shots:[[],[]]}}
 case 'cards':{const colors=j?3:4,values=j?4:7,deck=shuffle(s,range(colors).flatMap(c=>range(values).flatMap(v=>[{c,v},{c,v}]))),hands=range(s.players).map(()=>deck.splice(0,j?3:5));return {...s,hands,pile:deck,discard:[deck.pop()]}}
 case 'observe':return newPair({...s,target:j?3:7});
 case 'guess':return {...s,targets:range(2).map(()=>random(s,j?8:16)),candidates:range(2).map(()=>range(j?8:16)),asked:[[],[]],answers:[[],[]]};
 case 'draughts':{const size=j?6:8,board=range(size*size).map(i=>{const r=Math.floor(i/size),c=i%size;return (r+c)%2===0?0:r<(j?2:3)?-1:r>=size-(j?2:3)?1:0});return {...s,size,board,forced:null,quiet:0}}
 case 'bowling':if(s.rulesVersion===2)return newBowlingClassic(s);return {...s,round:0,rounds:j?3:5,pins:10,ball:0};
 default:throw Error('Jeu inconnu');
 }
}
function newPair(s){const n=junior(s)?3:5,a=shuffle(s,range(16)).slice(0,n),common=a[random(s,n)],b=shuffle(s,[common,...shuffle(s,range(16).filter(i=>!a.includes(i))).slice(0,n-1)]);return {...s,a,b}}
function horseMoves(s){return s.horses[s.turn].flatMap((p,i)=>p===s.goal||p<0&&s.die!==6&& !junior(s)||p>=0&&p+s.die>s.goal?[]:[i])}
function dominoMoves(s){return s.hands[s.turn].flatMap((d,i)=>!s.chain.length?[{type:'place',index:i,side:1}]:[0,1].filter(side=>d.includes(side?s.chain.at(-1)[1]:s.chain[0][0])).map(side=>({type:'place',index:i,side})))}
function cardMoves(s){const top=s.discard.at(-1);return s.hands[s.turn].flatMap((d,i)=>d.c===top.c||d.v===top.v?[{type:'place',index:i}]:[])}
function movesD(s){
 const b=s.board,z=s.size,p=s.turn===0?1:-1,cap=[],simple=[];
 for(let i=0;i<b.length;i++){if(Math.sign(b[i])!==p||s.forced!==null&&i!==s.forced)continue;const r=Math.floor(i/z),c=i%z;
  for(const dr of [-1,1])for(const dc of [-1,1]){const rr=r+dr,cc=c+dc;if(!int(rr,0,z-1)||!int(cc,0,z-1))continue;const mid=rr*z+cc;
   if(!b[mid]&&s.forced===null&&(Math.abs(b[i])===2||dr===-p))simple.push({type:'move',from:i,to:mid});
   const r2=rr+dr,c2=cc+dc;if(Math.sign(b[mid])===-p&&int(r2,0,z-1)&&int(c2,0,z-1)&&!b[r2*z+c2])cap.push({type:'move',from:i,to:r2*z+c2});
  }
 }
 return cap.length?cap:s.forced===null?simple:[];
}
export function legalExtra(s){
 if(s.finished)return [];
 if(Object.hasOwn(MORE,s.game))return legalMore(s);
 switch(s.game){
 case 'horses':return s.die?horseMoves(s).map(index=>({type:'move',index})):[{type:'roll'}];
 case 'goose':return [{type:'roll'}];
 case 'pigs':return [{type:'roll'},...(s.pot?[{type:'bank'}]:[])];
 case 'domino':{const a=dominoMoves(s);return a.length?a:[{type:s.pile.length?'draw':'pass'}]}
 case 'naval':return range(s.size*s.size).filter(i=>!s.shots[s.turn].includes(i)).map(index=>({type:'shot',index}));
 case 'cards':{const a=cardMoves(s);return a.length?a:[{type:'draw'}]}
 case 'observe':return s.a.map(index=>({type:'find',index}));
 case 'guess':return [...['hat','glasses','smile',...(!junior(s)?['animal']:[])].filter(k=>!s.asked[s.turn].includes(k)).map(key=>({type:'ask',key})),...s.candidates[s.turn].map(index=>({type:'guess',index}))];
 case 'draughts':return movesD(s);
 case 'bowling':return [-1,0,1].flatMap(aim=>[1,2,3].map(power=>({type:'bowl',aim,power})));
 }
 return [];
}
function actionMatches(a,b){return Object.keys(b).every(k=>a[k]===b[k])}
export function applyExtra(old,a){
 if(Object.hasOwn(MORE,old.game))return applyMore(old,a);
 if(!a||old.finished||a.player!==old.turn)return old;
 const move=legalExtra(old).find(x=>actionMatches(a,x));if(!move)return old;
 const s=clone(old),p=s.turn,j=junior(s);s.message='';
 switch(s.game){
 case 'horses':if(move.type==='roll'){s.die=1+random(s,6);s.message='Dé : '+s.die;if(!horseMoves(s).length){s.die=0;turn(s)}return s}
  {const i=move.index,v=s.horses[p][i];s.horses[p][i]=v<0?0:v+s.die;const roll=s.die;s.die=0;if(s.horses[p].every(x=>x===s.goal))return end(s,[p]);return roll===6?s:turn(s)}
 case 'goose':{const d=1+random(s,6),goal=s.goal;let v=s.positions[p]+d;if(v>goal)v=2*goal-v;if(v!==goal&&v%9===0)v=Math.min(goal,v+d);if(v===6||v===19||v===42)v=Math.max(0,v-3);s.positions[p]=v;s.die=d;s.message='Dé : '+d;return v===goal?end(s,[p]):turn(s)}
 case 'pigs':if(move.type==='bank'){s.scores[p]+=s.pot;s.pot=0;return s.scores[p]>=s.target?end(s,[p]):turn(s)}
  {const a=random(s,6),b=random(s,6);s.last=[a,b];if(a===0&&b!==0||b===0&&a!==0){s.pot=0;s.message='Oups, fin du tour';return turn(s)}s.pot+=a===b?(a===0?1:2*a):a+b;return s}
 case 'domino':if(move.type==='draw'){s.hands[p].push(s.pile.pop());return s}
  if(move.type==='pass'){s.passes++;return s.passes===s.players?end(s,lowest(s.hands.map(h=>h.reduce((n,d)=>n+d[0]+d[1],0)))):turn(s)}
  {let d=s.hands[p].splice(move.index,1)[0];if(!s.chain.length)s.chain.push(d);else if(move.side){if(d[0]!==s.chain.at(-1)[1])d.reverse();s.chain.push(d)}else{if(d[1]!==s.chain[0][0])d.reverse();s.chain.unshift(d)}s.passes=0;return !s.hands[p].length?end(s,[p]):turn(s)}
 case 'naval':s.shots[p].push(move.index);if(s.fleets[1-p].includes(move.index)){s.scores[p]++;s.message='Touché !';if(s.scores[p]===s.fleets[1-p].length)return end(s,[p])}else s.message='À l’eau !';return turn(s);
 case 'cards':if(move.type==='draw'){if(!s.pile.length&&s.discard.length>1){const top=s.discard.pop();s.pile=shuffle(s,s.discard);s.discard=[top]}if(s.pile.length)s.hands[p].push(s.pile.pop());return turn(s)}s.discard.push(s.hands[p].splice(move.index,1)[0]);return s.hands[p].length?turn(s):end(s,[p]);
 case 'observe':if(s.b.includes(move.index)){s.scores[p]++;s.message='Bien vu !';if(s.scores[p]>=s.target)return end(s,[p]);const nextPair=newPair(s);s.a=nextPair.a;s.b=nextPair.b}else s.message='Essaie au prochain tour';return turn(s);
 case 'guess':if(move.type==='ask'){const yes=people[s.targets[1-p]][move.key];s.asked[p].push(move.key);s.answers[p].push({key:move.key,yes});s.candidates[p]=s.candidates[p].filter(i=>people[i][move.key]===yes);s.message=yes?'Oui':'Non';return turn(s)}if(move.index===s.targets[1-p])return end(s,[p]);s.candidates[p]=s.candidates[p].filter(i=>i!==move.index);s.message='Ce n’est pas ce personnage';return turn(s);
 case 'draughts':{const v=s.board[move.from],z=s.size,cap=Math.abs(Math.floor(move.from/z)-Math.floor(move.to/z))===2;s.board[move.from]=0;s.board[move.to]=v;if(cap)s.board[(move.from+move.to)/2]=0;const r=Math.floor(move.to/z),promote=Math.abs(v)===1&&(v>0?r===0:r===z-1);if(promote)s.board[move.to]=v*2;s.quiet=cap||promote?0:s.quiet+1;if(cap){s.forced=move.to;if(movesD(s).length)return s}s.forced=null;turn(s);if(!movesD(s).length)return end(s,[p]);if(s.quiet>=80)return end(s,[0,1]);return s}
 case 'bowling':{const target=move.aim===0?move.power===2?10:7:move.power===2?6:4,hit=Math.min(s.pins,Math.max(0,target-(j?0:random(s,3))));if(s.rulesVersion===2)return bowlClassic(s,hit);s.scores[p]+=hit;s.pins-=hit;s.ball++;s.message=hit+' quilles !';if(!s.pins||s.ball===2){s.pins=10;s.ball=0;turn(s);if(s.turn===0)s.round++;if(s.round===s.rounds)return end(s,highest(s.scores))}return s}
 }
 return old;
}
export function botExtra(s){
 if(Object.hasOwn(MORE,s.game))return botMore(s);
 const legal=legalExtra(s);if(!legal.length)return null;
 let a=legal[0];if(s.game==='pigs'&&s.pot>=7)a=legal.find(x=>x.type==='bank')||a;
 if(s.game==='observe')a=legal.find(x=>s.b.includes(x.index))||a;
 if(s.game==='guess'&&s.candidates[s.turn].length===1)a=legal.find(x=>x.type==='guess')||a;
 if(s.game==='bowling')a=legal.find(x=>x.aim===0&&x.power===2)||a;
 return {...a,player:s.turn};
}
