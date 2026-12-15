// Local manipulatives; lesson interactions do not themselves award an autonomous answer.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function newLab(v){
 if(!v||!['add','remove','dots','tens'].includes(v.kind))throw Error('Manipulation indisponible');
 if(v.kind==='tens')return {kind:v.kind,target:v.t*10+v.u,moved:0,limit:v.t*10+v.u};
 return {kind:v.kind,target:v.kind==='add'?v.a+v.b:v.kind==='remove'?v.a-v.b:v.a,moved:0,limit:v.kind==='add'?v.b:v.kind==='remove'?v.b:v.a,base:v.a};
}
export function moveLab(s,delta=1){if(![1,-1].includes(delta))throw Error('Geste invalide');return {...s,moved:clamp(s.moved+delta,0,s.limit)}}
export function labValue(s){return s.kind==='add'?s.base+s.moved:s.kind==='remove'?s.base-s.moved:s.moved}
export function mountLab(root,v,graphics=null){
 let s=newLab(v);const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 function render(){
  root.replaceChildren();el('h3','À toi de manipuler !');el('p',s.kind==='add'?'Déplace les dinosaures vers le premier groupe.':s.kind==='remove'?'Retire un dinosaure à la fois.':s.kind==='tens'?'Ajoute les unités. Dès que tu en as dix, elles forment une dizaine.':'Compte les dinosaures un par un.');
  const art=el('div');art.className='school-visual';const count=labValue(s);
  if(s.kind==='tens'){for(let i=0;i<Math.floor(count/10);i++){const bar=el('div',undefined,art);bar.className='ten-bar lesson-moved';for(let j=0;j<10;j++)el('span','■',bar)}for(let i=0;i<count%10;i++)el('span','🟩',art)}
  else for(let i=0;i<count;i++){const item=el('span','🦖',art);if(i===count-1)item.className='lesson-moved'}
  const out=el('p','Nombre actuel : '+count);out.setAttribute('aria-live','polite');
  const controls=el('div');controls.className='row';for(const [label,delta] of [[s.kind==='remove'?'Retirer un dinosaure':'Ajouter un élément',1],['Revenir en arrière',-1]]){const b=el('button',label,controls);b.type='button';b.disabled=delta===1?s.moved>=s.limit:s.moved===0;b.onclick=()=>{s=moveLab(s,delta);render()}}
  if(s.kind==='tens'&&s.moved>0&&count%10===0&&graphics){const motion=el('div');graphics.attachAnimation(motion,'animation.02-ecole.regroupement-dizaine',{once:true})}if(s.moved===s.limit)el('p','Tu as terminé la manipulation. Observe le résultat : '+s.target+'.');
 }
 render()
}
