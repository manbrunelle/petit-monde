import test from 'node:test';
import assert from 'node:assert/strict';
import {VEHICLES,CAR_PARTS,CAR_SLOTS,repairCount,DRIVE_COURSES,newDrive,newDriveProgress,validateDriveProgress,completeDrive,driveStep,onRoad} from './garage.mjs';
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
 let p=newDriveProgress();for(let i=0;i<5;i++)p=completeDrive(p);assert.deepEqual(p,{level:2,completed:5});assert.throws(()=>validateDriveProgress({level:3,completed:0}));
 for(const c of DRIVE_COURSES)for(const p of [...c.checkpoints,c.park,...(c.stop?[c.stop]:[])])assert.ok(onRoad(c,...p));
});
