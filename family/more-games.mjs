// New games use deterministic, turn-based rules for reliable local play.
export const MORE=Object.freeze({
 foosball:{label:'Baby-foot',max:2,hidden:true,rule:'Choisis une direction de tir ou une parade. Premier à 5 buts (3 en junior).'},
 pong:{label:'Ping-pong',max:2,rule:'Renvoie la balle dans une direction et choisis sa puissance. Gagne 11 points avec deux points d’écart.'},
 racing:{label:'Course automobile',max:4,rule:'Choisis ta vitesse et ta trajectoire à chaque étape. Évite les obstacles et franchis la ligne.'},
 golf:{label:'Mini-golf',max:4,rule:'Oriente le tir et règle sa force. Atteins les trous avec le moins de coups.'},
 dots:{label:'Petits carrés',max:4,rule:'Relie deux points voisins. Termine un carré pour gagner un point et rejouer.'},
 chess:{label:'Échecs',max:2,rule:'Déplace les pièces selon leurs règles. Protège ton roi et cherche le mat. En junior, moins de pièces.'},
 yams:{label:"Yam’s",max:4,rule:'Lance les cinq dés, garde ceux que tu souhaites, relance jusqu’à deux fois, puis choisis une combinaison à marquer.'}
});
const range=n=>Array.from({length:n},(_,i)=>i),cp=x=>JSON.parse(JSON.stringify(x));
const rnd=(s,n)=>{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return Math.floor(s.rng/4294967296*n)};
const next=s=>{s.turn=(s.turn+1)%s.players;return s};
const finish=(s,w)=>{s.finished=true;s.winners=w;return s};
const winners=(a,min=false)=>range(a.length).filter(i=>a[i]===(min?Math.min(...a):Math.max(...a)));
const same=(a,b)=>Object.keys(b).every(k=>a[k]===b[k]);
const junior=s=>s.variant==='junior';
const directions=[-1,0,1];
const choices=type=>directions.flatMap(aim=>[1,2,3].map(power=>({type,aim,power})));
const inside=(r,c,n=8)=>r>=0&&r<n&&c>=0&&c<n;
export function newMore(game,s){
 const j=junior(s);
 switch(game){
 case 'foosball':return {...s,target:j?3:5,phase:'shoot',shot:null,attacker:0};
 case 'pong':return {...s,target:j?5:11,ball:1,rally:0};
 case 'racing':return {...s,goal:j?24:60,positions:Array(s.players).fill(0),lanes:Array(s.players).fill(1),obstacles:range(j?8:20).map(i=>({at:3+i*3,lane:rnd(s,3)}))};
 case 'golf':return {...s,hole:0,holes:j?2:4,positions:range(s.players).map(()=>[0,2]),done:Array(s.players).fill(false),strokes:Array(s.players).fill(0),target:[j?5:8,2]};
 case 'dots':{const z=j?3:5;return {...s,size:z,h:Array((z+1)*z).fill(-1),v:Array(z*(z+1)).fill(-1),boxes:Array(z*z).fill(-1)}}
 case 'chess':{const b=Array(64).fill(0),back=[4,2,3,5,6,3,2,4];for(let c=0;c<8;c++){b[c]=-back[c];b[8+c]=-1;b[48+c]=1;b[56+c]=back[c]}if(j){for(const i of [1,2,3,5,6,57,58,59,61,62,8,10,13,15,48,50,53,55])b[i]=0}return {...s,board:b,castle:j?0:15,ep:-1,half:0,positions:{},check:false}}
 case 'yams':{const categories=j?['ones','twos','threes','chance','yams']:['ones','twos','threes','fours','fives','sixes','three','four','full','small','large','yams','chance'];return {...s,categories,sheets:range(s.players).map(()=>({})),dice:[0,0,0,0,0],held:[false,false,false,false,false],rolls:0}}
 }
 throw Error('Jeu inconnu');
}
function dotsLegal(s){return [...s.h.flatMap((x,index)=>x===-1?[{type:'edge',side:0,index}]:[]),...s.v.flatMap((x,index)=>x===-1?[{type:'edge',side:1,index}]:[])]}
function pseudo(s,from,attack=false){
 const b=s.board,p=Math.sign(b[from]),kind=Math.abs(b[from]),r=Math.floor(from/8),c=from%8,out=[];
 const add=(rr,cc)=>{if(!inside(rr,cc))return false;const i=rr*8+cc;if(Math.sign(b[i])!==p&&(attack||Math.abs(b[i])!==6))out.push(i);return b[i]===0};
 if(kind===1){const dr=-p;for(const dc of [-1,1])if(inside(r+dr,c+dc)){const i=(r+dr)*8+c+dc;if(attack||Math.sign(b[i])===-p&&Math.abs(b[i])!==6||!b[i]&&i===s.ep)out.push(i)}if(!attack&&inside(r+dr,c)&&!b[(r+dr)*8+c]){out.push((r+dr)*8+c);if(r===(p===1?6:1)&&!b[(r+2*dr)*8+c])out.push((r+2*dr)*8+c)}}
 if(kind===2)for(const [dr,dc] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])add(r+dr,c+dc);
 if(kind>=3){const dirs=[...(kind===3||kind===5||kind===6?[[1,1],[1,-1],[-1,1],[-1,-1]]:[]),...(kind===4||kind===5||kind===6?[[1,0],[-1,0],[0,1],[0,-1]]:[])];for(const [dr,dc] of dirs)for(let k=1;k<=(kind===6?1:7);k++)if(!add(r+dr*k,c+dc*k))break}
 return out
}
function attacked(s,index,by){return s.board.some((v,i)=>Math.sign(v)===by&&pseudo(s,i,true).includes(index))}
function inCheck(s,p){const i=s.board.indexOf(p*6);return i<0||attacked(s,i,-p)}
function chessMove(s,a){
 const b=s.board,v=b[a.from],p=Math.sign(v),kind=Math.abs(v),captured=b[a.to],oldEp=s.ep;s.ep=-1;
 b[a.from]=0;b[a.to]=v;
 if(kind===1&&a.to===oldEp&&!captured&&a.from%8!==a.to%8)b[a.to+8*p]=0;
 if(kind===1&&Math.abs(a.from-a.to)===16)s.ep=(a.from+a.to)/2;
 if(kind===1&&(a.to<8||a.to>=56))b[a.to]=p*(a.power||5);
 if(kind===6){s.castle&=p===1?12:3;if(Math.abs(a.to-a.from)===2){const rook=a.to>a.from?a.from+3:a.from-4;b[a.to>a.from?a.from+1:a.from-1]=b[rook];b[rook]=0}}
 for(const [idx,bit] of [[63,1],[56,2],[7,4],[0,8]])if(a.from===idx||a.to===idx)s.castle&=~bit;
 s.half=kind===1||captured?0:s.half+1;return s
}
function chessLegal(s){
 const p=s.turn===0?1:-1,out=[];
 for(let from=0;from<64;from++){if(Math.sign(s.board[from])!==p)continue;const kind=Math.abs(s.board[from]);
  for(const to of pseudo(s,from))for(const power of kind===1&&(to<8||to>=56)?[5,4,3,2]:[0]){const a={type:'move',from,to,...(power?{power}:{})};if(!inCheck(chessMove(cp(s),a),p))out.push(a)}
  if(kind===6&&from===(p===1?60:4)&&!inCheck(s,p)){
   for(const [dir,bit,rook] of [[1,p===1?1:4,from+3],[-1,p===1?2:8,from-4]]){if(!(s.castle&bit)||s.board[rook]!==p*4||s.board[from+dir]||s.board[from+2*dir]||dir===-1&&s.board[from-3])continue;if(attacked(s,from+dir,-p)||attacked(s,from+2*dir,-p))continue;out.push({type:'move',from,to:from+2*dir})}
  }
 }
 return out
}
const yamsScore=(dice,k)=>{const a=range(6).map(i=>dice.filter(v=>v===i+1).length),sum=dice.reduce((n,x)=>n+x,0),i=['ones','twos','threes','fours','fives','sixes'].indexOf(k);if(i>=0)return a[i]*(i+1);if(k==='chance')return sum;if(k==='three'||k==='four')return Math.max(...a)>=(k==='three'?3:4)?sum:0;if(k==='full')return a.includes(2)&&a.includes(3)?25:0;if(k==='small'||k==='large'){const str=a.map(x=>x?'1':'0').join('');return str.includes(k==='small'?'1111':'11111')?(k==='small'?30:40):0}return Math.max(...a)===5?50:0};
export function legalMore(s){
 if(s.finished)return [];
 switch(s.game){
 case 'foosball':return directions.map(aim=>({type:s.phase==='shoot'?'shoot':'defend',aim}));
 case 'pong':return choices('return');
 case 'racing':return choices('drive');
 case 'golf':return choices('putt');
 case 'dots':return dotsLegal(s);
 case 'chess':return chessLegal(s);
 case 'yams':return [...(s.rolls<3?[{type:'roll'}]:[]),...(s.rolls&&s.rolls<3?range(5).map(index=>({type:'hold',index})):[]),...(s.rolls?s.categories.filter(k=>!Object.hasOwn(s.sheets[s.turn],k)).map(key=>({type:'score',key})):[])];
 }return []
}
export function applyMore(old,a){
 if(!a||old.finished||a.player!==old.turn)return old;const m=legalMore(old).find(x=>same(a,x));if(!m)return old;
 const s=cp(old),p=s.turn,j=junior(s);s.message='';
 switch(s.game){
 case 'foosball':if(s.phase==='shoot'){s.shot=m.aim;s.phase='defend';return next(s)}if(m.aim!==s.shot){s.scores[s.attacker]++;s.message='But !';if(s.scores[s.attacker]>=s.target)return finish(s,[s.attacker])}else s.message='Arrêt !';s.phase='shoot';s.shot=null;s.attacker=p;return s;
 case 'pong':{const hit=Math.abs(s.ball-(m.aim+1))<=(j?1:0);if(!hit||!j&&m.power===3&&s.rally%5===4||s.rally>=12){s.scores[1-p]++;s.rally=0;s.ball=1;s.message='Point !'}else{s.ball=m.power===1?1:rnd(s,3);s.rally++;s.message='Renvoi réussi'}const max=Math.max(...s.scores);if(max>=s.target&&(j||Math.abs(s.scores[0]-s.scores[1])>=2)||max>=30)return finish(s,winners(s.scores));return next(s)}
 case 'racing':{const lane=Math.max(0,Math.min(2,s.lanes[p]+m.aim)),from=s.positions[p],to=from+m.power+(j?1:0),hit=s.obstacles.some(o=>o.lane===lane&&o.at>from&&o.at<=to);s.lanes[p]=lane;s.positions[p]=Math.min(s.goal,hit?from+1:to);s.message=hit?'Obstacle !':'En avant !';return s.positions[p]>=s.goal?finish(s,[p]):next(s)}
 case 'golf':{const pos=s.positions[p],t=s.target;pos[0]+=m.power;if(pos[0]>t[0])pos[0]=Math.max(0,2*t[0]-pos[0]);pos[1]=Math.max(0,Math.min(4,pos[1]+m.aim));s.scores[p]++;s.strokes[p]++;if(pos[0]===t[0]&&pos[1]===t[1]||j&&Math.abs(pos[0]-t[0])+Math.abs(pos[1]-t[1])<=1||s.strokes[p]>=12){s.done[p]=true;s.message='Trou terminé !'}if(s.done.every(Boolean)){s.hole++;if(s.hole===s.holes)return finish(s,winners(s.scores,true));s.done.fill(false);s.strokes.fill(0);s.positions=range(s.players).map(()=>[0,2]);s.target=[j?5:8,1+rnd(s,3)]}do{next(s)}while(s.done[s.turn]);return s}
 case 'dots':{const z=s.size;(m.side?s.v:s.h)[m.index]=p;let points=0;for(let r=0;r<z;r++)for(let c=0;c<z;c++){const i=r*z+c;if(s.boxes[i]===-1&&[s.h[i],s.h[i+z],s.v[r*(z+1)+c],s.v[r*(z+1)+c+1]].every(x=>x!==-1)){s.boxes[i]=p;points++}}s.scores[p]+=points;if(s.boxes.every(x=>x!==-1))return finish(s,winners(s.scores));return points?s:next(s)}
 case 'chess':{chessMove(s,m);next(s);const k=s.board.join(',')+':'+s.turn+':'+s.castle+':'+s.ep;s.positions[k]=(s.positions[k]||0)+1;s.check=inCheck(s,s.turn===0?1:-1);if(!chessLegal(s).length)return finish(s,s.check?[p]:[0,1]);if(s.half>=100||s.positions[k]>=3||s.board.filter(x=>x&&Math.abs(x)!==6).length===0)return finish(s,[0,1]);return s}
 case 'yams':if(m.type==='hold'){s.held[m.index]=!s.held[m.index];return s}if(m.type==='roll'){s.dice=s.dice.map((x,i)=>s.held[i]?x:1+rnd(s,6));s.rolls++;return s}
  {const score=yamsScore(s.dice,m.key);s.sheets[p][m.key]=score;s.scores[p]+=score;if(!j&&['ones','twos','threes','fours','fives','sixes'].every(k=>Object.hasOwn(s.sheets[p],k))&&!Object.hasOwn(s.sheets[p],'bonus')){const sum=['ones','twos','threes','fours','fives','sixes'].reduce((n,k)=>n+s.sheets[p][k],0);s.sheets[p].bonus=sum>=63?35:0;s.scores[p]+=s.sheets[p].bonus}if(s.sheets.every(sh=>s.categories.every(k=>Object.hasOwn(sh,k))))return finish(s,winners(s.scores));s.rolls=0;s.held.fill(false);s.dice.fill(0);return next(s)}
 }
 return old
}
export function botMore(s){
 const a=legalMore(s);if(!a.length)return null;let m=a[0];
 if(s.game==='yams')m=s.rolls<3?a.find(x=>x.type==='roll')||m:a.filter(x=>x.type==='score').sort((x,y)=>yamsScore(s.dice,y.key)-yamsScore(s.dice,x.key))[0]||m;
 if(s.game==='golf')m=a.find(x=>x.aim===Math.sign(s.target[1]-s.positions[s.turn][1])&&x.power===Math.max(1,Math.min(3,s.target[0]-s.positions[s.turn][0])))||m;
 if(s.game==='racing')m=a.find(x=>x.aim===0&&x.power===3)||m;
 if(s.game==='pong')m=a.find(x=>x.aim===s.ball-1&&x.power===2)||m;
 if(s.game==='chess')m=a.find(x=>s.board[x.to]!==0)||m;
 return {...m,player:s.turn}
}
