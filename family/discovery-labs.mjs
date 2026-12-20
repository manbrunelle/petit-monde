import {validateFleetProfile} from './fleet-models.mjs';
import {validateDriveProgress,validateGarageProfile,newGarageProfile} from './garage.mjs';
import {MAX_FOSSIL_LEVEL} from './fossil-game.mjs';
import {MAX_MAZE_LEVEL} from './route-trace.mjs';
import {graphicsSession} from './graphics-binding.mjs';
import {mountTask} from './tactile-labs.mjs';
// Guided activities for children; no hazardous real-world instructions.
export const LABS={
 fossils:{title:'Fouilles de fossiles',steps:[['Choisis le pinceau pour dégager doucement le fossile.',['Pinceau','Marteau lourd','Eau'],0],['Repère la forme de l’empreinte.',['Une feuille','Un pied de dinosaure','Une roue'],1],['Où ranger le fossile découvert ?',['Dans une vitrine du musée','Dans la poubelle','Dans la mer'],0]],icon:'🦴'},
 mechanic:{title:'Atelier mécanique',steps:[['Le véhicule miniature a une roue manquante. Que faut-il ajouter ?',['Un volant','Une roue','Un phare'],1],['Quel élément éclaire la route ?',['Le siège','Le coffre','Le phare'],2],['Qui doit réparer une vraie voiture ?',['Un adulte qualifié','Un enfant seul','Un animal'],0]],icon:'🔧'},
 space:{title:'Mission espace',steps:[['Quel astre éclaire la Terre ?',['Le Soleil','La Lune','Mars'],0],['Autour de quel astre tourne la Terre ?',['La Lune','Le Soleil','Jupiter'],1],['Que voit-on souvent dans le ciel nocturne ?',['Des poissons','Des arbres','Des étoiles'],2]],icon:'🚀'},
 body:{title:'Mon corps',steps:[['Avec quoi entendons-nous ?',['Les oreilles','Les yeux','Les pieds'],0],['Quel organe fait circuler le sang en le pompant ?',['Le nez','Le cœur','La main'],1],['Que fait-on avant de manger ?',['On lave ses mains','On met ses chaussures','On ferme les yeux'],0]],icon:'🫀'},
 geography:{title:'Explorateur des paysages',steps:[['Où trouve-t-on de l’eau salée ?',['Dans la mer','Dans une forêt','Dans une montagne'],0],['Quel paysage a de hauts sommets ?',['La plage','La montagne','La plaine'],1],['Sur une carte, à quoi sert une légende ?',['À expliquer les symboles','À compter les étoiles','À faire du bruit'],0]],icon:'🌍'},
 experiments:{title:'Laboratoire virtuel',steps:[['Dans notre expérience virtuelle, un glaçon se réchauffe. Que devient-il ?',['De l’eau liquide','Du sable','Un cube en bois'],0],['Quel matériau laisse généralement passer la lumière ?',['Une planche','Une vitre transparente','Un mur'],1],['Quel objet peut flotter dans l’eau ?',['Un bouchon de liège','Une pièce métallique','Un caillou'],0]],icon:'🔬'}
};
const maxLevel=id=>id==='geography'?MAX_MAZE_LEVEL:id==='fossils'?MAX_FOSSIL_LEVEL:2;
export function newLabProgress(){return {schema:1,done:[]}}
export function validateLabProgress(s){if(s?.schema!==1||!Array.isArray(s.done)||new Set(s.done).size!==s.done.length||s.done.some(k=>!Object.hasOwn(LABS,k)))throw Error('Atelier invalide');if(s.tactile!==undefined&&(!Array.isArray(s.tactile)||new Set(s.tactile).size!==s.tactile.length||s.tactile.some(k=>!Object.hasOwn(LABS,k))))throw Error('Atelier tactile invalide');if(s.adaptive!==undefined){if(!s.adaptive||typeof s.adaptive!=='object'||Array.isArray(s.adaptive))throw Error('Progression adaptative invalide');for(const [profile,entries] of Object.entries(s.adaptive)){if(!['older','younger','adult1','adult2'].includes(profile)||!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Profil adaptatif invalide');for(const [id,x] of Object.entries(entries))if(!Object.hasOwn(LABS,id)||!x||!Number.isInteger(x.level)||x.level<0||x.level>maxLevel(id)||!Number.isInteger(x.streak)||x.streak< -1||x.streak>(['geography','fossils'].includes(id)?2:1))throw Error('Niveau adaptatif invalide')}}if(s.driving!==undefined){if(!s.driving||typeof s.driving!=='object'||Array.isArray(s.driving))throw Error('Conduite invalide');for(const [profile,p] of Object.entries(s.driving)){if(!['older','younger','adult1','adult2'].includes(profile))throw Error('Profil de conduite invalide');validateDriveProgress(p)}}if(s.garage!==undefined){if(!s.garage||typeof s.garage!=='object'||Array.isArray(s.garage))throw Error('Garage invalide');for(const [profile,g] of Object.entries(s.garage)){if(!['older','younger','adult1','adult2'].includes(profile))throw Error('Profil garage invalide');validateGarageProfile(g)}}if(s.fleet!==undefined){if(!s.fleet||typeof s.fleet!=='object'||Array.isArray(s.fleet))throw Error('Atelier des véhicules invalide');for(const [profile,f] of Object.entries(s.fleet)){if(!['older','younger','adult1','adult2'].includes(profile))throw Error('Profil véhicules invalide');validateFleetProfile(f)}}return s}
export function labDifficulty(s,profile,id){const x=s?.adaptive?.[profile]?.[id];return x&&Number.isInteger(x.level)&&x.level>=0&&x.level<=maxLevel(id)?x:{level:0,streak:0}}
export function recordLabAttempt(s,profile,id,errors,assistance=0,maze=null){
 validateLabProgress(s);
 if(!['older','younger','adult1','adult2'].includes(profile)||!Object.hasOwn(LABS,id)||!Number.isInteger(errors)||errors<0||!Number.isInteger(assistance)||assistance<0)throw Error('Tentative invalide');
 const old=labDifficulty(s,profile,id);
 let {level,streak}=old;
 if(id==='geography'||id==='fossils'){
  if(!maze||!Number.isInteger(maze.moves)||!Number.isInteger(maze.minimum)||maze.minimum<1||maze.moves<maze.minimum)throw Error('Parcours invalide');
  if(maze.moves>2*maze.minimum){
   level=Math.max(0,level-1);streak=0;
  }else if(errors<=2&&assistance===0){
   streak=Math.max(0,streak)+1;
   if(streak===3){level=Math.min(maxLevel(id),level+1);streak=0}
  }else if(id==='fossils')streak=0;
 }else{
  streak=errors===0&&assistance===0?Math.max(0,streak||0)+1:errors>=3||assistance>=2?Math.min(0,streak||0)-1:0;
  if(streak>=2){level=Math.min(2,level+1);streak=0}
  if(streak<=-2){level=Math.max(0,level-1);streak=0}
 }
 return {...s,adaptive:{...s.adaptive,[profile]:{...s.adaptive?.[profile],[id]:{level,streak}}}}}
export function stepLab(id,step,answer){const lab=LABS[id];if(!lab||!Number.isInteger(step)||step<0||step>=lab.steps.length||!Number.isInteger(answer))throw Error('Étape invalide');return answer===lab.steps[step][2]?step+1:step}
export function finishLab(s,id,step){validateLabProgress(s);if(!Object.hasOwn(LABS,id)||step!==LABS[id].steps.length)throw Error('Atelier incomplet');return {...s,done:[...new Set([...s.done,id])]}}
export function mountLabs(root,{load,save,valid=()=>true,initialLab=null,profile='older',onBack=null,onDrive=null}){root.classList.add('immersive-labs');let dead=false,stopTask=()=>{};const graphics=graphicsSession();const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};const btn=(p,t,fn)=>{const b=el('button',t,p);b.onclick=()=>{if(!dead&&valid())try{fn()}catch(e){el('p',e.message)}};return b};function menu(){stopTask();root.replaceChildren();el('h2','Mes ateliers interactifs');const s=load();const grid=el('div');grid.className='lab-grid';for(const [id,l] of Object.entries(LABS)){const box=el('section',undefined,grid);box.className='game-tile';graphics.attach(el('h3',l.icon+' '+l.title,box),'lab.heading.'+id);if(s.done.includes(id))el('p','Déjà exploré',box);btn(box,'Commencer',()=>activity(id,0));if(s.tactile?.includes(id))el('p','Manipulation terminée',box);btn(box,'Manipuler',()=>manipulate(id))}}function manipulate(id){stopTask();root.replaceChildren();const task=el('div');task.className='lab-task';stopTask=mountTask(task,{id,difficulty:labDifficulty(load(),profile,id).level,valid:()=>!dead&&valid(),back:onBack||menu,onDrive,garage:load().garage?.[profile]||newGarageProfile(),
 onMazeLimit:maze=>{
  const p=recordLabAttempt(load(),profile,'geography',0,0,maze);
  save(validateLabProgress(p));
  return labDifficulty(p,profile,'geography').level;
 },
 finish:(id,errors=0,assistance=0,maze=null)=>{
  const current=load();
  const p=maze?.limitRecorded?current:recordLabAttempt(current,profile,id,errors,assistance,maze);
  save(validateLabProgress({...p,tactile:[...new Set([...(p.tactile||[]),id])]}));return labDifficulty(p,profile,id).level}})}function activity(id,step){const l=LABS[id];root.replaceChildren();const scene=el('section');scene.className='lab-scene';graphics.attach(scene,'lab.heading.'+id);el('h2',l.title,scene);btn(root,'Retour',menu);if(step===l.steps.length){save(finishLab(load(),id,step));el('p','Bravo, atelier exploré !');btn(root,'Autres ateliers',menu);return}el('p','Étape '+(step+1)+' / '+l.steps.length);const [q,options]=l.steps[step];el('p',q).className='lab-prompt';const feedback=el('p','');feedback.setAttribute('aria-live','polite');const answers=el('div');answers.className='lab-answers';options.forEach((v,i)=>graphics.attach(btn(answers,v,()=>{const next=stepLab(id,step,i);if(next===step)feedback.textContent='Observe et essaie encore.';else activity(id,next)}),'lab.option.'+id+'.'+step+'.'+i))}if(Object.hasOwn(LABS,initialLab))manipulate(initialLab);else menu();return ()=>{dead=true;graphics.close();stopTask()}}


