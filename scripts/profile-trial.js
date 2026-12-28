// Included only in the player-beta Preview. No replay of stored history.
(()=>{
 const legacy='https://tharis-doom-game-beta-csrgtcnql-thilord10-1225.vercel.app'
 const previous=[legacy,'https://tharis-doom-game-beta-pdmh4ljxr-thilord10-1225.vercel.app','https://tharis-doom-game-beta-futqd523e-thilord10-1225.vercel.app']
 const source=document.referrer&&new URL(document.referrer).origin
 const target=previous.includes(source)?source:'https://tharis-doom-game-beta-co70gwmil-thilord10-1225.vercel.app'
 if(location.origin!=='https://tharis-doom-player-beta-git-codex-player-beta-thilord10-1225.vercel.app'||
    !window.opener||new URLSearchParams(location.search).get('profileTrial')!=='1')return
 const parentWindow=window.opener
 const send=data=>parentWindow.postMessage(data,target)
 let key=null,pending=null,timer
 function clearPending(){
  if(timer)clearTimeout(timer)
  pending=null
 }
 const bar=document.createElement('aside')
 bar.style.cssText='position:fixed;bottom:0;right:0;z-index:2147483646;padding:8px;background:#160f09;color:#ffda83;border:1px solid #aa803f;font:14px Georgia'
 const label=document.createElement('span')
 function finish(row){
  if(!key||parentWindow.closed||!['free','pvp'].includes(row.mode))return
  const {id,finishedAt,mode,summary:{reason,winner,rounds}}=row
  clearPending()
  pending=id
  timer=setTimeout(()=>{
   pending=null
   label.textContent='Sem confirmação · Confira o Perfil '
  },8000)
  send({type:'arena.finished',key,row:{id,finishedAt,mode,summary:{reason,winner,rounds}}})
  label.textContent=(mode==='free'?'PvE':'PvP')+' · Aguardando Perfil · XP real desligado '
 }
 // The online lobby has no combat yet. Resolve two simulated seats locally.
 function duel(mode){
  if(mode==='pvp'){
   const room=PrivateDuel.createRoom('a')
   const a=PrivateDuel.client(room,'a'),b=PrivateDuel.client(room,'b')
   b('join',{code:room.code})
   a('select',{deck:'sol'})
   b('select',{deck:'lua'})
   a('ready')
   b('ready')
   for(const seat of [a,b]){
    seat('summon',{handIndex:0,slot:0})
    seat('pass')
   }
   a('attack',{from:0,to:0})
   for(let i=0;i<50&&room.sync('a').phase==='playing';i++)
    (room.sync('a').active==='player'?a:b)('pass')
   const {phase,result}=room.sync('a')
   if(phase==='finished'&&room.sync('b').phase==='finished')
    finish({id:crypto.randomUUID(),mode,finishedAt:new Date().toISOString(),
     summary:{reason:result.reason,winner:result.winner,rounds:result.round}})
   return
  }
  const deck=Array.from({length:40},(_,i)=>({id:'c'+i,cost:1+i%3,attack:1+i%4,defense:i%3,life:2+i%5}))
  const s=TharisArenaState.createState({playerDeck:deck,enemyDeck:deck,firstPlayer:'player'})
  TharisArenaState.startMatch(s)
  for(let n=0;n<1000&&s.phase==='playing';n++)TharisArenaAI.step(s,s.active)
  if(s.phase!=='finished'){label.textContent='Partida inconclusiva ';return}
  finish({id:crypto.randomUUID(),finishedAt:new Date().toISOString(),mode,summary:TharisArenaStatistics.summarize(s)})
 }
 bar.append(label)
 for(const mode of ['free','pvp']){
  const button=document.createElement('button')
  button.textContent=mode==='free'?'Simular PvE':'Simular PvP'
  button.onclick=()=>duel(mode)
  bar.append(button)
 }
 window.addEventListener('message',e=>{
  if(e.origin!==target||e.source!==parentWindow||!e.data?.key)return
  if(e.data.type==='profile.receipt'&&e.data.key===key&&pending&&e.data.id===pending){
   clearPending()
   label.textContent=(e.data.accepted?'Partida recebida':e.data.full?'Limite de 4 partidas':'Partida ignorada')+' · XP real desligado '
  }
  if(e.data.type==='profile.close'&&e.data.key===key){clearPending();key=null;window.tharisProfileTrial=false;bar.remove()}
  if(e.data.type==='profile.connect'){
   window.tharisProfileTrial=true
   key=e.data.key
   label.textContent='Perfil conectado · XP real desligado '
   document.body.append(bar)
   send({type:'arena.connected',key})
  }
 })
 window.addEventListener('tharis:arena-recorded',e=>finish(e.detail))
 send({type:'arena.ready'})
})()
