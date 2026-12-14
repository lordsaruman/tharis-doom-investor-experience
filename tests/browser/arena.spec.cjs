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

test('combat animation, persistent damage and clean reopen',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 const open=()=>page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Combat test',cards:Array(40).fill(cheap.image)},{name:'Tester'});});
 const dialog=page.locator('#tdBattle'),own=dialog.locator('[aria-label="Seu campo"] .td-arena-slot'),enemy=dialog.locator('[aria-label="Campo adversário"] .td-arena-slot');
 const idle=()=>expect(dialog).toHaveAttribute('data-busy','false',{timeout:60000});
 await open();await idle();
 await page.locator('#tdPassFlag').click();await idle();
 await page.locator('#tdBattleHand button').first().click();await own.first().click();await expect(dialog.locator('.td-b01-response[data-kind="summon"]')).toBeAttached();await idle();
 await page.locator('#tdPassFlag').click();await idle();
 await expect(own.first()).toHaveAttribute('data-ready','true');
 await expect(dialog.locator('[aria-label="Campo adversário"] [data-targetable="true"]')).toHaveCount(0);
 // Enemy first summons in round 2; shadows expire at its round 3 turn.
 await page.locator('#tdPassFlag').click();await idle();
 await expect(own.first()).toHaveAttribute('data-ready','true');
 await dialog.getByRole('slider',{name:'Zoom do tabuleiro'}).evaluate(el=>{el.value='110';el.dispatchEvent(new Event('input',{bubbles:true}))});
 await own.first().click();
 const target=dialog.locator('[aria-label="Campo adversário"] .td-arena-slot[data-targetable="true"]').first();
 await expect(target).toBeVisible();
 // AI rear creatures become targetable on its following turn unless protected.
 const index=await target.evaluate(el=>Array.from(el.closest('[aria-label="Campo adversário"]').querySelectorAll('.td-arena-slot')).indexOf(el));
 const fixed=enemy.nth(index);
 const before=Number(await fixed.getAttribute('data-life'));
 await target.click();
 await expect(dialog.locator('.td-combat-fx.td-card-visual [data-stat=life]')).toHaveCount(1,{timeout:5000});
 await expect(dialog.locator('.td-b01-response[data-kind="impact"]')).toBeAttached();await expect(dialog.locator('.td-b01-response')).toHaveCSS('pointer-events','none');
 await expect(dialog.locator('.td-combat-text').first()).toBeVisible();
 expect(await fixed.getAttribute('data-life')).not.toBe(String(before));
 await expect(dialog.locator('.td-combat-fx.td-card-visual')).toBeAttached();
 await idle();await expect(dialog.locator('.td-arena-flight')).toHaveCount(0);await expect(dialog.locator('.td-b01-response')).toHaveCount(0);
 const after=await fixed.getAttribute('data-life');expect(after===''||Number(after)<before).toBeTruthy();
 await page.locator('#tdBattleExit').click();await expect(dialog).not.toBeVisible();
 await open();await idle();await expect(dialog.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);
 await expect(page.locator('#tdBattleHand button')).toHaveCount(6);expect(errors).toEqual([]);
});

test('complete match through browser controls',async({page})=>{
 test.setTimeout(180000);
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Full match',cards:Array(40).fill(cheap.image)},{name:'Tester'});});
 const d=page.locator('#tdBattle'),pass=page.locator('#tdPassFlag');
 for(let round=1;round<=15;round++){
  await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
  if(await d.getAttribute('data-phase')==='finished')break;
  const hand=page.locator('#tdBattleHand button').first(),empty=d.locator('[aria-label="Seu campo"] [data-filled="false"]').first();
  if(round>=2&&await hand.count()&&await empty.count()){await hand.click();await empty.click();await expect(d).toHaveAttribute('data-busy','false');}
  await pass.click();await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 }
 await expect(d).toHaveAttribute('data-phase','finished');await expect(pass).toBeDisabled();await expect(page.locator('#tdMissionText')).toHaveText(/Vitória|Derrota|Empate/);const panel=d.locator('#tdArenaResults');await expect(panel).toBeVisible();await expect(panel.locator('h2')).toHaveText(/Vitória|Derrota|Empate/);await expect(panel.locator('tbody tr')).toHaveCount(6);const score=await panel.locator('tbody tr').first().locator('td').allTextContents();await expect(page.locator('#tdMissionText')).toContainText(score.join(' × '));await expect(d).toHaveAttribute('data-history','saved');const history=await page.evaluate(()=>TharisArenaHistory.create(localStorage).list());expect(history).toHaveLength(1);expect(history[0].summary.rounds).toBe(15);await panel.getByRole('button',{name:'Revanche'}).click();await expect(d).toHaveAttribute('data-phase','playing');await expect(d).toHaveAttribute('data-busy','false');await expect(d).toHaveAttribute('data-mode','tutorial');await expect(panel).toBeHidden();await expect(d.locator('.td-turn-label')).toHaveText('Rodada 1 / 15');await expect(d.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);await expect(page.locator('#tdBattleHand button')).toHaveCount(6);await expect(page.locator('#tdMissionTitle')).toHaveText(/Tutorial/);await expect(pass).toBeEnabled();await expect(d.locator('.td-arena-flight')).toHaveCount(0);await page.locator('#tdBattleExit').click();await expect(d).not.toBeVisible();await page.reload();await page.waitForFunction(()=>window.TharisArenaHistory);expect(await page.evaluate(()=>TharisArenaHistory.create(localStorage).list())).toEqual(history);expect(errors).toEqual([]);
});

test('exit during summon flight and reopen without stale state',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 const open=()=>page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Cancel test',cards:Array(40).fill(cheap.image)},{name:'Tester'});});
 const d=page.locator('#tdBattle'),idle=()=>expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await open();await idle();await page.locator('#tdPassFlag').click();await idle();
 await page.locator('#tdBattleHand button').first().click();await d.locator('[aria-label="Seu campo"] button').first().click();
 await expect(d.locator('.td-arena-flight').first()).toBeAttached();
 await page.evaluate(()=>document.getElementById('tdBattle').close());
 await expect(d).not.toBeVisible();await expect(d.locator('.td-arena-flight')).toHaveCount(0);
 await open();await idle();await expect(d.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);
 await expect(page.locator('#tdBattleHand button')).toHaveCount(6);expect(errors).toEqual([]);
});

test('exit during combat flight and clean reopen',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 const open=()=>page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Combat test',cards:Array(40).fill(cheap.image)},{name:'Tester'});});
 const dialog=page.locator('#tdBattle'),own=dialog.locator('[aria-label="Seu campo"] .td-arena-slot'),enemy=dialog.locator('[aria-label="Campo adversário"] .td-arena-slot');
 const idle=()=>expect(dialog).toHaveAttribute('data-busy','false',{timeout:60000});
 await open();await idle();
 await page.locator('#tdPassFlag').click();await idle();
 await page.locator('#tdBattleHand button').first().click();await own.first().click();await idle();
 await page.locator('#tdPassFlag').click();await idle();
 await expect(own.first()).toHaveAttribute('data-ready','true');
 await expect(dialog.locator('[aria-label="Campo adversário"] [data-targetable="true"]')).toHaveCount(0);
 // Enemy first summons in round 2; shadows expire at its round 3 turn.
 await page.locator('#tdPassFlag').click();await idle();
 await expect(own.first()).toHaveAttribute('data-ready','true');
 await own.first().click();
 const target=dialog.locator('[aria-label="Campo adversário"] .td-arena-slot[data-targetable="true"]').first();
 await expect(target).toBeVisible();
 // AI rear creatures become targetable on its following turn unless protected.
 const index=await target.evaluate(el=>Array.from(el.closest('[aria-label="Campo adversário"]').querySelectorAll('.td-arena-slot')).indexOf(el));
 const fixed=enemy.nth(index);
 const before=Number(await fixed.getAttribute('data-life'));
 await target.click();
 await expect(dialog.locator('.td-combat-fx.td-card-visual [data-stat=life]')).toHaveCount(1,{timeout:5000});
 await page.evaluate(()=>document.getElementById('tdBattle').close());
 await expect(dialog).not.toBeVisible();await expect(dialog.locator('.td-arena-flight')).toHaveCount(0);
 await open();await idle();await expect(dialog.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);
 await expect(page.locator('#tdBattleHand button')).toHaveCount(6);expect(errors).toEqual([]);
});

test('free battle and tutorial are independent',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('http://127.0.0.1:8765/index.html');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 const open=mode=>page.evaluate(async mode=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Modes',cards:Array(10).fill(data.records[0].image)},{name:'Tester'},{mode});},mode);
 const d=page.locator('#tdBattle');await expect(page.locator('#sbArenaMode option')).toHaveCount(2);
 await open('free');await expect(d).toHaveAttribute('data-mode','free');await expect(page.locator('#tdMissionTitle')).toHaveText('Batalha livre');await page.locator('#tdPassFlag').click();await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});await expect(page.locator('#tdMissionTitle')).toHaveText('Batalha livre');await page.locator('#tdBattleExit').click();await expect(d).not.toBeVisible();
 await open('tutorial');await expect(d).toHaveAttribute('data-mode','tutorial');await expect(page.locator('#tdMissionTitle')).toHaveText(/Tutorial/);
});

test('free battle rematch',async({page})=>{
 test.setTimeout(180000);
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Full match',cards:Array(40).fill(cheap.image)},{name:'Tester'},{mode:'free'});});
 const d=page.locator('#tdBattle'),pass=page.locator('#tdPassFlag');
 for(let round=1;round<=15;round++){
  await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
  if(await d.getAttribute('data-phase')==='finished')break;
  const hand=page.locator('#tdBattleHand button').first(),empty=d.locator('[aria-label="Seu campo"] [data-filled="false"]').first();
  if(round>=2&&await hand.count()&&await empty.count()){await hand.click();await empty.click();await expect(d).toHaveAttribute('data-busy','false');}
  await pass.click();await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 }
 await expect(d).toHaveAttribute('data-phase','finished');await expect(pass).toBeDisabled();await expect(page.locator('#tdMissionText')).toHaveText(/Vitória|Derrota|Empate/);const panel=d.locator('#tdArenaResults');await expect(panel).toBeVisible();await expect(panel.locator('h2')).toHaveText(/Vitória|Derrota|Empate/);await expect(panel.locator('tbody tr')).toHaveCount(6);const score=await panel.locator('tbody tr').first().locator('td').allTextContents();await expect(page.locator('#tdMissionText')).toContainText(score.join(' × '));await expect(d).toHaveAttribute('data-history','saved');const history=await page.evaluate(()=>TharisArenaHistory.create(localStorage).list());expect(history).toHaveLength(1);expect(history[0].summary.rounds).toBe(15);await panel.getByRole('button',{name:'Revanche'}).click();await expect(d).toHaveAttribute('data-phase','playing');await expect(d).toHaveAttribute('data-busy','false');await expect(d).toHaveAttribute('data-mode','free');await expect(panel).toBeHidden();await expect(d.locator('.td-turn-label')).toHaveText('Rodada 1 / 15');await expect(d.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);await expect(page.locator('#tdBattleHand button')).toHaveCount(6);await expect(page.locator('#tdMissionTitle')).toHaveText('Batalha livre');await expect(pass).toBeEnabled();await expect(d.locator('.td-arena-flight')).toHaveCount(0);await page.locator('#tdBattleExit').click();await expect(d).not.toBeVisible();await page.reload();await page.waitForFunction(()=>window.TharisArenaHistory);expect(await page.evaluate(()=>TharisArenaHistory.create(localStorage).list())).toEqual(history);expect(errors).toEqual([]);
});


