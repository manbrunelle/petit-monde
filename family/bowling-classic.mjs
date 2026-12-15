// Versioned ten-pin scoring. The previous simplified rules remain readable.
export function bowlingScore(frames){
 let total=0;const score=[];
 for(let i=0;i<frames.length;i++){
  const f=frames[i];let value=null;
  if(i===9){if(f.length>=2&&(f[0]===10||f[0]+f[1]===10?f.length===3:true))value=f.reduce((a,b)=>a+b,0)}
  else if(f[0]===10){const next=frames.slice(i+1).flat().slice(0,2);if(next.length===2)value=10+next[0]+next[1]}
  else if(f.length===2){if(f[0]+f[1]===10){const next=frames.slice(i+1).flat()[0];if(next!==undefined)value=10+next}else value=f[0]+f[1]}
  score.push(value);if(value!==null)total+=value;
 }return {total,score}
}
export function newBowlingClassic(s){return {...s,round:0,rounds:10,pins:10,ball:0,frames:Array.from({length:s.players},()=>Array.from({length:10},()=>[]))}}
export function bowlClassic(s,hit){
 const p=s.turn,f=s.frames[p][s.round];if(!Number.isInteger(hit)||hit<0||hit>s.pins)throw Error('Lancer invalide');
 f.push(hit);s.ball=f.length;s.pins-=hit;s.message=hit+' quilles !';
 let done=false;
 if(s.round<9){done=f[0]===10||f.length===2}
 else if(f.length===1){if(f[0]===10)s.pins=10}
 else if(f.length===2){if(f[0]===10||f[0]+f[1]===10){if(f[0]!==10||f[1]===10)s.pins=10}else done=true}
 else done=true;
 s.scores=s.frames.map(frames=>bowlingScore(frames).total);
 if(done){s.pins=10;s.ball=0;s.turn=(p+1)%s.players;if(s.turn===0)s.round++;if(s.round===10){s.finished=true;const m=Math.max(...s.scores);s.winners=s.scores.flatMap((v,i)=>v===m?[i]:[])}}
 return s
}
