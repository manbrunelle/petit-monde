import test from 'node:test';
import assert from 'node:assert/strict';
import {VEHICLES,CAR_PARTS,CAR_SLOTS,repairCount,DRIVE_COURSES,DRIVE_VARIANTS,selectDriveCourse,courseStops,driveOutcome,driveRouteLength,newDrive,newDriveProgress,validateDriveProgress,completeDrive,driveStep,onRoad,driveZone,CAR_SHOULDER,newGarageProfile,validateGarageProfile,selectGarageVehicle,customizeGarage,recordGarageMission,configuredVehicle} from './garage.mjs';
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
 const edge={...s,x:300,y:320,angle:Math.PI/2,speed:80};const hit=driveStep(edge,{accel:true},.05);assert.equal(hit.y,edge.y);assert.equal(hit.speed,0);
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
 let p=newDriveProgress();for(let i=0;i<5;i++)p=completeDrive(p,{safetyErrors:0,minorErrors:0,travelled:100,routeLength:100});assert.deepEqual(p,{level:1,completed:5,streak:2});assert.throws(()=>validateDriveProgress({level:7,completed:0}));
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
 assert.ok(validateDriveProgress({level:2,completed:7}));assert.equal(completeDrive({level:2,completed:7},{safetyErrors:0,minorErrors:0,travelled:100,routeLength:100}).level,2);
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
import {trafficSignal,trafficComplete,trafficPosition,trafficBlocked} from './drive-traffic.mjs';
import {projectRoadPoint,cockpitGuidance,wheelSteering,drivingCamera,rearCameraActive,miniMapGeometry} from './drive-cockpit.mjs';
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
 const [x,y]=initial.course.park,park={...passed,x,y,speed:0,checkpoint:initial.course.checkpoints.length};const finished=driveStep(park,{},.05);assert.equal(finished.done,true);assert.ok(driveOutcome(finished).safetyErrors>0);
});
test('cockpit projection follows heading and rejects locations behind the car',()=>{
 const s=newDrive(0),ahead=projectRoadPoint(s,s.x+100,s.y),right=projectRoadPoint(s,s.x+100,s.y+25);assert.equal(ahead.x,450);assert.ok(right.x>450);assert.equal(projectRoadPoint(s,s.x-30,s.y),null);
 const turned={...s,angle:Math.PI/2};assert.equal(projectRoadPoint(turned,s.x,s.y+100).x,450);assert.ok(projectRoadPoint(s,s.x+50,s.y).y>ahead.y);
});
import {FLEET_MODELS,FLEET_IDS,fleetParts,fleetAnchor,fleetCount,newFleetProfile,validateFleetProfile,recordFleetAssembly,recordFleetMission,newFleetAssembly,placeFleetPiece} from './fleet-models.mjs';
import {FLEET_COURSES,newFleetMission,prepareFleetMission,newFleetDrive,finishFleetMission} from './fleet-workshop.mjs';
test('each special vehicle has nine original bounded parts and distinct mechanical anatomy',()=>{
 assert.deepEqual(FLEET_IDS,['truck','tractor','moto']);assert.deepEqual([0,1,2].map(fleetCount),[5,7,9]);
 for(const id of FLEET_IDS){const parts=fleetParts(id,2);assert.equal(new Set(parts.map(p=>p.id)).size,9);for(const p of parts){const [x,y,w,h]=p.rect;assert.ok(x-w/2>=0&&x+w/2<=900&&y-h/2>=0&&y+h/2<=420,id+' '+p.id);const [a,b]=fleetAnchor(id,p);assert.ok(a>0&&a<900&&b>0&&b<420);assert.ok(p.clue.length>15)}}
 const tractor=FLEET_MODELS.tractor.parts;assert.ok(tractor.find(p=>p.id==='rear-wheel').rect[2]>tractor.find(p=>p.id==='front-wheel').rect[2]);assert.ok(fleetParts('truck',2).some(p=>p.id==='second-wheel'));assert.ok(fleetParts('moto',2).some(p=>p.id==='fork'));
});
test('fleet assemblies require correct parts at each level, and progression is independent',()=>{
 let profile=newFleetProfile();
 for(const id of FLEET_IDS)for(let level=0;level<3;level++){
  let a=newFleetAssembly(id,level),parts=fleetParts(id,level);a=placeFleetPiece(a,parts[0].id,parts[1].id);assert.equal(a.placed.length,0);assert.equal(a.errors,1);
  for(const p of parts)a=placeFleetPiece(a,p.id,p.id);assert.ok(a.done);assert.equal(a.attempts,parts.length+1);assert.equal(placeFleetPiece(a,parts[0].id,parts[0].id),a);
 }
 for(let i=0;i<3;i++)profile=recordFleetAssembly(profile,'truck',5,0);
 assert.equal(profile.vehicles.truck.level,1);assert.equal(profile.vehicles.tractor.level,0);
 profile=recordFleetAssembly(profile,'truck',15,8);assert.equal(profile.vehicles.truck.level,0);
 assert.throws(()=>recordFleetAssembly(profile,'tractor',4,0));assert.throws(()=>validateFleetProfile({...profile,vehicles:{truck:profile.vehicles.truck}}));
});
test('vehicle-specific preparations must be completed before the drive can start',()=>{
 let truck=newFleetMission('truck');truck=prepareFleetMission(truck,{type:'answer',value:'helmet'});assert.equal(truck.stage,'prepare');
 truck=prepareFleetMission(truck,{type:'answer',value:'crate'});assert.equal(truck.stage,'load');truck=prepareFleetMission(truck,{type:'load',index:0});truck=prepareFleetMission(truck,{type:'load',index:0});assert.equal(truck.loaded.length,1);assert.equal(prepareFleetMission(truck,{type:'drive'}).stage,'load');for(const index of [1,2])truck=prepareFleetMission(truck,{type:'load',index});assert.equal(truck.stage,'ready');
 let moto=prepareFleetMission(newFleetMission('moto'),{type:'answer',value:'helmet'});assert.equal(moto.stage,'prepare');moto=prepareFleetMission(moto,{type:'answer',value:'light'});assert.equal(moto.stage,'ready');
 let tractor=prepareFleetMission(newFleetMission('tractor'),{type:'answer',value:'plough'});assert.equal(tractor.stage,'ready');
 const profile=recordFleetMission(newFleetProfile(),'tractor');assert.equal(profile.vehicles.tractor.missions,1);assert.equal(profile.vehicles.truck.missions,0);
});
test('all three fleet circuits are physically navigable with different speed limits',()=>{
 for(const id of FLEET_IDS){
  let s=newFleetDrive(id),i=1,c=s.course,path=[...c.points.slice(0,-1),c.park];
  for(let n=0;n<8000&&!s.done;n++){
   let t=path[i],dist=Math.hypot(s.x-t[0],s.y-t[1]);if(dist<22&&i<path.length-1){t=path[++i];dist=Math.hypot(s.x-t[0],s.y-t[1])}
   const angle=Math.atan2(t[1]-s.y,t[0]-s.x),error=Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle));const stopDist=c.stop?Math.hypot(s.x-c.stop[0],s.y-c.stop[1]):1000;
   const brake=(!s.stopDone&&stopDist<34)||(i===path.length-1&&dist<19)||s.speed>47;s=driveStep(s,{accel:!brake,brake,left:error<-.06,right:error>.06},.05);
  }
  assert.ok(s.done,id);assert.equal(s.checkpoint,c.checkpoints.length);
  const completed=finishFleetMission({...newFleetMission(id),stage:'drive'},s);assert.ok(completed.done);
 }
 assert.equal(driveStep(newFleetDrive('moto'),{reverse:true},.05).speed,0);assert.ok(FLEET_COURSES.tractor.limits.forward<FLEET_COURSES.truck.limits.forward);
});

