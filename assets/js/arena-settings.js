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
 </div><div id="arenaVideo"></div>`;
 battle.querySelector('.td-arena-layout').append(root);
 root.querySelector('label').append(document.querySelector('#tdBattleQuality'));
 const [enabled,volume,loop]=root.querySelectorAll('input');
 const [gear,options,video]=root.children;
 const key='tharis-arena-music-v1',id='jIxas0a-KgM';
 let saved={},player,api,revision=0;
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 enabled.checked=saved.enabled===true;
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
 function loadAPI(){
   if(window.YT?.Player)return Promise.resolve();
   return api??=new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     const timer=setTimeout(reject,15000);
     window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve()};
     script.onerror=()=>{clearTimeout(timer);reject()};
     script.src='https://www.youtube.com/iframe_api';
     document.head.append(script);
   });
 }
 function stop(){
   revision++;
   player?.destroy();
   player=null;
   video.replaceChildren();
 }
 async function sync(){
   stop();
   if(!battle.open||!enabled.checked)return;
   const current=revision;
   video.textContent='Carregando YouTube…';
   function failed(){
     if(current!==revision)return;
     stop();
     video.textContent='YouTube indisponível. Desative e reative a música para tentar novamente.';
   }
   try{
     await loadAPI();
     if(current!==revision)return;
     const mount=document.createElement('div');
     video.replaceChildren(mount);
     player=new YT.Player(mount,{videoId:id,playerVars:{playsinline:1,origin:location.origin},events:{
       onReady({target}){
         if(current!==revision)return;
         target.setVolume(+volume.value);
         target.playVideo();
       },
       onStateChange({data,target}){
         if(current===revision&&data===0&&loop.checked){target.seekTo(0,true);target.playVideo()}
       },
       onError:failed,
       onAutoplayBlocked(){
         if(current===revision)video.prepend('Pressione ▶ no player para ouvir.');
       }
     }});
   }catch{api=null;failed()}
 }
 options.addEventListener('input',e=>{
   if(e.target.tagName!=='INPUT')return;
   try{localStorage.setItem(key,JSON.stringify({enabled:enabled.checked,volume:+volume.value,loop:loop.checked}))}catch{}
   if(e.target===enabled)sync();
   if(e.target===volume)player?.setVolume?.(+volume.value);
 });
 new MutationObserver(()=>{expand(false);sync()}).observe(battle,{attributes:true,attributeFilter:['open']});
 if(battle.open)sync();
})();