test('history cross-tab writes and portal filters',async({page,context})=>{
 await page.goto('http://127.0.0.1:8765/index.html');const other=await context.newPage();await other.goto('http://127.0.0.1:8765/index.html');
 const save=(p,id,mode,winner)=>p.evaluate(async({id,mode,winner})=>{const side={score:2,destroyed:2,lost:1,field:1,hand:2,deck:3};return TharisArenaHistory.create(localStorage).recordAtomic({id,mode,finishedAt:'2026-12-10T12:00:00Z',deckName:'Teste',summary:{winner,rounds:15,reason:'round-limit',sides:{player:side,enemy:side}}});},{id,mode,winner});
 await Promise.all([save(page,'a','free','player'),save(other,'b','tutorial',null),save(other,'a','free','player')]);
 expect(await page.evaluate(()=>TharisArenaHistory.create(localStorage).list().length)).toBe(2);
 await page.evaluate(()=>document.getElementById('sbArena').showModal());await page.locator('#sbArenaHistory').click();await expect(page.locator('#tdHistoryList details')).toHaveCount(2);await expect(page.locator('#tdHistoryStats')).toContainText('Geral: 2 partidas');await expect(page.locator('#tdHistoryStats')).toContainText('50.0% vitórias');
 await page.locator('#tdHistoryMode').selectOption('free');await expect(page.locator('#tdHistoryList details')).toHaveCount(1);await page.locator('#tdHistoryList summary').click();await expect(page.locator('#tdHistoryList table')).toBeVisible();
 await page.locator('#tdHistoryOutcome').selectOption('draw');await expect(page.locator('#tdHistoryList details')).toHaveCount(0);await expect(page.locator('#tdArenaHistory [role=status]')).toHaveText('Nenhuma partida encontrada.');
});

test('audiovisual lab replay, cancel, reduced motion and diagnostics',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8765/assets/arena-lab.html');
 await page.locator('#speed').selectOption('2');await page.locator('#play').click();await expect(page.locator('.ghost')).toHaveCount(1);await page.locator('#stop').click();await expect(page.locator('.ghost,.spark')).toHaveCount(0);await expect(page.locator('#source')).toBeVisible();await expect(page.locator('#status')).toHaveText('Cancelado.');
 await page.locator('#play').click();await expect(page.locator('#status')).toHaveText('Concluído.');await expect(page.locator('#metrics')).toContainText('FPS médio');await expect(page.locator('.ghost,.spark')).toHaveCount(0);
 for(const effect of ['summon','draw']){await page.locator('#effect').selectOption(effect);await page.locator('#play').click();await expect(page.locator('#status')).toHaveText('Concluído.')}
 await page.locator('#reduced').check();await page.locator('#play').click();await expect(page.locator('#status')).toHaveText('Concluído sem movimento.');await expect(page.locator('.ghost,.spark')).toHaveCount(0);expect(errors).toEqual([]);
});

test('lab audio lifecycle and trails',async({page})=>{
 await page.goto('http://127.0.0.1:8765/assets/arena-lab.html');
 await page.locator('#audio').check();await page.locator('#speed').selectOption('.5');await page.locator('#play').click();
 await expect(page.locator('body')).toHaveAttribute('data-audio','active');await expect(page.locator('.trail').first()).toBeAttached();
 await page.locator('#stop').click();await expect(page.locator('body')).toHaveAttribute('data-audio','closed');await expect(page.locator('.ghost,.spark')).toHaveCount(0);
 await page.locator('#speed').selectOption('2');await page.locator('#play').click();await expect(page.locator('#status')).toHaveText('Concluído.');await expect(page.locator('body')).toHaveAttribute('data-audio','closed');await expect(page.locator('#metrics')).toContainText('Quadros:');
});

test('lab measured audio context and timing at three speeds',async({page})=>{
 await page.addInitScript(()=>{const Original=window.AudioContext;window.labContexts=[];window.AudioContext=class extends Original{constructor(...args){super(...args);window.labContexts.push(this)}}});
 await page.goto('http://127.0.0.1:8765/assets/arena-lab.html');await page.locator('#audio').check();
 for(const speed of ['.5','1','2']){
 await page.locator('#speed').selectOption(speed);await page.locator('#play').click();await expect.poll(()=>page.evaluate(()=>window.labContexts.at(-1)?.state)).toBe('running');
 await expect(page.locator('#status')).toHaveText('Concluído.',{timeout:10000});await expect.poll(()=>page.evaluate(()=>window.labContexts.at(-1)?.state)).toBe('closed');
 const impact=Number(await page.locator('body').getAttribute('data-impact-ms'));expect(impact).toBeGreaterThan(0);expect(Math.abs(impact-150/Number(speed))).toBeLessThan(150);
 const metrics=await page.locator('#metrics').innerText();expect(metrics).toContain('FPS médio');console.log('LAB_MEASUREMENT',JSON.stringify({speed,impact,metrics}));
 }
});

test('environment depth preserves artwork, geometry and interaction',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{const d=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Depth',cards:Array(40).fill(d.records.reduce((a,b)=>a.cost<b.cost?a:b).image)},{name:'Tester'});});
 const dialog=page.locator('#tdBattle');await expect(dialog).toHaveAttribute('data-busy','false');
 for(const [width,height] of [[1280,720],[1024,768],[1920,1080]]){
 await page.setViewportSize({width,height});
 const data=await page.evaluate(()=>{const layout=document.querySelector('#tdBattle .td-arena-layout'),board=layout.querySelector('.td-board'),style=document.getElementById('tdArenaDepthB01'),slot=board.querySelector('.td-arena-slot');const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};const before=[rect(layout),rect(board),rect(slot)];const bg=getComputedStyle(layout).backgroundImage,overlay=getComputedStyle(board,'::before').pointerEvents;style.sheet.disabled=true;const after=[rect(layout),rect(board),rect(slot)];style.sheet.disabled=false;return {before,after,bg,overlay}});
 expect(data.before).toEqual(data.after);expect(data.bg).toContain('arena-cenario-panoramico-v1.png');expect(data.bg).toContain('radial-gradient');expect(data.overlay).toBe('none');
 }
 await page.locator('#tdPassFlag').click();await expect(dialog).toHaveAttribute('data-busy','false',{timeout:60000});await page.locator('#tdBattleHand button').first().click();const slot=dialog.locator('[aria-label="Seu campo"] .td-arena-slot').first();await slot.click();await expect(slot).toHaveAttribute('data-filled','true');await page.locator('#tdBattleExit').click();await expect(dialog).not.toBeVisible();
});

test('ambient lighting respects reduced motion and arena lifecycle',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{const d=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Lighting',cards:Array(40).fill(d.records.reduce((a,b)=>a.cost<b.cost?a:b).image)},{name:'Tester'});});
 const dialog=page.locator('#tdBattle');await expect(dialog).toHaveAttribute('data-busy','false');
 const read=()=>page.evaluate(()=>{const e=document.querySelector('#tdBattle .td-v6-effects');return ['::before','::after'].map(p=>{const s=getComputedStyle(e,p);return {name:s.animationName,pointer:s.pointerEvents,opacity:Number(s.opacity)}})});
 await page.emulateMedia({reducedMotion:'no-preference'});const active=await read();expect(active.map(x=>x.name)).toEqual(['tdB01Warm','tdB01Arcane']);expect(active.every(x=>x.pointer==='none'&&x.opacity<=1)).toBeTruthy();
 await page.emulateMedia({reducedMotion:'reduce'});expect((await read()).map(x=>x.name)).toEqual(['none','none']);
 await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#tdPassFlag').click();await expect(dialog).toHaveAttribute('data-busy','false',{timeout:60000});await page.locator('#tdBattleExit').click();await expect(dialog).not.toBeVisible();expect((await read()).map(x=>x.name)).toEqual(['none','none']);
});

test('ambient particles are bounded, noninteractive and stop on close',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{const d=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Particles',cards:Array(40).fill(d.records.reduce((a,b)=>a.cost<b.cost?a:b).image)},{name:'Tester'});});
 const dialog=page.locator('#tdBattle');await expect(dialog).toHaveAttribute('data-busy','false');
 const layer=dialog.locator('.td-b01-particles');await expect(layer).toHaveAttribute('aria-hidden','true');await expect(layer).toHaveCSS('pointer-events','none');
 const particles=layer.locator('.td-b01-particle');await expect(particles).toHaveCount(18);await expect(layer.locator('.ember')).toHaveCount(6);await expect(layer.locator('.dust')).toHaveCount(8);await expect(layer.locator('.arcane')).toHaveCount(4);
 const read=()=>particles.evaluateAll(es=>es.map(e=>{const s=getComputedStyle(e);return [s.animationName,s.pointerEvents,Number(s.opacity)]}));
 await page.emulateMedia({reducedMotion:'no-preference'});expect((await read()).every(x=>x[0]==='tdB01Drift'&&x[1]==='none'&&x[2]<=.49)).toBeTruthy();
 await page.emulateMedia({reducedMotion:'reduce'});expect((await read()).every(x=>x[0]==='none'&&x[2]===0)).toBeTruthy();
 await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#tdPassFlag').click();await expect(dialog).toHaveAttribute('data-busy','false',{timeout:60000});await page.locator('#tdBattleExit').click();await expect(dialog).not.toBeVisible();expect((await read()).every(x=>x[0]==='none')).toBeTruthy();
});

