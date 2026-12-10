const {test,expect}=require('@playwright/test');
const names=['Simple_Ribbon_Sword','Simple_Ribbon_Parent','Simple_Sprite_FixedYAxis','Simple_Ring_Shape2','Simple_Track1','Laser02','Simple_Ring_Shape1','Laser01','block'];
for(const name of names)test('native effect '+name,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/effekseer/'))errors.push(r.status()+' '+r.url())});
 await page.goto('http://127.0.0.1:8765/assets/effekseer-lab.html');
 await expect(page.locator('#status')).toHaveAttribute('data-state','ready',{timeout:30000});
 await page.locator('#effect').selectOption({label:name+'.efk'});
 await page.locator('#loop').check();await page.locator('#play').click();
 await expect(page.locator('#status')).toHaveAttribute('data-state','playing',{timeout:30000});
 await page.evaluate(()=>{for(const [id,v] of Object.entries({scale:'2',speed:'1.5',color:'#ff8844',x:'1',y:'1',rotation:'30'})){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input'))}});
 await page.waitForTimeout(2200);
 const metrics=await page.locator('#metrics').innerText();console.log('EFFEKSEER',name,metrics);expect(metrics).toMatch(/FPS [0-9.]+ \| p95 [0-9.]+ ms/);
 await page.evaluate(()=>{window.__effekseerProbe={changed:0}});await expect.poll(()=>page.evaluate(()=>window.__effekseerProbe.changed),{timeout:10000}).toBeGreaterThan(10);await page.evaluate(()=>{delete window.__effekseerProbe});
 await page.locator('#stop').click();await expect(page.locator('#status')).toHaveAttribute('data-state','ready');expect(errors).toEqual([]);
});
