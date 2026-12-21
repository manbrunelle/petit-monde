// Original, child-friendly simulation of the family's artisanal fishing workflow.
// No instruction here is intended for operating actual boats or heavy equipment.
export const FISHING_STAGES=Object.freeze(['sew','pack','hooks','hoist','sonar','set','haul','unmesh','repack']);
export const FISHING_LABELS=Object.freeze(['Monter le filet','Ranger le filet','Accrocher la poubelle','Embarquer le filet','Observer le sondeur','Caler en naviguant','Relever le filet','Démailler les poissons','Rembaser le filet']);
export const FISHING_MAX_LEVEL=5;
const range=(n)=>Array.from({length:n},(_,i)=>i), clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
export const FISH_SPECIES=Object.freeze([
 {id:'dorade',name:'Dorade',color:'#b8ced1',slot:'atlas.05-mer.dorade'},
 {id:'sar',name:'Sar',color:'#a9bfc2',slot:'atlas.05-mer.sar'},
 {id:'rouget',name:'Rouget',color:'#e4a084',slot:'atlas.05-mer.rouget'},
 {id:'seiche',name:'Seiche',color:'#d2bca0',slot:'atlas.05-mer.seiche'}
]);
export const SCAN_TYPES=Object.freeze({
 clear:{name:'Eau sans échos',message:'Il n’y a pas de banc visible sur ce sondeur. Continue à chercher.'},
 rocks:{name:'Relief encombré',message:'Dans le jeu, les rochers risquent d’accrocher le filet. Cherche un autre endroit.'},
 fish:{name:'Échos de poissons',message:'Tu as repéré des échos dans une zone libre de cette mission. On peut caler ici.'}
});
export function newFishingProgress(){return {schema:1,level:0,streak:0,trips:0,clean:0,active:null}}
const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
export function validateFishingProgress(p){
 if(!p||Object.keys(p).sort().join(',')!=='active,clean,level,schema,streak,trips'||p.schema!==1||!int(p.level,0,FISHING_MAX_LEVEL)||!int(p.streak,0,2)||!int(p.trips,0,100000)||!int(p.clean,0,p.trips))throw Error('Progression pêche invalide');
 if(p.active!==null){const a=p.active;if(!a||Object.keys(a).sort().join(',')!=='errors,stage'||!FISHING_STAGES.includes(a.stage)||!int(a.errors,0,1000))throw Error('Sortie de pêche invalide')}
 return p;
}
export function fishingPlan(level,round){
 if(!int(level,0,FISHING_MAX_LEVEL)||!int(round,0,100000))throw Error('Mission pêche inconnue');
 const seed=(round+1)*7919+(level+1)*3571;const first=seed%2?'rocks':'clear',other=first==='rocks'?'clear':'rocks';
 const scans=[first,...(level>=2?[other]:[]),'fish'];
 const count=3+level, stitches=6+level*2,pulls=3+Math.floor(level/2);
 const fish=range(count).map(i=>FISH_SPECIES[(seed+i*3+Math.floor(i/4))%FISH_SPECIES.length]);
 return {level,round,stitches,pulls,scans,fish,phase:(seed%13)*.38,travel:9+level*1.6};
}
export function newFishingTrip(profile=newFishingProgress()){
 validateFishingProgress(profile);const plan=fishingPlan(profile.level,profile.trips);
 const stage=profile.active?.stage||'sew';
 return {plan,stage,errors:profile.active?.errors||0,stitch:0,pulls:0,hooks:[],height:0,transfer:0,scan:0,progress:0,x:0,steer:0,speed:0,released:false,fish:[],edgeWarning:false,feedback:''};
}
export function checkpointFishing(profile,trip){
 validateFishingProgress(profile);if(!FISHING_STAGES.includes(trip.stage)||trip.plan.level!==profile.level||trip.plan.round!==profile.trips)throw Error('Sortie non enregistrable');
 return validateFishingProgress({...profile,active:{stage:trip.stage,errors:trip.errors}});
}
export function finishFishing(profile,trip){
 validateFishingProgress(profile);if(trip.stage!=='done'||!profile.active||trip.plan.round!==profile.trips||trip.plan.level!==profile.level)throw Error('Sortie incomplète');
 let {level,streak}=profile;const success=trip.errors<=2;
 if(success){if(++streak===3){level=Math.min(FISHING_MAX_LEVEL,level+1);streak=0}}else{streak=0;if(trip.errors>=5)level=Math.max(0,level-1)}
 return validateFishingProgress({...profile,level,streak,trips:Math.min(100000,profile.trips+1),clean:Math.min(100000,profile.clean+Number(success)),active:null});
}
export function fishingInstruction(s){
 switch(s.stage){
  case 'sew':return 'Passe la cordelette noire de haut en bas. Suis les mailles dans l’ordre.';
  case 'pack':return 'Prends le liège à gauche et le plomb à droite. Glisse tes deux doigts vers le bas pour mettre le filet dans la poubelle.';
  case 'hooks':return 'Glisse chaque crochet sur une anse de la poubelle.';
  case 'hoist':return s.height<1&&s.transfer===0?'Maintiens le bouton Monter de la télécommande.':s.transfer<1?'La poubelle est en haut. Fais-la glisser vers le bateau.':'Maintiens Descendre pour déposer la poubelle sur le pont.';
  case 'sonar':return 'Observe les échos et le fond sur le sondeur. Veux-tu caler ici ou continuer à chercher ?';
  case 'set':return s.released?'Conduis le bateau dans le passage jaune pendant que le filet se déroule.':'Touche Mettre le filet à l’eau, puis accélère doucement en suivant le passage.';
  case 'haul':return 'Le filet de cette mission est prêt à être relevé. Prends ses deux côtés et tire vers le bas dans la poubelle.';
  case 'unmesh':return 'Démaille les poissons un par un : saisis un poisson et fais-le glisser hors des mailles jusqu’à la caisse.';
  case 'repack':return 'Rembase le filet : le liège à gauche, le plomb à droite. Range-le sans mélanger les deux côtés.';
  case 'done':return 'Bravo ! Tu as préparé, embarqué, calé, relevé et rembasé ton filet, comme Papa dans le jeu.';
 }
}
export function sonarAt(s){return s.plan.scans[s.scan%s.plan.scans.length]}
export function seaCenter(plan,p){return Math.sin(p*Math.PI*(1.15+plan.level*.14)+plan.phase)*(.17+plan.level*.025)-Math.sin(plan.phase)*(.17+plan.level*.025)*(1-p)}
export function fishingStep(s,a){
 if(!a||s.stage==='done')return s;
 const change=(patch,feedback='')=>({...s,...patch,feedback});
 const fail=(feedback)=>change({errors:Math.min(1000,s.errors+1)},feedback);
 const next=(stage,patch={})=>change({stage,...patch},'');
 const {plan}=s;
 if(a.type==='mistake'&&typeof a.message==='string')return fail(a.message);
 switch(s.stage){
  case 'sew':
   if(a.type!=='stitch'||!int(a.index,0,plan.stitches-1))return s;
   if(a.index!==s.stitch)return a.index<s.stitch?s:fail('Suis la maille lumineuse, une en haut puis une en bas.');
   return s.stitch+1===plan.stitches?next('pack',{stitch:s.stitch+1,pulls:0}):change({stitch:s.stitch+1});
  case 'pack':case 'haul':case 'repack':
   if(a.type!=='pull'||a.left!==true||a.right!==true)return s;
   return s.pulls+1===plan.pulls?next(s.stage==='pack'?'hooks':s.stage==='haul'?'unmesh':'done',{pulls:0}):change({pulls:s.pulls+1});
  case 'hooks':
   if(a.type!=='hook'||!int(a.index,0,1)||s.hooks.includes(a.index))return s;
   if(a.target!==a.index)return fail('Chaque crochet doit rejoindre son anse.');
   {const hooks=[...s.hooks,a.index];return hooks.length===2?next('hoist',{hooks}):change({hooks})}
  case 'hoist':
   if(a.type==='transfer'){
    if(s.height<1)return fail('Fais d’abord monter la poubelle avec la télécommande.');
    if(a.amount!==1)return s;
    return change({transfer:1});
   }
   if(a.type==='remote'&&Number.isFinite(a.dt)&&a.dt>0&&a.dt<=.2){
    if(a.dir==='up'&&s.transfer===0){return change({height:clamp(s.height+a.dt*.8)})}
    if(a.dir==='down'&&s.transfer===1){const height=clamp(s.height-a.dt*.8);return height===0?next('sonar',{height}):change({height})}
   }
   return s;
  case 'sonar':
   if(a.type!=='sonar')return s;
   if(a.choice==='search')return change({scan:s.scan+1},'On avance vers une nouvelle zone. Observe à nouveau le sondeur.');
   if(a.choice==='set')return sonarAt(s)==='fish'?next('set',{released:false,x:0,progress:0,speed:0}):fail(SCAN_TYPES[sonarAt(s)].message);
   return s;
  case 'set':
   if(a.type==='release')return s.released?s:change({released:true});
   if(a.type!=='drive'||!s.released||!Number.isFinite(a.dt)||a.dt<=0||a.dt>.2)return s;
   {const dt=a.dt,steer=clamp(Number(a.steer)||0,-1,1),speed=clamp(s.speed+dt*(a.throttle?1.1:-2.3)),x=clamp(s.x+steer*speed*dt*.65,-.95,.95);
    const center=seaCenter(plan,s.progress),off=Math.abs(x-center)>.55-plan.level*.035;
    const warning=off&&speed>.15,errors=Math.min(1000,s.errors+Number(warning&&!s.edgeWarning));
    const progress=clamp(s.progress+speed*dt/plan.travel*(off?.30:1));
    if(progress===1)return next('haul',{progress,x,errors,pulls:0,speed:0,edgeWarning:false});
    return change({x,progress,speed,steer,edgeWarning:warning,errors},warning&&!s.edgeWarning?'Reviens doucement vers le passage jaune.':'');
   }
  case 'unmesh':
   if(a.type!=='fish'||!int(a.index,0,plan.fish.length-1)||s.fish.includes(a.index))return s;
   if(a.target!=='crate')return fail('Sors le poisson du filet et dépose-le dans la caisse.');
   {const fish=[...s.fish,a.index];return fish.length===plan.fish.length?next('repack',{fish,pulls:0}):change({fish},'Bien joué ! '+plan.fish[a.index].name+' dans la caisse.')}
 }
 return s;
}