test('cockpit guidance gives left, right, straight and parking hints without moving the car',()=>{
 const s=newDrive(0);assert.equal(cockpitGuidance(s).direction,'straight');
 assert.equal(cockpitGuidance({...s,angle:Math.PI/2}).direction,'left');
 assert.equal(cockpitGuidance({...s,angle:-Math.PI/2}).direction,'right');
 assert.equal(cockpitGuidance({...s,angle:Math.PI}).direction,'back');
 assert.equal(cockpitGuidance({...s,x:s.course.park[0],y:s.course.park[1],checkpoint:s.course.checkpoints.length}).direction,'park');
 assert.equal(s.angle,0);
});
test('analog wheel steering is proportional, centred, bounded and manual',()=>{
 assert.equal(wheelSteering(450),0);assert.equal(wheelSteering(0),-1);assert.equal(wheelSteering(900),1);
 assert.equal(wheelSteering(500),.4);assert.equal(wheelSteering(400),-.4);
 const s={...newDrive(0),speed:40};const small=driveStep(s,{accel:true,steer:.25},.05),large=driveStep(s,{accel:true,steer:1},.05);
 assert.ok(small.angle>0&&small.angle<large.angle);
 assert.ok(driveStep(s,{accel:true,steer:-.5},.05).angle<0);
 assert.equal(driveStep(s,{accel:true,steer:NaN},.05).angle,0);
 assert.equal(driveStep(s,{accel:true,steer:-1,right:true},.05).angle,large.angle);
});

