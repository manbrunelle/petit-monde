import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {productionLots,auditCatalog,promptLot} from './graphics-production.mjs';
import {spriteFrame} from './sprite-player.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
const c=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8')),saved=JSON.parse(await readFile(new URL('./graphics-lots.json',import.meta.url),'utf8'));
const lots=productionLots(c);check(lots.length===106);check(JSON.stringify(lots)===JSON.stringify(saved.lots));check(lots.every(l=>l.assets.length>0&&l.assets.length<=8));check(new Set(lots.flatMap(l=>l.assets)).size===649);check(lots.flatMap(l=>l.assets).length===649);throws(()=>productionLots(c,9));throws(()=>productionLots(c,0));
const a=auditCatalog(c);check(a.total===649&&a.installed===0);check(a.boundSlots===312&&a.boundAssets===280);check(a.unbound.length===369);check(a.missing.length===649);check(auditCatalog(c,[c.assets[0].id]).installed===1);throws(()=>auditCatalog({...c,slots:{oops:'missing'}}));
for(const l of lots){const p=promptLot(c,l);check(l.assets.every(id=>p.includes(c.assets.find(a=>a.id===id).file)));check(p.includes('SHA-256'))}
const sprite=c.assets.find(a=>a.animation);check(spriteFrame(sprite,0).i===0);check(spriteFrame(sprite,200).x===512);check(spriteFrame(sprite,600).y===512);check(spriteFrame(sprite,1000).i===0);check(spriteFrame(sprite,600,true).i===0);throws(()=>spriteFrame(sprite,-1));throws(()=>spriteFrame(c.assets[0],0));
console.log(n+' tests ciblés lots, diagnostic et planches animées réussis');
