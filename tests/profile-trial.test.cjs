const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const active='https://tharis-doom-game-beta-co70gwmil-thilord10-1225.vercel.app'
const previous=['https://tharis-doom-game-beta-csrgtcnql-thilord10-1225.vercel.app','https://tharis-doom-game-beta-pdmh4ljxr-thilord10-1225.vercel.app','https://tharis-doom-game-beta-futqd523e-thilord10-1225.vercel.app']
for(const source of ['',active,...previous,'https://untrusted.example'])test('Preview pairs only with the profile and filters match data · '+(source||'no referrer'),()=>{
 const messages=[],listeners={},buttons=[]
 const opener={postMessage:(msg,target)=>messages.push({msg,target})}
 const w={opener,location:{origin:'https://tharis-doom-player-beta-git-codex-player-beta-thilord10-1225.vercel.app',search:'?profileTrial=1'},
  addEventListener:(type,fn)=>listeners[type]=fn}
 const document={referrer:source,body:{append(){}},createElement(tag){
  const el={style:{},append(){},remove(){}}
  if(tag==='button')buttons.push(el)
  return el
 }}
 vm.runInNewContext(fs.readFileSync(require.resolve('../scripts/profile-trial.js'),'utf8'),{
  setTimeout,clearTimeout,window:w,location:w.location,document,crypto:globalThis.crypto,URLSearchParams,URL,
  PrivateDuel:require('../assets/js/private-duel'),TharisArenaState:require('../assets/js/arena-state'),
  TharisArenaAI:require('../assets/js/arena-ai'),TharisArenaStatistics:require('../assets/js/arena-statistics')
 })
 const origin=messages[0].target
 assert.equal(origin,previous.includes(source)?source:active)
 const hello={origin,source:opener,data:{type:'profile.connect',key:'trial'}}
 listeners.message({...hello,origin:'https://invalid.example'})
 listeners.message({...hello,source:{}})
 assert.equal(messages.length,1)
 listeners.message(hello)
 for(const b of buttons)b.onclick()
 assert.deepEqual(messages.slice(2).map(x=>x.msg.row.mode),['free','pvp'])
 const detail={...messages[2].msg.row,deckName:'private',summary:{...messages[2].msg.row.summary,sides:'private'}}
 listeners['tharis:arena-recorded']({detail:{...detail,mode:'tutorial'}})
 listeners['tharis:arena-recorded']({detail})
 listeners.message({...hello,data:{type:'profile.receipt',key:'trial',id:detail.id,accepted:true}})
 assert.equal(messages.length,5)
 assert.ok(!JSON.stringify(messages).includes('private'))
 assert.ok(messages.every(m=>m.target===origin))
 listeners.message({...hello,data:{type:'profile.close',key:'trial'}})
 listeners['tharis:arena-recorded']({detail})
 assert.equal(messages.length,5)
})