test('car tolerates the roadside with limited speed, no forced correction and a reversible outer limit',()=>{
 let s={...newDrive(0),x:300,y:302,speed:80,angle:0};
 assert.equal(driveZone(s.course,s.x,s.y,CAR_SHOULDER),'shoulder');
 const moved=driveStep(s,{accel:true},.05);assert.ok(moved.x>s.x);assert.equal(moved.y,s.y);assert.ok(moved.speed<=48);assert.match(moved.message,/Pas grave/);
 s={...s,y:320,angle:Math.PI/2};const stopped=driveStep(s,{accel:true},.05);assert.equal(stopped.y,s.y);assert.equal(stopped.speed,0);
 const reverse=driveStep(stopped,{reverse:true},.05);assert.ok(reverse.y<stopped.y);assert.ok(reverse.speed<0);
 const round=newDrive(4);assert.equal(driveZone(round.course,485,250,CAR_SHOULDER),'outside');
 const truck=newFleetDrive('truck');assert.equal(truck.shoulderTolerance,undefined);
});
test('red lights and STOP remain enforced on an allowed shoulder',()=>{
 const s=newDrive(5),rule=s.course.rules[0],base={...s,x:402,y:410,speed:80,traffic:{...s.traffic,[rule.id]:{elapsed:1,passed:false,waited:false}}};
 const halted=driveStep(base,{accel:true},.05);assert.equal(halted.x,base.x);assert.equal(halted.speed,0);
 const stopped=newDrive(1),c=stopped.course,approach={...stopped,x:c.stop[0]-22,y:c.stop[1]+60,speed:80};
 const hit=driveStep(approach,{accel:true},.05);assert.equal(hit.x,approach.x);assert.equal(hit.speed,0);assert.equal(hit.stopDone,false);
});
test('reverse camera looks behind actual car and never changes its simulated pose',()=>{
 const s={...newDrive(0),x:360,speed:0},rear=drivingCamera(s,true);
 assert.equal(rearCameraActive(s,{reverse:true}),true);assert.equal(rearCameraActive({...s,speed:-12},{}),true);assert.equal(rearCameraActive({...s,speed:20},{reverse:true}),false);
 assert.equal(projectRoadPoint(rear,s.x+100,s.y),null);assert.ok(projectRoadPoint(rear,s.x-100,s.y));assert.equal(s.angle,0);
 let moved=s;for(let i=0;i<20;i++)moved=driveStep(moved,{reverse:true},.05);assert.ok(moved.x<s.x&&moved.speed<0);
});
test('whole-route mini map includes every branch, checkpoint and parking point at every level',()=>{
 for(const course of DRIVE_COURSES){const g=miniMapGeometry(course);assert.equal(g.paths.length,1+(course.branches||[]).length);for(const p of [...g.paths.flat(),...course.checkpoints,course.park]){const [x,y]=g.map(...p);assert.ok(x>=12&&x<=258&&y>=24&&y<=142,course.name)}}
});

