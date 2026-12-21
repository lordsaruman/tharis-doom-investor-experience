const el=id=>document.getElementById(id);
const button=a=>document.querySelector('[data-act="'+a+'"]');
const key=sessionStorage.player ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
let state, busy=false, offline=false;
const beta=location.pathname.startsWith('/lobby');
let timer,pending;
if(beta){
  document.body.style.backgroundImage='linear-gradient(#120a0555,#0c0703aa),url(/assets/arena/portal-v2/cenario_oficial.webp)';
  el('scope').textContent='Beta online · Use um apelido de teste. Os dois jogadores devem acessar o mesmo Beta e manter a sala aberta.';
  document.querySelector('footer a').hidden=true;
}
function render(s){
  const home=s.phase==='idle', offer=s.phase==='offer', done=s.phase==='confirmed';
  el('home').hidden=!home; el('meeting').hidden=home;
  el('title').textContent={idle:'Encontro PvP',queue:'Buscando adversário…',waiting:'Sala privada',offer:'Adversário encontrado',confirmed:'Encontro confirmado'}[s.phase];
  if(!state) el('name').value=s.name;
  if(s.phase!==state?.phase) el('error').textContent='';
  el('code').textContent=s.code||'';
  el('people').replaceChildren();
  for(const [name,ready] of [[s.name+' (você)',s.ready],[s.peer||'Aguardando…',s.peerReady]]){
    const side=document.createElement('div'), status=document.createElement('small');
    side.textContent=name;
    status.textContent=ready?'Confirmado':offer?'Aguardando confirmação':'';
    side.append(status);el('people').append(side);
  }
  button('accept').hidden=!offer||s.ready;
  button('leave').textContent=s.phase==='queue'?'Cancelar busca':offer&&s.mode==='casual'?'Recusar':'Sair';
  el('timer').textContent=s.seconds===null?'':s.seconds+' s para confirmar';
  el('note').textContent=s.note||({waiting:'Compartilhe o código com o segundo jogador.',queue:'Você pode cancelar a busca a qualquer momento.',offer:s.ready?'Aguardando o outro jogador.':'Confirme para concluir o encontro.',confirmed:'Os dois jogadores estão prontos. A simulação termina aqui.'}[s.phase]||'');
  state=s;
}
async function send(action='sync',id=state?.id){
  if(busy){
    if(busy==='sync' && action!=='sync')pending={action,id};
    return;
  }
  busy=action;
  try{
    const body={action,id};
    if(['create','join','queue'].includes(action))body.name=el('name').value;
    if(action==='join')body.code=el('invite').value;
    const response=await fetch(beta?'/api/session':'/session',{
      method:'POST',headers:{'Content-Type':'application/json','X-Player':key},
      body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
    if(response.status>=500||response.status===429)throw Error('offline');
    const s=await response.json();
    if(offline||action!=='sync')el('error').textContent='';
    offline=false;
    if(s.error)el('error').textContent=s.error;
    else render(s);
  }catch{
    offline=true;el('error').textContent='Conexão interrompida. Tentando reconectar…';
  }finally{
    busy=false;
    clearTimeout(timer);
    if(pending){
      const next=pending;
      pending=null;
      void send(next.action,next.id);
    }else if(offline||state?.phase!=='idle')timer=setTimeout(()=>send(),offline?12000:beta?3500:1500);
  }
}
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>send(b.dataset.act));
document.querySelector('form').onsubmit=e=>{e.preventDefault();send('join')};
send();
