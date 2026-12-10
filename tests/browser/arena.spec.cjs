const {test,expect}=require('@playwright/test');
test('verified arena opens, passes, summons and reopens',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Playtest',cards:Array(40).fill(cheap.image)},{name:'Tester'});});
 await expect(page.locator('#tdBattle')).toBeVisible();
 await expect(page.locator('#tdBattleHand button')).toHaveCount(6);
 await page.locator('#tdPassFlag').click();
 await expect(page.locator('#tdBattle .td-turn-label')).toHaveText('Rodada 2 / 15',{timeout:30000});
 await page.locator('#tdBattleHand button').first().click();
 await page.locator('#tdBattle [aria-label="Seu campo"] button').first().click();
 await expect(page.locator('#tdBattle [aria-label="Seu campo"] button').first()).toHaveAttribute('data-filled','true');
 await page.locator('#tdBattleExit').click();
 await expect(page.locator('#tdBattle')).not.toBeVisible();
 expect(errors).toEqual([]);
});
