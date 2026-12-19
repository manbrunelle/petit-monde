export const ROUTE_SCENERY=Object.freeze([
 {name:'Le village',slot:'lab.heading.geography',color:'#b9d1ad'},
 {name:'La forêt',slot:'lab.option.geography.0.1',color:'#a7c7a1'},
 {name:'La montagne',slot:'lab.option.geography.0.2',color:'#cac7ac'},
 {name:'La plaine',slot:'lab.option.geography.1.2',color:'#9ab686'},
 {name:'Le littoral',slot:'lab.option.geography.0.0',color:'#92bcc7'},
 {name:'La ville',slot:'atlas.10-geographie.ville',color:'#d7b486'}
].map(Object.freeze));
export const directions=[
 ['up','↑','Haut',0,-1],['left','←','Gauche',-1,0],
 ['right','→','Droite',1,0],['down','↓','Bas',0,1]
];

// Grow a spanning tree from the entrance. Every passage works in both directions.
export function carve(level,seed){
 const cols=5+level*2,rows=3+level,start=(rows-1)*cols,goal=cols-1;
 const cells=Array.from({length:cols*rows},()=>({})),seen=new Set([start]),edges=[];
 function expand(i){
  for(const [key,,,dx,dy] of directions){
   const x=i%cols+dx,y=Math.floor(i/cols)+dy;
   if(x>=0&&x<cols&&y>=0&&y<rows)edges.push([i,key,y*cols+x]);
  }
 }
 expand(start);
 const opposite={up:'down',down:'up',left:'right',right:'left'};
 while(edges.length){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  // Prefer newer frontiers on larger boards to carve longer corridors.
  const span=level<3?edges.length:Math.min(10,edges.length);
  const [[from,key,to]]=edges.splice(edges.length-span+Math.floor(seed/4294967296*span),1);
  if(seen.has(to))continue;
  cells[from][key]=to;
  cells[to][opposite[key]]=from;
  seen.add(to);
  expand(to);
 }
 // Distances from the school let us detect wrong turns without showing a hint.
 const distances=Array(cells.length).fill(Infinity),queue=[goal];
 distances[goal]=0;
 for(const i of queue)for(const next of Object.values(cells[i])){
  if(distances[next]!==Infinity)continue;
  distances[next]=distances[i]+1;
  queue.push(next);
 }
 return {cols,rows,start,goal,cells,level,distances,minimum:distances[start]};
}

// Curated layouts with 6, 11, 18, 25, 34 and 45 steps respectively and increasing forks.
export const seeds=[
 [7919, 15838, 23757, 31676, 39595, 47514, 63352, 79190, 110866, 142542, 285084, 356355, 364274, 372193, 395950],
 [55433, 71271, 95028, 102947, 197975, 229651, 269246, 285084, 395950, 593925, 609763, 673115, 728548, 760224, 776062],
 [134623, 5369082, 9970021, 10872787, 11728039, 11815148, 16083489, 17390124, 18522541, 18585893, 19797500, 20114260, 23891623, 25910968, 28991459],
 [31676,39595,87109,95028,300922,340517,554330,578087,688953,839414,879009,918604,1053227,1124498,1132417],
 [530573,1021551,1100741,1195769,1211607,1346230,1662990,1734261,2058940,2074778,2518242,2708298,2811245,3017139,3183438],
 [459302,681034,1338311,1377906,2811245,3230952,3595226,3698173,4434640,4474235,4624696,4798914,4981051,5733356,6834097]
];
export const MAX_MAZE_LEVEL=seeds.length-1;
// A full deck per landscape, reset only after fifteen different games.
const decks=seeds.map(()=>({remaining:[],last:null}));
export function newMaze(level){
 const deck=decks[level];
 if(!deck.remaining.length){
  deck.remaining=[...seeds[level]];
  for(let i=deck.remaining.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [deck.remaining[i],deck.remaining[j]]=[deck.remaining[j],deck.remaining[i]];
  }
  if(deck.remaining.at(-1)===deck.last)deck.remaining.unshift(deck.remaining.pop());
 }
 const seed=deck.last=deck.remaining.pop();
 const maze=carve(level,seed);
 return {...maze,seed,position:maze.start,moves:0};
}

export function mountRoute(root,{maze,graphics,move,valid}){
 const {cols,rows,goal,cells,level}=maze,theme=ROUTE_SCENERY[level];
 function add(parent,tag,cls,label=''){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=label;parent.append(node);return node;
 }
 root.className='route-workspace';
 root.dataset.routeLandscape=theme.name;
 const board=add(root,'div','route-board');
 board.style.aspectRatio=cols+'/'+rows;
 board.style.backgroundColor=theme.color;
 board.setAttribute('aria-label','Labyrinthe vers l’école');
 graphics.attach(add(board,'div','route-backdrop'),theme.slot);
 const layer=add(board,'div','maze-paths');
 layer.style.gridTemplateColumns='repeat('+cols+',1fr)';
 layer.style.gridTemplateRows='repeat('+rows+',1fr)';
 for(const [i,links] of cells.entries()){
  const cell=add(layer,'div','maze-cell');
  for(const key of Object.keys(links))add(cell,'span','maze-link '+key);
  if(i===goal)add(cell,'span','maze-goal','🏫');
 }
 const explorer=add(layer,'span','route-explorer','👦');
 explorer.setAttribute('role','img');explorer.setAttribute('aria-label','Arthur');
 explorer.style.width=100/cols+'%';
 explorer.style.height=100/rows+'%';
 graphics.attach(explorer,'village.avatar.older').then(ok=>{
  if(ok&&explorer.isConnected)explorer.classList.add('sprite-ready');
 });
 const controls=add(root,'div','route-controls');
 add(controls,'strong','maze-name',theme.name);
 const pad=add(controls,'div','maze-pad');
 for(const [key,arrow,label] of directions){
  const button=add(pad,'button','maze-arrow '+key,arrow);
  button.type='button';button.dataset.direction=key;
  button.setAttribute('aria-label',label);
  button.onclick=()=>{if(valid())move(key)};
 }
 function refresh({position,moves}){
  board.dataset.position=position;
  board.dataset.moves=moves;

  explorer.style.left=(position%cols+.5)*100/cols+'%';
  explorer.style.top=(Math.floor(position/cols)+.5)*100/rows+'%';
  if(position===goal){
   pad.hidden=true;
   add(controls,'strong','maze-win','Bravo, tu es à l’école !');
  }
 }
 refresh(maze);
 return {controls,refresh,close(){

  for(const b of controls.querySelectorAll('button'))b.onclick=null;
 }};
}
