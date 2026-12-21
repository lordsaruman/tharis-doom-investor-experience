const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8765/index.html';
test('cinematic portal preparation and persistence',async({page})=>{
 await page.goto(url);await page.locator('nav a[href="#arena"]').click();
 await expect(page.locator('#tdCinematicEntrance')).toBeVisible();
 await page.frameLocator('#tdCinematicEntrance iframe').locator('#tdCinematicPrepare').click();
 await expect(page.locator('#sbArena')).toBeVisible();
 await page.locator('#sbArenaFactions button').nth(2).click();
 await page.locator('#sbArenaMode').selectOption('free');
 await page.locator('#sbArenaProfile').selectOption('defensive');
 await page.reload();await page.locator('nav a[href="#arena"]').click();await page.frameLocator('#tdCinematicEntrance iframe').locator('#tdCinematicPrepare').click();
 await expect(page.locator('#sbArenaFactions button').nth(2)).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#sbArenaMode')).toHaveValue('free');
 await expect(page.locator('#sbArenaProfile')).toHaveValue('defensive');
});
test('cinematic portal invalid catalog redirects to preparation',async({page})=>{
 await page.route('**/arena-creature-catalog.snapshot.json',route=>route.fulfill({status:503,body:''}));
 await page.goto(url);await page.locator('nav a[href="#arena"]').click();await page.frameLocator('#tdCinematicEntrance iframe').locator('#tdCinematicEnter').click();
 await expect(page.locator('#sbArena')).toBeVisible();await expect(page.locator('#sbArenaPrepare')).toBeDisabled();
 await expect(page.locator('#tdBattle')).not.toBeVisible();
});
test('cinematic portal valid deck starts battle',async({page})=>{
 page.on('pageerror',e=>console.log('[PvE pageerror]',e.stack||e.message));
 page.on('dialog',async d=>{console.log('[PvE dialog]',d.type(),d.message());await d.dismiss()});
 page.on('response',r=>{if(r.url().includes('arena-creature-catalog'))console.log('[PvE catalog]',r.status(),r.url())});
 await page.goto(url);await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 await page.evaluate(()=>{const original=window.tharisEnterArena;window.__pveTrace=[];window.addEventListener('message',e=>{if(e.data?.arenaV2)window.__pveTrace.push({action:e.data.arenaV2,origin:e.origin})});window.tharisEnterArena=function(...args){window.__pveTrace.push({enter:true,deck:args[0]?.cards,options:args[2]});return original.apply(this,args)}});
 await page.locator('nav a[href="#arena"]').click();await page.frameLocator('#tdCinematicEntrance iframe').locator('#tdCinematicEnter').click();
 try{await expect(page.locator('#tdBattle')).toBeVisible({timeout:30000});}finally{console.log('[PvE runtime]',JSON.stringify(await page.evaluate(()=>({trace:window.__pveTrace,portal:document.getElementById('tdCinematicEntrance').open,preparation:document.getElementById('sbArena').open,disabled:document.getElementById('sbArenaPrepare').disabled,status:document.getElementById('sbArenaStatus').textContent,mode:document.getElementById('sbArenaMode').value,battle:document.getElementById('tdBattle').open,busy:document.getElementById('tdBattle').dataset.busy,cards:window.tharisPublicCards.length}))))}
});

test('V2 lobby ends at mutual confirmation', async ({page,browser}) => {
  test.skip(!process.env.PLAYER_BETA_URL,'Online lobby requires a running Beta API');
  test.setTimeout(90000);
  const url=process.env.PLAYER_BETA_URL;
  await page.goto(url);
  await page.locator('nav a[href="#arena"]').click();
  const portal=page.frameLocator('#tdCinematicEntrance iframe');
  await portal.locator('#pvp').click();
  const a=portal.frameLocator('#notice iframe');
  await a.locator('#name').fill('Ana');
  const second=await browser.newPage();
  await second.goto(url);
  await second.locator('nav a[href="#arena"]').click();
  const other=second.frameLocator('#tdCinematicEntrance iframe');
  await other.locator('#pvp').click();
  const b=other.frameLocator('#notice iframe');
  await b.locator('#name').fill('Bruno');
  const act=(who,action)=>who.locator('[data-act="'+action+'"]').click();
  for (const mode of ['create','queue']) {
    await act(a,mode);
    if(mode==='create'){
      await expect(a.locator('#code')).toHaveText(/^[A-F0-9]{6}$/);
      await b.locator('#invite').fill(await a.locator('#code').textContent());
      await b.locator('form button').click();
    } else await act(b,'queue');
    await expect(a.locator('#people')).toContainText('Bruno');
    await expect(b.locator('#people')).toContainText('Ana');
    await Promise.all([act(a,'accept'),act(b,'accept')]);
    for(const who of [a,b]) await expect(who.locator('#title')).toHaveText('Encontro confirmado');
    await act(a,'leave');
    await expect(b.locator('#home')).toBeVisible();
  }
  await second.close();
  await portal.locator('#notice button').click();
  await portal.locator('#close').click();
  await expect(page.locator('#tdCinematicEntrance')).not.toBeVisible();
});

test('FX temporal capture and motion controls',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});
 await page.emulateMedia({reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.locator('nav a[href="#arena"]').click();
 const f=page.frameLocator('#tdCinematicEntrance iframe');
 await expect(f.locator('#flags')).toBeVisible();
 await f.locator('#flags').evaluate(c=>new Promise((resolve,reject)=>{const start=performance.now();function check(){if(c.width&&c.height&&c.getContext('2d').getImageData(Math.round(c.width*.17),Math.round(c.height*.2),1,1).data[3])resolve();else if(performance.now()-start>10000)reject(Error('Flag canvas did not paint'));else requestAnimationFrame(check)}check()}));
 const fs=require('node:fs');fs.mkdirSync('captures/fx-temporal',{recursive:true});
 const samples=[];
 for(let i=0;i<12;i++){samples.push(await f.locator('#flags').evaluate(c=>c.toDataURL()));await page.screenshot({path:'captures/fx-temporal/frame-'+String(i).padStart(2,'0')+'.png'});await page.waitForTimeout(180);}
 expect(new Set(samples).size).toBeGreaterThan(1);
 await f.locator('#settings').click();await f.locator('[data-fx="flags"]').uncheck();await expect(f.locator('#flags')).toBeHidden();await f.locator('[data-fx="flags"]').check();await f.locator('#prefs button').click();
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);
 expect(await f.locator('#flags').evaluate(c=>c.getContext('2d').getImageData(Math.round(c.width*.17),Math.round(c.height*.2),1,1).data[3])).toBe(0);
 expect(errors).toEqual([]);
});
