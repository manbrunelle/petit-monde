// Run against a local HTTP server serving the repository; requires playwright.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:1000,height:700},hasTouch:true,isMobile:true});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.PREVIEW_BASE||'http://127.0.0.1:8000')+'/family/immersive-world-preview.html');
 await page.locator('canvas').waitFor();
 const expected=['village.avatar.adult1','village.avatar.adult2','village.avatar.older','village.avatar.younger','rex.neutral','village.object.tree','village.object.house','village.object.garage','collection.card.boat'].sort();
 await page.waitForFunction(expected=>{try{return JSON.stringify(JSON.parse(document.querySelector('canvas').dataset.loadedGraphics||'[]'))===JSON.stringify(expected)}catch{return false}},expected,{timeout:120000});
 console.log('Nine real WebP decoded from repository archives:',expected.join(', '));
 const cdp=await context.newCDPSession(page);
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const tap=async(x,y)=>{await touch('touchStart',[{x,y}]);await touch('touchEnd',[])};
 const key='notre-univers-immersive-preview-v1';
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}'),key);
 await page.locator('#center').tap();
 await tap(500,350); // spawn, no building
 await page.locator('#profile').selectOption('younger');
 assert.deepEqual((await saved()).older,{x:2,y:2});
 await page.locator('#profile').selectOption('older');
 await touch('touchStart',[{x:400,y:400,id:1},{x:600,y:400,id:2}]);
 await touch('touchMove',[{x:350,y:400,id:1},{x:650,y:400,id:2}]);
 await touch('touchEnd',[]);
 await page.locator('#center').tap();
 await page.reload();
 await page.locator('#center').tap();
 await tap(500,398); // school facade at spawn-relative y+48
 await page.locator('#enter').waitFor({state:'visible',timeout:10000});
 assert.deepEqual((await saved()).older,{x:3,y:4});
 await page.locator('#enter').tap();
 await page.locator('#interior').waitFor({state:'visible'});
 const before=await saved();
 await page.locator('#exit').tap();
 await page.locator('#interior').waitFor({state:'hidden'});
 assert.deepEqual(await saved(),before);
 await page.locator('#profile').selectOption('younger');
 await page.locator('#profile').selectOption('older');
 assert.deepEqual((await saved()).older,before.older);
 await page.locator('#center').tap();
 const prior=await saved();
 await tap(500-48*3,350-24*5); // outside the navigable grid or boundary
 await page.waitForTimeout(300);
 assert.deepEqual(await saved(),prior);
 assert.deepEqual(errors,[]);
 console.log('Chromium navigation smoke checks passed with nine decoded graphics.');
 await page.goto((process.env.PREVIEW_BASE||'http://127.0.0.1:8000')+'/family/immersive-world-shell.html');
 await page.locator('form input').nth(0).fill('123456');
 await page.locator('form input').nth(1).fill('123456');
 await page.getByRole('button',{name:'Créer le verrou'}).click();
 await page.getByText('Grand frère',{exact:true}).click();
 const destinations=['school','dinos','vehicles','fishing','animals','science','fossils','mechanic','space','body','geography','experiments','village'];
 const screens=['school','collection','collection','collection','collection','collection','labs','labs','labs','labs','labs','labs','explorer-home'];
 for(let i=0;i<destinations.length;i++){
   const entrance={x:3+(i%4)*5,y:4+Math.floor(i/4)*5};
   await page.evaluate(({key,entrance})=>{const all=JSON.parse(localStorage.getItem(key)||'{}');all.older=entrance;localStorage.setItem(key,JSON.stringify(all))},{key,entrance});
   await page.reload();
   await page.getByText('Ma carte des aventures',{exact:true}).click();
   const frame=page.frameLocator('iframe');
   await frame.locator('#center').click();
   const canvas=frame.locator('canvas'),bounds=await canvas.boundingBox();
   await canvas.click({position:{x:bounds.width/2+48,y:bounds.height/2-24}});
   await frame.locator('#enter').waitFor({state:'visible',timeout:15000});
   assert.deepEqual((await saved()).older,entrance);
   await frame.locator('#enter').click();
   await page.locator('#main[data-screen='+screens[i]+']').waitFor();
   const before=await saved();
   await page.locator('#nav').getByRole('button',{name:'Retour',exact:true}).click();
   await page.frameLocator('iframe').locator('canvas').waitFor();
   assert.deepEqual(await saved(),before);
   console.log('Real activity round trip:',destinations[i]);
 }
 assert.deepEqual(errors,[]);
 console.log('All thirteen experimental shell round trips passed.');
}finally{await browser.close()}
