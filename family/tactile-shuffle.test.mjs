import test from 'node:test';
import assert from 'node:assert/strict';
import {shuffledParts,TASKS,newTask,actTask,taskDone} from './tactile-labs.mjs';
test('pieces are permuted without changing semantic slots',()=>{for(const id of ['space','body','mechanic','fossils']){const n=TASKS[id].parts.length;for(const random of [()=>0,()=>.999,Math.random]){const order=shuffledParts(n,random);assert.deepEqual([...order].sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i));assert.ok(order.some((v,i)=>v!==i));let s=newTask(id);if(id==='fossils')for(const index of TASKS[id].buried)s=actTask(s,{type:'dig',index});for(const part of order)s=actTask(s,{type:'place',part,slot:part});assert.ok(taskDone(s))}}});
