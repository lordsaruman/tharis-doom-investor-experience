const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try{
 const page=await browser.newPage();
 page.setDefaultTimeout(6000);
 const live=process.env.LIVE;
 page.on('pageerror',e=>console.log(e.message));
 await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin==='http://127.0.0.1:8765'){
     const path='.'+url.pathname;
     return fs.existsSync(path)&&fs.statSync(path).isFile()?route.fulfill({path}):route.abort();
   }
   if(url.pathname==='/iframe_api'&&!live)return route.fulfill({body:`
     window.YT={Player:class{
       constructor(el,opts){window.music=this;this.opts=opts;queueMicrotask(()=>opts.events.onReady({target:this}))}
       setVolume(v){this.volume=v}
       playVideo(){this.plays=(this.plays||0)+1}
       seekTo(t){this.seek=t}
       destroy(){this.dead=true}
     }};
     onYouTubeIframeAPIReady()`,contentType:'application/javascript'});
   return live&&/\.(youtube\.com|ytimg\.com|googlevideo\.com)$/.test(url.hostname)?route.continue():route.abort();
 });
 async function enter(){
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
   await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Music',cards:Array(40).fill(data.records[0].image)},{name:'Tester'})});
 }
 await enter();
 const gear=page.locator('#arenaGear'),options=page.locator('#arenaOptions'),toggle=options.locator('input').first();
 await gear.click();
 assert.equal(await page.evaluate(()=>!!window.YT),false);
 await page.selectOption('#tdBattleQuality','low');
 assert.equal(await page.getAttribute('#tdBattle','data-quality'),'low');
 await toggle.check();
 if(live){
   await page.waitForTimeout(9000);
   console.log(await page.evaluate(()=>[document.querySelector('#arenaVideo').innerText,document.querySelector('#arenaVideo iframe')?.src,window.YT?.get?.(document.querySelector('#arenaVideo iframe')?.id)?.getPlayerState?.()]));
   return;
 }
 await page.waitForFunction(()=>window.music?.plays===1);
 assert.equal(await page.evaluate(()=>music.opts.videoId),'jIxas0a-KgM');
 await options.locator('[type=range]').fill('61');
 const end=()=>page.evaluate(()=>{music.opts.events.onStateChange({target:music,data:0});return [music.plays,music.volume,music.seek]});
 assert.deepEqual(await end(),[2,61,0]);
 await options.locator('input').last().uncheck();
 assert.deepEqual(await end(),[2,61,0]);
 await page.keyboard.press('Escape');
 assert.equal(await options.isVisible(),false);
 await page.click('#tdBattleExit');
 await page.waitForFunction(()=>music.dead);
 await enter();
 await page.waitForFunction(()=>window.music?.volume===61);
 assert.equal(await page.getAttribute('#tdBattle','data-quality'),'low');
 await gear.click();
 assert.deepEqual(await end(),[1,61,undefined]);
 await toggle.uncheck();
 assert(await page.evaluate(()=>music.dead));
 console.log('PASS Chromium',browser.version());
 }finally{await browser.close()}
})();