test('graphics quality budgets and persistence',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 const enter=()=>page.evaluate(async()=>{const d=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Quality',cards:Array(40).fill(d.records.reduce((a,b)=>a.cost<b.cost?a:b).image)},{name:'Tester'});});
 await enter();const dialog=page.locator('#tdBattle'),select=page.locator('#tdBattleQuality');await expect(dialog).toHaveAttribute('data-busy','false');
 await page.locator('#arenaGear').click(); for(const [quality,count] of [['high',18],['medium',9],['low',0]]){await select.selectOption(quality);await expect(dialog).toHaveAttribute('data-quality',quality);await expect(dialog.locator('.td-b01-particle:visible')).toHaveCount(count);}
 await page.locator('#tdPassFlag').click();await expect(dialog).toHaveAttribute('data-busy','false',{timeout:60000});await page.locator('#tdBattleExit').click();await page.reload();await enter();await expect(select).toHaveValue('low');await page.locator('#arenaGear').click();await select.selectOption('high');await expect(dialog.locator('.td-b01-particle:visible')).toHaveCount(18);
});

test('B01 graphics comparative frame measurements',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(async()=>{const d=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Benchmark',cards:Array(40).fill(d.records.reduce((a,b)=>a.cost<b.cost?a:b).image)},{name:'Tester'});});
 const dialog=page.locator('#tdBattle');await expect(dialog).toHaveAttribute('data-busy','false');
 for(const quality of ['low','medium','high','high','medium','low']){
 await page.locator('#arenaGear').click();await page.locator('#tdBattleQuality').selectOption(quality);await page.locator('#arenaGear').click();
 await page.waitForTimeout(250);
 const m=await page.evaluate(()=>new Promise(resolve=>{let first,last;const gaps=[];function frame(t){if(first===undefined)first=t;if(last!==undefined)gaps.push(t-last);last=t;if(t-first<2000)return requestAnimationFrame(frame);const sorted=[...gaps].sort((a,b)=>a-b);resolve({frames:gaps.length,fps:gaps.length*1000/(t-first),p95:sorted[Math.floor((sorted.length-1)*.95)],maxGap:Math.max(...gaps),particles:[...document.querySelectorAll('#tdBattle .td-b01-particle')].filter(e=>getComputedStyle(e).animationName==='tdB01Drift').length})}requestAnimationFrame(frame)}));
 expect(m.particles).toBe({low:0,medium:9,high:18}[quality]);expect(m.frames).toBeGreaterThan(0);expect(Number.isFinite(m.fps)).toBeTruthy();console.log('B01_MEASUREMENT',JSON.stringify({quality,...m}));
 }
 await page.locator('#tdBattleExit').click();
});

 test('portal validates deck and enters free battle through UI',async({page})=>{await page.goto('http://127.0.0.1:8765/index.html');await page.evaluate(()=>{const spell=window.tharisPublicCards.find(c=>c[0]==='Animar os Mortos')[1];sessionStorage.setItem('tharis-demo-decks',JSON.stringify([{name:'Incompatível',cards:Array(10).fill(spell)}]));sessionStorage.setItem('tharis-demo-shop',JSON.stringify({collection:Array(10).fill(spell)}));});await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();await expect(page.locator('#sbArenaPrepare')).toBeEnabled();await page.locator('#sbArenaDeck').selectOption('1');await expect(page.locator('#sbArenaPrepare')).toBeDisabled();await page.locator('#sbArenaDeck').selectOption('0');await page.locator('#sbArenaMode').selectOption('free');await page.locator('#sbArenaPrepare').click();await expect(page.locator('#tdBattle')).toBeVisible();await expect(page.locator('#tdBattle')).toHaveAttribute('data-busy','false',{timeout:20000});await page.locator('#tdBattleExit').click();});

test('player swap preserves instance identities and consumes both actions',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route(/\/assets\/js\/arena-session\.js(?:\?.*)?$/,async route=>{const response=await route.fetch();const source=await response.text();const marker='const state=rules.createState(config),guide=';if(!source.includes(marker))throw Error('session fixture marker missing');await route.fulfill({response,body:source.replace(marker,'const state=rules.createState({...config,firstPlayer:"player"}),guide=').replace('case "start":events=rules.startMatch(state);break;', 'case "start":events=rules.startMatch(state);for(let i=0;i<2;i++){const card=state.players.player.hand.shift();state.players.player.field[i]={card,life:card.life,ready:true,shadows:false};}break;')});});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Swap test',cards:Array(40).fill(cheap.image)},{name:'Tester'},{mode:'free'});});
 const d=page.locator('#tdBattle'),own=d.locator('[aria-label="Seu campo"] .td-arena-slot'),pass=page.locator('#tdPassFlag');
 const idle=()=>expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await idle();
 await expect(own.nth(0)).toHaveAttribute('data-ready','true');await expect(own.nth(1)).toHaveAttribute('data-ready','true');
 const a=await own.nth(0).getAttribute('data-instance-id'),b=await own.nth(1).getAttribute('data-instance-id');expect(a).toBeTruthy();expect(b).toBeTruthy();expect(a).not.toBe(b);
 await own.nth(0).click();await own.nth(1).click();await expect(page.locator('#tdSwapConfirm')).toBeVisible();await page.locator('#tdSwapConfirm button[value=cancel]').click();await expect(own.nth(0)).toHaveAttribute('data-instance-id',a);await expect(own.nth(1)).toHaveAttribute('data-ready','true');await own.nth(1).click();await page.locator('#tdSwapConfirm button[value=confirm]').click();await idle();
 await expect(own.nth(0)).toHaveAttribute('data-instance-id',b);await expect(own.nth(1)).toHaveAttribute('data-instance-id',a);
 await expect(own.nth(0)).toHaveAttribute('data-ready','false');await expect(own.nth(1)).toHaveAttribute('data-ready','false');
 await expect(d).toHaveAttribute('data-last-reposition','creatures.swapped');await expect(d).toHaveAttribute('data-reposition-side','player');
 await page.locator('#tdBattleExit').click();
});

test('enemy tactical swap reaches real controller and preserves identities',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 // Deterministic test fixture at the session boundary; real AI, rules and rendering.
 await page.evaluate(()=>{
 const original=window.TharisArenaSession;
 window.TharisArenaSession={...original,createSession(config,view){
 const card=(id,attack,defense,life)=>({id,name:id,attack,defense,life,cost:0});
 const id=config.playerDeck[0].id;
 const s=TharisArenaState.createState({...config,mode:'free'});
 TharisArenaState.startMatch(s);
 s.players.enemy.hand=[];s.players.enemy.deck=[];
 const unit=(key,attack,defense,life)=>({card:{...card(id,attack,defense,life),instanceId:key},life,ready:true,shadows:false});
 s.players.enemy.field[0]=unit('enemy-front',0,0,1);
 s.players.enemy.field[5]=unit('enemy-rear',0,0,8);
 s.players.player.field[0]=unit('player-threat',3,8,8);
 const snapshot=()=>({state:JSON.parse(JSON.stringify(s)),mode:'free',tutorial:null});
 let busy=false;
 return {snapshot,get busy(){return busy},close(){},async dispatch(c){busy=true;try{const events=c.type==='pass'?TharisArenaState.endTurn(s,'player'):c.type==='enemy'?TharisArenaAI.step(s,'enemy'):[];await view.animate(events,snapshot());view.render(snapshot());return snapshot()}finally{busy=false}}};
 }};
 });
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());await window.tharisEnterArena({name:'Enemy swap fixture',cards:Array(40).fill(data.records[0].image)},{name:'Tester'},{mode:'free'});});
 const d=page.locator('#tdBattle'),enemy=d.locator('[aria-label="Campo adversário"] .td-arena-slot');
 await expect(d).toHaveAttribute('data-busy','false');
 await expect(enemy.nth(5)).toHaveAttribute('data-instance-id','enemy-front');
 await page.locator('#tdPassFlag').click();
 await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await expect(d).toHaveAttribute('data-last-reposition','creatures.swapped');
 await expect(d).toHaveAttribute('data-reposition-side','enemy');
 await expect(enemy.nth(5)).toHaveAttribute('data-instance-id','enemy-rear');
 await expect(enemy.nth(0)).toHaveAttribute('data-instance-id','enemy-front');
 await expect(enemy.nth(5)).toHaveAttribute('data-ready','false');
 await expect(enemy.nth(0)).toHaveAttribute('data-ready','false');
 await page.locator('#tdBattleExit').click();
});

