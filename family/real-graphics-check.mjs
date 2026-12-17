// Optional local audit: private archives are supplied from disk, never uploaded to CI.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {inspectGraphicsSelection} from './family-graphics.mjs';
import {spriteFrame} from './sprite-player.mjs';
import '../graphic-library.js';
const files=process.argv.slice(2);if(!files.length)throw Error('Indiquer le ZIP global ou les 13 ZIP individuels');
const catalog=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8'));
let images=0,poses=0;
const packs=[];for(const file of files) packs.push(...await inspectGraphicsSelection(new Blob([await readFile(file)]),catalog,{decode:async(bytes,a)=>{const [w,h]=globalThis.GraphicLibrary.imageDimensions(bytes,'image/webp');assert.equal(w,a.width,a.id);assert.equal(h,a.height,a.id);const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);assert.equal(v.getUint32(4,true)+8,bytes.length,a.id);let off=12;while(off+8<=bytes.length){const tag=String.fromCharCode(...bytes.slice(off,off+4)),len=v.getUint32(off+4,true);assert.ok(!['ANIM','ANMF'].includes(tag)&&off+8+len+(len%2)<=bytes.length,a.id);off+=8+len+(len%2)}assert.equal(off,bytes.length,a.id);images++;if(a.animation){const cells=new Set();for(let i=0;i<a.animation.frames;i++){const f=spriteFrame(a,(i+0.001)*1000/a.animation.fps);assert.equal(f.i,i,a.id);cells.add(f.x+':'+f.y);poses++}assert.equal(cells.size,a.animation.frames,a.id)}return new Blob([bytes],{type:'image/webp'})}}));
assert.equal(packs.length,13);assert.equal(new Set(packs.map(p=>p.pack)).size,13);assert.equal(images,649);assert.equal(poses,246);assert.ok(packs.every(p=>!p.missing.length));console.log(JSON.stringify({packs:packs.length,images,poses,verified:'ZIP, CRC, SHA-256, dimensions and sprite coordinates',notVerified:'pixel alpha, browser installation, physical devices'}));
