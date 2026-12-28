(()=>{const $=id=>document.getElementById(id),dialog=$('tdBattle'),slots=[...dialog.querySelectorAll('button.td-arena-slot')];let selected=null,placing=false,flight=null,flightEpoch=0,pool=[],mission=0,attacker=null,turnTimer=null;function task(n){if([5,9,0].includes(n))slots.forEach(x=>delete x.dataset.acted);slots.forEach(x=>x.classList.toggle("td-combat-ready",n<11&&x.dataset.filled==="true"&&!x.dataset.acted));slots.forEach(x=>x.classList.remove("td-placement-ready"));mission=n;attacker=null;slots.forEach(x=>x.classList.remove("td-attack-ready","td-attack-selected"));dialog.querySelectorAll("[aria-label=\"Campo adversário\"] .td-arena-slot").forEach(x=>x.classList.toggle("td-attack-ready",[7,10].includes(n)&&x.dataset.filled==="true"));if([7,10].includes(n))slots.filter(x=>x.dataset.filled==="true"&&!x.dataset.acted).forEach(x=>x.classList.add("td-attack-ready"));$("tdPassFlag").disabled=![4,8].includes(n);const panel=dialog.querySelector(".td-arena-tutorial");panel.classList.remove("td-mission-in");void panel.offsetWidth;panel.classList.add("td-mission-in");const tasks=["Compre uma carta clicando no deck.","Selecione uma carta da mão e posicione-a em um espaço livre.","Clique na carta posicionada para examiná-la.","Feche a visualização da carta.","Passe o turno clicando na bandeira azul à direita.","Seu turno. Compre uma carta no deck.","Posicione uma carta da mão em um espaço livre.","Selecione uma criatura sua e clique em uma criatura adversária para atacar.","Passe o turno pela bandeira azul.","Seu turno. Compre mais uma carta.","Selecione uma criatura sua e ataque uma criatura adversária.","Tutorial concluído. Você experimentou compra, posicionamento, ataque e passagem de turno."];$("tdMissionTitle").textContent=n===11?"Tutorial concluído":"Missão "+(n+1)+" de 11";$("tdMissionText").textContent=tasks[n];$("tdPreviewMission").textContent=tasks[n];$("tdDraw").disabled=!pool.length||![0,5,9].includes(n)}function addHand(id){const c=window.tharisPublicCards.find(x=>x[1]===id);if(!c)return;const b=document.createElement("button"),im=document.createElement("img");b.type="button";im.src="assets/galeria/cartas/"+c[1];im.alt=c[0];b.append(im);b.setAttribute("aria-pressed","false");if(live){bindInspection(b);$("tdBattleHand").append(b);fan();return b}let hold=null,held=false;function release(){clearTimeout(hold);hold=null;if(held){$('tdBattlePreview').hidden=true;held=false;b.dataset.suppressClick='1';setTimeout(()=>delete b.dataset.suppressClick,400)}}b.addEventListener('pointerdown',e=>{if(e.button!==0)return;held=false;b.setPointerCapture(e.pointerId);hold=setTimeout(()=>{held=true;preview(im)},350)});b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.onclick=()=>{if(b.dataset.suppressClick)return;select(b)};$("tdBattleHand").append(b);fan();return b}function fan(){const bs=[...$("tdBattleHand").children];bs.forEach((b,i)=>{const x=i-(bs.length-1)/2;b.style.setProperty("--angle",x*6+"deg");b.style.setProperty("--arc",Math.abs(x)*Math.abs(x)*3+"px")})}$("tdDraw").onclick=()=>{if(flight||![0,5,9].includes(mission)||!pool.length)return;const next=mission+1;const a=$("tdDraw").querySelector("img").getBoundingClientRect(),b=addHand(pool.shift());$("tdBattleDeckCount").textContent=pool.length;$("tdDraw").disabled=true;if(!b||matchMedia("(prefers-reduced-motion: reduce)").matches||!b.animate){task(next);return}const target=b.querySelector("img").getBoundingClientRect(),ghost=document.createElement("img"),epoch=++flightEpoch;ghost.src="assets/arena-verso-carta-v3.webp";ghost.className="td-arena-flight";Object.assign(ghost.style,{left:(a.left+a.width/2-target.width/2)+"px",top:(a.top+a.height/2-target.height/2)+"px",width:target.width+"px",height:target.height+"px"});dialog.append(ghost);b.style.visibility="hidden";const dx=target.left+target.width/2-a.left-a.width/2,dy=target.top+target.height/2-a.top-a.height/2;const animation=ghost.animate([{transform:"scale(.7)"},{transform:"translate("+dx*.55+"px,"+(dy*.55-45)+"px) scale(1.12) rotate(-12deg)"},{transform:"translate("+dx+"px,"+dy+"px) scale(1)"}],{duration:620,easing:"ease-in-out",fill:"forwards"});flight={node:ghost,animation};animation.finished.then(()=>{if(epoch!==flightEpoch)return;ghost.remove();flight=null;b.style.visibility="";task(next)},()=>{})};let combatAudio;function combatSound(){try{combatAudio=combatAudio||new AudioContext();combatAudio.resume();const ac=combatAudio,t=ac.currentTime,m=ac.createGain(),c=ac.createDynamicsCompressor();m.gain.value=.4;m.connect(c).connect(ac.destination);function burst(start,dur,f,amp,rough){const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){let n=Math.random()*2-1;last=.65*last+.35*n;d[i]=(n*.55+last*.9)*(1-rough+rough*Math.pow(Math.abs(Math.sin(i*.021+Math.sin(i*.003)*3)),3))}const s=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;filter.type='bandpass';filter.frequency.setValueAtTime(f,t+start);filter.frequency.exponentialRampToValueAtTime(f*.35,t+start+dur);g.gain.setValueAtTime(.001,t+start);g.gain.exponentialRampToValueAtTime(amp,t+start+.004);g.gain.exponentialRampToValueAtTime(.001,t+start+dur);s.connect(filter).connect(g).connect(m);s.start(t+start);s.stop(t+start+dur)}burst(0,.14,3800,.65,0);burst(.125,.18,2800,2.8,.3);burst(.13,.32,780,3.5,.65);burst(.145,.23,1800,1.7,.8);burst(.19,.13,950,1.1,.9);const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(165,t+.13);o.frequency.exponentialRampToValueAtTime(32,t+.48);g.gain.setValueAtTime(2.4,t+.13);g.gain.exponentialRampToValueAtTime(.001,t+.48);o.connect(g).connect(m);o.start(t+.13);o.stop(t+.48)}catch(e){}}
function ambientResponse(kind,target){if(!dialog.open||!target||matchMedia('(prefers-reduced-motion: reduce)').matches)return;try{const layer=dialog.querySelector('.td-v6-effects'),b=layer.getBoundingClientRect(),r=target.getBoundingClientRect();if(!b.width||!b.height)return;layer.querySelector('.td-b01-response')?.remove();const el=document.createElement('i');el.className='td-b01-response';el.dataset.kind=kind;el.setAttribute('aria-hidden','true');Object.assign(el.style,{position:'absolute',pointerEvents:'none',left:((r.left+r.width/2-b.left)/b.width*100)+'%',top:((r.top+r.height/2-b.top)/b.height*100)+'%',width:'16%',height:'20%',borderRadius:'50%',background:kind==='impact'?'radial-gradient(ellipse,rgba(255,175,83,.22),transparent 70%)':'radial-gradient(ellipse,rgba(157,112,255,.20),transparent 70%)'});layer.append(el);const anim=el.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.65)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.2},{opacity:0,transform:'translate(-50%,-50%) scale(1.45)'}],{duration:kind==='impact'?420:520,easing:'ease-out'});anim.finished.then(()=>el.remove(),()=>el.remove());}catch(e){dialog.querySelector('.td-b01-response')?.remove()}}
function combatFX(owner,source,target,finish,impact=()=>{}){const x=source.getBoundingClientRect(),y=target.getBoundingClientRect(),base=owner.getBoundingClientRect(),dx=y.left+y.width/2-x.left-x.width/2,dy=y.top+y.height/2-x.top-x.height/2,epoch=++flightEpoch,ghost=source.cloneNode(true),extras=[],timers=[];const glow="drop-shadow(0 0 8px #e7b85b) drop-shadow(0 0 12px #d7a444)",none="drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent)";function node(el,r){el.classList.add("td-arena-flight","td-combat-fx");Object.assign(el.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});dialog.append(el);return el}node(ghost,x);owner.classList.remove("td-combat-ready","td-attack-selected");source.style.visibility="hidden";const landing=base.top-x.top;const anim=ghost.animate([{transform:"translate(0,0)",filter:glow,offset:0},{transform:"translate("+dx*.88+"px,"+dy*.88+"px) rotate(7deg)",filter:glow,offset:.06},{transform:"translate("+dx*.75+"px,"+dy*.75+"px)",filter:glow,offset:.11},{transform:"translateY("+(landing-10)+"px)",filter:glow,offset:.26},{transform:"translateY("+(landing-15)+"px)",filter:glow,offset:.41},{transform:"translateY("+(landing-7)+"px)",filter:"drop-shadow(0 0 5px #d7a44488)",offset:.61},{transform:"translateY("+(landing-9)+"px)",filter:"drop-shadow(0 0 4px #d7a44455)",offset:.70},{transform:"translateY("+landing+"px)",filter:none,offset:1}],{duration:2500,easing:"linear",fill:"forwards"});function cleanup(){timers.forEach(clearTimeout);extras.forEach(e=>e.remove());source.style.visibility="";ghost.remove()}flight={node:ghost,animation:anim,cleanup};combatSound();for(let i=0;i<8;i++)timers.push(setTimeout(()=>{if(epoch!==flightEpoch)return;const g=node((source.querySelector('img')||source).cloneNode(),ghost.getBoundingClientRect());extras.push(g);g.style.zIndex="100";g.animate([{opacity:.45,filter:glow},{opacity:0,filter:none}],{duration:320}).finished.then(()=>g.remove(),()=>{})},i*17));timers.push(setTimeout(()=>{if(epoch!==flightEpoch)return;ambientResponse('impact',target);impact(ghost);target.animate([{filter:"brightness(2.8)",transform:"translateX(8px)"},{filter:"brightness(1)",transform:"none"}],{duration:350});dialog.querySelector(".td-arena-layout").animate([0,-9,8,-5,3,-1,0].map(v=>({transform:"translateX("+v+"px)"})),{duration:280});for(let i=0;i<22;i++){const q=node(document.createElement("i"),{left:y.left+y.width/2,top:y.top+y.height/2,width:4,height:4});extras.push(q);q.style.background="#ffe0a0";q.style.boxShadow="0 0 8px #ff9d42";q.style.borderRadius="50%";const a=i*Math.PI/11,d=30+Math.random()*65;q.animate([{opacity:1},{opacity:0,transform:"translate("+Math.cos(a)*d+"px,"+Math.sin(a)*d+"px)"}],{duration:380}).finished.then(()=>q.remove(),()=>{})}},150));anim.finished.then(()=>{if(epoch!==flightEpoch)return;cleanup();flight=null;finish()},()=>{})}
function cancelFlight(){hideCombatForecast();dialog.querySelectorAll('.td-combat-text,.td-trait-pulse').forEach(el=>el.remove());dialog.querySelector('.td-b01-response')?.remove();flightEpoch++;if(flight){flight.animation?.cancel();flight.cleanup?.();flight.node.remove();flight=null}}function preview(im){hideCombatForecast();if(live&&!acting&&live.snapshot().tutorial)live.dispatch({type:'inspect'}).catch(()=>{});$('tdBattleLarge').src=im.dataset.completeSrc||im.src;$('tdBattleLarge').alt=im.alt;const stats=$('tdInspectStats'),slot=im.closest('.td-arena-slot');stats.hidden=!slot?.dataset.instanceId;stats.textContent=stats.hidden?'':slot.title;inspectEffects(slot);$('tdBattlePreview').hidden=false;}function select(b){if(flight)return;selected=b;slots.forEach(x=>x.classList.toggle("td-placement-ready",[1,6].includes(mission)&&x.dataset.filled!=="true"));placing=false;for(const x of $('tdBattleHand').children)x.setAttribute('aria-pressed',String(x===b));$('tdBattlePlace').disabled=false;$('tdBattleHint').textContent='Clique em Posicionar carta ou em um espaço livre.'}function place(slot){if(flight)return;if(slot.dataset.filled==='true'){if([7,10].includes(mission)){if(slot.dataset.acted)return;slots.forEach(x=>x.classList.remove('td-attack-selected'));attacker=slot;slot.classList.add('td-attack-selected');$('tdMissionText').textContent='Agora clique em uma criatura do oponente.';return}preview(slot.querySelector('img'));if(mission===2)task(3);return}if(!selected||![1,6].includes(mission))return;const source=selected,original=source.querySelector('img'),im=original.cloneNode(),a=original.getBoundingClientRect(),b=slot.getBoundingClientRect(),epoch=++flightEpoch;selected=null;placing=false;slots.forEach(x=>x.classList.remove('td-placement-ready'));$('tdBattlePlace').disabled=true;$('tdBattleHint').textContent='Invocando carta…';function finish(){if(epoch!==flightEpoch)return;if(flight){flight.node.remove();flight=null}source.remove();fan();slot.replaceChildren(im);slot.dataset.filled='true';slot.setAttribute('aria-label',im.alt+' — ampliar carta');slot.classList.remove('td-summon');void slot.offsetWidth;slot.classList.add('td-summon');$('tdBattleHint').textContent='Carta posicionada. Clique nela para ampliar.';if(mission===1)task(2);else if(mission===6)task(7)}if(matchMedia('(prefers-reduced-motion: reduce)').matches||!im.animate){finish();return}const ghost=im.cloneNode();ghost.className='td-arena-flight';Object.assign(ghost.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});dialog.append(ghost);source.style.visibility='hidden';const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,sx=Math.min(b.width/a.width,b.height/a.height),sy=sx;const animation=ghost.animate([{transform:'translate(0,0) scale(1)',offset:0},{transform:'translate('+dx*.5+'px,'+(dy*.5-35)+'px) scale(1.08)',offset:.45},{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',offset:1}],{duration:650,easing:'cubic-bezier(.22,.7,.25,1)',fill:'forwards'});flight={node:ghost,animation};animation.finished.then(finish,()=>{})}slots.forEach(s=>s.onclick=()=>place(s));$('tdBattlePlace').onclick=()=>{if(!selected)return;placing=true;$('tdBattleHint').textContent='Escolha um espaço livre no seu campo.';slots.find(s=>s.dataset.filled!=='true')?.focus()};$("tdPassFlag").onclick=()=>{if(flight||![4,8].includes(mission))return;const next=mission+1;$("tdPassFlag").disabled=true;$("tdMissionText").textContent="Turno demonstrativo do oponente…";turnTimer=setTimeout(()=>{turnTimer=null;if(dialog.open)task(next)},900)};window.tharisEnterArena=(d,p)=>{clearTimeout(turnTimer);cancelFlight();pool=[...d.cards];for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}const hand=pool.splice(0,Math.min(4,Math.max(0,pool.length-3)));selected=null;placing=false;slots.forEach((s,i)=>{s.textContent='✦';delete s.dataset.filled;delete s.dataset.acted;s.classList.remove('td-summon','td-combat-ready');s.setAttribute('aria-label','Posição '+(i+1))});$('tdBattlePlace').disabled=true;$('tdBattleHint').textContent='Selecione uma carta da mão.';$('tdBattleName').textContent=p.name||'Aventureiro';const avatar=$('tdV6Avatar');const photo=p.avatarUrl||p.avatar_url||p.photoURL||p.photo||p.avatar;const catalog=window.tharisLegacyPublicCards||window.tharisPublicCards||[];const demo=catalog.filter(c=>c&&c[1]).slice(0,5);const portrait=c=>c?'assets/galeria/cartas/'+c[1]: 'assets/arena-verso-carta-v3.webp';avatar.hidden=false;avatar.src=typeof photo==='string'&&photo?photo:portrait(demo[0]);$('tdEnemyAvatar').src=portrait(demo[1]);const enemySlots=[...dialog.querySelectorAll('[aria-label="Campo adversário"] .td-arena-slot')];enemySlots.forEach((slot,i)=>{slot.replaceChildren();delete slot.dataset.filled;if(i>=1&&i<=3&&demo[i]){const im=document.createElement('img');im.src=portrait(demo[i]);im.alt=demo[i][0];slot.append(im);slot.dataset.filled='true';slot.onclick=()=>{if(![7,10].includes(mission)){preview(im);return}if(!attacker||flight)return;const next=mission+1;const owner=attacker,source=owner.querySelector("img");owner.dataset.acted="1";const finish=()=>{owner.classList.remove("td-combat-ready");if(mission===next-1)task(next)};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!source.animate){finish();return}combatFX(owner,source,im,finish)}}else slot.onclick=null});$('tdBattleFaction').textContent=p.faction||'Sem facção';$('tdBattleDeckName').textContent=d.name;$('tdBattleDeckCount').textContent=pool.length;$('tdBattleHand').replaceChildren();for(const id of hand)addHand(id);task(0);$('tdBattlePreview').hidden=true;dialog.showModal()};dialog.addEventListener('close',()=>{if(dialog.open)return;clearTimeout(turnTimer);cancelFlight()});$('tdBattleExit').onclick=()=>dialog.close();dialog.addEventListener('cancel',e=>{if(!$('tdBattlePreview').hidden){e.preventDefault();$('tdBattlePreview').hidden=true;if(mission===3)task(4)}})
/* PvE preview: authoritative session, existing combat FX retained. */
const legacyEnter=window.tharisEnterArena;
let replay=null,matchId=null,recorded=false;
const results=TharisArenaResults.create(dialog,()=>{if(replay&&live?.snapshot().state.phase==='finished')window.tharisEnterArena(replay.deck,replay.profile,replay.options)});
let live=null, generation=0, chosen=null, acting=false, opening=false;
const enemyNodes=[...dialog.querySelectorAll('[aria-label="Campo adversário"] .td-arena-slot')];
const board={player:slots,enemy:[...enemyNodes.slice(5),...enemyNodes.slice(0,5)]};
const hint=t=>$('tdBattleHint').textContent=t;
const cameraLayout=dialog.querySelector('.td-arena-layout'),cameraBoard=dialog.querySelector('.td-board');
const cameraControls=document.createElement('div');cameraControls.className='td-camera-controls';
const cameraRange=document.createElement('input');cameraRange.type='range';cameraRange.min='100';cameraRange.max='150';cameraRange.step='5';cameraRange.value='100';cameraRange.setAttribute('aria-label','Zoom do tabuleiro');
const cameraLabel=document.createElement('output');const cameraReset=document.createElement('button');cameraReset.type='button';cameraReset.textContent='Centralizar';cameraControls.append(cameraRange,cameraLabel,cameraReset);cameraLayout.append(cameraControls);
let cameraZoom=1,cameraX=0,cameraY=0,cameraDrag=null;
function applyCamera(){
 const w=cameraLayout.clientWidth,h=cameraLayout.clientHeight;
 const maxX=w*(cameraZoom-1)/2,maxY=h*(cameraZoom-1)/2;
 cameraX=Math.max(-maxX,Math.min(maxX,cameraX));cameraY=Math.max(-maxY,Math.min(maxY,cameraY));
 cameraLayout.style.setProperty('--td-camera-z',cameraZoom);cameraLayout.style.setProperty('--td-camera-inverse',1/cameraZoom);
 cameraLayout.style.setProperty('--td-camera-x',cameraX+'px');cameraLayout.style.setProperty('--td-camera-y',cameraY+'px');
 cameraLayout.toggleAttribute('data-camera-active',cameraZoom!==1||cameraX!==0||cameraY!==0);
 for(const banner of cameraLayout.querySelectorAll(':scope > :is(.td-b063-enemy-cloth,#tdPassFlag)')){
 const x=banner.offsetLeft+banner.offsetWidth/2-w/2,y=banner.offsetTop+banner.offsetHeight/2-h/2;
 banner.style.setProperty('--td-banner-x',cameraX+x*(cameraZoom-1)+'px');banner.style.setProperty('--td-banner-y',cameraY+y*(cameraZoom-1)+'px');
 }
 cameraRange.value=String(Math.round(cameraZoom*100));cameraLabel.textContent=cameraRange.value+'%';
}
function resetCamera(){cameraZoom=1;cameraX=cameraY=0;cameraDrag=null;applyCamera()}
function zoomCamera(value){cameraZoom=Math.max(1,Math.min(1.5,value));applyCamera()}
cameraRange.addEventListener('input',()=>zoomCamera(Number(cameraRange.value)/100));cameraReset.addEventListener('click',resetCamera);
cameraBoard.addEventListener('wheel',e=>{if(acting||flight||!$('tdBattlePreview').hidden)return;e.preventDefault();zoomCamera(cameraZoom+(e.deltaY<0?.05:-.05))},{passive:false});
const cameraPointers=new Map();let pinch=null;
function cameraDistance(){const [a,b]=cameraPointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
cameraBoard.addEventListener('pointerdown',e=>{
 if(e.button!==0||acting||flight||!$('tdBattlePreview').hidden||e.target.closest('button,[role=button],.td-v4-pile'))return;
 if(cameraPointers.size>=2)return;
 cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});cameraBoard.setPointerCapture(e.pointerId);
 if(cameraPointers.size===2){pinch={distance:Math.max(1,cameraDistance()),zoom:cameraZoom};cameraDrag=null}
 else cameraDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
});
cameraBoard.addEventListener('pointermove',e=>{
 if(!cameraPointers.has(e.pointerId))return;
 cameraPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&cameraPointers.size===2){zoomCamera(pinch.zoom*cameraDistance()/pinch.distance);return}
 if(cameraDrag?.id!==e.pointerId)return;
 cameraX+=e.clientX-cameraDrag.x;cameraY+=e.clientY-cameraDrag.y;cameraDrag.x=e.clientX;cameraDrag.y=e.clientY;applyCamera();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])cameraBoard.addEventListener(event,e=>{
 if(!cameraPointers.delete(e.pointerId))return;pinch=null;cameraDrag=null;
 if(cameraPointers.size===1){const [id,p]=cameraPointers.entries().next().value;cameraDrag={id,...p}}
});
cameraReset.addEventListener('click',()=>{cameraPointers.clear();pinch=null});
dialog.addEventListener('close',()=>{cameraPointers.clear();pinch=null});
dialog.addEventListener('close',resetCamera);resetCamera();

function imageFor(card,hand=false){
 const im=document.createElement('img');
 const complete='assets/galeria/cartas/'+(TharisArenaCatalog.validCompleteImage(card.id,card.completeImage)?card.completeImage:card.id);
 im.alt=card.name;
 if(!hand&&TharisArenaCatalog.validFieldImage(card.fieldImage)){
  im.dataset.completeSrc=complete;
  im.addEventListener('error',()=>{
   delete im.dataset.completeSrc;
   im.parentElement?.classList.remove('td-card-visual-field');
   im.src=complete;
  },{once:true});
 }
 im.src=im.dataset.completeSrc?card.fieldImage:complete;
 return im;
}
let inspection,suppressReleaseClick=false;
const inspectionTray=$('tdInspectHand');
const inspectionOverlay=$('tdBattlePreview');
function showInspectionImage(image){
 $('tdBattleLarge').src=image.dataset.completeSrc||image.src;
 $('tdBattleLarge').alt=image.alt;
 for(const thumb of inspectionTray.children)thumb.toggleAttribute('data-current',thumb===image);
}
function populateInspectionHand(button){
 if(button.parentElement!==$('tdBattleHand'))return;
 const buttons=[...button.parentElement.children];
 inspectionTray.replaceChildren(...buttons.map(source=>source.querySelector('img').cloneNode()));
 inspectionOverlay.dataset.hand='';
 inspectionTray.hidden=false;
 showInspectionImage(inspectionTray.children[buttons.indexOf(button)]);
}
function slideInspection(event){
 if(!inspection?.opened||inspection.pointer!==event.pointerId||inspectionTray.hidden)return;
 for(const image of inspectionTray.children){
  const rect=image.getBoundingClientRect();
  if(event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom){
   if(!image.hasAttribute('data-current'))showInspectionImage(image);
   break;
  }
 }
}
window.addEventListener('pointermove',slideInspection,true);
window.addEventListener('pointerdown',()=>{suppressReleaseClick=false},true);
window.addEventListener('click',event=>{
 if(!suppressReleaseClick||!event.detail)return;
 event.preventDefault();event.stopImmediatePropagation();suppressReleaseClick=false;
},true);
function stopInspection(){
 const hold=inspection;
 if(!hold)return;
 inspection=undefined;
 clearTimeout(hold.timer);
 if(hold.opened){
  if(hold.pointer!==undefined)suppressReleaseClick=true;
  inspectionOverlay.hidden=true;delete inspectionOverlay.dataset.hand;
  inspectionTray.hidden=true;inspectionTray.replaceChildren();
 }
}
function startInspection(button,input){
 stopInspection();
 const hold={button,...input};
 inspection=hold;
 if(!button.querySelector('img'))return;
 hold.timer=setTimeout(()=>{
  if(inspection!==hold||!dialog.open||!button.isConnected||acting||live?.busy)return;
  const image=button.querySelector('img');
  if(!image)return;
  hold.opened=true;
  if(hold.pointer!==undefined)button.dataset.suppressClick='1';
  preview(image);
  populateInspectionHand(button);
 },350);
}
window.addEventListener('pointerup',e=>{if(inspection?.pointer===e.pointerId)stopInspection()},true);
window.addEventListener('pointercancel',e=>{if(inspection?.pointer===e.pointerId)stopInspection()},true);
window.addEventListener('blur',stopInspection);
dialog.addEventListener('cancel',event=>{if(inspection?.opened){event.preventDefault();stopInspection()}});
dialog.addEventListener('close',stopInspection);
function bindInspection(button){
 button.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  delete button.dataset.suppressClick;
  startInspection(button,{pointer:e.pointerId,x:e.clientX,y:e.clientY});
  if(button.querySelector('img'))button.setPointerCapture(e.pointerId);
 };
 button.onpointermove=e=>{
  if(inspection?.pointer!==e.pointerId||inspection.opened)return;
  if(Math.hypot(e.clientX-inspection.x,e.clientY-inspection.y)>12){
   button.dataset.suppressClick='1';stopInspection();
  }
 };
 button.onlostpointercapture=e=>{if(inspection?.pointer===e.pointerId)stopInspection()};
 button.oncontextmenu=e=>{if(button.querySelector('img'))e.preventDefault()};
 button.onkeydown=e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();
  if(!e.repeat)startInspection(button,{key:e.key});
 };
 button.onkeyup=e=>{
  if(inspection?.button!==button||inspection.key!==e.key)return;
  e.preventDefault();
  const opened=inspection.opened;
  stopInspection();
  if(!opened)button.click();
 };
 button.onblur=()=>{if(inspection?.button===button&&inspection.key)stopInspection()};
}
function paintEnemyHand(cards){
 const hand=dialog.querySelector('.td-arena-enemy');
 const center=(cards.length-1)/2;
 hand.style.setProperty('--enemy-count',Math.max(1,cards.length));
 hand.replaceChildren(...cards.map((_,index)=>{
  const card=document.createElement('span');
  const position=center?(index-center)/center:0;
  card.className='td-arena-back';
  card.style.setProperty('--enemy-angle',(-12*position)+'deg');
  card.style.setProperty('--enemy-arc',(-1.4*position**2)+'cqh');
  return card;
 }));
}
const factionIds={
 'Baator':'baator', "Baldur's Gate":'baldurs-gate', 'Caras Galadhon':'caras-galadhon',
 'Kalassiria':'kalassiria', 'Monte Celestia':'monte-celestia', 'Monte Celéstia':'monte-celestia',
 'Thay':'thay', 'Yalugoth':'yalugoth', 'Moiras':'moiras'
};
const bannerIds=new Set(Object.values(factionIds));
const bannerPath=id=>'assets/arena/b06-2/estandartes/'+id+'.png';
function setBanners(profile,deck,playerFaction,enemyFaction){
 const faction=profile.faction;
 const player=bannerIds.has(playerFaction)?playerFaction:bannerIds.has(faction)?faction:(Object.hasOwn(factionIds,faction)?factionIds[faction]:'caras-galadhon');
 const cards=new Map(window.tharisPublicCards.map(card=>[card[1],card[2]]));
 const counts=new Map();
 for(const card of deck){
  const faction=cards.get(card.id);
  if(bannerIds.has(faction))counts.set(faction,(counts.get(faction)??0)+1);
 }
 const enemy=bannerIds.has(enemyFaction)?enemyFaction:[...counts].sort(([a,x],[b,y])=>y-x||a.localeCompare(b))[0]?.[0]??'baator';
 for(const [id,faction] of [['tdB06PlayerBanner',player],['tdB06EnemyBanner',enemy]]){
  const img=$(id),src=bannerPath(faction);
  img.src=src;img.dataset.cloth='';
  img.parentElement.style.setProperty('--td-cloth','url("'+src+'")');
 }
}
function renderTutorialProgress(tutorial){
 $('tdB06TutorialProgress').replaceChildren(...Array.from({length:tutorial?.total??0},(_,index)=>{
  const dot=document.createElement('i');
  if(index<tutorial.completed.length)dot.setAttribute('data-complete','');
  return dot;
 }));
}
const supplyCap={player:0,enemy:0};
let turnPulseTimer;
function paintSupplies(state){
 if(state.phase==='playing')supplyCap[state.active]=Math.min(state.round,10);
 for(const side of ['player','enemy']){
  const el=dialog.querySelector('.td-independent-supplies.'+side),coins=el.querySelector('.td-b063-coins');
  const available=state.players[side].supplies,capacity=Math.max(available,supplyCap[side]);
  el.querySelector('span').textContent=available;
  el.setAttribute('aria-label','Suprimentos disponíveis: '+available);
  if(!coins.children.length)coins.append(...Array.from({length:10},()=>document.createElement('i')));
  [...coins.children].forEach((coin,index)=>coin.dataset.coin=index<available?'available':index<capacity?'spent':'locked');
 }
}
function unlockTurnSound(){
 try{
  combatAudio ||= new AudioContext();
  if(combatAudio.state==='suspended')combatAudio.resume().catch(()=>{});
 }catch{}
}
function resonateTurn(){
 clearTimeout(turnPulseTimer);
 delete dialog.dataset.turnPulse;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  void $('tdB06Turn').offsetWidth;
  dialog.dataset.turnPulse='';
  turnPulseTimer=setTimeout(()=>delete dialog.dataset.turnPulse,720);
 }
 if(combatAudio?.state!=='running')return;
 const audio=combatAudio,t=audio.currentTime;
 for(const [pitch,volume,delay] of [[392,.055,0],[587.33,.04,.065],[783.99,.028,.13]]){
  const tone=audio.createOscillator(),gain=audio.createGain(),start=t+delay;
  tone.type='sine';tone.frequency.value=pitch;
  gain.gain.setValueAtTime(.001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+.05);
  gain.gain.exponentialRampToValueAtTime(.001,start+.5);
  tone.connect(gain).connect(audio.destination);
  tone.start(start);tone.stop(start+.51);
 }
}
function passAvailability(state){
 $('tdPassFlag').disabled=acting||state.phase!=='playing'||state.active!=='player';
}
function renderSnapshot(snap){
 if($('tdBattlePreview').hidden){paint(snap);return}
 if(snap.tutorial){
  renderTutorialProgress(snap.tutorial);
  $('tdMissionTitle').textContent='Tutorial '+snap.tutorial.completed.length+'/'+snap.tutorial.total;
  $('tdMissionText').textContent=snap.tutorial.next?.text||'Tutorial concluído';
 }
}
function statOrbs(card,life,hand=false,status='normal'){
 const layer=document.createElement('span');layer.className='td-live-stats';layer.setAttribute('aria-hidden','true');
 for(const [key,label,value] of [['cost','Custo',card.cost],['life','Vida',life],['attack','Ataque',card.attack],['defense','Defesa',card.defense]]){
  if(hand&&key!=='cost')continue;
  const orb=document.createElement('span');orb.className='td-live-stat td-live-stat-'+key;orb.dataset.stat=key;if(key==='life')orb.dataset.condition=status;orb.textContent=String(value);orb.title=label+' '+value;layer.append(orb);
 }
 if(hand)layer.classList.add('td-live-stats-hand');return layer;
}
function cardVisual(image,card,life,hand=false,status='normal'){
 const visual=document.createElement('span');
 visual.className='td-card-visual';
 if(!hand&&image.dataset.completeSrc)visual.classList.add('td-card-visual-field');
 visual.append(image,statOrbs(card,life,hand,status));
 return visual;
}
function paint(snap){
 hideCombatForecast();
 const s=snap.state,p=s.players.player,q=s.players.enemy;selected=null;chosen=null;
 $('tdBattleHand').replaceChildren();
 p.hand.forEach((base,i)=>{const c={...base,cost:TharisArenaState.effectiveCost(s,'player',base)};const b=addHand(c.id);if(!b)return;const image=imageFor(c,true);b.replaceChildren(cardVisual(image,c,c.life,true));b.dataset.cardId=c.id;b.title=c.name+' · Custo '+c.cost;b.dataset.affordable=String(s.phase==='playing'&&s.active==='player'&&c.cost<=p.supplies);b.onclick=e=>{if((e.detail&&b.dataset.suppressClick)||acting||live?.busy||s.active!=='player'||s.phase!=='playing')return;if(c.cost>p.supplies){hint('Suprimentos insuficientes.');return}if(chosen?.handIndex===i){chosen=null;for(const x of $('tdBattleHand').children)x.setAttribute('aria-pressed','false');slots.forEach(x=>x.classList.remove('td-placement-ready'));$('tdBattlePlace').disabled=true;hint('Seleção cancelada.');return;}slots.forEach(x=>x.classList.remove('td-attack-selected'));board.enemy.forEach(x=>x.classList.remove('td-attack-ready'));chosen={handIndex:i};for(const x of $('tdBattleHand').children)x.setAttribute('aria-pressed',String(x===b));slots.forEach((x,j)=>x.classList.toggle('td-placement-ready',s.active==='player'&&c.cost<=p.supplies&&!p.field[j]));$('tdBattlePlace').disabled=false;hint('Escolha uma posição livre.')}});fan();
 for(const side of ['player','enemy'])board[side].forEach((el,i)=>{const u=s.players[side].field[i];el.replaceChildren(...(u?[cardVisual(imageFor(u.card),TharisArenaState.effectiveStats(s,side,i),u.life,false,TharisArenaState.lifeStatus(s,side,i))]:[]));el.dataset.shadow=String(!!u?.shadows);if(u){const aura=activeAuras(s,side,i).map(v=>v.card.instanceId+':'+traitLevel(v)).join('|');if(aura&&el.dataset.aura!==aura)pulseEffect(el,'general');el.dataset.aura=aura;}else delete el.dataset.aura;el.dataset.filled=String(!!u);el.dataset.life=u?String(u.life):'';el.dataset.instanceId=u?u.card.instanceId:'';el.dataset.ready=String(!!u?.ready);el.dataset.targetable=String(side==='enemy'&&TharisArenaState.canTargetOfficial(s,'player',0,i));el.classList.remove('td-placement-ready','td-attack-selected','td-attack-ready');el.classList.toggle('td-combat-ready',!!u&&u.ready&&s.active===side&&s.phase==='playing');el.title=u?u.card.name+' · Vida '+u.life+'/'+TharisArenaState.effectiveStats(s,side,i).life+' · ATQ '+TharisArenaState.effectiveStats(s,side,i).attack+' · DEF '+TharisArenaState.effectiveStats(s,side,i).defense:'Posição livre';el.setAttribute('aria-label',el.title);bindInspection(el);el.onclick=e=>{if(!e.detail||!el.dataset.suppressClick)clickSlot(side,i)};if(side==='enemy'){el.onpointermove=e=>{if(e.pointerType!=='touch')combatForecast(e,i)};el.onpointerleave=hideCombatForecast;el.tabIndex=u?0:-1;el.setAttribute('role','button')}});
 $('tdBattleDeckCount').textContent=p.deck.length;$('tdDraw').disabled=true;passAvailability(s);$('tdBattlePlace').disabled=true;
 paintSupplies(s);
 paintEnemyHand(q.hand);
 dialog.querySelector('.td-arena-piles > div > div').textContent='Cemitério · '+p.graveyard.length;
 dialog.querySelectorAll('.td-arena-life').forEach((el,i)=>{el.textContent='Pontos: '+(i===0?p.graveyard.length:q.graveyard.length)});dialog.querySelector('.td-arena-actions .td-arena-note').textContent='PvE';const round=s.round+(s.maxRounds==null?'':' / '+s.maxRounds);$('tdB06Round').textContent=round;dialog.querySelector('.td-turn-label').textContent='Rodada '+round;
 $('tdB06Turn').textContent=s.phase==='finished'?'Partida encerrada':s.active==='player'?'Seu turno':'Turno adversário';
 renderTutorialProgress(snap.tutorial);
 $('tdMissionTitle').textContent=s.phase==='finished'?'Partida encerrada':snap.mode==='free'?'Batalha livre':'Tutorial '+snap.tutorial.completed.length+'/'+snap.tutorial.total;
 $('tdMissionText').textContent=s.result?(s.result.winner===null?'Empate':s.result.winner==='player'?'Vitória':'Derrota')+' · '+s.result.score.player+' × '+s.result.score.enemy:snap.mode==='free'?'Combate livre contra o adversário PvE.':snap.tutorial?.next?.text||'Tutorial concluído';
 results.render(s);if(s.phase==='finished'&&!recorded&&matchId){const id=matchId,deckName=replay.deck.name;recorded=true;dialog.dataset.history='saving';const row={id,finishedAt:new Date().toISOString(),mode:snap.mode,deckName:deckName,summary:TharisArenaStatistics.summarize(s)};Promise.resolve().then(()=>TharisArenaHistory.create(localStorage).recordAtomic(row)).then(saved=>{if(matchId===id)dialog.dataset.history='saved';if(saved&&row.mode==='free'&&window.tharisProfileTrial)window.dispatchEvent(new CustomEvent('tharis:arena-recorded',{detail:{id,mode:row.mode,finishedAt:row.finishedAt,summary:row.summary}}))},e=>{if(matchId===id)dialog.dataset.history='unavailable';console.warn('Arena history unavailable',e)})}dialog.dataset.mode=snap.mode;dialog.dataset.aiProfile=snap.aiProfile??'balanced';dialog.dataset.phase=s.phase;dialog.dataset.active=s.active;hint(s.phase==='finished'?'Partida encerrada.':s.active==='player'?'Seu turno. Selecione uma carta ou criatura.':'Turno adversário.');dialog.querySelector('.td-arena-header .td-arena-identity div').textContent='Adversário PvE'+(snap.mode==='free'?' · '+({balanced:'Equilibrado',offensive:'Ofensivo',defensive:'Defensivo'}[snap.aiProfile]??'Equilibrado'):'');dialog.querySelector('.td-arena-enemy').setAttribute('aria-label','Mão do adversário');dialog.querySelector('.td-arena-footer .td-arena-note').textContent='Mão do jogador';dialog.querySelectorAll('.td-arena-actions .td-arena-note')[1].textContent='Combate convencional';$('tdPreviewMission').textContent=snap.mode==='free'?'Combate livre contra o adversário PvE.':snap.tutorial?.next?.text||'Tutorial concluído';$('tdDraw').querySelector(':scope > span').textContent='Compra automática';
}
function traitLevel(u){const t=(u?.card.traits||[]).map(x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase());return t.includes('GENERAL II')?2:t.includes('GENERAL I')?1:0}
function activeAuras(s,side,index){const field=s.players[side].field,u=field[index];return field.slice(index<5?0:5,index<5?5:10).filter(v=>v&&v!==u&&v.life>0&&traitLevel(v))}
function hideCombatForecast(){const p=$('tdCombatForecast');if(p)p.hidden=true}
function combatForecast(e,index){
 const p=$('tdCombatForecast');if(!live||acting||live.busy||chosen?.from===undefined||!$('tdBattlePreview').hidden){hideCombatForecast();return}
 const s=live.snapshot().state,from=chosen.from,att=s.players.player.field[from],def=s.players.enemy.field[index];if(!att||!def){hideCombatForecast();return}
 const key=JSON.stringify([s,from,index]);if(p.dataset.key!==key){
 p.dataset.key=key;p.replaceChildren();const heading=document.createElement('strong');heading.textContent='Previsão de combate';p.append(heading);
 let copy,events=[],blocked='';try{copy=JSON.parse(JSON.stringify(s));events=TharisArenaState.attack(copy,'player',from,index)}catch(error){blocked=def.shadows?'SOMBRA: alvo indisponível':index>=5&&s.players.enemy.field[index-5]?'PROTEGIDO: aliado diretamente à frente':'Ataque indisponível no estado atual'}
 const columns=document.createElement('div');columns.className='td-forecast-columns';p.append(columns);
 for(const [side,slot,u,label] of [['player',from,att,'ATACANTE'],['enemy',index,def,'DEFENSOR']]){
 if(side==='enemy'){const swords=document.createElement('span');swords.className='td-forecast-swords';swords.textContent='⚔';swords.setAttribute('aria-hidden','true');columns.append(swords)}const col=document.createElement('section');columns.append(col);const add=(txt,tag='div')=>{const el=document.createElement(tag);el.textContent=txt;col.append(el)};add(label,'small');add(u.card.name,'strong');
 if(blocked){add('Sem resolução');continue}
 const after=copy.players[side].field[slot];add('Vida '+u.life+' → '+(after?.life||0));for(const ev of events.filter(v=>v.player===side&&v.slot===slot)){if(ev.type==='creature.damaged')add('Dano recebido: '+ev.damage);if(ev.type==='creature.healed')add('Cura: +'+ev.amount);if(ev.type==='creature.modified'){const m=ev.modifier;add((m.source||'Modificador')+': '+['attack','defense','life'].filter(k=>m[k]).map(k=>(m[k]>0?'+':'')+m[k]+' '+({attack:'ATQ',defense:'DEF',life:'VIDA'}[k])).join(' / '))}}
 if(after){const beforeStats=TharisArenaState.effectiveStats(s,side,slot),afterStats=TharisArenaState.effectiveStats(copy,side,slot);add('ATQ '+beforeStats.attack+' → '+afterStats.attack+' · DEF '+beforeStats.defense+' → '+afterStats.defense)}add(after?'Sobrevive':'Destruída');col.lastElementChild.className='td-forecast-outcome';col.lastElementChild.dataset.alive=String(!!after);
 }
 if(blocked){const msg=document.createElement('div');msg.className='td-forecast-blocked';msg.textContent=blocked;p.append(msg)}else{const result=document.createElement('div');result.className='td-forecast-result';const alive=!!copy.players.player.field[from];result.dataset.alive=String(alive);const label=document.createElement('small');label.textContent='RESULTADO DO ATACANTE';const value=document.createElement('strong');value.textContent=alive?'◆ SOBREVIVE':'☠ DESTRUÍDO';result.append(label,value);p.append(result)}
 }
 p.hidden=false;const r=p.getBoundingClientRect();p.style.left=Math.max(4,Math.min(e.clientX+16,innerWidth-r.width-8))+'px';p.style.top=Math.max(4,Math.min(e.clientY+16,innerHeight-r.height-8))+'px';
}
function inspectEffects(slot){
 const panel=$('tdInspectEffects'),overlay=$('tdBattlePreview');panel.replaceChildren();panel.hidden=true;delete overlay.dataset.field;
 if(!live||!slot?.dataset.instanceId)return;
 const side=board.player.includes(slot)?'player':'enemy',index=board[side].indexOf(slot),s=live.snapshot().state,u=s.players[side].field[index];if(!u)return;
 panel.hidden=false;overlay.dataset.field='true';
 const title=document.createElement('h3');title.textContent='Efeitos ativos';panel.append(title);
 const add=(name,detail,kind)=>{const row=document.createElement('div');row.className='td-effect-row';row.dataset.kind=kind;const strong=document.createElement('strong');strong.textContent=name;const small=document.createElement('small');small.textContent=detail;row.append(strong,small);panel.append(row)};
 if(index>=5&&s.players[side].field[index-5])add('PROTEGIDO','Aliado à frente: '+s.players[side].field[index-5].card.name+'. Impede ataques convencionais. INFILTRAR ignora; ATIRADOR não. Exceção de INFILTRAR ainda pendente no motor.','protected');
 if(u.shadows)add('SOMBRAS','Invocação na retaguarda, mesmo sem aliado à frente. Não pode ser alvo de ataques, magias ou habilidades até o início do próximo turno próprio. Perde ao atacar ou ativar habilidade, salvo exceção. Movimento posterior não concede SOMBRAS; guarnição não recebe.','shadow');
 for(const m of u.modifiers||[]){const changes=['attack','defense','life'].filter(k=>m[k]).map(k=>(m[k]>0?'+':'')+m[k]+' '+({attack:'ATQ',defense:'DEF',life:'VIDA'}[k]));add(m.source||'Modificador',changes.join(' · ')+' · '+(m.expiry?'Até '+(m.expiry.event==='turn.started'?'início':'fim')+' do turno '+(m.expiry.player==='player'?'do jogador':'adversário')+', rodada '+m.expiry.round:'Permanente'),changes.some(x=>x.startsWith('-'))?'negative':'positive')}
 for(const v of activeAuras(s,side,index)){const n=traitLevel(v);add('GENERAL '+(n===2?'II':'I'),'+'+n+' ATQ · +'+n+' DEF · '+v.card.name,'general')}
 if((u.card.traits||[]).some(x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()==='REGENERACAO'))add('REGENERAÇÃO','Recupera Vida no início do turno','positive');
 if(panel.children.length===1)add('Nenhum efeito ativo','Sem modificadores ou condições ativos','neutral');
 const e=TharisArenaState.effectiveStats(s,side,index);add('Atributos efetivos','ATQ '+u.card.attack+' → '+e.attack+' · DEF '+u.card.defense+' → '+e.defense+' · Vida '+u.life+'/'+e.life,'neutral');
}
function pulseEffect(slot,kind){if(!slot)return;const r=slot.getBoundingClientRect(),el=document.createElement('span');el.className='td-trait-pulse';el.dataset.kind=kind;Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});dialog.append(el);const animation=el.animate([{opacity:0,transform:'scale(.85)'},{opacity:.85,offset:.25},{opacity:0,transform:'scale(1.15)'}],{duration:1100});animation.finished.then(()=>el.remove(),()=>el.remove())}
function showCombatEffects(events){
 const counts=new Map();
 for(const e of events){
  if(!board[e.player]?.[e.slot])continue;
  const slot=board[e.player][e.slot],r=slot.getBoundingClientRect(),key=e.player+':'+e.slot;
  let labels=[];
  if(e.type==='creature.damaged'&&e.damage>0)labels.push(['−'+e.damage,false]);
  if(e.type==='creature.healed'&&e.amount>0){labels.push(['+'+e.amount,true]);pulseEffect(slot,'heal');}
  if(e.type==='creature.modified'){
   const m=e.modifier||{},positive=!['attack','defense','life'].some(k=>m[k]<0);
   if(m.source)labels.push([String(m.source),positive]);if(m.source==='DEBILITAR')pulseEffect(slot,'debilitar');
   const changes=['attack','defense','life'].filter(k=>m[k]).map(k=>(m[k]>0?'+':'−')+Math.abs(m[k])+' '+({attack:'ATQ',defense:'DEF',life:'VIDA'}[k]));
   if(changes.length)labels.push([changes.join(' / '),positive]);
  }
  for(const [label,positive] of labels){
   const n=counts.get(key)||0;counts.set(key,n+1);
   const el=document.createElement('span');el.className='td-combat-text';el.dataset.positive=String(positive);el.textContent=label;
   Object.assign(el.style,{left:r.left+r.width/2+'px',top:Math.max(12,r.top+10+n*22)+'px'});dialog.append(el);
   const animation=el.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:1,offset:.60,transform:'translate(-50%,-8px)'},{opacity:0,transform:'translate(-50%,-38px)'}],{duration:2000,fill:'forwards'});
   animation.finished.then(()=>el.remove(),()=>el.remove());
  }
 }
}
function applyImpact(events,next,ghost,owner){
 paint(next);
 const replacement=owner?.querySelector('.td-card-visual');
 if(ghost&&replacement){
  replacement.style.visibility='hidden';
  const layer=ghost.querySelector('.td-live-stats'),updated=replacement.querySelector('.td-live-stats');
  if(layer&&updated)layer.replaceWith(updated.cloneNode(true));
  const cleanup=flight?.cleanup;
  if(flight)flight.cleanup=()=>{cleanup?.();replacement.style.visibility='';};
 }
 showCombatEffects(events);
}
async function visual(events,next){if(events.some(event=>event.type==='turn.started'&&event.player==='player'))resonateTurn();const reposition=events.find(x=>x.type==='creatures.swapped'||x.type==='creature.moved');if(reposition){dialog.dataset.lastReposition=reposition.type;dialog.dataset.repositionSide=reposition.player;dialog.dataset.repositionFrom=String(reposition.from);dialog.dataset.repositionTo=String(reposition.to);return;}const draw=events.find(x=>x.type==='card.drawn');if(draw&&!matchMedia('(prefers-reduced-motion: reduce)').matches){paint(next);const origin=draw.player==='player'?$('tdDraw'):dialog.querySelector('.td-v4-enemy-deck'),hand=draw.player==='player'?$('tdBattleHand'):dialog.querySelector('.td-arena-enemy'),dest=hand.lastElementChild;if(origin&&dest&&dest.animate){const a=origin.getBoundingClientRect(),b=dest.getBoundingClientRect(),ghost=document.createElement('img');ghost.src='assets/arena-verso-carta-v3.webp';ghost.dataset.backSide=draw.player;ghost.className='td-arena-flight';Object.assign(ghost.style,{left:(a.left+a.width/2-b.width/2)+'px',top:(a.top+a.height/2-b.height/2)+'px',width:b.width+'px',height:b.height+'px'});dialog.append(ghost);dest.style.visibility='hidden';const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;const animation=ghost.animate([{transform:'scale(.7)',offset:0,easing:'cubic-bezier(.42,0,.6,1)'},{transform:'translate('+dx*.55+'px,'+(dy*.55-45)+'px) scale(1.12) rotate(-12deg)',offset:.52,easing:'cubic-bezier(.15,.65,.25,1)'},{transform:'translate('+dx+'px,'+dy+'px) scale(1)',offset:1}],{duration:620,fill:'forwards'});flight={node:ghost,animation,cleanup:()=>{dest.style.visibility='';ghost.remove()}};try{await animation.finished}catch(e){}finally{dest.style.visibility='';ghost.remove();if(flight?.node===ghost)flight=null}}}const summon=events.find(x=>x.type==='creature.summoned');if(summon&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const dest=board[summon.player][summon.slot],card=next.state.players[summon.player].field[summon.slot].card,origin=summon.player==='player'?[...$('tdBattleHand').children].find(b=>b.dataset.cardId===card.id):dialog.querySelector('.td-arena-enemy .td-arena-back');if(origin&&dest.animate){const a=origin.getBoundingClientRect(),b=dest.getBoundingClientRect(),ghost=cardVisual(imageFor(card),card,next.state.players[summon.player].field[summon.slot].life);ghost.classList.add('td-arena-flight');Object.assign(ghost.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});dialog.append(ghost);const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,scale=Math.min(b.width/a.width,b.height/a.height);const animation=ghost.animate([{transform:'translate(0,0) scale(1)',offset:0,easing:'cubic-bezier(.42,0,.7,1)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-35)+'px) scale(1.08)',offset:.43,easing:'cubic-bezier(.3,.05,.8,.8)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+(scale*.97)+')',offset:.88,easing:'ease-out'},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',offset:1}],{duration:650,fill:'forwards'});flight={node:ghost,animation};try{await animation.finished;if(flight?.node===ghost)ambientResponse('summon',dest)}catch(e){}finally{ghost.remove();if(flight?.node===ghost)flight=null}}}const e=events.find(x=>x.type==='attack.declared');if(!e){showCombatEffects(events);return;}if(matchMedia('(prefers-reduced-motion: reduce)').matches){applyImpact(events,next);return;}const owner=board[e.player][e.from],target=board[e.player==='player'?'enemy':'player'][e.to].querySelector('.td-card-visual'),source=owner.querySelector('.td-card-visual');if(source&&target&&source.animate)await new Promise(resolve=>{const timer=setTimeout(resolve,2700);combatFX(owner,source,target,()=>{clearTimeout(timer);resolve()},ghost=>applyImpact(events,next,ghost,owner));if(flight){const cleanup=flight.cleanup;flight.cleanup=()=>{cleanup?.();clearTimeout(timer);resolve()}}});}
async function command(c){if(!live||acting||live.busy)return;const session=live,g=generation;acting=true;passAvailability(session.snapshot().state);dialog.dataset.busy='true';try{await session.dispatch(c);while(g===generation&&session.snapshot().state.phase==='playing'&&session.snapshot().state.active==='enemy'){await new Promise(r=>setTimeout(r,350));if(g!==generation)break;await session.dispatch({type:'enemy'});}}catch(e){if(g===generation)hint(e.message)}finally{if(g===generation){acting=false;passAvailability(session.snapshot().state);dialog.dataset.busy='false'}}}
function clickSlot(side,i){if(!live||acting||live.busy)return;const s=live.snapshot().state,u=s.players[side].field[i];if(s.active==='player'&&s.phase==='playing'){if(side==='player'&&chosen?.handIndex!==undefined&&!u)return command({type:'summon',handIndex:chosen.handIndex,slot:i});if(side==='enemy'&&chosen?.from!==undefined&&u&&!TharisArenaState.canTargetOfficial(s,'player',chosen.from,i)){hint('Criatura protegida.');return;}if(side==='enemy'&&chosen?.from!==undefined&&u)return command({type:'attack',from:chosen.from,to:i});if(side==='player'&&chosen?.from!==undefined){if(chosen.from===i){chosen=null;hideCombatForecast();slots.forEach(x=>x.classList.remove('td-attack-selected','td-placement-ready'));board.enemy.forEach(x=>x.classList.remove('td-attack-ready'));hint('Seleção cancelada.');return;}if(u&&!u.ready){hint('Troca indisponível: a criatura já agiu ou acabou de ser invocada.');return;}if(u){const from=chosen.from,source=s.players.player.field[from];if(!source?.ready)return;hideCombatForecast();const modal=$('tdSwapConfirm');$('tdSwapNames').textContent=source.card.name+' ⇄ '+u.card.name;modal.returnValue='cancel';modal.onclose=()=>{if(modal.returnValue!=='confirm'||!live||acting||live.busy||chosen?.from!==from)return;const now=live.snapshot().state;if(now.active==='player'&&now.phase==='playing'&&now.players.player.field[from]?.card.instanceId===source.card.instanceId&&now.players.player.field[i]?.card.instanceId===u.card.instanceId&&now.players.player.field[from].ready&&now.players.player.field[i].ready)command({type:'swap',from,to:i})};modal.showModal();return;}return command({type:'move',from:chosen.from,to:i});}if(side==='player'&&u?.ready){chosen={from:i};for(const x of $('tdBattleHand').children)x.setAttribute('aria-pressed','false');$('tdBattlePlace').disabled=true;slots.forEach(x=>x.classList.remove('td-attack-selected'));board.player[i].classList.add('td-attack-selected');board.enemy.forEach((el,j)=>el.classList.toggle('td-attack-ready',TharisArenaState.canTargetOfficial(s,'player',i,j)));slots.forEach((x,j)=>x.classList.toggle('td-placement-ready',j!==i&&(!s.players.player.field[j]||s.players.player.field[j].ready)));hint('Escolha um alvo, posição livre ou aliado disponível para troca. Clique novamente na criatura para cancelar.');return;}}}
window.tharisEnterArena=async(d,p,options={})=>{const g=++generation;supplyCap.player=supplyCap.enemy=0;clearTimeout(turnPulseTimer);delete dialog.dataset.turnPulse;dialog.dataset.back=['ember','arcane'].includes(options.back)?options.back:'original';if(navigator.userActivation?.isActive)unlockTurnSound();opening=true;dialog.dataset.busy='true';matchId=globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2);recorded=false;delete dialog.dataset.history;delete dialog.dataset.lastReposition;delete dialog.dataset.repositionSide;delete dialog.dataset.repositionFrom;delete dialog.dataset.repositionTo;replay={deck:{...d,cards:[...d.cards]},profile:{...p},options:{mode:options.mode??'tutorial',aiProfile:options.aiProfile??'balanced',back:dialog.dataset.back}};results.reset();live?.close();cancelFlight();live=null;acting=false;try{const baseline='assets/arena-creature-catalog.snapshot.json?v=traits-v2';let data;const catalog=options.mode==='free'?window.tharisPublicCards:(window.tharisLegacyPublicCards||window.tharisPublicCards);if(options.mode==='free'){try{const lib=await fetch('assets/arena-creature-catalog.library.json',{cache:'no-store'});if(lib.ok){const candidate=await lib.json();if(Array.isArray(candidate.records))data=candidate;}}catch{}}if(!data){const res=await fetch(baseline,{cache:'no-store'});if(!res.ok)throw Error('Catálogo indisponível');data=await res.json();}if(g!==generation)return;const ids=new Set(data.records.map(r=>r.image)),deck=d.cards.filter(id=>ids.has(id));if(!deck.length)throw Error('Baralho sem criaturas verificadas');const playerDeck=TharisArenaCatalog.resolveDeck(deck,catalog,data.records);const enemyDeck=d.opponent?TharisArenaCatalog.resolveDeck(d.opponent.cards,catalog,data.records):playerDeck.map(c=>({...c}));for(const list of [playerDeck,enemyDeck])for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}legacyEnter(d,p);setBanners(p,enemyDeck,d.factionId,d.opponent?.factionId);opening=false;live=TharisArenaSession.createSession({playerDeck,enemyDeck,firstPlayer:'player',maxRounds:15,mode:options.mode??'tutorial',aiProfile:options.aiProfile??'balanced'},{render:renderSnapshot,animate:visual});$('tdPassFlag').onclick=()=>command({type:'pass'});$('tdBattlePlace').onclick=()=>{hint('Escolha uma posição livre.');slots.find(x=>x.classList.contains('td-placement-ready'))?.focus()};await command({type:'start'});}catch(e){if(g===generation){dialog.dataset.busy='false';alert(e.message)}}finally{if(g===generation)opening=false}};
dialog.addEventListener('close',()=>{if(dialog.open||opening)return;generation++;replay=null;results.reset();live?.close();live=null;acting=false;dialog.dataset.busy='false'});
})();