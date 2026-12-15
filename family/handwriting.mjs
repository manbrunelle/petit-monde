// Simplified handwritten models, not a certified handwriting assessment.
// Coordinates in a 300 × 160 drawing surface; each stroke has its own direction.
const line=(label,strokes)=>({label,strokes});
export const GUIDED=[
 line('Boucles ascendantes',[[[20,120],[45,120],[60,95],[60,55],[48,40],[38,55],[48,95],[80,120],[105,120],[120,95],[120,55],[108,40],[98,55],[108,95],[140,120],[165,120],[180,95],[180,55],[168,40],[158,55],[168,95],[200,120],[250,120]]]),
 line('Vagues',[[[20,100],[45,70],[70,55],[95,70],[120,100],[145,130],[170,145],[195,130],[220,100],[245,70],[280,55]]]),
 line('Ronds',[[[105,65],[85,48],[55,52],[35,80],[40,110],[65,125],[95,115],[110,90],[105,65]],[[205,65],[185,48],[155,52],[135,80],[140,110],[165,125],[195,115],[210,90],[205,65]]]),
 line('Lettre l · boucle cursive',[[[35,120],[65,90],[90,30],[110,20],[120,37],[105,70],[80,110],[90,125],[120,128],[155,110]]]),
 line('Lettre e · boucle cursive',[[[35,120],[65,98],[85,77],[83,59],[68,54],[55,70],[61,95],[80,119],[105,125],[130,110]]]),
 line('Lettre i · geste cursif',[[[35,120],[65,80],[65,120],[85,128],[110,115]],[[65,48],[66,48]]]),
 line('Lettre u · geste cursif',[[[35,120],[60,75],[60,110],[75,125],[95,105],[100,75],[100,116],[120,128],[150,115]]]),
 line('Lettre o · geste cursif',[[[95,73],[75,55],[50,65],[40,95],[52,120],[80,125],[100,100],[95,73],[109,65],[132,72]]]),
 line('Lettre a · geste cursif',[[[95,73],[75,55],[50,65],[40,95],[52,120],[80,125],[100,100],[95,73],[95,116],[115,128],[145,115]]]),
 line('Lettre m · geste cursif',[[[30,120],[55,75],[55,120],[55,84],[75,65],[95,80],[95,120],[95,84],[115,65],[135,80],[135,120],[160,128],[185,115]]]),
 line('Chiffre 1',[[[100,65],[145,25],[145,135]]]),
 line('Chiffre 2',[[[95,55],[115,30],[150,25],[175,43],[175,65],[155,85],[95,135],[180,135]]]),
 line('Chiffre 3',[[[95,35],[160,35],[180,53],[166,75],[135,80],[172,90],[185,110],[165,135],[100,135]]])
];
export function traceGuide(canvas,model){
 const c=canvas.getContext('2d');c.clearRect(0,0,300,160);
 for(const y of [45,80,120]){c.strokeStyle='#e2e8e4';c.lineWidth=1;c.beginPath();c.moveTo(0,y);c.lineTo(300,y);c.stroke()}
 c.lineWidth=6;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#a5bab4';c.setLineDash([5,6]);
 for(const stroke of model.strokes){c.beginPath();stroke.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 c.setLineDash([]);
 for(const stroke of model.strokes){const [x,y]=stroke[0];c.fillStyle='#387658';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();if(stroke.length>1){const [a,b]=stroke[1],angle=Math.atan2(b-y,a-x),ex=x+Math.cos(angle)*14,ey=y+Math.sin(angle)*14;c.strokeStyle='#387658';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.lineTo(ex-6*Math.cos(angle-.6),ey-6*Math.sin(angle-.6));c.moveTo(ex,ey);c.lineTo(ex-6*Math.cos(angle+.6),ey-6*Math.sin(angle+.6));c.stroke()}}
 c.strokeStyle='#216655';c.lineWidth=4
}
