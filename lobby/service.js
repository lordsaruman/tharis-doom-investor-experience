const randomUUID=()=>globalThis.crypto.randomUUID();

function lobby(clock = Date.now, snapshot) {
  const users = new Map(), rooms = new Map();
  let sequence = snapshot?.sequence ?? 0;
  // Restore the shared room references without storing cycles or client tokens.
  for (const [key,user] of snapshot?.users ?? []) users.set(key,{...user,room:null});
  for (const data of snapshot?.groups ?? []) {
    const room={...data,members:data.members.map(key=>users.get(key))};
    if(room.code) rooms.set(room.code,room);
    for(const member of room.members) member.room=room;
  }
  function save(){
    const ids=new Map([...users].map(([key,u])=>[u,key]));
    const groups=new Set([...users.values()].map(u=>u.room).filter(Boolean));
    return {sequence,users:[...users].map(([key,{room,...u}])=>[key,u]),
      groups:[...groups].map(r=>({...r,members:r.members.map(u=>ids.get(u))}))};
  }
  const reset = u => Object.assign(u, {phase:'idle', room:null, ready:false, order:0});
  function leave(u, expired=false) {
    const r = u.room;
    reset(u);
    if (!r) return;
    rooms.delete(r.code);
    const peer = r.members.find(x => x !== u);
    if (!peer) return;
    const retry = r.mode === 'casual' && !r.done && (!expired || peer.ready);
    const priority = peer.order;
    reset(peer);
    if (retry) Object.assign(peer, {phase:'queue',order:priority});
    peer.note = retry ? 'Busca retomada com sua prioridade.' : 'O outro jogador saiu ou ficou indisponível.';
  }
  function pair(a,b,r) {
    r.members.push(b);
    r.until = r.mode === 'casual' ? clock()+30000 : null;
    for (const u of [a,b]) Object.assign(u,{room:r,phase:'offer',ready:false,note:''});
  }
  function tick() {
    const now = clock();
    for (const [key,u] of users) {
      if (now-u.seen >= 45000) { leave(u); users.delete(key); }
      else if (u.phase==='offer' && u.room.until && now>=u.room.until) {
        const absent = u.room.members.find(m=>!m.ready);
        leave(absent,true);
        absent.note='Tempo para aceitar esgotado.';
      }
    }
    const queue = [...users.values()].filter(u=>u.phase==='queue').sort((a,b)=>a.order-b.order);
    for(let i=1;i<queue.length;i+=2) pair(queue[i-1],queue[i],{
      id:randomUUID(),mode:'casual',members:[queue[i-1]]
    });
  }
  function request(key,{action='sync',name,code,id}={}) {
    tick();
    if(typeof key!=='string'||!/^[a-f0-9]{32}$/.test(key)) throw Error('Sessão inválida.');
    let u=users.get(key);
    if (!u) {
      if(action==='sync')return {phase:'idle',name:'',note:'',seconds:null};
      if(users.size>=200) throw Error('Servidor de teste lotado.');
      u={name:'',note:''};
      reset(u); users.set(key,u);
    }
    if(action!=='sync'||clock()-u.seen>=18000)u.seen=clock();
    if(action==='leave'){
      if (id !== (u.room?.id ?? u.order)) throw Error('O estado mudou. Confira o encontro.');
      leave(u); u.note='';
    } else if(action==='accept'){
      if(!u.room || id!==u.room.id || u.phase!=='offer') throw Error('Encontro indisponível.');
      u.ready=true;
      if(u.room.members.every(x=>x.ready)){
        u.room.done=true;
        for(const m of u.room.members) m.phase='confirmed';
      }
    } else if(action!=='sync'){
      if(u.phase!=='idle') throw Error('Você já está em uma sala ou busca.');
      if(typeof name!=='string'||!name.trim()||name.trim().length>24) throw Error('Informe um apelido de até 24 caracteres.');
      u.name=name.trim(); u.note='';
      if(action==='create'){
        let invite;
        do {invite=randomUUID().slice(0,6).toUpperCase()} while(rooms.has(invite));
        u.room={id:randomUUID(),mode:'private',code:invite,members:[u]};
        rooms.set(invite,u.room); u.phase='waiting';
      } else if(action==='join'){
        u.attempts=(u.attempts||[]).filter(t=>clock()-t<60000);
        if(u.attempts.length>=10) throw Error('Aguarde um minuto para tentar de novo.');
        u.attempts.push(clock());
        const r=rooms.get(String(code).trim().toUpperCase());
        if(!r || r.members.length!==1) throw Error('Código inválido ou sala ocupada.');
        pair(r.members[0],u,r);
      } else if(action==='queue'){
        u.phase='queue'; u.order=++sequence;
      } else throw Error('Comando inválido.');
    }
    tick();
    const r=u.room, peer=r?.members.find(x=>x!==u);
    return {phase:u.phase,name:u.name,note:u.note,id:r?.id??u.order,mode:r?.mode,
      code:r?.code,ready:u.ready,peer:peer?.name,peerReady:peer?.ready,
      seconds:u.phase==='offer'&&r.until?Math.ceil((r.until-clock())/1000):null};
  }
  return {request,tick,save};
}
if(typeof module!=='undefined')module.exports={lobby};
