const {test,expect}=require('@playwright/test');
for(const [width,height] of [[1920,1080],[1366,768],[768,1024],[430,900]])test('real summon '+width+'x'+height,async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:1366,height:768});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(()=>{const original=window.TharisArenaSession;window.TharisArenaSession={...original,createSession(config,view){return original.createSession({...config,enemyDeck:config.enemyDeck.map(c=>({...c,cost:10}))},view)}}});
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.library.json').then(r=>r.json());const cheap=data.records.filter(r=>TharisArenaCatalog.validFieldImage(r.fieldImage)).sort((a,b)=>a.cost-b.cost)[0];await window.tharisEnterArena({name:'Card visual test',cards:Array(40).fill(cheap.image)},{name:'Tester'},{mode:'free'});});
 const d=page.locator('#tdBattle'),own=d.locator('[aria-label="Seu campo"] .td-arena-slot'),pass=page.locator('#tdPassFlag');
 const idle=()=>expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await idle();
 const hand=page.locator('#tdBattleHand button img');
 await expect(hand.first()).toBeAttached();
 for(let n=0;n<10 && !(await page.locator('#tdBattleHand button[data-affordable="true"]').count());n++){await pass.click();await idle();}
 const card=page.locator('#tdBattleHand button[data-affordable="true"]').first();
 await card.focus();await card.press('Enter');await expect(card).toHaveAttribute('aria-pressed','true');await own.nth(0).click();await idle();
 await expect(own.nth(0)).toHaveAttribute('data-filled','true');
 const field=own.nth(0).locator('.td-card-visual-field > img');
 await expect(field).toBeAttached();
 await page.setViewportSize({width,height});
 await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#tdBattleHand img,.td-card-visual-field img')].map(i=>i.decode()));});
 expect(await hand.evaluateAll(xs=>xs.length>0&&xs.every(x=>x.getAttribute('src').startsWith('assets/galeria/cartas/')&&!x.dataset.completeSrc))).toBeTruthy();
 expect(await field.evaluate(i=>[getComputedStyle(i).objectFit,getComputedStyle(i).clipPath,getComputedStyle(i.parentElement).aspectRatio,i.naturalWidth>0])).toEqual(['contain','none','388 / 772',true]);
 await page.mouse.move(0,0);await page.screenshot({path:'captures/arena-'+width+'x'+height+'.png'});
});
