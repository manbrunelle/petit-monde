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
 await tap(500,365); // school facade at spawn-relative y+48
 await page.locator('#enter').waitFor({state:'visible',timeout:10000});
 await page.locator('#enter').tap();
 await page.locator('#interior').waitFor({state:'visible'});
 const before=await saved();
 await page.locator('#exit').tap();
 await page.locator('#interior').waitFor({state:'hidden'});
 assert.deepEqual(await saved(),before);
 await page.locator('#profile').selectOption('younger');
 await page.locator('#profile').selectOption('older');
 assert.deepEqual((await saved()).older,before.older);
 assert.deepEqual(errors,[]);
 console.log('Chromium navigation smoke checks passed; real archive import and nine decoded graphics require a separate seeded fixture.');
}finally{await browser.close()}
