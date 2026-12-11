'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url='http://127.0.0.1:8080/docs/home-cinema/cin-02/';
const out=__dirname+'/evidence/';
(async()=>{
  const browser=await chromium.launch(process.env.CIN_CHROME_CHANNEL?{channel:process.env.CIN_CHROME_CHANNEL}:{});
  const metrics={browser:browser.version(),node:process.version,seconds:Number(process.env.CIN_BENCH_SECONDS||30),profiles:{}};
  try{
    for(const [name,options] of [
      ['desktop',{viewport:{width:1440,height:900}}],
      ['mobile',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],
      ['reduced',{viewport:{width:1440,height:900},reducedMotion:'reduce'}]
    ]){
      const page=await browser.newPage(options);
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      await page.goto(url);
      const status=page.locator('#status'), canvas=page.locator('canvas');
      await page.waitForFunction(()=>document.querySelector('#status').dataset.ready==='true');
      assert.equal(await canvas.isVisible(),name!=='reduced');
      if(name!=='reduced'){
        const frame=await status.getAttribute('data-frame');
        await page.waitForFunction(f=>document.querySelector('#status').dataset.frame!==f,frame);
        await page.getByRole('button',{name:'Pausar'}).click();
        const frozen=await status.getAttribute('data-frame');
        await page.waitForTimeout(300);
        assert.equal(await status.getAttribute('data-frame'),frozen);
        assert.equal(await status.getAttribute('data-running'),'false');
        await page.getByRole('button',{name:'Continuar'}).click();
        // Simulate document visibility transitions in headless Chromium.
        await page.evaluate(()=>{
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        assert.equal(await status.getAttribute('data-running'),'false');
        await page.evaluate(()=>{
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
        assert.equal(await status.getAttribute('data-running'),'true');
      }
      await page.getByLabel('Zoom 200%').check();
      assert.ok(await page.locator('#stage').evaluate(e=>e.scrollWidth>e.clientWidth));
      await page.getByLabel('Zoom 200%').uncheck();
      await page.screenshot({path:out+name+'.png'});
      const benchmark=async mode=>{
        await page.getByLabel('Imagem').selectOption(mode);
        return page.evaluate(async seconds=>{
          await new Promise(resolve=>setTimeout(resolve,500));
          const times=[];
          await new Promise(resolve=>{
            let start,last;
            function frame(t){
              start??=t;
              if(last!==undefined)times.push(t-last);
              last=t;
              if(t-start<seconds*1000)requestAnimationFrame(frame);else resolve();
            }
            requestAnimationFrame(frame);
          });
          times.sort((a,b)=>a-b);
          return {samples:times.length,medianMs:times[Math.floor(times.length*.5)],p95Ms:times[Math.floor(times.length*.95)],
            jsHeapBytes:performance.memory?.usedJSHeapSize??null,
            canvas:[document.querySelector('canvas').width,document.querySelector('canvas').height],
            overflow:document.documentElement.scrollWidth>innerWidth};
        },metrics.seconds);
      };
      metrics.profiles[name]=name==='reduced'?{static:true}:{original:await benchmark('original'),composed:await benchmark('composed')};
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.setViewportSize({width:420,height:700});
      await page.waitForFunction(()=>document.querySelector('canvas').width<=630);
      assert.deepEqual(errors,[]);
      await page.getByRole('link',{name:'Voltar à abertura'}).click();
      await page.locator('#inicio').waitFor({state:'visible'});
      await page.close();
      console.log(name+' passed');
    }
    const fallback=await browser.newPage();
    await fallback.route('**/evidence/atlas/w01-water.png',route=>route.abort());
    await fallback.goto(url);
    await fallback.waitForFunction(()=>document.querySelector('#status').dataset.ready==='fallback');
    assert.ok(await fallback.locator('#art').evaluate(im=>im.complete&&im.naturalWidth===1672));
    assert.equal(await fallback.locator('canvas').isVisible(),false);
    console.log('asset failure fallback passed');
    fs.writeFileSync(out+'metrics.json',JSON.stringify(metrics,null,2)+'\n');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
