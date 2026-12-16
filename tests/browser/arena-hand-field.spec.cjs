const {test,expect}=require('@playwright/test');
for(const [width,height] of [[1920,1080],[1366,768],[768,1024],[430,900]])test('card rendering '+width+'x'+height,async({page})=>{
 await page.setViewportSize({width:width<height?height:width,height:width<height?width:height});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.locator('nav a[href="#arena"]').click();
 await page.frameLocator('#tdCinematicEntrance iframe').locator('#tdCinematicEnter').click();
 await expect(page.locator('#tdBattle')).toBeVisible({timeout:30000});
 await page.setViewportSize({width,height});
 const hand=page.locator('#tdBattleHand button img');
 await expect(hand.first()).toBeAttached();
 expect(await hand.evaluateAll(xs=>xs.every(x=>x.getAttribute('src').startsWith('assets/galeria/cartas/')&&!x.dataset.completeSrc))).toBeTruthy();
 const css=await page.evaluate(()=>{const v=document.createElement('span');v.className='td-card-visual td-card-visual-field';const i=document.createElement('img');v.append(i);document.querySelector('#tdBattle').append(v);const s=getComputedStyle(i),a=getComputedStyle(v).aspectRatio;const result=[s.objectFit,s.clipPath,a];v.remove();return result});
 expect(css).toEqual(['contain','none','388 / 772']);
 await page.screenshot({path:'captures/arena-'+width+'x'+height+'.png'});
});
