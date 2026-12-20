import test from 'node:test';
import assert from 'node:assert/strict';
import {VEHICLES,CAR_PARTS,CAR_SLOTS,repairCount,DRIVE_COURSES,newDrive,newDriveProgress,validateDriveProgress,completeDrive,driveStep,onRoad,newGarageProfile,validateGarageProfile,selectGarageVehicle,customizeGarage,recordGarageMission,configuredVehicle} from './garage.mjs';
test('three models, nine correctly bounded assembly pieces, three difficulty levels',()=>{
 assert.equal(new Set(VEHICLES.map(v=>v.id)).size,3);
 assert.equal(CAR_PARTS.length,9);assert.equal(CAR_SLOTS.length,9);
 assert.deepEqual([0,1,2].map(repairCount),[5,7,9]);
 for(const {x,y,w,h} of CAR_SLOTS)assert.ok(x-w/2>=0&&x+w/2<=100&&y-h/2>=0&&y+h/2<=100);
});
test('drive responds to pedals and steering, rejects off-road positions',()=>{
 let s=newDrive(0);for(let n=0;n<40;n++)s=driveStep(s,{accel:true},.05);
 assert.ok(s.x>200&&s.speed>0);
 const before=s;s=driveStep(s,{accel:true,right:true},.05);assert.ok(s.angle>before.angle);
 const braked=driveStep(s,{brake:true},.05);assert.ok(braked.speed<s.speed);
 const edge={...s,x:300,y:285,angle:Math.PI/2,speed:80};const hit=driveStep(edge,{accel:true},.05);assert.equal(hit.y,edge.y);assert.equal(hit.speed,0);
});
test('first mission can be completed using acceleration and braking',()=>{
 let s=newDrive(0);for(let n=0;n<300&&!s.done;n++)s=driveStep(s,s.x<764?{accel:true}:{brake:true},.05);
 assert.ok(s.done);assert.equal(s.checkpoint,2);
});
test('stop and checkpoints required to park; saved progression is bounded',()=>{
 const s=newDrive(1),c=s.course;
 const near={...s,x:c.stop[0]-24,y:c.stop[1],speed:25};const braking=driveStep(near,{brake:true},.05);assert.equal(braking.stopDone,false);
 const stopped=driveStep({...near,speed:0},{brake:true},.05);assert.equal(stopped.stopDone,true);
 const park={...stopped,x:c.park[0],y:c.park[1],speed:0};
 assert.equal(driveStep(park,{},.05).done,false);assert.equal(driveStep({...park,checkpoint:c.checkpoints.length}, {}, .05).done,true);
 let p=newDriveProgress();for(let i=0;i<5;i++)p=completeDrive(p);assert.deepEqual(p,{level:5,completed:5});assert.throws(()=>validateDriveProgress({level:7,completed:0}));
 for(const c of DRIVE_COURSES)for(const p of [...c.checkpoints,c.park,...(c.stop?[c.stop]:[])])assert.ok(onRoad(c,...p));
});