test('B03 interaction: cancellation, legal reposition cues and unavailable swap',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(()=>{const original=window.TharisArenaSession;window.TharisArenaSession={...original,createSession(config,view){const session=original.createSession({...config,enemyDeck:config.enemyDeck.map(c=>({...c,cost:10}))},view);window.__swapTrace=[];return {...session,get busy(){return session.busy},async dispatch(c){try{return await session.dispatch(c)}finally{const s=session.snapshot().state;window.__swapTrace.push({command:c,round:s.round,active:s.active,supplies:s.players.player.supplies,field:s.players.player.field.map(u=>u&&{id:u.card.instanceId,ready:u.ready,life:u.life}),graveyard:s.players.player.graveyard.length})}}}}}});
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Swap test',cards:Array(40).fill(cheap.image)},{name:'Tester'},{mode:'free'});});
 const d=page.locator('#tdBattle'),own=d.locator('[aria-label="Seu campo"] .td-arena-slot'),pass=page.locator('#tdPassFlag');
 const idle=()=>expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 const summon=async slot=>{const card=page.locator('#tdBattleHand button').last();await card.focus();await card.press('Enter');await expect(card).toHaveAttribute('aria-pressed','true');await own.nth(slot).click();await idle();const trace=await page.evaluate(()=>window.__swapTrace);expect(trace.at(-1)?.command.type,JSON.stringify(trace)).toBe('summon');await expect(own.nth(slot)).toHaveAttribute('data-filled','true');};
 await idle();await pass.click();await idle();
 await summon(0);
 await pass.click();await idle();
 await summon(1);
 const hint=page.locator('#tdBattleHint');
 await own.nth(0).click();
 await expect(own.nth(0)).toHaveClass(/td-attack-selected/);
 await expect(own.nth(2)).toHaveClass(/td-placement-ready/);
 await expect(own.nth(1)).not.toHaveClass(/td-placement-ready/);
 const before=await page.evaluate(()=>window.__swapTrace.length);
 await own.nth(1).click();
 await expect(hint).toContainText('Troca indisponível');
 expect(await page.evaluate(()=>window.__swapTrace.length)).toBe(before);
 await own.nth(0).click();
 await expect(hint).toContainText('Seleção cancelada');
 await expect(own.nth(0)).not.toHaveClass(/td-attack-selected/);
 await expect(own.nth(2)).not.toHaveClass(/td-placement-ready/);
 await pass.click();await idle();
 console.log('SWAP_TRACE',JSON.stringify(await page.evaluate(()=>window.__swapTrace)));await expect(own.nth(0)).toHaveAttribute('data-ready','true');await expect(own.nth(1)).toHaveAttribute('data-ready','true');
 await own.nth(0).click();
 const selectionBefore=await page.evaluate(()=>window.__swapTrace.length);
 const hand=page.locator('#tdBattleHand button').last(),place=page.locator('#tdBattlePlace');
 await hand.focus();await hand.press('Enter');
 await expect(hand).toHaveAttribute('aria-pressed','true');
 await expect(own.nth(0)).not.toHaveClass(/td-attack-selected/);
 await expect(d.locator('.td-attack-ready')).toHaveCount(0);
 await expect(place).toBeEnabled();
 await own.nth(0).click();
 await expect(hand).toHaveAttribute('aria-pressed','false');
 await expect(place).toBeDisabled();
 await expect(own.nth(0)).toHaveClass(/td-attack-selected/);
 await hand.focus();await hand.press('Enter');await hand.press('Enter');
 await expect(hand).toHaveAttribute('aria-pressed','false');
 await expect(place).toBeDisabled();
 await expect(d.locator('.td-placement-ready,.td-attack-selected,.td-attack-ready')).toHaveCount(0);
 expect(await page.evaluate(()=>window.__swapTrace.length)).toBe(selectionBefore);
 const a=await own.nth(0).getAttribute('data-instance-id'),b=await own.nth(1).getAttribute('data-instance-id');expect(a).toBeTruthy();expect(b).toBeTruthy();expect(a).not.toBe(b);
 await own.nth(0).click();await expect(own.nth(1)).toHaveClass(/td-placement-ready/);await own.nth(1).click();await page.locator('#tdSwapConfirm button[value=confirm]').click();await idle();
 await expect(own.nth(0)).toHaveAttribute('data-instance-id',b);await expect(own.nth(1)).toHaveAttribute('data-instance-id',a);
 await expect(own.nth(0)).toHaveAttribute('data-ready','false');await expect(own.nth(1)).toHaveAttribute('data-ready','false');
 await expect(d).toHaveAttribute('data-last-reposition','creatures.swapped');await expect(d).toHaveAttribute('data-reposition-side','player');
 await page.locator('#tdBattleExit').click();
});


test('portal profile selection and tutorial isolation',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto('http://127.0.0.1:8765/index.html');await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();const mode=page.locator('#sbArenaMode'),profile=page.locator('#sbArenaProfile'),d=page.locator('#tdBattle');await expect(mode).toHaveValue('tutorial');await expect(profile).toBeHidden();await expect(profile).toBeDisabled();await mode.selectOption('free');await expect(profile).toBeVisible();await expect(profile).toHaveValue('balanced');await profile.selectOption('offensive');await page.locator('#sbArenaPrepare').click();await expect(d).toHaveAttribute('data-ai-profile','offensive');await expect(d).toHaveAttribute('data-busy','false');await page.locator('#tdBattleExit').click();await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();await mode.selectOption('tutorial');await expect(profile).toBeHidden();await page.locator('#sbArenaPrepare').click();await expect(d).toHaveAttribute('data-ai-profile','balanced');await expect(d).toHaveAttribute('data-mode','tutorial');});


test('player swap using mouse preserves instance identities and consumes both actions',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(()=>{const original=window.TharisArenaSession;window.TharisArenaSession={...original,createSession(config,view){const session=original.createSession({...config,enemyDeck:config.enemyDeck.map(c=>({...c,cost:10}))},view);window.__swapTrace=[];return {...session,get busy(){return session.busy},async dispatch(c){try{return await session.dispatch(c)}finally{const s=session.snapshot().state;window.__swapTrace.push({command:c,round:s.round,active:s.active,supplies:s.players.player.supplies,field:s.players.player.field.map(u=>u&&{id:u.card.instanceId,ready:u.ready,life:u.life}),graveyard:s.players.player.graveyard.length})}}}}}});
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Swap test',cards:Array(40).fill(cheap.image)},{name:'Tester'},{mode:'free'});});
 const d=page.locator('#tdBattle'),own=d.locator('[aria-label="Seu campo"] .td-arena-slot'),pass=page.locator('#tdPassFlag');
 const idle=()=>expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 const summon=async slot=>{const card=page.locator('#tdBattleHand button').last();await page.evaluate(()=>{window.__pointerTrace=[];for(const type of ['pointerdown','pointerup','click','pointerleave','pointercancel'])document.addEventListener(type,e=>{const b=e.target.closest?.('#tdBattleHand button');window.__pointerTrace.push({type,target:e.target.tagName,index:b?[...b.parentElement.children].indexOf(b):-1,x:e.clientX,y:e.clientY,suppress:b?.dataset.suppressClick,pressed:b?.getAttribute('aria-pressed'),busy:document.querySelector('#tdBattle').dataset.busy})},true)});await card.click();console.log('POINTER_TRACE',JSON.stringify(await page.evaluate(()=>({events:window.__pointerTrace,pressed:[...document.querySelectorAll('#tdBattleHand button')].map(b=>b.getAttribute('aria-pressed')),hint:document.querySelector('#tdBattleHint').textContent}))));await expect(card).toHaveAttribute('aria-pressed','true');await own.nth(slot).click();await idle();const trace=await page.evaluate(()=>window.__swapTrace);expect(trace.at(-1)?.command.type,JSON.stringify(trace)).toBe('summon');await expect(own.nth(slot)).toHaveAttribute('data-filled','true');};
 await idle();await pass.click();await idle();
 await summon(0);
 await pass.click();await idle();
 await summon(1);
 await pass.click();await idle();
 console.log('SWAP_TRACE',JSON.stringify(await page.evaluate(()=>window.__swapTrace)));await expect(own.nth(0)).toHaveAttribute('data-ready','true');await expect(own.nth(1)).toHaveAttribute('data-ready','true');
 const a=await own.nth(0).getAttribute('data-instance-id'),b=await own.nth(1).getAttribute('data-instance-id');expect(a).toBeTruthy();expect(b).toBeTruthy();expect(a).not.toBe(b);
 await own.nth(0).click();await own.nth(1).click();await page.locator('#tdSwapConfirm button[value=confirm]').click();await idle();
 await expect(own.nth(0)).toHaveAttribute('data-instance-id',b);await expect(own.nth(1)).toHaveAttribute('data-instance-id',a);
 await expect(own.nth(0)).toHaveAttribute('data-ready','false');await expect(own.nth(1)).toHaveAttribute('data-ready','false');
 await expect(d).toHaveAttribute('data-last-reposition','creatures.swapped');await expect(d).toHaveAttribute('data-reposition-side','player');
 await page.locator('#tdBattleExit').click();
});


test('gallery combines official and local cards without duplicate IDs',async({page})=>{await page.goto('http://127.0.0.1:8765/index.html#galeria');const cards=page.locator('#galleryItems .td-lib-card');const count=await page.evaluate(()=>new Set(window.tharisPublicCards.map(c=>c[1])).size);await expect(cards).toHaveCount(count);await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const q=indexedDB.open('tharis-experience-library',1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});await new Promise((resolve,reject)=>{const tx=db.transaction('cards','readwrite');for(const id of ['local-test',window.tharisPublicCards[0][1]])tx.objectStore('cards').put({id,name:'Teste local',faction:'neutras',rarity:'Bronze',preview:new Blob(['test'],{type:'image/png'}),previewVersion:4,createdAt:1});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()});await page.reload();await expect(cards).toHaveCount(count+1);await expect(page.locator('#galleryItems [data-source="local"]')).toHaveCount(1);await page.locator('#galleryRarity').selectOption('bronze');await expect(page.locator('#galleryItems [data-source="local"]')).toHaveCount(1);await page.locator('#galleryItems [data-source="official"]').first().click();await expect(page.locator('#tdLibraryDialog')).toBeVisible();});

test('hand glow follows supplies and the active turn', async ({page}) => {
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async () => {
  const original=window.TharisArenaSession;
  window.TharisArenaSession={...original,createSession(config,view){
   return original.createSession({
    ...config,
    playerDeck:config.playerDeck.map((card,index)=>({...card,cost:index===0?3:2})),
    enemyDeck:config.enemyDeck.map(card=>({...card,cost:10}))
   },view);
  }};
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  await window.tharisEnterArena({name:'Hand glow',cards:Array(40).fill(records[0].image)},{name:'Tester'},{mode:'free'});
 });
 const dialog=page.locator('#tdBattle');
 const hand=page.locator('#tdBattleHand button');
 const lit=page.locator('#tdBattleHand button[data-affordable="true"]');
 const pass=page.locator('#tdPassFlag');
 const supplies=dialog.locator('.td-independent-supplies.player').locator('span').first();
 const idle=()=>expect(dialog).toHaveAttribute('data-busy','false');
 await idle();
 await expect(supplies).toHaveText('1');
 await expect(lit).toHaveCount(0);
 const unaffordable=hand.last();
 const hitbox=await unaffordable.boundingBox();
 await page.mouse.move(hitbox.x+hitbox.width/2,hitbox.y+hitbox.height/2);
 await expect(unaffordable).toHaveCSS('transform','none');
 expect(await unaffordable.evaluate(button=>button.matches(':hover'))).toBe(true);
 expect(await unaffordable.boundingBox()).toEqual(hitbox);
 await expect(unaffordable).toHaveCSS('box-shadow','none');
 await page.mouse.down();
 await expect(page.locator('#tdBattlePreview')).toBeVisible();
 await page.mouse.up();
 const preview=page.locator('#tdBattlePreview');
 await expect(preview).toBeHidden();

 await pass.click();
 await idle();
 await expect(supplies).toHaveText('2');
 await expect(hand.first()).toHaveAttribute('data-affordable','false');
 const exactCost=hand.last();
 await expect(exactCost).toHaveAttribute('data-affordable','true');
 await expect(exactCost.locator('img')).toHaveCSS('animation-name','none');
 await expect(exactCost.locator('img')).toHaveCSS('filter',/drop-shadow/);
 await exactCost.click();
 await dialog.locator('[aria-label="Seu campo"] .td-arena-slot').first().click();
 await idle();
 await expect(supplies).toHaveText('0');
 await expect(dialog.locator('.td-independent-supplies.player [data-coin="spent"]')).toHaveCount(2);
 await expect(dialog.locator('.td-independent-supplies.player [data-coin="locked"]')).toHaveCount(8);
 await expect(lit).toHaveCount(0);

 await pass.click();
 await idle();
 await expect(supplies).toHaveText('3');
 await expect(hand.first()).toHaveAttribute('data-affordable','true');
 await expect(hand.last()).toHaveAttribute('data-affordable','true');
 await page.mouse.move(1,1);
 for(const card of [hand.first(),hand.last()]){
  expect(await card.evaluate(el=>el.matches(':hover'))).toBe(false);
  await expect(card.locator('img')).toHaveCSS('outline-color','rgb(164, 255, 101)');
  await expect(card.locator('img')).toHaveCSS('outline-width','2px');
  await expect(card.locator('img')).toHaveCSS('box-shadow',/rgb\(140, 255, 69\)/);
 }
 await test.info().attach('resting-hand-glow',{body:await dialog.screenshot(),contentType:'image/png'});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await expect(hand.last().locator('img')).toHaveCSS('animation-name','tdHandGlow');
 await page.emulateMedia({reducedMotion:'reduce'});
 await pass.click();
 await expect(dialog).toHaveAttribute('data-active','enemy');
 await expect(lit).toHaveCount(0);
 await idle();
 await expect(dialog).toHaveAttribute('data-active','player');
 await expect(hand.last()).toHaveAttribute('data-affordable','true');
});

