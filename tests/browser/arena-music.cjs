const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try{
 const page=await browser.newPage();
 page.setDefaultTimeout(6000);
 const src='/assets/arena/strength-of-a-thousand-men.mp3';
 const path=process.env.ARENA_TEST_MP3||'.'+src;
 assert(fs.existsSync(path),'MP3 ausente');
 let loads=0;
 const external=[];
 await page.addInitScript(()=>{
   window.Audio=new Proxy(Audio,{construct(Target,args){
     const audio=new Target(...args);
     if(!args.length)window.music=audio;
     return audio;
   }});
 });
 await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='http://127.0.0.1:8765'){
     external.push(url.hostname);
     return route.abort();
   }
   if(url.pathname===src){
     loads++;
     const bytes=fs.readFileSync(path);
     const range=/^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range||'');
     const headers={'Accept-Ranges':'bytes'};
     if(!range)return route.fulfill({path,headers,contentType:'audio/mpeg'});
     const start=Number(range[1]),end=Math.min(Number(range[2]||bytes.length-1),bytes.length-1);
     headers['Content-Range']='bytes '+start+'-'+end+'/'+bytes.length;
     return route.fulfill({status:206,headers,body:bytes.subarray(start,end+1),contentType:'audio/mpeg'});
   }
   const file='.'+url.pathname;
   return fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.abort();
 });
 async function enter(){
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
   await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Music',cards:Array(40).fill(data.records[0].image)},{name:'Tester'})});
 }
 await enter();
 const gear=page.locator('#arenaGear'),options=page.locator('#arenaOptions'),toggle=options.locator('input').first();
 await gear.click();
 assert.equal(await toggle.isChecked(),true);
 await page.selectOption('#tdBattleQuality','low');
 assert.equal(await page.getAttribute('#tdBattle','data-quality'),'low');
 const playing=()=>page.waitForFunction(()=>window.music instanceof HTMLAudioElement&&!music.paused&&music.currentTime>0);
 await playing();
 assert.equal(await page.evaluate(()=>music.volume),0.35);
 assert.equal(await page.locator('#arenaSettings iframe,#arenaSettings audio').count(),0);
 assert(await page.evaluate(()=>!music.isConnected&&!music.controls&&music.loop));
 await options.locator('[type=range]').fill('61');
 assert.equal(await page.evaluate(()=>music.volume),0.61);
 console.log('duration',await page.evaluate(()=>music.duration));
 const nearEnd=async()=>{
   await page.waitForFunction(()=>Number.isFinite(music.duration)&&music.seekable.length>0);
   await page.evaluate(()=>{music.currentTime=music.duration-.6});
   await page.waitForFunction(()=>!music.seeking&&music.currentTime>music.duration-1);
 };
 await nearEnd();
 await page.waitForFunction(()=>music.currentTime<1&&!music.paused);
 await options.locator('input').last().uncheck();
 await nearEnd();
 await page.waitForFunction(()=>music.ended);
 await toggle.uncheck();
 await toggle.check();
 await playing();
 await page.keyboard.press('Escape');
 assert.equal(await options.isVisible(),false);
 await page.click('#tdBattleExit');
 const stopped=()=>page.waitForFunction(()=>music.paused&&!music.hasAttribute('src')&&music.currentTime===0);
 await stopped();
 await enter();
 await gear.click();
 await playing();
 assert(await page.evaluate(()=>music.volume===0.61&&!music.loop));
 assert.equal(await page.getAttribute('#tdBattle','data-quality'),'low');
 await toggle.uncheck();
 await stopped();
 const before=loads;
 await enter();
 await gear.click();
 assert.equal(await toggle.isChecked(),false);
 assert.equal(loads,before);
 assert(!external.some(host=>/youtube|ytimg|googlevideo/.test(host)));
 console.log('PASS Chromium',browser.version(),loads,'MP3 requests',process.env.ARENA_TEST_MP3?'fixture':'asset');
 }finally{await browser.close()}
})();
