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

test('V2 private local duel and return', async ({page}) => {
  await page.goto(url);
  await page.locator('nav a[href="#arena"]').click();
  const f = page.frameLocator('#tdCinematicEntrance iframe');
  const click = action => f.locator('[data-action="'+action+'"]').first().click();
  await f.locator('#pvp').click();
  await click('create');
  await click('sol');
  const code = await f.locator('#notice strong').textContent();
  await click('seat1');
  const invite = f.locator('#invite');
  await invite.fill('wrong');
  await invite.press('Enter');
  await expect(f.locator('[role=alert]')).toContainText('inválido');
  await invite.fill(code);
  await invite.press('Enter');
  await click('lua');
  await click('ready');
  await click('ready');
  await expect(f.locator('#duel-title')).toHaveText('Duelo iniciado');
  const slot = (action,index) => f.locator(`[data-action="${action}"][data-index="${index}"]`).click();
  for (let turn=0; turn<30; turn++) {
    await expect(f.locator('#notice .hand')).toHaveCount(0);
    await click('reveal');
    await expect(f.locator('#notice .hand')).not.toContainText(turn%2 ? 'Sol' : 'Lua');
    if (turn<2) {
      await slot('hand',0);
      await slot('self',0);
    }
    if (turn===2 || turn===4) {
      await slot('self',0);
      await slot('enemy',0);
    }
    await click('pass');
  }
  await expect(f.locator('#duel-title')).toHaveText('Vitória do Anfitrião');
  await click('discard');
  await click('back');
  await f.locator('#close').click();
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