test('driving progression matches the three-success pattern and keeps old levels',()=>{
 const good={safetyErrors:0,minorErrors:2,travelled:170,routeLength:100};
 let p={level:4,completed:7};
 p=completeDrive(p,good);assert.deepEqual(p,{level:4,completed:8,streak:1});
 p=completeDrive(p,good);assert.equal(p.streak,2);
 p=completeDrive(p,good);assert.deepEqual(p,{level:5,completed:10,streak:0});
 p=completeDrive({...p,streak:2},{...good,safetyErrors:1});assert.equal(p.level,5);assert.equal(p.streak,0);
 p=completeDrive(p,{...good,travelled:201});assert.equal(p.level,4);
 assert.equal(completeDrive({...p,streak:2},{...good,minorErrors:3}).streak,0);
 assert.equal(completeDrive(p,{...good,safetyErrors:3}).level,3);
 assert.throws(()=>validateDriveProgress({...p,streak:3}));
});
test('all twenty-eight circuits are distinct and have valid mapped checkpoints and stops',()=>{
 const signatures=new Set();
 for(let level=0;level<DRIVE_COURSES.length;level++)for(let variant=0;variant<DRIVE_VARIANTS;variant++){
  const c=selectDriveCourse(level,variant);signatures.add(JSON.stringify(c.points));assert.ok(driveRouteLength(c)>0);
  for(const p of [...c.checkpoints,c.park,...courseStops(c)])assert.ok(onRoad(c,...p),c.name+' '+p);
  const g=miniMapGeometry(c);for(const p of [...c.points,c.park,...courseStops(c)]){const [x,y]=g.map(...p);assert.ok(x>=12&&x<=258&&y>=24&&y<=142,c.name)}
 }
 assert.equal(signatures.size,28);assert.equal(courseStops(selectDriveCourse(5,1)).length,2);
});
test('blocked red lights, crossings and STOP attempts count once, not as physical collisions',()=>{
 const s=newDrive(5),rule=s.course.rules[0],base={...s,x:402,y:350,speed:80,traffic:{...s.traffic,[rule.id]:{elapsed:1,passed:false,waited:false}}};
 const stopped=driveStep(base,{accel:true},.05);assert.equal(stopped.x,base.x);assert.equal(stopped.traffic[rule.id].unsafeAttempted,true);
 const stop=newDrive(1),pos={...stop,x:stop.course.stop[0]-22,y:stop.course.stop[1],speed:80};
 const held=driveStep(pos,{accel:true},.05);assert.deepEqual(held.safetyErrors,['stop:0']);
 assert.equal(driveStep({...held,speed:80},{accel:true},.05).safetyErrors.length,1);
 const crossing=s.course.rules[1],bad={...s,x:730,y:257,angle:-Math.PI/2,speed:80,traffic:{...s.traffic,[crossing.id]:{elapsed:1,passed:false,waited:false}}};
 const safe=driveStep(bad,{accel:true},.05);assert.equal(safe.y,bad.y);assert.equal(safe.traffic[crossing.id].unsafeAttempted,true);
});
test('parking completes a circuit even after a missing rule but never marks it clean',()=>{
 const s=newDrive(5),park={...s,x:s.course.park[0]-35,y:s.course.park[1],checkpoint:s.course.checkpoints.length};
 const finish=driveStep(park,{brake:true},.05);assert.equal(finish.done,true);
 assert.equal(driveOutcome(finish).safetyErrors,2);assert.equal(completeDrive({level:5,completed:3,streak:2},driveOutcome(finish)).level,5);
});

test('all 28 variations can be completed cleanly through the actual driving physics',()=>{
for(let level=0;level<DRIVE_COURSES.length;level++)for(let variant=0;variant<DRIVE_VARIANTS;variant++){
 let s=newDrive(level,variant),i=1,c=s.course,path=[...c.points.slice(0,-1),c.park];
 for(let n=0;n<12000&&!s.done;n++){
  let target=path[i],dist=Math.hypot(s.x-target[0],s.y-target[1]);
  if(dist<22&&i<path.length-1){target=path[++i];dist=Math.hypot(s.x-target[0],s.y-target[1])}
  const angle=Math.atan2(target[1]-s.y,target[0]-s.x),error=Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle));
  const stop=courseStops(c).some((p,j)=>!s.stopsDone[j]&&Math.hypot(s.x-p[0],s.y-p[1])<35);
  const traffic=(c.rules||[]).some(r=>{const [dx,dy]=r.direction,l=(s.x-r.point[0])*dx+(s.y-r.point[1])*dy,w=-(s.x-r.point[0])*dy+(s.y-r.point[1])*dx;return !s.traffic[r.id]?.passed&&trafficBlocked(r,s.traffic[r.id])&&l<0&&l> -39&&Math.abs(w)<c.width/2});
  const brake=stop||traffic||(i===path.length-1&&dist<19)||s.speed>54;
  s=driveStep(s,{accel:!brake,brake,left:error<-.06,right:error>.06},.05);
 }
 assert.ok(s.done,c.name);assert.equal(s.checkpoint,c.checkpoints.length,c.name);const outcome=driveOutcome(s);assert.equal(outcome.safetyErrors,0,c.name);assert.equal(outcome.minorErrors,0,c.name);assert.ok(outcome.travelled<=2*outcome.routeLength,c.name);
}
});