for(const touch of [false,true]){
 test('Arena inspection separates long and quick presses ('+(touch?'mobile':'desktop')+')',async({browser},testInfo)=>{
  const context=await browser.newContext(touch?{hasTouch:true,isMobile:true,viewport:{width:430,height:900},reducedMotion:'reduce'}:{reducedMotion:'reduce'});
  try{
   const page=await context.newPage();
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.evaluate(async()=>{
    const original=window.TharisArenaSession;
    window.TharisArenaSession={...original,createSession(config,view){return original.createSession({...config,playerDeck:config.playerDeck.map(c=>({...c,cost:0}))},view)}};
    const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
    await window.tharisEnterArena({name:'Inspection',cards:Array(40).fill(records[0].image)},{name:'Tester'},{mode:'free'});
   });
   const dialog=page.locator('#tdBattle');
   await expect(dialog).toHaveAttribute('data-busy','false');
   const card=dialog.locator('#tdBattleHand button').last();
   const preview=dialog.locator('#tdBattlePreview');
   if(touch)await card.tap();else await card.click();
   await expect(card).toHaveAttribute('aria-pressed','true');
   await expect(card.locator('.td-card-visual')).toHaveCSS('outline-color','rgb(245, 206, 108)');
   await expect(card.locator('.td-card-visual')).toHaveCSS('translate','0px -8px');
   if(touch){
    const cdp=await context.newCDPSession(page);
    const box=await card.boundingBox();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
    await expect(preview).toBeVisible();
    await expect(preview.locator('#tdBattleLarge')).toBeVisible();
    await testInfo.attach('hold-preview-mobile',{body:await page.screenshot(),contentType:'image/png'});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{
    const box=await card.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();
    await expect(preview).toBeVisible();
    await expect(preview.locator('#tdBattleLarge')).toBeVisible();
    await testInfo.attach('hold-preview-desktop',{body:await page.screenshot(),contentType:'image/png'});
    await page.mouse.up();
   }
   await expect(preview.getByRole('button')).toHaveCount(0);
   await expect(preview).toBeHidden();
   await expect(card).toHaveAttribute('aria-pressed','true');
   if(!touch){
    await card.focus();
    await page.keyboard.down('Enter');
    await expect(preview).toBeVisible();
    await page.keyboard.up('Enter');
    await expect(preview).toBeHidden();
    await expect(card).toHaveAttribute('aria-pressed','true');
   }
   await dialog.locator('[aria-label="Seu campo"] .td-arena-slot').first().click();
   await expect(dialog.locator('[aria-label="Seu campo"] .td-arena-slot').first()).toHaveAttribute('data-filled','true');
  } finally {await context.close()}
 });
}

test('enemy hand refans whenever its size changes',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{
  const hand=document.querySelector('#tdBattle .td-arena-enemy');
  window.enemyFan=[];
  new MutationObserver(()=>{
   const cards=[...hand.children];
   if(cards.length)window.enemyFan.push({
    angles:cards.map(c=>parseFloat(c.style.getPropertyValue('--enemy-angle'))),
    arcs:cards.map(c=>parseFloat(c.style.getPropertyValue('--enemy-arc'))),
    overlap:cards[1]&&parseFloat(getComputedStyle(cards[1]).marginInlineStart)
   });
  }).observe(hand,{childList:true});
  const original=window.TharisArenaSession;
  window.TharisArenaSession={...original,createSession(config,view){
   return original.createSession({...config,enemyDeck:config.enemyDeck.map(c=>({...c,cost:1}))},view);
  }};
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  await window.tharisEnterArena({name:'Enemy hand',cards:Array(40).fill(records[0].image)},{name:'Tester'},{mode:'free'});
 });
 const dialog=page.locator('#tdBattle');
 await expect(dialog).toHaveAttribute('data-busy','false');
 await page.locator('#tdPassFlag').click();
 await expect(dialog).toHaveAttribute('data-busy','false');
 const samples=await page.evaluate(()=>window.enemyFan);
 expect(samples.some(s=>s.angles.length===6)).toBe(true);
 expect(samples.some((s,i)=>i&&s.angles.length<samples[i-1].angles.length)).toBe(true);
 for(const {angles,arcs,overlap} of samples){
  for(const [i,angle] of angles.entries()){
   expect(angle+angles[angles.length-1-i]).toBeCloseTo(0);
   expect(arcs[i]).toBeCloseTo(arcs[arcs.length-1-i]);
  }
  if(angles.length>2)expect(overlap).toBeLessThan(0);
 }
});

test('B06.2 panels and faction banners follow the Arena state',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 const icons=await page.evaluate(async()=>{
  const root='assets/arena/b06-2/';
  const manifest=await fetch(root+'manifest.json').then(r=>r.json());
  return Promise.all(manifest.map(async entry=>{
   const response=await fetch(root+entry.file.slice(7));
   if(!response.ok)throw Error(entry.file);
   const bytes=await response.arrayBuffer();
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
   const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
   const ok=hash===entry.sha256&&bitmap.width===entry.size[0]&&bitmap.height===entry.size[1]&&new Uint8Array(bytes)[25]===6;
   bitmap.close();
   return ok;
  }));
 });
 expect(icons).toEqual(Array(13).fill(true));
 const open=faction=>page.evaluate(async faction=>{
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  await window.tharisEnterArena({name:'B06.2',cards:Array(40).fill(records[0].image)},{name:'Tester',faction},{mode:'tutorial'});
 },faction);
 const dialog=page.locator('#tdBattle'),pass=dialog.locator('#tdPassFlag'),banner=pass.locator('img');
 const factions={'Baator':'baator',"Baldur's Gate":'baldurs-gate','Caras Galadhon':'caras-galadhon','Kalassiria':'kalassiria','Monte Celestia':'monte-celestia','Thay':'thay','Yalugoth':'yalugoth','Moiras':'moiras'};
 for(const [label,id] of Object.entries(factions)){
  await open(label);
  await expect(banner).toHaveAttribute('src','assets/arena/b06-2/estandartes/'+id+'.png');
  await expect.poll(()=>banner.evaluate(img=>img.complete&&img.naturalWidth)).toBe(1024);
  if(id!=='moiras')await dialog.locator('#tdBattleExit').click();
 }
 await expect(dialog.locator('#tdB06TutorialProgress i')).toHaveCount(5);
 await expect(dialog.locator('.td-independent-supplies.player span').first()).toHaveText('1');
 await expect(dialog.locator('#tdB06Round')).toHaveText('1 / 15');
 await expect(dialog.locator('#tdB06Turn')).toHaveText('Seu turno');
 await expect(dialog.locator('#tdB06Turn')).toHaveCSS('background-image',/turno-azul/);
 await expect(dialog.locator('#tdB06EnemyBanner')).toHaveCSS('pointer-events','none');
 await expect(banner).toHaveCSS('animation-name','none');
 await pass.press('Enter');
 await expect(dialog.locator('#tdB06Turn')).toHaveText('Turno adversário');
 await expect(dialog.locator('#tdB06Turn')).toHaveCSS('background-image',/turno-vermelho/);
 await expect(pass).toBeDisabled();
 await expect(dialog).toHaveAttribute('data-busy','false');
 await expect(dialog.locator('#tdB06Round')).toHaveText('2 / 15');
 await expect(pass).toBeEnabled();
});

for(const [width,height,mobile] of [[1697,864,false],[1366,768,false],[1920,1080,false],[430,900,true]]){
 test('B06.2 capture '+width+'x'+height,async({browser})=>{
  const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
  try{
   const page=await context.newPage();
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.evaluate(async()=>{
    const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
    await window.tharisEnterArena({name:'B06.2',cards:Array(40).fill(records[0].image)},{name:'Tester',faction:'Caras Galadhon'},{mode:'tutorial'});
   });
   const dialog=page.locator('#tdBattle'),pass=dialog.locator('#tdPassFlag');
   await expect(dialog).toHaveAttribute('data-busy','false');
   await page.evaluate(()=>Promise.all([...document.querySelectorAll('#tdB06PlayerBanner,#tdB06EnemyBanner')].map(img=>img.decode())));
   await expect(dialog.locator('.td-arena-layout')).toHaveCSS('background-image',/arena-cenario-panoramico-v1/);
   await page.screenshot({path:'test-results/b06-2/arena-'+width+'x'+height+'.png'});
   if(mobile){
    await pass.tap();
    await expect(dialog).toHaveAttribute('data-busy','false');
    await expect(dialog.locator('#tdB06Round')).toHaveText('2 / 15');
   }
  }finally{await context.close()}
 });
}

const portalFactions=['baator','baldurs-gate','caras-galadhon','kalassiria','monte-celestia','thay','yalugoth','moiras'];

