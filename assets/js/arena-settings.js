(()=>{
 const battle=document.querySelector('#tdBattle');
 const root=document.createElement('div');
 root.id='arenaSettings';
 root.innerHTML=`
 <button type="button" id="arenaGear" aria-label="Configurações da Arena" aria-expanded="false" aria-controls="arenaOptions">
 <svg viewBox="0 0 64 64" aria-hidden="true">
 <linearGradient id="tdBronze" x2=".45" y2="1"><stop stop-color="#fff2c1"/><stop offset=".32" stop-color="#846039"/><stop offset=".55" stop-color="#dec28c"/><stop offset=".8" stop-color="#63442c"/><stop offset="1" stop-color="#b79964"/></linearGradient>
 <g fill="url(#tdBronze)" stroke="#44331d">
 ${Array.from({length:10},(_,i)=>`<path transform="rotate(${36*i} 32 32)" d="M26 12L28 2H36L38 12Z"/>`).join('')}
 <circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="17" stroke="#edcd8f"/><circle cx="32" cy="32" r="10" fill="#14110f" stroke-width="3"/>
 </g></svg></button>
 <div id="arenaOptions" hidden>
 <label>Qualidade gráfica</label>
 <label>Música <input type="checkbox"></label>
 <label>Volume <input type="range" min="0" max="100"></label>
 <label>Repetir <input type="checkbox"></label>
 </div>`;
 battle.querySelector('.td-arena-layout').append(root);
 root.querySelector('label').append(document.querySelector('#tdBattleQuality'));
 const [enabled,volume,loop]=root.querySelectorAll('input');
 const [gear,options]=root.children;
 const key='tharis-arena-music-v1';
 let saved={},track;
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 enabled.checked=saved.enabled!==false;
 volume.value=Number.isFinite(saved.volume)?saved.volume:35;
 loop.checked=saved.loop!==false;
 function expand(open){
   options.hidden=!open;
   gear.setAttribute('aria-expanded',String(open));
   root.scrollTop=0;
 }
 gear.onclick=()=>expand(options.hidden);
 battle.addEventListener('pointerdown',e=>{if(!root.contains(e.target))expand(false)});
 battle.addEventListener('cancel',e=>{
   if(!options.hidden){e.preventDefault();expand(false);gear.focus()}
 });
 function stop(){
   battle.removeEventListener('click',retry);
   if(!track)return;
   track.pause();
   track.removeAttribute('src');
   track.load();
   track=null;
 }
 function retry(){
   if(track&&enabled.checked&&battle.open)play(track);
 }
 async function play(audio){
   try{
     await audio.play();
   }catch(error){
     if(track!==audio)return;
     if(error.name==='NotAllowedError'){
       battle.addEventListener('click',retry,{once:true});
       return;
     }
     stop();
     enabled.checked=false;
     save();
     console.warn('Música da Arena indisponível',error.name);
   }
 }
 function sync(){
   stop();
   if(!battle.open||!enabled.checked)return;
   track=new Audio();
   track.volume=volume.valueAsNumber/100;
   track.loop=loop.checked;
   track.src='assets/arena/strength-of-a-thousand-men.mp3';
   play(track);
 }
 function save(){
   try{localStorage.setItem(key,JSON.stringify({enabled:enabled.checked,volume:+volume.value,loop:loop.checked}))}catch{}
 }
 options.addEventListener('input',e=>{
   if(e.target.tagName!=='INPUT')return;
   save();
   if(e.target===enabled)sync();
   if(track&&e.target===volume)track.volume=volume.valueAsNumber/100;
   if(track&&e.target===loop)track.loop=loop.checked;
 });
 new MutationObserver(()=>{expand(false);sync()}).observe(battle,{attributes:true,attributeFilter:['open']});
 if(battle.open)sync();
})();
