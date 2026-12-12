const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8765/index.html';
test('cinematic portal preparation and persistence',async({page})=>{
 await page.goto(url);await page.locator('nav a[href="#arena"]').click();
 await expect(page.locator('#tdCinematicEntrance')).toBeVisible();
 await page.locator('#tdCinematicPrepare').click();
 await expect(page.locator('#sbArena')).toBeVisible();
 await page.locator('#sbArenaFactions button').nth(2).click();
 await page.locator('#sbArenaMode').selectOption('free');
 await page.locator('#sbArenaProfile').selectOption('defensive');
 await page.reload();await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();
 await expect(page.locator('#sbArenaFactions button').nth(2)).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#sbArenaMode')).toHaveValue('free');
 await expect(page.locator('#sbArenaProfile')).toHaveValue('defensive');
});
test('cinematic portal invalid catalog redirects to preparation',async({page})=>{
 await page.route('**/arena-creature-catalog.snapshot.json',route=>route.fulfill({status:503,body:''}));
 await page.goto(url);await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicEnter').click();
 await expect(page.locator('#sbArena')).toBeVisible();await expect(page.locator('#sbArenaPrepare')).toBeDisabled();
 await expect(page.locator('#tdBattle')).not.toBeVisible();
});
test('cinematic portal valid deck starts battle',async({page})=>{
 await page.goto(url);await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicEnter').click();
 await expect(page.locator('#tdBattle')).toBeVisible({timeout:30000});
});