test('Portal faction flags bind explicit player and opponent decks',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(()=>{
  const enter=window.tharisEnterArena;
  window.portalEntries=[];
  window.tharisEnterArena=(deck,profile,options)=>{
   window.portalEntries.push({deck,profile,options});
   return enter(deck,profile,options);
  };
 });
 const portal=page.locator('#sbArena'),flags=portal.locator('#sbArenaFactions button');
 const arena=page.locator('#tdBattle'),pass=arena.locator('#tdPassFlag');
 const open=async()=>{await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();};
 await open();
 await expect(flags).toHaveCount(8);
 await expect(flags.locator('span')).toHaveText(['Baator',"Baldur's Gate",'Caras Galadhon','Kalassiria','Monte Celestia','Thay','Yalugoth','Moiras']);
 for(const [index,id] of portalFactions.entries()){
  const enemy=portalFactions[(index+1)%portalFactions.length],flag=flags.nth(index);
  await expect(flag.locator('img')).toHaveAttribute('src','assets/arena/b06-2/estandartes/'+id+'.png');
  await flag.click();
  await expect(flag).toHaveAttribute('aria-pressed','true');
  await expect(portal.locator('#sbArenaFactions [aria-pressed="true"]')).toHaveCount(1);
  await expect(flag.locator('img')).toHaveCSS('filter',/drop-shadow/);
  await expect(portal.locator('#sbArenaPrepare')).toBeEnabled();
  await portal.locator('#sbArenaPrepare').click();
  await expect(arena).toHaveAttribute('data-busy','false');
  const {deck}=await page.evaluate(()=>window.portalEntries.at(-1));
  expect(deck.factionId).toBe(id);
  expect(new Set(deck.cards).size).toBe(10);
  expect(deck.opponent.factionId).toBe(enemy);
  expect(deck.opponent.cards).toEqual(deck.cards);
  await expect(pass.locator('img')).toHaveAttribute('src','assets/arena/b06-2/estandartes/'+id+'.png');
  await expect(arena.locator('#tdB06EnemyBanner')).toHaveAttribute('src','assets/arena/b06-2/estandartes/'+enemy+'.png');
  if(index===0){
   await expect(pass).toHaveCount(1);
   await pass.press('Space');
   await expect(arena).toHaveAttribute('data-busy','false');
   await expect(arena.locator('#tdB06Round')).toHaveText('2 / 15');
  }
  await arena.locator('#tdBattleExit').click();
  if(index<7)await open();
 }
});

for(const [width,height,touch] of [[1366,768,false],[430,900,true]]){
 test('Portal faction matrix '+width+'x'+height,async({browser})=>{
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  try{
   const page=await context.newPage();
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();
   const portal=page.locator('#sbArena'),grid=portal.locator('#sbArenaFactions'),flags=grid.locator('button');
   await expect(flags).toHaveCount(8);
   const flag=flags.nth(2);
   if(touch)await flag.tap();else await flag.click();
   await expect(flag).toHaveAttribute('aria-pressed','true');
   await page.evaluate(()=>Promise.all([...document.querySelectorAll('#sbArenaFactions img')].map(img=>img.decode())));
   const layout=await grid.evaluate(el=>({
    rows:[...el.children].map(node=>Math.round(node.getBoundingClientRect().top)),
    overflow:el.scrollWidth>el.clientWidth
   }));
   expect(new Set(layout.rows.slice(0,4)).size).toBe(1);
   expect(new Set(layout.rows.slice(4)).size).toBe(1);
   expect(layout.rows[4]).toBeGreaterThan(layout.rows[0]);
   expect(layout.overflow).toBe(false);
   await expect(portal.locator('#sbArenaMode')).toBeVisible();
   await expect(portal.locator('#sbArenaHistory')).toBeVisible();
   await expect(portal.locator('#sbArenaBuild')).toBeVisible();
   const piles=grid.locator('.sb-arena-stack');
   await expect(piles).toHaveCount(8);
   const order=await portal.evaluate(el=>Array.from(el.children).map(node=>node.className||node.id));
   expect(order.indexOf('sb-portal-controls')).toBeLessThan(order.indexOf('sbArenaFactions'));
   const covers=await piles.evaluateAll(async nodes=>Promise.all(nodes.map(async node=>{
    const face=node.style.getPropertyValue('--face').match(/"([^"]+)"/)?.[1];
    const image=new Image();image.src=face;await image.decode();
    return image.naturalWidth>0;
   })));
   expect(covers).toEqual(Array(8).fill(true));
   if(!touch)await expect(portal.locator('#sbArenaBuild')).toBeInViewport();
   await page.screenshot({path:'test-results/arena-portal/portal-'+width+'x'+height+'.png'});
  }finally{await context.close()}
 });
}

test('B06.3 cloth, supply coins, cosmetic back and one resonance per player turn',async({page})=>{
 await page.addInitScript(()=>{
  window.arenaTones=0;
  const start=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args){window.arenaTones++;return start.apply(this,args)};
 });
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();
 const portal=page.locator('#sbArena'),arena=page.locator('#tdBattle'),back=portal.locator('#sbArenaBack');
 await expect(portal.locator('#sbArenaFactions img[data-cloth]')).toHaveCount(8);
 const cloth=portal.locator('.td-b063-cloth').first();
 await expect(cloth.locator('img')).toHaveCSS('transform','none');
 expect(await cloth.evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('tdClothWave');
 await back.selectOption('arcane');
 await expect(portal.locator('#sbArenaBackPreview')).toHaveCSS('filter',/hue-rotate/);
 await page.screenshot({path:'test-results/arena-portal/b06-3-portal-desktop.png'});
 await portal.locator('#sbArenaPrepare').click();
 await expect(arena).toHaveAttribute('data-busy','false');
 await expect(arena).toHaveAttribute('data-back','arcane');
 await expect(arena.locator('#tdDraw .td-pile-art')).toHaveCSS('filter',/hue-rotate/);
 const player=arena.locator('.td-independent-supplies.player');
 await expect(player.locator('[data-coin="available"]')).toHaveCount(1);
 await expect(player.locator('[data-coin="locked"]')).toHaveCount(9);
 await expect.poll(()=>page.evaluate(()=>window.arenaTones)).toBe(3);
 await arena.locator('#tdPassFlag').click();
 await expect(arena).toHaveAttribute('data-busy','false');
 await expect.poll(()=>page.evaluate(()=>window.arenaTones)).toBe(6);
 await expect(player.locator('[data-coin="available"]')).toHaveCount(2);
 await page.screenshot({path:'test-results/b06-2/b06-3-arena-desktop.png'});
 await page.emulateMedia({reducedMotion:'reduce'});
 expect(await arena.locator('.td-b063-enemy-cloth').evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('none');
 await arena.locator('#tdBattleExit').click();
 await page.reload();
 await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();
 await expect(back).toHaveValue('arcane');
 await expect(portal.locator('#sbArenaTurnSound')).toHaveCount(0);
 await page.evaluate(()=>localStorage.setItem('tharis-arena-cosmetics',JSON.stringify({back:'arcane',turnSound:false})));
 await portal.locator('#sbArenaPrepare').click();
 await expect(arena).toHaveAttribute('data-busy','false');
 await expect.poll(()=>page.evaluate(()=>window.arenaTones)).toBe(3);
});

for(const touch of [false,true]){
 test('B06.3 hand inspection slides while held ('+(touch?'touch':'mouse')+')',async({browser})=>{
  const context=await browser.newContext(touch?{hasTouch:true,isMobile:true,viewport:{width:430,height:900},reducedMotion:'reduce'}:{viewport:{width:1366,height:768},reducedMotion:'reduce'});
  try{
   const page=await context.newPage();
   await page.goto('http://127.0.0.1:8765/index.html');
   await page.evaluate(async()=>{
    const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
    await window.tharisEnterArena({name:'Inspection',cards:records.slice(0,10).map(c=>c.image)},{name:'Tester'},{mode:'free'});
   });
   const arena=page.locator('#tdBattle'),hand=arena.locator('#tdBattleHand button'),preview=arena.locator('#tdBattlePreview');
   const tray=preview.locator('#tdInspectHand img'),main=preview.locator('#tdBattleLarge');
   await expect(arena).toHaveAttribute('data-busy','false');
   const point=async locator=>{const b=await locator.boundingBox();return{x:b.x+b.width/2,y:b.y+b.height/2}};
   const from=await point(hand.last());
   const initial=await hand.last().locator('img').getAttribute('alt');
   const cdp=touch?await context.newCDPSession(page):null;
   if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
   else{await page.mouse.move(from.x,from.y);await page.mouse.down()}
   await expect(preview).toBeVisible();
   await expect(tray).toHaveCount(await hand.count());
   await expect(main).toHaveAttribute('alt',initial);
   const dest=await point(tray.first()),alt=await tray.first().getAttribute('alt');
   expect(alt).not.toBe(initial);
   if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[dest]});
   else await page.mouse.move(dest.x,dest.y);
   await expect(main).toHaveAttribute('alt',alt);
   await page.screenshot({path:'test-results/b06-2/b06-3-004-inspect-'+(touch?'mobile':'desktop')+'.png'});
   if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   else await page.mouse.up();
   await expect(preview).toBeHidden();
   await expect(arena.locator('#tdBattleHand button[aria-pressed="true"]')).toHaveCount(0);
   await expect(arena.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);
  } finally{await context.close()}
 });
}

test('B06.3 supply indicators clear full hands',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{
  const original=window.TharisArenaSession;
  window.TharisArenaSession={...original,createSession(config,view){
   return original.createSession({...config,enemyDeck:config.enemyDeck.map(c=>({...c,cost:10}))},view);
  }};
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  await window.tharisEnterArena({name:'Full hands',cards:Array(20).fill(records[0].image)},{name:'Tester'},{mode:'free'});
 });
 const arena=page.locator('#tdBattle'),pass=arena.locator('#tdPassFlag');
 await expect(arena).toHaveAttribute('data-busy','false');
 for(let turn=0;turn<5;turn++){await pass.click();await expect(arena).toHaveAttribute('data-busy','false')}
 await expect(arena.locator('#tdBattleHand img')).toHaveCount(10);
 await expect(arena.locator('.td-arena-enemy .td-arena-back')).toHaveCount(10);
 const overlap=await arena.evaluate(el=>['player','enemy'].some(side=>{
  const box=el.querySelector('.td-independent-supplies.'+side).getBoundingClientRect();
  return [...el.querySelectorAll(side==='player'?'#tdBattleHand img':'.td-arena-enemy .td-arena-back')].some(card=>{
   const r=card.getBoundingClientRect();
   return box.left<r.right&&box.right>r.left&&box.top<r.bottom&&box.bottom>r.top;
  })
 }));
 expect(overlap).toBe(false);
 await page.screenshot({path:'test-results/b06-2/b06-3-004-full-hands.png'});
});

