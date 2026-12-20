// Fictional low-speed road rules, shared by both camera views.
// Coordinates are toy-world units, not instructions for real-road driving.
export function newTraffic(course){return Object.fromEntries((course.rules||[]).map(r=>[r.id,{elapsed:null,passed:false,waited:false}]))}
export function trafficSignal(rule,state){
 const elapsed=state?.elapsed??0;
 if(rule.type==='crossing'){return elapsed<3.6?'walking':'clear'}
 const phase=elapsed%11;return phase<3.2?'red':phase<9.5?'green':'amber';
}
export const trafficBlocked=(rule,state)=>['red','amber','walking'].includes(trafficSignal(rule,state));
export function trafficPosition(rule,state){
 const fraction=Math.min(1,(state?.elapsed??0)/3.6),cross=1-2*fraction;
 return [rule.point[0]-rule.direction[1]*cross*56,rule.point[1]+rule.direction[0]*cross*56]
}
function axes(rule,x,y){const dx=x-rule.point[0],dy=y-rule.point[1],v=rule.direction;return {long:dx*v[0]+dy*v[1],wide:-dx*v[1]+dy*v[0]}}
export function advanceTraffic(previous,next,dt){
 const rules=previous.course.rules||[];if(!rules.length)return next;
 const traffic={...previous.traffic};let feedback=next.message;
 for(const rule of rules){
  const before=axes(rule,previous.x,previous.y);let after=axes(rule,next.x,next.y),old=traffic[rule.id]||{elapsed:null,passed:false,waited:false};
  const extra=previous.shoulderTolerance||0;const nearby=Math.abs(before.wide)<previous.course.width/2+14+extra&&before.long>-133&&before.long<25;
  const elapsed=old.elapsed===null?(nearby?dt:null):old.elapsed+dt;
  const state={...old,elapsed};
  const blocked=trafficBlocked(rule,state),zone=Math.abs(after.wide)<=previous.course.width/2+Math.max(5,extra),approaching=zone&&(before.long< -10&&after.long>=-10||previous.shoulderTolerance&&before.long>10&&after.long<=10);
  if(!old.passed&&nearby&&blocked){
   if(before.long>-75&&before.long<-8&&Math.abs(previous.speed)<4)state.waited=true;
   if(before.long>-85)feedback=rule.type==='light'?'Feu '+(trafficSignal(rule,state)==='amber'?'orange':'rouge')+' : attends le vert.':'Passage piéton : laisse traverser.';
  }
  if(!old.passed&&nearby&&!blocked&&trafficBlocked(rule,old)&&before.long<0)feedback=rule.type==='light'?'Feu vert : tu peux avancer doucement.':'La personne a traversé. Tu peux avancer.';
  if(approaching&&(!old.passed||previous.shoulderTolerance)){
   if(blocked){if(previous.shoulderTolerance)state.unsafeAttempted=true;next={...next,x:previous.x,y:previous.y,speed:0};feedback=rule.type==='light'?'Feu fermé : attends le vert.':'Passage piéton : attends que la personne ait traversé.'}
   else{state.passed=true;feedback=rule.type==='light'?'Bravo ! Tu passes au vert.':'Bravo ! Le passage est libre.'}
  }
  // Recover naturally when starting just before the line after a previous blocked frame.
  if(!old.passed&&!blocked&&before.long>=-10&&before.long<0&&after.long>before.long&&zone){state.passed=true;feedback=rule.type==='light'?'Bravo ! Tu passes au vert.':'Bravo ! Le passage est libre.'}
  traffic[rule.id]=state;
 }
 return {...next,traffic,message:feedback}
}
export const trafficComplete=s=>(s.course.rules||[]).every(r=>s.traffic?.[r.id]?.passed===true);
