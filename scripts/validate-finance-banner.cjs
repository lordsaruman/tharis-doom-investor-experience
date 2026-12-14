const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 fs.mkdirSync('finance-visual',{recursive:true});
 const page=await browser.newPage({viewport:{width:1795,height:900},reducedMotion:'no-preference'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.locator('nav a[href="#finanças"]').click();
 const banner=page.locator('#finanças .fn-banner');
 await banner.waitFor({state:'visible'});
 await page.evaluate(()=>document.fonts.ready);
 const result=await banner.evaluate(async el=>{
 const frame=el.querySelector('.fn-frame'), scene=el.querySelector('.fn-scene');
 const panel=document.querySelector('#finanças .fn-kpis>div');
 const cs=getComputedStyle(el), ps=getComputedStyle(panel), fs=getComputedStyle(frame), pp=getComputedStyle(panel,'::before'), bg=getComputedStyle(el,'::after');
 const svg=scene.querySelector('svg'), warp=svg.querySelector('feDisplacementMap');
 const samples=[];
 for(let i=0;i<5;i++){
  samples.push({time:svg.getCurrentTime(),cloth:Number(warp.getAttribute("scale")),water:getComputedStyle(svg.querySelector('.fn-water')).strokeDashoffset,sun:getComputedStyle(svg.querySelector('.fn-sunlight')).opacity,lamp:getComputedStyle(svg.querySelector('.fn-lantern')).opacity,gold:[...svg.querySelectorAll('.fn-spark')].map(x=>getComputedStyle(x).opacity)});
  await new Promise(r=>setTimeout(r,350));
 }
 return {border:cs.borderTopWidth,panelBorder:ps.borderTopWidth,ornament:fs.borderTopWidth,panelOrnament:pp.borderTopWidth,backgroundInset:[bg.top,bg.right,bg.bottom,bg.left],backgroundAnimation:bg.animationName,backgroundTransform:bg.transform,sceneDisplay:getComputedStyle(scene).display,clip:svg.querySelector('#fn-cloth-clip path').getAttribute('d'),samples};
 });
 fs.writeFileSync('finance-visual/measurements.json',JSON.stringify(result,null,2));
 for(let i=0;i<5;i++){await banner.screenshot({path:'finance-visual/banner-'+i+'.png',animations:'allow'});await page.waitForTimeout(650);}
 assert.equal(result.border,result.panelBorder);
 assert.equal(result.ornament,result.panelOrnament);
 assert.deepEqual(result.backgroundInset,['0px','0px','0px','0px']);
 assert.equal(result.backgroundAnimation,'none');assert.equal(result.backgroundTransform,'none');
 assert.notEqual(result.sceneDisplay,'none');
 for(const key of ['cloth','water','sun','lamp','gold'])assert(new Set(result.samples.map(x=>JSON.stringify(x[key]))).size>1,key+' must vary');
 console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