test('panoramic scene and peripheral controls preserve full hands at supported sizes',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{
  const original=window.TharisArenaSession;
  window.TharisArenaSession={...original,createSession(config,view){
   return original.createSession({...config,enemyDeck:config.enemyDeck.map(card=>({...card,cost:10}))},view);
  }};
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  await window.tharisEnterArena({name:'Expansion',cards:Array(20).fill(records[0].image)},{name:'Tester'},{mode:'tutorial'});
 });
 const arena=page.locator('#tdBattle'),pass=arena.locator('#tdPassFlag');
 await expect(arena).toHaveAttribute('data-busy','false');
 for(let i=0;i<5;i++){await pass.click();await expect(arena).toHaveAttribute('data-busy','false')}
 await expect(arena.locator('#tdBattleHand img')).toHaveCount(10);
 await expect(arena.locator('.td-arena-enemy .td-arena-back')).toHaveCount(10);
 for(const [width,height] of [[1771,832],[1920,1080],[1366,768],[430,900]]){
  await page.setViewportSize({width,height});
  const metrics=await arena.evaluate(el=>{
   const box=s=>el.querySelector(s).getBoundingClientRect().toJSON();
   const core=box('.td-arena-layout');
   const panels=['.td-independent-supplies.player','.td-independent-supplies.enemy','#tdBattleExit','#arenaGear','.td-b06-round','.td-b06-turn'].map(box);
   const hands=[...el.querySelectorAll('#tdBattleHand img,.td-arena-enemy .td-arena-back')].map(card=>card.getBoundingClientRect().toJSON());
   const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   return {core,panels,
    overlap:panels.some(panel=>hands.some(card=>intersects(panel,card))),
    overlapsControls:panels.some((panel,i)=>panels.slice(i+1).some(other=>intersects(panel,other)))};
  });
  await page.screenshot({path:'test-results/b06-2/expansion-'+width+'x'+height+'.png'});
  expect(metrics.core.width).toBeCloseTo(Math.min(width,1780*height/883),0);
  expect(metrics.core.height).toBeCloseTo(Math.min(height,883*width/1780),0);
  expect(metrics.core.left+metrics.core.width/2).toBeCloseTo(width/2,0);
  expect(metrics.core.top+metrics.core.height/2).toBeCloseTo(height/2,0);
  const supplyGeometry=await arena.evaluate(el=>[...el.querySelectorAll('.td-independent-supplies')].map(bar=>{
   const b=bar.getBoundingClientRect(),n=bar.querySelector('span').getBoundingClientRect(),track=bar.querySelector('.td-b063-coins').getBoundingClientRect();
   const coins=[...bar.querySelectorAll('.td-b063-coins i')].map(x=>x.getBoundingClientRect());
   return {count:coins.length,expectedMedal:bar.classList.contains('enemy')?.14:.12,medal:(n.x+n.width/2-b.x)/b.width,vertical:Math.abs(n.y+n.height/2-track.y-track.height/2),inside:coins.every(c=>c.left>=track.left-1&&c.right<=track.right+1&&c.top>=track.top-1&&c.bottom<=track.bottom+1),separated:n.right<=track.left+1};
  }));
  for(const g of supplyGeometry){expect(g.count).toBe(10);expect(g.medal).toBeCloseTo(g.expectedMedal,2);expect(g.vertical).toBeLessThan(1);expect(g.inside).toBe(true);expect(g.separated).toBe(true);}
  expect(metrics.overlap,width+'x'+height+' controls vs hands').toBe(false);
  expect(metrics.overlapsControls,width+'x'+height+' controls vs controls; boxes in order player supplies, enemy supplies, exit, gear, round, turn: '+JSON.stringify(metrics.panels)).toBe(false);
  for(const panel of metrics.panels){
   expect(panel.left).toBeGreaterThanOrEqual(0);expect(panel.right).toBeLessThanOrEqual(width);
   expect(panel.top).toBeGreaterThanOrEqual(0);expect(panel.bottom).toBeLessThanOrEqual(height);
  }

 }
});

test('panorama uses approved bytes and aligns card piles to the painted frames',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 const asset=await page.evaluate(async()=>{
  const response=await fetch('assets/arena-cenario-panoramico-v1.png');
  if(!response.ok)throw Error('Panorama unavailable');
  const bytes=await response.arrayBuffer();
  const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const result={sha,width:bitmap.width,height:bitmap.height};bitmap.close();return result;
 });
 expect(asset).toEqual({sha:'952e8a478e9863b3a58ef46892ca6624e63377d98cfbf21a17b83e036484ecb8',width:1780,height:883});
 await page.evaluate(async()=>{
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  await window.tharisEnterArena({name:'Geometry',cards:Array(20).fill(records[0].image)},{name:'Tester'},{mode:'tutorial'});
 });
 const arena=page.locator('#tdBattle');
 await expect(arena).toHaveAttribute('data-busy','false');
 await expect(arena.locator('.td-arena-wing,.td-b06-mask')).toHaveCount(0);
 await expect(arena.locator('.td-independent-supplies.player .td-b063-coins i')).toHaveCount(10);
 await expect(arena.locator('.td-independent-supplies.enemy .td-b063-coins i')).toHaveCount(10);
 const points=await arena.evaluate(el=>{
  const core=el.querySelector('.td-arena-layout').getBoundingClientRect();
  return ['.td-v4-enemy-grave','.td-v4-enemy-deck','#tdDraw','.td-arena-piles>div'].map(sel=>{
   const box=el.querySelector(sel).getBoundingClientRect();
   return [(box.x+box.width/2-core.x)/core.width,(box.y+box.height/2-core.y)/core.height];
  });
 });
 for(const [i,[x,y]] of points.entries()){
  expect(x).toBeCloseTo(i%2?.7767:.2195,2);
  expect(y).toBeCloseTo(i<2?.319:.659,2);
 }
 await arena.locator('#tdPassFlag').click();
 await expect(arena).toHaveAttribute('data-busy','false');
 await expect(arena.locator('#tdB06Round')).toHaveText('2 / 15');
});

test('camera zoom, constant orbs, pan, pinch, banner and reset',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisPublicCards);
 await page.evaluate(async()=>{const data=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());const cheap=data.records.reduce((a,b)=>a.cost<b.cost?a:b);await window.tharisEnterArena({name:'Camera',cards:Array(40).fill(cheap.image)},{name:'Tester'});});
 const d=page.locator('#tdBattle'),idle=()=>expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await idle();await page.locator('#tdPassFlag').click();await idle();
 await page.locator('#tdBattleHand button').first().click();const own=d.locator('[aria-label="Seu campo"] button').first();await own.click();await idle();
 const orb=own.locator('[data-stat="life"]'),range=d.getByRole('slider',{name:'Zoom do tabuleiro'}),board=d.locator('.td-board'),banner=d.locator('.td-b063-enemy-cloth').first();
 await expect(orb).toHaveText(await own.getAttribute('data-life'));
 const size=async el=>(await el.boundingBox()).width;
 const baseline=await size(orb),cardWidth=await size(own),bannerWidth=await size(banner);
 const setZoom=async v=>range.evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}))},v);
 await expect(range).toHaveAttribute('min','100');await setZoom(50);await expect(range).toHaveValue('100');
 const effects=d.locator('.td-v6-effects'),pass=d.locator('#tdPassFlag'),effectWidth=await size(effects),passWidth=await size(pass);
 await expect(d.locator('.td-flag-motion').first()).toBeHidden();
 for(const v of [100,150,100]){await setZoom(v);expect(Math.abs(await size(orb)-baseline)).toBeLessThan(1);expect(Math.abs(await size(own)-cardWidth*v/100)).toBeLessThan(2);expect(Math.abs(await size(banner)-bannerWidth*v/100)).toBeLessThan(2);expect(Math.abs(await size(effects)-effectWidth*v/100)).toBeLessThan(2);expect(Math.abs(await size(pass)-passWidth*v/100)).toBeLessThan(2)}
 await setZoom(125);
 const box=await board.boundingBox(),fxBox=await effects.boundingBox();const point=await board.evaluate(el=>{const r=el.getBoundingClientRect();for(let y=.4;y<.6;y+=.025)for(let x=.3;x<.7;x+=.025){const a=r.left+r.width*x,b=r.top+r.height*y,t=document.elementFromPoint(a,b);if(t&&el.contains(t)&&!t.closest('button,[role=button],.td-v4-pile'))return {x:a,y:b}}return null});expect(point).not.toBeNull();
 await page.mouse.move(point.x,point.y);await page.mouse.down();await page.mouse.move(point.x+25,point.y+15,{steps:4});await page.mouse.up();expect((await board.boundingBox()).x).toBeGreaterThan(box.x+10);expect(Math.abs(((await effects.boundingBox()).x-fxBox.x)-((await board.boundingBox()).x-box.x))).toBeLessThan(2);
 await d.getByRole('button',{name:'Centralizar'}).click();
 const pinchPoint=await board.evaluate(el=>{const r=el.getBoundingClientRect();for(let y=.4;y<.6;y+=.025)for(let x=.3;x<.7;x+=.025){const a=r.left+r.width*x,b=r.top+r.height*y;if([-15,-10,10,15].every(dx=>{const t=document.elementFromPoint(a+dx,b);return t&&el.contains(t)&&!t.closest('button,[role=button],.td-v4-pile')}))return {x:a,y:b}}return null});expect(pinchPoint).not.toBeNull();
 const session=await page.context().newCDPSession(page);
 await session.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pinchPoint.x-10,y:pinchPoint.y,id:1},{x:pinchPoint.x+10,y:pinchPoint.y,id:2}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pinchPoint.x-15,y:pinchPoint.y,id:1},{x:pinchPoint.x+15,y:pinchPoint.y,id:2}]});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect(range).toHaveValue('150');await d.getByRole('button',{name:'Centralizar'}).click();await expect(range).toHaveValue('100');expect(errors).toEqual([]);
});

