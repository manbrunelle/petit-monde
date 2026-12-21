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
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.scenerySprites==='["bird","car","dino"]',{},{timeout:120000});
 console.log('Three real scenery sprite sheets decoded.');
 console.log('Nine real WebP decoded from repository archives:',expected.join(', '));
 const cdp=await context.newCDPSession(page);
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const tap=async(x,y)=>{await touch('touchStart',[{x,y}]);await touch('touchEnd',[])};
 const key='notre-univers-immersive-preview-v1';
 let familyPositions=false;
 const saved=()=>page.evaluate(async ({key,familyPositions})=>familyPositions?(await import('./backup.mjs')).readMapPositions(localStorage):JSON.parse(localStorage.getItem(key)||'{}'),{key,familyPositions});
 const seedPosition=entrance=>page.evaluate(async entrance=>{const {readMapPositions,writeData}=await import('./backup.mjs');writeData(localStorage,'map-positions',{...readMapPositions(localStorage),older:entrance})},entrance);

 await page.locator('#center').tap();
 await page.locator('#follow').tap();assert.equal(await page.locator('#follow').getAttribute('aria-pressed'),'true');
 await page.locator('#follow').tap();assert.equal(await page.locator('#follow').getAttribute('aria-pressed'),'false');
 await tap(500,350); // spawn, no building
 await page.locator('#profile').selectOption('younger');
 assert.deepEqual((await saved()).older,{x:2,y:2});
 await page.locator('#profile').selectOption('older');
 const readCamera=()=>page.locator('canvas').getAttribute('data-camera').then(JSON.parse);
 const beforeZoom=await readCamera();
 await touch('touchStart',[{x:400,y:400,id:1},{x:600,y:400,id:2}]);
 await touch('touchMove',[{x:350,y:400,id:1},{x:650,y:400,id:2}]);
 await touch('touchEnd',[]);
 await page.waitForFunction(z=>JSON.parse(document.querySelector('canvas').dataset.camera).zoom>z,beforeZoom.zoom);
 await page.locator('#center').tap();
 for(let i=0;i<4;i++){await touch('touchStart',[{x:200,y:200,id:1}]);await touch('touchMove',[{x:900,y:550,id:1}]);await touch('touchEnd',[])}
 await page.waitForTimeout(100);
 const bounded=await readCamera(),focus=await page.evaluate(async c=>{const {screenToWorld}=await import('./immersive-world-engine.mjs');const cv=document.querySelector('canvas');return screenToWorld({x:cv.clientWidth/2,y:cv.clientHeight/2},c)},bounded);
 assert.ok(focus.x>=-1e-8&&focus.x<=23+1e-8&&focus.y>=-1e-8&&focus.y<=23+1e-8);
 assert.deepEqual((await saved()).older,{x:2,y:2});
 await page.locator('#center').tap();
 await page.reload();
 await page.locator('#center').tap();
 await tap(500,398); // school facade at spawn-relative y+48
 await page.locator('#enter').waitFor({state:'visible',timeout:10000});
 assert.deepEqual((await saved()).older,{x:3,y:4});
 assert.deepEqual(JSON.parse(await page.locator('canvas').getAttribute('data-position')),{x:3,y:4});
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
 // Actual bridge crossing with touch in portrait and both tablet landscapes.
 for(const [width,height,y] of [[600,1024,6],[1024,600,16],[1024,768,6]]){
   await page.setViewportSize({width,height});
   await page.evaluate(({key,y})=>{const data=JSON.parse(localStorage.getItem(key)||'{}');data.older={x:11,y};localStorage.setItem(key,JSON.stringify(data))},{key,y});
   await page.reload();await page.locator('#center').tap();
   await page.waitForFunction(y=>{const p=JSON.parse(document.querySelector('canvas').dataset.position||'null');return p?.x===11&&p.y===y},y);
   const bounds=await page.locator('canvas').boundingBox();
   const camera=await page.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.camera));
    await tap(bounds.x+camera.x+(13-y)*48*camera.zoom,bounds.y+camera.y+(13+y)*24*camera.zoom);
   await page.waitForFunction(y=>{const p=JSON.parse(document.querySelector('canvas').dataset.position||'null');return p?.x>11&&p.x<13&&p.y===y},y,{timeout:5000});
   await page.waitForFunction(y=>{const p=JSON.parse(document.querySelector('canvas').dataset.position||'null');return p?.x===13&&p.y===y},y,{timeout:5000});
   assert.deepEqual((await saved()).older,{x:13,y});
 }
 console.log('Three actual touch bridge crossings in portrait and tablet landscapes passed.');
 const motionCheck=await page.evaluate(async()=>{const {createWorldLayout}=await import('./immersive-world-engine.mjs'),{createPresenceMotion}=await import('./immersive-world-presence.mjs');const {grid}=createWorldLayout(),m=createPresenceMotion(grid);m.sync([{profile:'younger',x:11,y:6}]);m.sync([{profile:'younger',x:13,y:6}]);let seenBridge=false;for(let i=0;i<20;i++){const [p]=m.tick(.05);if(grid[Math.round(p.y)][Math.round(p.x)]!==0)return false;if(Math.round(p.x)===12&&Math.round(p.y)===6)seenBridge=true}return seenBridge&&m.tick(0)[0].x===13});
 assert.ok(motionCheck);console.log('Remote map movement interpolates via bridge without changing presence saves.');

 await page.setViewportSize({width:1000,height:700});

 const legacyBefore=await saved();familyPositions=true;await page.goto((process.env.PREVIEW_BASE||'http://127.0.0.1:8000')+'/family/immersive-world-shell.html');
 assert.deepEqual(await saved(),legacyBefore);
 await page.locator('form input').nth(0).fill('123456');
 await page.locator('form input').nth(1).fill('123456');
 await page.getByRole('button',{name:'Créer le verrou'}).click();
 await page.getByText('Grand frère',{exact:true}).click();
 const destinations=['school','dinos','vehicles','fishing','animals','science','fossils','mechanic','space','body','geography','experiments','village'];
 const screens=['school','collection','collection','collection','collection','collection','labs','labs','labs','labs','labs','labs','explorer-home'];
 for(let i=0;i<destinations.length;i++){
   const entrance={x:3+(i%4)*5,y:4+Math.floor(i/4)*5};
   await seedPosition(entrance);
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
 for(const [name,id] of [['Petite sœur','younger'],['Parent 1','adult1'],['Parent 2','adult2'],['Grand frère','older']]){
 await page.locator('#nav').getByRole('button',{name:'Profils',exact:true}).click();
 await page.getByText(name,{exact:true}).click();
 if(id.startsWith('adult')){await page.locator('form input').fill('123456');await page.getByRole('button',{name:'Déverrouiller'}).click()}
 await page.getByText('Ma carte des aventures',{exact:true}).click();
 await page.locator('iframe').waitFor();
 assert.ok((await page.locator('iframe').getAttribute('src')).includes('profile='+id));
 const frame=page.frameLocator('iframe');await frame.locator('canvas').waitFor();
 if(id==='younger'){
 await frame.getByText('Jouer ensemble',{exact:true}).click();
 await frame.getByRole('button',{name:'Créer une invitation'}).click();
 await page.locator('dialog input').fill('123456');
 await page.locator('dialog').getByRole('button',{name:'Autoriser',exact:true}).click();
 await page.locator('dialog').waitFor({state:'hidden'});
 await frame.locator('textarea').nth(1).waitFor();
 await page.waitForFunction(()=>{const d=document.querySelector('iframe').contentDocument;return d.querySelectorAll('textarea')[1]?.value.includes('offer')},{},{timeout:20000});
 await frame.getByRole('button',{name:'Déconnecter'}).click();
 }
 console.log('Authenticated map profile:',id);
 }
 await page.addInitScript(()=>{
   const match=window.matchMedia.bind(window);
   window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true}:match(q);
 });
 await page.goto((process.env.PREVIEW_BASE||'http://127.0.0.1:8000')+'/family/index.html');
 await page.locator('#main[data-screen]').waitFor();
 assert.equal(await page.locator('#main').getAttribute('data-screen'),'profiles');
 const backgroundAndResume=()=>page.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true});
   document.dispatchEvent(new Event('visibilitychange'));
   delete document.hidden;
   document.dispatchEvent(new Event('visibilitychange'));
   window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 });
 await page.locator('[data-profile=adult1]').click();
 await page.locator('#main form input').fill('123456');
 await page.locator('#main form button[type=submit]').click();
 await page.locator('#main[data-screen=home]').waitFor();
 await backgroundAndResume();
 await page.getByText('Espace parental verrouillé',{exact:true}).waitFor();
 await page.waitForTimeout(1100);
 await page.locator('section:visible form input:visible').fill('123456');
 await page.getByRole('button',{name:'Déverrouiller',exact:true}).click();
 await page.locator('#main[data-screen=home]').waitFor();
 await page.reload();
 await page.locator('[data-profile=younger]').click();
 await backgroundAndResume();
 assert.equal(await page.locator('body').getAttribute('data-role'),'younger');
 assert.equal(await page.locator('#main').getAttribute('data-screen'),'home');
 await page.reload();
 await page.locator('#main[data-screen=profiles]').waitFor();
 assert.equal(await page.locator('[data-profile]').count(),4);
 await page.locator('[data-profile=older]').click();
 await page.evaluate(async()=>{const {writeData}=await import('./backup.mjs');const {MAP_START}=await import('./adventure-map-layout.mjs');writeData(localStorage,'discovery-labs',{schema:1,done:[],tactile:['fossils']});writeData(localStorage,'illustrated-map-positions',{older:MAP_START})});
 // Real regression: a touch that changes the stored coordinate must not close
 // the parent page or switch profiles. Previous checks seeded the arrival itself.
 await page.getByText('Ma carte des aventures',{exact:true}).click();
 assert.equal(await page.locator('.adventure-map').count(),0);
 assert.equal(await page.getByRole('button',{name:'🌍 Explorer la carte immersive'}).count(),0);
 const moveArt=page.frameLocator('iframe').locator('canvas[data-map-mode=illustrated][data-camera]');
 await moveArt.waitFor({timeout:120000});
 const originalMap=await page.locator('iframe').elementHandle();
 await backgroundAndResume();
 assert.ok(await originalMap.evaluate(el=>el.isConnected));
 console.log('Background preserves both child sessions and locks parent access. Cold launch opens profiles.');
 const profilesButton=page.locator('#nav .profiles-switch');
 assert.equal(await page.getByRole('button',{name:'Verrouiller',exact:true}).count(),0);
 await page.waitForFunction(()=>document.querySelectorAll('.profiles-switch img').length===4);
 assert.ok(await profilesButton.evaluate(async b=>{
  const portraits=[...b.querySelectorAll('img')];
  await Promise.all(portraits.map(img=>img.decode()));
  return portraits.every(img=>img.getBoundingClientRect().width>=18);
 }));
 const fullButton=page.locator('header .fullscreen-toggle');
 for(const [width,height] of [[800,1280],[1024,600],[1000,700]]){
  await page.setViewportSize({width,height});
  assert.ok(await fullButton.evaluate(b=>{
   const style=getComputedStyle(b),r=b.getBoundingClientRect();
   return style.color==='rgb(17, 60, 56)'&&style.backgroundColor==='rgb(255, 221, 112)'&&r.right<=innerWidth&&r.height>=44;
  }));
 }
 await fullButton.tap();
 await page.waitForFunction(()=>document.fullscreenElement&&document.querySelector('.fullscreen-toggle').ariaPressed==='true');
 await fullButton.tap();
 await page.waitForFunction(()=>!document.fullscreenElement&&document.querySelector('.fullscreen-toggle').ariaPressed==='false');
 console.log('Four family portraits and fullscreen toggle checked in portrait and landscape.');
 const charSize=JSON.parse(await moveArt.getAttribute('data-character-size'));assert.ok(charSize.arthur.h>=150&&charSize.rex.h>=140);
 const point=await moveArt.evaluate(async cv=>{const {ROAD_NODES}=await import('./adventure-map-layout.mjs');const q=ROAD_NODES.bridgeStart,c=JSON.parse(cv.dataset.camera),d=JSON.parse(cv.dataset.artSize);return {x:c.x+q.x*d.w/100,y:c.y+q.y*d.h/100}});
 await moveArt.tap({position:point});
 await page.waitForFunction(()=>{const pos=JSON.parse(localStorage.getItem('notre-univers:v1:snapshot'))['illustrated-map-positions']?.older;return pos&&Math.abs(pos.x-246/16)<.2&&Math.abs(pos.y-689/9)<.2},{},{timeout:15000});
 await page.waitForTimeout(1200);
 assert.equal(await page.locator('#main').getAttribute('data-screen'),'world-map');
 assert.equal(await page.locator('iframe').count(),1);
 assert.equal(await page.locator('.profile-grid').count(),0);
 assert.equal(await page.locator('body').getAttribute('data-role'),'older');
 await moveArt.waitFor();
 console.log('Real tablet touch: position changed and saved, illustrated world and Arthur profile stayed open.');
 await page.locator('#nav').getByRole('button',{name:'Retour',exact:true}).click();
 await page.locator('#main[data-screen=home]').waitFor();

 for(let i=0;i<destinations.length;i++){
   const entrance={x:3+(i%4)*5,y:4+Math.floor(i/4)*5};
   await seedPosition(entrance);
   await page.evaluate(async id=>{const {DESTINATION_LAYOUT,ROAD_NODES}=await import('./adventure-map-layout.mjs');const {snapshot,writeData}=await import('./backup.mjs');writeData(localStorage,'illustrated-map-positions',{...snapshot(localStorage)['illustrated-map-positions'],older:id==='school'?ROAD_NODES.plazaSW:id==='dinos'?ROAD_NODES.green:ROAD_NODES[DESTINATION_LAYOUT[id].road]})},destinations[i]);
   await page.reload();
   await page.locator("#main[data-screen=profiles] [data-profile=older]").click();
   await page.getByText('Ma carte des aventures',{exact:true}).click();
   const frame=page.frameLocator('iframe'),canvas=frame.locator('canvas[data-map-mode=illustrated]');
   await canvas.waitFor({timeout:120000});
   await frame.locator('canvas[data-rewards]').waitFor();assert.deepEqual(JSON.parse(await canvas.getAttribute('data-rewards')),['fossils']);
   const click=await canvas.evaluate(async (cv,id)=>{const {DESTINATION_LAYOUT}=await import('./adventure-map-layout.mjs');const {x,y}=DESTINATION_LAYOUT[id].anchor;const c=JSON.parse(cv.dataset.camera),d=JSON.parse(cv.dataset.artSize);return {x:c.x+x*d.w/100,y:c.y+y*d.h/100}},destinations[i]);
   await canvas.tap({position:click});
   const action=frame.locator('#enter');
   await action.waitFor({state:'visible',timeout:15000});
   const check=await action.evaluate((b,{x,y})=>{
    const r=b.getBoundingClientRect(),bar=document.querySelector('aside').getBoundingClientRect();
    const distance=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);
    return {visible:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<bar.top&&r.height>=44,
     near:distance<160,clear:document.elementFromPoint(x,y).tagName==='CANVAS',
     usable:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b};
   },click);
   assert.deepEqual(check,{visible:true,near:true,clear:true,usable:true},destinations[i]+' '+JSON.stringify(check));
   await page.waitForTimeout(600);assert.equal(await page.locator('#main').getAttribute('data-screen'),'world-map');
   assert.deepEqual((await saved()).older,entrance);
   if(destinations[i]==='dinos'){
    await page.waitForFunction(()=>{
     const cv=document.querySelector('iframe').contentDocument.querySelector('canvas[data-map-mode=illustrated]');
     const rex=JSON.parse(cv.dataset.rexPosition),arthur=JSON.parse(cv.dataset.position);
     return cv.dataset.rexMode==='companion'&&arthur.x<14&&arthur.y<22&&rex.y<23&&rex.x<19&&Math.hypot(rex.x-arthur.x,rex.y-arthur.y)<4.25;
    },null,{timeout:20000});
    console.log('Arthur and Rex both reached Dinosaur Island from the laboratory.');
   }
   if(i%2)await canvas.tap({position:click});
   else await action.tap();
   const nestedLab=['space','body','geography'].includes(destinations[i]);
   if(nestedLab){
    await page.locator('#main[data-screen=collection]').waitFor();
    const world=destinations[i], room=page.locator('.collection-stage[data-world="'+world+'"][data-stage=explore]');
    const landscape=room.locator('.collection-landscape>img');
    await landscape.waitFor({timeout:120000});
    const actual=await landscape.evaluate(async img=>{
     await img.decode();
     const bytes=await (await fetch(img.src)).arrayBuffer();
     const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
     return {width:img.naturalWidth,height:img.naturalHeight,sha};
    });
    const expected=await page.evaluate(async world=>{
     const {graphicsSession}=await import('./graphics-binding.mjs'),g=graphicsSession();
     try{const r=await g.resource('lab.heading.'+world);return {width:r.asset.width,height:r.asset.height,sha:r.sha256}}finally{g.close()}
    },world);
    assert.deepEqual(actual,expected,world+' entrance must display its own full landscape');
    const workshop=room.locator('[data-world-lab="'+world+'"]');
    assert.ok(await workshop.evaluate(b=>{const r=b.getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight+2&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
    console.log('Correct decoded world landscape and reachable workshop:',world);
    await workshop.tap();
   }
   await page.locator('#main[data-screen='+screens[i]+']').waitFor();
   if(destinations[i]==='animals'){
    const reserve=page.locator('.animal-reserve[data-reserve-stage=home]');
    await reserve.waitFor();
    assert.match(await reserve.locator('.animal-count').innerText(),/280 découverts/);
    assert.equal(await reserve.locator('[data-habitat]').count(),8);
    await reserve.locator('.animal-photo').evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));if(imgs.some(img=>img.naturalWidth<100))throw Error('Photo de couverture manquante')});
    for(const [width,height] of [[1024,600],[1280,800]]){
     await page.setViewportSize({width,height});
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     assert.ok(await reserve.locator('.animal-habitat-card,.animal-home-modes button').evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth+2&&r.bottom<=innerHeight+2&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})));
    }
    await reserve.locator('[data-habitat=forest]').tap();
    const habitat=page.locator('.animal-reserve[data-reserve-stage=habitat]');
    const slideshow=habitat.locator('.animal-species-grid');
    assert.equal(await habitat.locator('[data-animal]').count(),40);assert.equal(await habitat.locator('.animal-page-controls').count(),0);
    const report=await slideshow.evaluate(async grid=>{
     const cards=[...grid.querySelectorAll('[data-animal]')],ids=new Set(cards.map(b=>b.dataset.animal)),seen=new Set();
     const visible=()=>{const r=grid.getBoundingClientRect();return cards.filter(b=>{const a=b.getBoundingClientRect();return a.left>=r.left-2&&a.right<=r.right+2&&a.top>=r.top-2&&a.bottom<=r.bottom+2})};
     const first=visible(),rows=new Set(first.map(b=>Math.round(b.getBoundingClientRect().top))).size,columns=new Set(first.map(b=>Math.round(b.getBoundingClientRect().left))).size;
     const stride=cards[0].getBoundingClientRect().width+parseFloat(getComputedStyle(grid).columnGap);
     for(let i=0;i<4;i++){grid.scrollLeft=Math.min(i*4*stride,grid.scrollWidth-grid.clientWidth);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const shown=visible();await Promise.all(shown.map(b=>b.querySelector('img').decode()));for(const b of shown){if(b.querySelector('img').naturalWidth<100)throw Error('Photo animale manquante');seen.add(b.dataset.animal)}}
     return {count:ids.size,seen:seen.size,first:first.length,rows,columns,left:grid.scrollLeft,last:visible().includes(cards.at(-1)),lastId:cards.at(-1).dataset.animal};
    });
    assert.equal(report.count,40);assert.equal(report.seen,40);assert.equal(report.first,12);assert.equal(report.rows,3);assert.equal(report.columns,4);assert.ok(report.last&&report.left>0);
    await habitat.locator('[data-animal="'+report.lastId+'"]').tap();
    const detail=page.locator('.animal-reserve[data-reserve-stage=detail]');
    await detail.locator('.animal-detail-visual img').evaluate(img=>img.decode());assert.equal(await detail.locator('.animal-fact').count(),8);
    await detail.locator('.animal-back').tap();
    assert.ok(Math.abs(await slideshow.evaluate(g=>g.scrollLeft)-report.left)<=3);
    await habitat.locator('.animal-back').tap();await reserve.waitFor();
    await page.setViewportSize({width:1000,height:700});
    console.log('Animal reserve map entrance, 12 visible cards, 40 continuous-scroll forest animals, saved position and real photos passed.');
   }
   if(screens[i]==='collection'&&destinations[i]!=='animals'){
    const room=page.locator('.collection-stage[data-stage=explore]');
    await room.locator('.collection-landscape>img').waitFor();
    await page.waitForFunction(()=>[...document.querySelectorAll('.collection-discovery')].every(b=>b.querySelector('img')?.naturalWidth>0));
    for(const [width,height] of [[1024,600],[1280,800]]){
     await page.setViewportSize({width,height});
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     assert.equal(await page.locator('#main>h1').isVisible(),false);
     assert.equal(await page.locator('.collection-tools').isVisible(),false);
     if(destinations[i]==='dinos'){
      assert.equal(await room.locator('.collection-grid,.collection-discovery').count(),0);
      assert.deepEqual(await room.locator('.museum-modes button').allTextContents(),['Découvre les dinosaures','Rex raconte','Quiz mélangé']);
       assert.equal(await room.locator('[data-world-lab=fossils]').count(),1);
      assert.ok(await room.locator('button').evaluateAll(bs=>bs.every(b=>{
       const r=b.getBoundingClientRect();
       return r.bottom<=innerHeight+1&&r.height>=48&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      })));
      continue;
     }
     const report=await room.evaluate(root=>{
      const items=[...root.querySelectorAll('.collection-discovery')];
      const bad=items.filter(b=>{
       const img=b.querySelector('img'),r=img.getBoundingClientRect(),box=b.getBoundingClientRect();
       return getComputedStyle(b).backgroundColor!=='rgb(255, 249, 232)'||getComputedStyle(img).opacity!=='1'||
        r.height<65||box.bottom>innerHeight||box.left<0||box.right>innerWidth||
        !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      });
      return {total:items.length,bad:bad.map(b=>b.innerText),overflow:Math.max(root.scrollHeight-root.clientHeight,document.documentElement.scrollHeight-innerHeight)};
     });
     assert.ok(report.total>=4&&!report.bad.length&&report.overflow<=2,JSON.stringify(report));
    }
    await page.setViewportSize({width:1000,height:700});
    if(destinations[i]==='fishing'){
     await page.setViewportSize({width:1024,height:600});
     const launch=room.locator('[data-fishing-workshop]');
     await launch.tap();
     const game=page.locator('.fishing-game'),board=game.locator('canvas');
     const stage=async id=>page.waitForFunction(id=>document.querySelector('.fish-board')?.dataset.stage===id,id,{timeout:30000});
     const action=key=>game.locator('[data-fish-action="'+key+'"]');
     const point=async({x,y,id=1})=>board.evaluate((cv,{x,y,id})=>{const r=cv.getBoundingClientRect(),bw=cv.clientWidth,bh=cv.clientHeight,sc=Math.min(bw/cv.width,bh/cv.height);return {x:r.left+cv.clientLeft+(bw-cv.width*sc)/2+x*sc,y:r.top+cv.clientTop+(bh-cv.height*sc)/2+y*sc,id}},{x,y,id});
     const drag=async (start,end)=>{
      await touch('touchStart',[await point(start)]);
      for(let j=1;j<=6;j++)await touch('touchMove',[await point({x:start.x+(end.x-start.x)*j/6,y:start.y+(end.y-start.y)*j/6,id:start.id||1})]);
      await touch('touchEnd',[]);
     };
     const hold=async (key,condition)=>{
      const r=await action(key).boundingBox();
      await touch('touchStart',[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]);
      await page.waitForFunction(condition,null,{timeout:30000});
      await touch('touchEnd',[]);
     };
     const fit=async()=>assert.ok(await game.evaluate(g=>[g.querySelector('canvas'),...g.querySelectorAll('button:not([hidden])')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth+2&&r.top>=0&&r.bottom<=innerHeight+2&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})));
     // The real installed Rex WebP must stay inside its own box, not spill onto labels.
     const rexImage=game.locator('.fish-rex>img');
     await rexImage.waitFor({timeout:120000});
     await rexImage.evaluate(img=>img.decode());
     const verifyReadability=async()=>assert.deepEqual(await game.evaluate(g=>{
      const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
      const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
      const contrast=(a,b)=>{const x=luminance(rgb(a)),y=luminance(rgb(b));return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
      const invalid=[...g.querySelectorAll('button:not(:disabled):not([hidden])')].filter(b=>{const style=getComputedStyle(b);return !b.innerText.trim()||contrast(style.color,style.backgroundColor)<4.5}).map(b=>b.textContent);
      const rex=g.querySelector('.fish-rex'),image=rex.querySelector('img'),bounds=rex.getBoundingClientRect(),r=image.getBoundingClientRect(),visible=getComputedStyle(rex).display!=='none';
      const text=g.querySelector('.fish-instruction').getBoundingClientRect(),controls=g.querySelector('.fish-controls').getBoundingClientRect();
      if(visible&&(r.left<bounds.left-1||r.right>bounds.right+1||r.top<bounds.top-1||r.bottom>bounds.bottom+1||r.bottom>text.top+1&&r.right>text.left+1&&r.left<text.right-1||controls.height>0&&r.bottom>controls.top+1))invalid.push('Rex overlaps text or controls');
      return invalid;
     }),[]);
     await stage('sew');await fit();await verifyReadability();
     await page.setViewportSize({width:800,height:480});await fit();await page.setViewportSize({width:1024,height:600});
     const nodes=Array.from({length:6},(_,i)=>({x:110+i*740/5,y:i%2?330:144}));
     await touch('touchStart',[await point(nodes[0])]);
     for(let j=1;j<nodes.length;j++)await touch('touchMove',[await point(nodes[j])]);
     await touch('touchEnd',[]);await stage('pack');
     // A single real touch cannot fill the container in two-finger mode.
     await drag({x:240,y:147},{x:240,y:296});assert.equal(await board.getAttribute('data-pulls'),'0');
     async function pull(){
      const start=[{x:240,y:147,id:1},{x:720,y:147,id:2}];
      await touch('touchStart',await Promise.all(start.map(point)));
      for(let j=1;j<=5;j++)await touch('touchMove',await Promise.all(start.map(a=>point({...a,y:a.y+j*30}))));
      await touch('touchEnd',[]);
     }
     for(let n=0;n<3;n++)await pull();await stage('hooks');
     await drag({x:305,y:105},{x:305,y:300});await drag({x:535,y:105},{x:535,y:300});await stage('hoist');
     assert.ok(await action('down').isDisabled());
     await hold('up',()=>document.querySelector('.fish-board').dataset.height==='1.000');
     await drag({x:420,y:185},{x:760,y:185});assert.equal(await board.getAttribute('data-transfer'),'1');
     await hold('down',()=>document.querySelector('.fish-board').dataset.stage==='sonar');
     // Return and resume from a stage checkpoint.
     await action('back').tap();
     try{await room.waitFor({timeout:5000})}catch(e){throw Error('Retour port au sondeur : '+JSON.stringify(await page.evaluate(()=>({screen:document.querySelector('#main').dataset.screen,stage:document.querySelector('.collection-stage')?.dataset.stage,buttons:[...document.querySelectorAll('#main button')].map(b=>b.textContent),text:document.querySelector('#main').innerText.slice(0,600)})))+' '+errors.join('; '))}
     await launch.tap();await stage('sonar');await rexImage.waitFor({timeout:120000});await rexImage.evaluate(img=>img.decode());
     await action('set-here').tap();assert.equal(await board.getAttribute('data-stage'),'sonar');assert.equal(await board.getAttribute('data-errors'),'1');
     while(await board.getAttribute('data-scan')!=='fish')await action('search').tap();
     await action('set-here').tap();await stage('set');await verifyReadability();await action('release').tap();
     for(const [width,height] of [[800,480],[1024,600],[1280,800]]){
      await page.setViewportSize({width,height});await fit();await verifyReadability();
      assert.equal(await action('gas').innerText(),'Avancer');
      assert.equal(await action('brake').innerText(),'Freiner');
     }
     await page.setViewportSize({width:1024,height:600});
     console.log('Fishing control colors meet 4.5:1 contrast; Rex graphic remains contained at all three landscape tablet sizes.');
     // Two independent control touches on the helm and throttle.
     const gas=await action('gas').boundingBox(),right=await action('right').boundingBox();
     await touch('touchStart',[{x:gas.x+gas.width/2,y:gas.y+gas.height/2,id:1},{x:right.x+right.width/2,y:right.y+right.height/2,id:2}]);
     await page.waitForFunction(()=>Number(document.querySelector('.fish-board').dataset.boatX)>.025);await touch('touchEnd',[]);
     await hold('gas',()=>document.querySelector('.fish-board').dataset.stage==='haul');
     for(let n=0;n<3;n++)await pull();await stage('unmesh');
     for(let n=0;n<3;n++)await drag({x:160+n*205,y:132},{x:810,y:350});await stage('repack');
     for(let n=0;n<3;n++)await pull();await stage('done');
     const fishing=await page.evaluate(async()=>{const {snapshot}=await import('./backup.mjs');return snapshot(localStorage).collection.fishing});
     assert.equal(fishing.trips,1);assert.equal(fishing.streak,1);assert.equal(fishing.active,null);
     await action('back').tap();
     try{await room.waitFor({timeout:5000})}catch(e){throw Error('Retour port après sortie : '+JSON.stringify(await page.evaluate(()=>({screen:document.querySelector('#main').dataset.screen,stage:document.querySelector('.collection-stage')?.dataset.stage,buttons:[...document.querySelectorAll('#main button')].map(b=>b.textContent),text:document.querySelector('#main').innerText.slice(0,600)})))+' '+errors.join('; '))}
     await page.setViewportSize({width:1000,height:700});
     console.log('Complete real touch fishing trip: sewing, paired net pulling, hooks, remote hoist, sonar, helm, fish release, rembasage, checkpoint and progression passed.');
    }
    if(destinations[i]==='dinos'){
     await page.setViewportSize({width:1024,height:600});
     await room.getByText('Découvre les dinosaures',{exact:true}).tap();
     const book=page.locator('.dino-book');
     await book.locator('figure img').waitFor();
     const decoded=await page.evaluate(async()=>{
      const {pages,museumPicture}=await import('./dino-museum.mjs');
      const urls=new Set();
      for(const {name} of pages){
       const img=new Image();img.src=await museumPicture(name);await img.decode();
       if(img.naturalWidth<50||img.naturalHeight<30)throw Error(name);
       urls.add(img.src);
      }
      return urls.size;
     });
     assert.equal(decoded,147);
     const picker=book.locator('.dino-current');
     async function pickDino(label){
      await picker.tap();
      const dialog=book.getByRole('dialog');
      assert.equal(await dialog.locator('.dino-list button img').count(),147);
      const option=dialog.getByRole('button',{name:label,exact:true});
      await option.scrollIntoViewIfNeeded();
      await option.locator('img[src]').waitFor();
      await option.locator('img').evaluate(img=>img.decode());
      assert.ok(await dialog.locator('.dino-list img[src]').count()<147);
      const src=await option.locator('img').getAttribute('src');
      await option.tap();
      await book.locator('figure img').waitFor();
      assert.equal(await picker.locator('span').innerText(),label);
      assert.ok(await book.evaluate((b,url)=>[...b.querySelectorAll('.dino-current img,figure img')].every(img=>img.src===url),src));
     }
     for(const label of ['Abelisaurus','Achelousaurus']){
      await pickDino(label);
      await book.locator('figure img').waitFor();
      assert.ok((await book.locator('figure img').getAttribute('alt')).startsWith(label+' ·'));
      await book.locator('summary').tap();
      assert.match(await book.locator('details').innerText(),/Wikimedia Commons/);
      await book.locator('summary').tap();
     }
     assert.equal(await book.locator('dd').count(),4);
     await pickDino('Yuanmousaurus');
     assert.ok(await book.evaluate(b=>b.querySelector('figure').getBoundingClientRect().left>b.querySelector('h2').getBoundingClientRect().left&&b.querySelector('button:last-child')&&b.lastElementChild.getBoundingClientRect().bottom<=innerHeight+2));
     await picker.tap();
     const chooser=book.getByRole('dialog');
     for(const [family,count] of [['Sauropodes',24],['Théropodes',61],['Ornithopodes',28],['Thyréophores',20],['Cératopsiens',14]]){
      await chooser.getByRole('button',{name:family+' ('+count+')',exact:true}).tap();
      assert.equal(await chooser.locator('.dino-list button').count(),count);
     }
     await chooser.getByRole('button',{name:'Triceratops',exact:true}).tap();
     await book.getByText('Continuer',{exact:true}).tap();
     assert.equal(await book.locator('h2').innerText(),'Achelousaurus');
     await book.getByText('Précédent',{exact:true}).tap();
     assert.equal(await book.locator('h2').innerText(),'Triceratops');
     await picker.tap();
     await chooser.getByRole('button',{name:'Tous (147)'}).tap();
     await chooser.getByRole('button',{name:'Diplodocus',exact:true}).tap();
     await book.getByRole('button',{name:'Rex raconte'}).tap();
     assert.doesNotMatch(await book.innerText(),/\?/);
     assert.equal(await book.locator('h2').innerText(),'Diplodocus');
     await picker.tap();
     await book.getByText('Fermer',{exact:true}).tap();
     await book.getByRole('dialog').waitFor({state:'detached'});
     await book.getByText('Pause').tap();
     await book.getByText('Continuer').tap();
     assert.notEqual(await book.locator('h2').innerText(),'Diplodocus');
     await book.getByText('Quiz mélangé').tap();
     await page.locator('.dino-enquiry').getByText('Retour').tap();
     await page.evaluate(async()=>{
      const {pool}=await import('./dino-museum.mjs');
      localStorage.setItem('nu-museum-older-v1-mixed',JSON.stringify([pool.findIndex(x=>x.card==='egg'),pool.findIndex(x=>x.card==='tri')]));
     });
     await room.getByText('Quiz mélangé').tap();
     const mystery=page.locator('.collection-stage[data-stage=mystery]');
     await mystery.waitFor();
     assert.equal(await mystery.locator('img,canvas,video,.collection-figure').count(),0);
     assert.doesNotMatch(await mystery.innerText(),/œuf de dinosaure|dans un œuf|animer|indice/i);
     assert.equal(await mystery.locator('.dino-choices button').count(),3);
     const first=await mystery.locator('h2').innerText();
     await mystery.getByText('Pour chasser',{exact:true}).tap();
     assert.equal(await mystery.locator('h2').innerText(),first);
     await mystery.getByText('Pour couver',{exact:true}).tap();
     await page.locator('.dino-enquiry').getByText('Continuer').tap();
     assert.notEqual(await mystery.locator('h2').innerText(),first);
     await mystery.getByText('Retour').tap();
     await room.waitFor();
     await page.setViewportSize({width:1000,height:700});
    }
    if(destinations[i]==='science'){
     await page.setViewportSize({width:1024,height:600});
     await room.getByRole('button',{name:/Glace/}).tap();
     const lab=page.locator('.collection-stage[data-stage=experiment]');
     await lab.waitFor();
     for(const name of ['Glace','Aimant','Graine','Arc-en-ciel']){
      await lab.getByRole('heading',{name,exact:true}).waitFor({timeout:15000});
      assert.equal(await lab.locator('.collection-answers').count(),0);
      const facts=new Set();
      for(let step=0;step<3;step++){
       const before=await lab.locator('svg').innerHTML();
       facts.add(await lab.locator('.bench-fact').innerText());
       if(step===0&&['Glace','Aimant'].includes(name)){
        const slider=lab.locator('input');
        await slider.focus();await slider.press('End');
       }else await lab.locator('.bench-action').tap();
       assert.notEqual(await lab.locator('svg').innerHTML(),before);
      }
      facts.add(await lab.locator('.bench-fact').innerText());
      assert.equal(facts.size,4);
      assert.ok(await lab.evaluate(node=>[...node.querySelectorAll('button')].every(b=>b.getBoundingClientRect().bottom<=innerHeight+1)));
      await lab.getByRole('button',{name:'Continuer'}).waitFor();
      if(name!=='Glace')await lab.getByRole('button',{name:'Continuer'}).tap();
     }
     await room.waitFor();
     assert.equal(await room.locator('.collection-discovery small').count(),4);
     await room.getByRole('button',{name:/Aimant/}).tap();
     await lab.getByRole('button',{name:'Retour',exact:true}).tap();
     await page.setViewportSize({width:1000,height:700});
     await room.waitFor();
    }
   }
   if(screens[i]==='labs'){
    for(const [width,height] of [[1024,600],[1024,768]]){
     await page.setViewportSize({width,height});
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     const result=await page.evaluate(()=>{const root=document.querySelector('.lab-task.tactile-experience');const selectors='button,input[type=range],.workshop-board,.route-board,.workshop-dig canvas,.science-device';const controls=[...root.querySelectorAll(selectors)].filter(b=>b.getClientRects().length&&!b.closest('[hidden]'));const bad=controls.filter(b=>{const r=b.getBoundingClientRect();return r.left< -2||r.right>innerWidth+2||r.bottom>innerHeight+2||r.top<0||b.matches('button')&&r.height<43}).map(b=>({label:b.textContent.slice(0,40),box:b.getBoundingClientRect().toJSON()}));const overflow=[...document.body.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().bottom>innerHeight+3).slice(0,8).map(e=>[e.id||e.className||e.tagName,Math.round(e.getBoundingClientRect().bottom)]);return {workshop:root.dataset.workshop,overflow,bad,scroll:document.documentElement.scrollHeight,viewport:innerHeight}});
     if(destinations[i]==='geography'){
      const board=page.locator('.route-board'),pad=page.locator('.maze-pad');
      const avatar=board.locator('.route-explorer[aria-label=Arthur] img');
      await avatar.waitFor({timeout:15000});
      assert.ok(await avatar.evaluate(async img=>{await img.decode();return img.naturalWidth>0&&img.getBoundingClientRect().height>20}));
      assert.equal(await page.locator('.lab-task .activity-progress').isVisible(),false);
      const start=await board.getAttribute('data-position');
      await pad.locator('.left').tap();
      assert.equal(await board.getAttribute('data-position'),start);
      const up=await board.locator('.maze-cell').nth(Number(start)).locator('.up').count();
      await pad.locator(up?'.up':'.right').tap();
      assert.notEqual(await board.getAttribute('data-position'),start);
      await pad.locator(up?'.down':'.left').tap();
      assert.equal(await board.getAttribute('data-position'),start);
     }
     assert.deepEqual(result.bad,[],JSON.stringify(result));assert.ok(result.scroll<=result.viewport+3,JSON.stringify(result));
    }
    await page.setViewportSize({width:1000,height:700});
    console.log('Whole workshop viewport available without mandatory scroll:',destinations[i]);
   }
   const before=await saved();
   await page.locator('#nav').getByRole('button',{name:'Retour',exact:true}).click();
   if(nestedLab){await page.locator('[data-world-lab="'+destinations[i]+'"]').waitFor();await page.locator('#nav').getByRole('button',{name:'Retour',exact:true}).click();}
   await page.frameLocator('iframe').locator('canvas[data-map-mode=illustrated]').waitFor({timeout:120000});
   assert.deepEqual(await saved(),before);
   console.log('Main shell activity round trip:',destinations[i]);
 }
 assert.deepEqual(errors,[]);
 console.log('All thirteen illustrated main shell round trips passed.');
 const art=page.frameLocator('iframe').locator('canvas[data-map-mode=illustrated]');await art.waitFor({timeout:120000});
 await page.frameLocator('iframe').locator('#rex').click();
 // The canvas publishes Rex's mode on the next animation frame.
 await page.frameLocator('iframe').locator('canvas[data-map-mode=illustrated][data-rex-mode=road]').waitFor({timeout:5000});
 assert.equal(await art.getAttribute('data-rex-mode'),'road');
 await page.waitForTimeout(1600);
 assert.ok(await art.evaluate(async cv=>{const {roadDistance}=await import('./adventure-map-layout.mjs');return roadDistance(JSON.parse(cv.dataset.rexPosition))<.1}));
 await page.frameLocator('iframe').locator('#rex').click();
 const savedBeforeSwitch=await saved();
 await page.locator('#nav').getByRole('button',{name:'Profils',exact:true}).click();
 await page.locator('[data-profile=adult1]').click();
 await page.locator('form input').waitFor();
 assert.equal(await page.locator('iframe').count(),0);
 await page.locator('#nav').getByRole('button',{name:'Profils',exact:true}).click().catch(async()=>{await page.reload();});
 if(await page.locator('#main').getAttribute('data-screen')!=='profiles')await page.locator('#nav').getByRole('button',{name:'Profils',exact:true}).click();
 await page.locator('[data-profile=older]').click();
 await page.getByText('Ma carte des aventures',{exact:true}).click();
 await page.frameLocator('iframe').locator('canvas[data-map-mode=illustrated]').waitFor({timeout:120000});
 assert.deepEqual(await saved(),savedBeforeSwitch);
 console.log('Main shell profile switch preserves positions and requires adult authentication.');
 const backupMap=await page.evaluate(async()=>{const {createBackup,sha256,readMapPositions}=await import('./backup.mjs');const b=createBackup(localStorage,sha256),archive=await b.inspect(await b.pack());return JSON.stringify(archive['map-positions'])===JSON.stringify(readMapPositions(localStorage))});
 assert.ok(backupMap);console.log('Main family backup includes the four map profile positions.');

 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);
 try{
 await page.reload();
 await page.locator('#main[data-screen=profiles]').waitFor();
 assert.deepEqual(await page.evaluate(async()=>{
   const manifest=await (await fetch('./manifest.webmanifest')).json();
   return Promise.all(manifest.icons.map(async icon=>{
     const image=new Image();image.src=icon.src;await image.decode();
     return [icon.src,image.naturalWidth,image.naturalHeight,icon.purpose];
   }));
 }),[['./famille-logo-192.png',192,192,'any'],['./famille-logo-512.png',512,512,'any'],['./famille-logo-512.png',512,512,'maskable']]);
 await page.locator('#main[data-screen=profiles] [data-profile=older]').click();
 await page.getByText('Ma carte des aventures',{exact:true}).click();
 await page.frameLocator('iframe').locator('canvas[data-map-mode=illustrated]').waitFor({timeout:120000});
 await page.frameLocator('iframe').locator('#center').click();
 assert.deepEqual(await saved(),savedBeforeSwitch);
 console.log('Main immersive map opens offline with preserved positions.');
 }finally{await context.setOffline(false)}
 const other=await browser.newContext();
 try{
 const b=await other.newPage();await b.goto((process.env.PREVIEW_BASE||'http://127.0.0.1:8000')+'/family/immersive-world-preview.html');
 for(const [p,profile,peer] of [[page,'older','younger'],[b,'younger','older']]){
 await p.evaluate(async ({profile,peer})=>{const {createMapLink}=await import('./immersive-world-link.mjs');window.testPosition={x:1,y:1};window.testPeers=[];window.testLink=createMapLink({grid:[[0,0,0],[0,0,0],[0,0,0]],profile,peerProfile:peer,authorize:async()=>true,position:()=>window.testPosition,onPeers:v=>window.testPeers=v})},{profile,peer});
 }
 const offer=await page.evaluate(()=>window.testLink.makeOffer());
 const answer=await b.evaluate(s=>window.testLink.acceptOffer(s),offer);
 await page.evaluate(s=>window.testLink.acceptAnswer(s),answer);
 await page.evaluate(()=>window.testLink.approve());await b.evaluate(()=>window.testLink.approve());
 await page.waitForFunction(()=>window.testLink.state().ready);await b.waitForFunction(()=>window.testLink.state().ready);
 const localBefore=await saved();
 await b.evaluate(()=>{window.testPosition={x:2,y:1}});
 await page.waitForFunction(()=>window.testPeers.some(p=>p.profile==='younger'&&p.x===2&&p.y===1));
 assert.deepEqual(await saved(),localBefore);
 await b.evaluate(()=>window.testLink.close());
 await page.waitForFunction(()=>window.testPeers.length===0,{},{timeout:20000});
 await page.evaluate(()=>window.testLink.close());
 console.log('Two isolated browser contexts: real WebRTC presence, movement, disconnect and local save protection passed.');
 }finally{await other.close()}
}finally{await browser.close()}