import {newRepairMission,repairStep,MUD_SPOTS,GLASS_SPOTS} from './garage-workshop.mjs';
test('garage personalization is saved by model and preserves previous missions',()=>{
 const initial=newGarageProfile();
 const red=customizeGarage(initial,'city',{paint:'red',rims:'star',stripes:true});
 const green=customizeGarage(red,'terrain',{paint:'green'});
 assert.equal(configuredVehicle(green,'city').paint,'red');assert.equal(configuredVehicle(green,'terrain').color,'#4eaa7a');assert.equal(configuredVehicle(green,'sport').paint,'original');
 const done=recordGarageMission(recordGarageMission(selectGarageVehicle(green,'city'),'wheel'),'wheel');assert.deepEqual(done.completed,['wheel']);assert.equal(done.selected,'city');assert.deepEqual(initial,newGarageProfile());
 assert.throws(()=>customizeGarage(done,'city',{paint:'unknown'}));assert.throws(()=>validateGarageProfile({...done,completed:['bad']}));assert.throws(()=>selectGarageVehicle(done,'train'));
});
test('virtual wheel repair requires diagnosis, lift, correct component, fit, lower and test',()=>{
 let m=newRepairMission('wheel');const a=(type,value)=>{m=repairStep(m,{type,value})};
 a('test');assert.equal(m.done,false);a('answer','light');assert.equal(m.stage,'diagnose');a('answer','wheel');assert.equal(m.stage,'lift');a('lift');assert.equal(m.lifted,true);a('answer','battery');assert.equal(m.stage,'choose');a('answer','wheel');a('fit','light');assert.equal(m.fixed,false);a('fit','wheel');assert.equal(m.fixed,true);a('test');assert.equal(m.done,false);a('lower');assert.equal(m.lifted,false);a('test');assert.equal(m.done,true);
});
test('headlight and both cleaning missions only complete after all the simulated actions',()=>{
 let m=newRepairMission('light');for(const a of [{type:'answer',value:'light'},{type:'answer',value:'light'},{type:'fit',value:'light'},{type:'test'}])m=repairStep(m,a);assert.equal(m.done,true);
 for(const [id,tool,spots] of [['wash','sponge',MUD_SPOTS],['window','cloth',GLASS_SPOTS]]){
  m=repairStep(newRepairMission(id),{type:'answer',value:tool});assert.equal(m.stage,'scrub');m=repairStep(m,{type:'scrub',index:0});m=repairStep(m,{type:'scrub',index:0});assert.equal(m.cleaned.length,1);m=repairStep(m,{type:'rinse'});assert.equal(m.done,false);
  for(let i=1;i<spots.length;i++)m=repairStep(m,{type:'scrub',index:i});assert.equal(m.stage,'rinse');m=repairStep(m,{type:'rinse'});assert.equal(m.done,true);
 }
});
test('new intersection and roundabout add selectable branches without permitting shortcuts across the island',()=>{
 const cross=DRIVE_COURSES[3],round=DRIVE_COURSES[4];
 assert.ok(onRoad(cross,600,365));assert.ok(onRoad(round,485,124));assert.equal(onRoad(round,485,250),false);assert.equal(onRoad(cross,600,250),false);
 assert.ok(validateDriveProgress({level:2,completed:7}));assert.equal(completeDrive({level:2,completed:7}).level,3);
});
test('all seven complete routes are physically navigable with the actual steering and pedals',()=>{
 for(let level=0;level<DRIVE_COURSES.length;level++){
  let s=newDrive(level),i=1,c=s.course,path=[...c.points.slice(0,-1),c.park];
  for(let n=0;n<8000&&!s.done;n++){
   let target=path[i],dist=Math.hypot(s.x-target[0],s.y-target[1]);
   if(dist<22&&i<path.length-1){target=path[++i];dist=Math.hypot(s.x-target[0],s.y-target[1])}
   const angle=Math.atan2(target[1]-s.y,target[0]-s.x),error=Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle));
   const stopDist=c.stop?Math.hypot(s.x-c.stop[0],s.y-c.stop[1]):1000;
   const brake=(!s.stopDone&&stopDist<34)||(i===path.length-1&&dist<19)||s.speed>54;
   s=driveStep(s,{accel:!brake,brake,left:error<-.06,right:error>.06},.05);
  }
  assert.ok(s.done,c.name+' cannot be completed');assert.equal(s.checkpoint,c.checkpoints.length);
 }
});
import {trafficSignal,trafficComplete,trafficPosition} from './drive-traffic.mjs';
import {projectRoadPoint} from './drive-cockpit.mjs';
test('red and amber lights stop the toy car at the line, green permits crossing',()=>{
 const s=newDrive(5),rule=s.course.rules[0];
 const base={...s,x:402,y:350,speed:80,traffic:{...s.traffic,[rule.id]:{elapsed:1,passed:false,waited:false}}};
 let stopped=driveStep(base,{accel:true},.05);assert.equal(stopped.x,base.x);assert.equal(stopped.speed,0);assert.equal(trafficComplete(stopped),false);
 const amber={...base,traffic:{...base.traffic,[rule.id]:{elapsed:10,passed:false,waited:false}}};assert.equal(driveStep(amber,{accel:true},.05).speed,0);
 const green={...base,traffic:{...base.traffic,[rule.id]:{elapsed:4,passed:false,waited:false}}};let passed=driveStep(green,{accel:true},.05);assert.ok(passed.x>base.x);assert.equal(passed.traffic[rule.id].passed,true);assert.equal(trafficSignal(rule,passed.traffic[rule.id]),'green');
});
test('pedestrian crossing cannot be traversed while occupied; parking requires all rules',()=>{
 const initial=newDrive(5),rule=initial.course.rules[1],state={...initial,x:730,y:257,angle:-Math.PI/2,speed:80};
 const occupied={...state,traffic:{...state.traffic,[rule.id]:{elapsed:1,passed:false,waited:false}}};
 const halted=driveStep(occupied,{accel:true},.05);assert.equal(halted.y,occupied.y);assert.equal(halted.speed,0);
 const clear={...state,traffic:{...state.traffic,[rule.id]:{elapsed:4,passed:false,waited:false}}};
 const passed=driveStep(clear,{accel:true},.05);assert.ok(passed.y<clear.y);assert.ok(passed.traffic[rule.id].passed);
 assert.notDeepEqual(trafficPosition(rule,{elapsed:0}),trafficPosition(rule,{elapsed:3.6}));
 const [x,y]=initial.course.park,park={...passed,x,y,speed:0,checkpoint:initial.course.checkpoints.length};assert.equal(driveStep(park,{},.05).done,false);
});
test('cockpit projection follows heading and rejects locations behind the car',()=>{
 const s=newDrive(0),ahead=projectRoadPoint(s,s.x+100,s.y),right=projectRoadPoint(s,s.x+100,s.y+25);assert.equal(ahead.x,450);assert.ok(right.x>450);assert.equal(projectRoadPoint(s,s.x-30,s.y),null);
 const turned={...s,angle:Math.PI/2};assert.equal(projectRoadPoint(turned,s.x,s.y+100).x,450);assert.ok(projectRoadPoint(s,s.x+50,s.y).y>ahead.y);
});