test('indicator layout: hand cost, field corners and synchronized motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(async()=>{
  const {records}=await fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json());
  const cheap=records.reduce((a,b)=>a.cost<b.cost?a:b);
  await window.tharisEnterArena({name:'Indicators',cards:Array(20).fill(cheap.image)},{name:'Tester'},{mode:'free'});
 });
 const arena=page.locator('#tdBattle'),hand=arena.locator('#tdBattleHand button'),pass=arena.locator('#tdPassFlag');
 const idle=()=>expect(arena).toHaveAttribute('data-busy','false');
 await idle();
 await expect(hand.first().locator('[data-stat]')).toHaveCount(1);
 await expect(hand.first().locator('[data-stat="cost"]')).toBeVisible();
 await expect(arena.locator('.td-arena-enemy [data-stat]')).toHaveCount(0);
 await pass.click();await idle();
 await hand.last().click();
 const slot=arena.locator('[aria-label="Seu campo"] button').first();
 await slot.click();await idle();
 await expect(slot.locator('[data-stat]')).toHaveCount(4);
 await expect(slot.locator('[data-stat="life"]')).toHaveText(await slot.getAttribute('data-life'));
 const corners=await slot.evaluate(node=>{
  const b=node.querySelector('img').getBoundingClientRect();
  return Object.fromEntries([...node.querySelectorAll('[data-stat]')].map(orb=>{
   const o=orb.getBoundingClientRect();
   return [orb.dataset.stat,[(o.x+o.width/2)<(b.x+b.width/2),(o.y+o.height/2)<(b.y+b.height/2)]];
  }));
 });
 expect(corners).toEqual({life:[true,true],cost:[false,true],attack:[true,false],defense:[false,false]});
 await pass.click();await idle();
 await page.emulateMedia({reducedMotion:'no-preference'});
 const movement=await slot.locator('.td-card-visual').evaluate(node=>{
  const animation=node.getAnimations().find(a=>a.animationName==='tdCombatHover');
  if(!animation)return null;
  animation.pause();
  const measure=time=>{
   animation.currentTime=time;
   return ['img','[data-stat=life]'].map(sel=>node.querySelector(sel).getBoundingClientRect().y);
  };
  const first=measure(0),second=measure(1400);return second.map((y,i)=>y-first[i]);
 });
 expect(movement).not.toBeNull();
 expect(Math.abs(movement[0])).toBeGreaterThan(4);
 expect(movement[0]).toBeCloseTo(movement[1],1);
});

test('official traits and life colors in browser session',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 const result=await page.evaluate(async()=>{
 const records=(await fetch('assets/arena-creature-catalog.snapshot.json')).json();const cat=(await records).records;
 const ids=['5b6dd351-5e31-44c0-9e18-a169e7176528.webp','8b691de2-8fd5-4e18-a1c8-d646b4cd8179.webp','2068d85d-8689-42d8-bd41-c5c658f3640b.webp'];
 const cards=TharisArenaCatalog.resolveDeck(ids,window.tharisPublicCards,cat),r=TharisArenaState;
 const s=r.createState({playerDeck:cards.slice(0,2),enemyDeck:[cards[2]],firstPlayer:'player',maxRounds:null});
 r.startMatch(s);for(let n=1;n<3;n++){r.endTurn(s,'player');r.endTurn(s,'enemy');}
 r.summon(s,'player',0,0);r.endTurn(s,'player');r.summon(s,'enemy',0,0);r.endTurn(s,'enemy');
 r.attack(s,'player',0,0);const deb=r.effectiveStats(s,'enemy',0),negative=r.lifeStatus(s,'enemy',0);
 for(let n=s.round;n<10;n++){r.endTurn(s,'player');r.endTurn(s,'enemy');}
 r.summon(s,'player',0,1);r.endTurn(s,'player');r.endTurn(s,'enemy');
 r.attack(s,'player',1,0);const damaged=s.players.player.field[1].life;
 r.endTurn(s,'player');r.endTurn(s,'enemy');const healed=s.players.player.field[1].life;
 const orb=document.createElement('span');orb.className='td-live-stat td-live-stat-life';document.querySelector('#tdBattle').append(orb);orb.dataset.condition='negative';const red=getComputedStyle(orb).color;orb.dataset.condition='positive';const green=getComputedStyle(orb).color;orb.remove();
 return {attack:deb.attack,defense:deb.defense,negative,damaged,healed,red,green};
 });expect(result).toEqual({attack:1,defense:2,negative:'negative',damaged:8,healed:10,red:'rgb(255, 81, 81)',green:'rgb(101, 232, 117)'});
});

test('trait test deck available without collection changes',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html');
 const before=await page.evaluate(()=>sessionStorage.getItem('tharis-demo-decks'));
 await page.locator('nav a[href="#arena"]').click();await page.locator('#tdCinematicPrepare').click();
 await page.locator('#sbArenaDeck').selectOption('traits');
 await expect(page.locator('#sbArenaPrepare')).toBeEnabled();
 expect(await page.evaluate(()=>sessionStorage.getItem('tharis-demo-decks'))).toBe(before);
 await page.locator('#sbArenaMode').selectOption('free');
 await page.locator('#sbArenaPrepare').click();
 await expect(page.locator('#tdBattle')).toBeVisible();
 await expect(page.locator('#tdBattle')).toHaveAttribute('data-busy','false',{timeout:30000});
 await page.locator('#tdBattleExit').click();
});

test('DEBILITAR official combat through field controls',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route(/\/assets\/js\/arena-session\.js(?:\?.*)?$/,async route=>{
 const response=await route.fetch(),source=await response.text();
 const marker='case "start":events=rules.startMatch(state);break;';
 if(!source.includes(marker))throw Error('session fixture marker missing');
 await route.fulfill({response,body:source.replace('const state=rules.createState(config),guide=','const state=rules.createState({...config,firstPlayer:"player"}),guide=').replace(marker,'case "start":events=rules.startMatch(state);for(const side of ["player","enemy"]){const card=state.players[side].hand.shift();state.players[side].field[0]={card,life:card.life,ready:true,shadows:false};}break;')});
 });
 await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(()=>window.tharisEnterArena({name:'DEBILITAR',cards:Array(10).fill('5b6dd351-5e31-44c0-9e18-a169e7176528.webp'),opponent:{cards:Array(10).fill('2068d85d-8689-42d8-bd41-c5c658f3640b.webp')}},{name:'Tester'},{mode:'free'}));
 const d=page.locator('#tdBattle'),own=d.locator('[aria-label="Seu campo"] .td-arena-slot').first(),enemy=d.locator('[aria-label="Campo adversário"] .td-arena-slot').nth(5);
 await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await expect(own).toHaveAttribute('data-ready','true');
 await expect(enemy).toHaveAttribute('data-life','3');
 const targetId=await enemy.getAttribute('data-instance-id');
 await own.click();await enemy.hover();
 await expect(page.locator('#tdCombatForecast')).toBeVisible();
 await expect(page.locator('#tdCombatForecast')).toContainText('Vida 3 → 1');
 await expect(page.locator('#tdCombatForecast')).toContainText('DEBILITAR');await expect(page.locator('.td-forecast-swords')).toBeVisible();await expect(page.locator('.td-forecast-result')).toHaveAttribute('data-alive','true');
 await expect(enemy).toHaveAttribute('data-life','3');
 await enemy.click();
 await expect(d).toHaveAttribute('data-busy','false',{timeout:30000});
 await expect(enemy).toHaveAttribute('data-instance-id',targetId);
 await expect(enemy).toHaveAttribute('data-life','1');
 await expect(enemy.locator('[data-stat=attack]')).toHaveText('1');
 await expect(enemy.locator('[data-stat=defense]')).toHaveText('2');
 await expect(enemy.locator('[data-stat=life]')).toHaveAttribute('data-condition','negative');
 await enemy.focus();await page.keyboard.down('Enter');
 await expect(page.locator('#tdInspectStats')).toBeVisible();
 await expect(page.locator('#tdInspectStats')).toContainText('ATQ 1 · DEF 2');
 await expect(page.locator('#tdInspectEffects')).toContainText('DEBILITAR');
 await expect(page.locator('#tdInspectEffects')).toContainText('Permanente');
 await page.keyboard.up('Enter');
 await page.locator('#tdBattleExit').click();
});

test('Library projection appears in gallery and preserves fixed Arena rendering',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8765/index.html#galeria');
 await page.waitForFunction(()=>window.tharisEnterArena&&window.tharisLegacyPublicCards);
 const selected=await page.evaluate(async()=>{
  const files=await Promise.all([
   fetch('assets/arena-creature-catalog.snapshot.json').then(r=>r.json()),
   fetch('assets/arena-creature-catalog.library.json').then(r=>r.json())
  ]);
  const prior=new Set(files[0].records.map(x=>x.image));
  const shared=files[1].records.find(x=>x.completeImage&&prior.has(x.image)&&x.cost<=3);
  if(!shared)throw Error('No comparable Library creature');
  const row=window.tharisPublicCards.find(x=>x[1]===shared.image);
  const im=new Image();im.src=window.tharisGallerySource(row[1]);await im.decode();
  return {id:shared.image,field:shared.fieldImage,complete:'assets/galeria/cartas/'+shared.completeImage};
 });
 const open=mode=>page.evaluate(async({mode,id})=>{
  await window.tharisEnterArena({name:'Library regression',cards:Array(10).fill(id)},{name:'Tester'},{mode});
 },{mode,id:selected.id});
 const battle=page.locator('#tdBattle'),hand=battle.locator('#tdBattleHand button').first();
 await open('free');
 await expect(battle).toHaveAttribute('data-busy','false');
 const image=hand.locator('img');
 await expect(image).toHaveAttribute('src',selected.field);
 await expect(image).toHaveAttribute('data-complete-src',selected.complete);
 for(let round=0;round<3 && await hand.getAttribute('data-affordable')!=='true';round++){
  await page.locator('#tdPassFlag').click();
  await expect(battle).toHaveAttribute('data-busy','false');
 }
 await expect(hand).toHaveAttribute('data-affordable','true');
 await hand.click();
 await expect(hand).toHaveAttribute('aria-pressed','true');
 const field=battle.locator('[aria-label="Seu campo"] .td-arena-slot').first();
 await field.click();
 await expect(field).toHaveAttribute('data-filled','true');
 await expect(field.locator('img').first()).toHaveAttribute('src',selected.field);
 await field.locator('img').first().evaluate(im=>im.dispatchEvent(new Event('error')));
 await expect(field.locator('img').first()).toHaveAttribute('src',selected.complete);
 await page.locator('#tdBattleExit').click();
 await expect(battle).not.toBeVisible();
 await open('tutorial');
 await expect(battle).toHaveAttribute('data-mode','tutorial');
 await expect(hand.locator('img')).not.toHaveAttribute('data-complete-src',/library-/);
 await expect(battle.locator('[aria-label="Seu campo"] [data-filled="true"]')).toHaveCount(0);
});
