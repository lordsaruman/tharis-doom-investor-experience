(() => {
  const panel = document.getElementById('notice');
  const {createRoom, client} = PrivateDuel;
  let room, players, seat, screen;
  const button = (action, label, attrs='') =>
    `<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
  const names = ['Anfitrião', 'Convidado'];
  const code = () => `<p>Código da sala <strong>${room.code}</strong></p>`;
  let selected;
  function field(state, hint) {
    const {self, opponent} = state;
    const card = (c, life=c.life) => {
      const [deck,n] = c.id.split('-');
      return `<b>${deck==='sol'?'☀ Sol':'☾ Lua'} ${Number(n)+1}</b><span>⚔ ${c.attack} ◈ ${c.defense} ♥ ${life}</span>`;
    };
    function row(owner, side, offset) {
      return '<div class="line">' + owner.field.slice(offset,offset+5).map((unit,i)=>{
        const slot = i+offset;
        const own = side==='self';
        const enabled = own ? (selected?.kind==='hand' ? !unit : unit ? unit.ready : !!selected)
          : selected?.kind==='unit' && unit && !unit.shadows && !(slot>=5 && owner.field[slot-5]);
        const active = own && selected?.kind==='unit' && selected.index===slot;
        return button(side,unit ? card(unit.card,unit.life) : '＋',
          `data-index="${slot}" aria-pressed="${active}" ${enabled?'':'disabled'} title="${own?'Seu campo':'Rival'} · ${slot+1}${unit?.shadows?' · Protegida':''}"`);
      }).join('')+'</div>';
    }
    const info = (name,p) => `<div class="bar"><b>${name}</b> Suprimentos ${p.supplies} · Mão ${p.handCount} · Deck ${p.deckCount} · Baixas ${p.graveyard.length}</div>`;
    const hand = self.hand.map((c,i)=>button('hand',card(c)+`<em>Custo ${c.cost}</em>`,
      `data-index="${i}" aria-pressed="${selected?.kind==='hand' && selected.index===i}" ${self.supplies<c.cost?'disabled':''}`)).join('');
    panel.innerHTML = `<div class="toolbar"><h1 id="duel-title">Rodada ${state.round} · ${names[seat]}</h1>
      ${button('pause','Ocultar mão')}${button('end','Sair')}${button('pass','Passar turno')}</div>
      ${info(names[1-seat],opponent)}
      <section>${row(opponent,'enemy',5)}${row(opponent,'enemy',0)}
      <div role="status">${hint || 'Escolha uma carta da mão ou uma criatura pronta.'}</div>
      ${row(self,'self',0)}${row(self,'self',5)}</section>
      ${info(names[seat],self)}<div class="hand">${hand || 'Mão vazia'}</div>
      <footer>⚔ Ataque · ◈ Defesa · ♥ Vida · Selecione novamente para cancelar</footer>`;
  }

  function play(action,index) {
    const snapshot = () => room.sync(seat ? 'B' : 'A');
    const send = players[seat];
    if (action==='pass') {
      send('pass');
      return render('room');
    }
    if (action==='pause') return render('room');
    if (action==='end') return render('end');
    if (action==='hand' || (!selected && action==='self')) {
      const kind = action==='hand'?'hand':'unit';
      selected = selected?.kind===kind && selected.index===index ? null : {kind,index};
      return field(snapshot(),!selected ? '' : kind==='hand' ? 'Escolha um espaço vazio no seu campo.' :
        'Ataque um rival, mova para um espaço vazio ou troque com uma criatura pronta.');
    }
    if (!selected) return;
    if (action==='self' && selected.kind==='unit' && selected.index===index) {
      selected = null;
      return field(snapshot());
    }
    const type = selected.kind==='hand' ? 'summon' : action==='enemy' ? 'attack' :
      snapshot().self.field[index] ? 'swap' : 'move';
    let after;
    try {
      after = send(type,type==='summon' ? {handIndex:selected.index,slot:index} : {from:selected.index,to:index});
    } catch {
      selected = null;
      return field(snapshot(),'Ação indisponível. Escolha outra jogada.');
    }
    selected = null;
    if (after.phase==='finished') return render('room');
    field(after, {summon:'Criatura invocada. Ela poderá agir no próximo turno.',move:'Criatura movida.',
      swap:'Posições trocadas.',attack:after.opponent.field[index]?'Ataque realizado.':'Criatura adversária derrotada.'}[type]);
  }

  function render(next) {
    selected = null;
    panel.classList.toggle('battle',next==='field');
    if (next==='field') {
      screen = next;
      return field(room.sync(seat ? 'B':'A'));
    }
    screen = next;
    const state = room?.sync(seat ? 'B' : 'A');
    let title = 'Duelo privado', body;
    if (next === 'lobby') {
      title = 'Arena PvP';
      body = `<div class="modes">
        <button data-action="${room ? 'resume' : 'create'}"><i>⚔</i>Duelo privado
        <small>${room ? 'Retomar sala' : 'Criar sala'}</small></button>
        <button disabled><i>♜</i>Duelo casual<small>Em breve</small></button></div>
        <p>Dois jogadores neste dispositivo. A sala dura até recarregar a página.</p>`;
    } else if (next === 'join') {
      title = 'Entrar na sala';
      body = `${code()}<form><label for="invite">Convidado, digite o código acima</label>
        <input id="invite" required maxlength="6" autocomplete="off" spellcheck="false">
        <button>Entrar</button><p role="alert"></p></form>`;
    } else if (next === 'end') {
      title = 'Encerrar sala?';
      body = '<p>Os dois jogadores perderão o progresso desta simulação.</p>' +
        button('discard','Encerrar sala');
    } else if (state.phase === 'finished') {
      const {winner,score,reason} = state.result;
      title = winner ? 'Vitória do ' + names[winner==='player'?0:1] : 'Empate';
      body = `<p>Rodada ${state.round} · ${reason==='round_limit'?'Limite de rodadas':'Eliminação'}</p>
        <p>Anfitrião ${score.player} × ${score.enemy} Convidado</p>` + button('discard','Concluir duelo');
    } else if (state.phase === 'playing') {
      seat = state.active==='player'?0:1;
      title = state.round===1 && seat===0 ? 'Duelo iniciado' : 'Troca de jogador';
      body = `<p>Rodada ${state.round} · Passe o dispositivo para</p><h2>${names[seat]}</h2>
        <p>Abra a mão somente quando estiver com o dispositivo.</p>` +
        button('reveal','Abrir meu turno') + button('end','Encerrar simulação');
    } else {
      const joined = state.seats.length === 2;
      const ready = state.seats[seat].ready;
      body = `${code()}<div class="modes">${names.map((name,i) =>
        button('seat'+i, name + '<small>' + (!state.seats[i] ? 'Entrar com código' :
          state.seats[i].ready ? 'Pronto' : 'Em preparação') + '</small>',
          'aria-pressed="'+(seat===i)+'"')).join('')}</div>
        <p>${names[seat]} · Deck de teste · 40 cartas</p>
        <div>${['sol','lua'].map(d=>button(d, d==='sol'?'☀ Sol':'☾ Lua',
          'aria-pressed="'+(state.selected===d)+'"')).join('')}</div>
        <p>${!joined ? button('seat1','Convidado · Entrar na sala') :
          button('ready',ready ? 'Pronto' : 'Confirmar deck',ready || !state.selected ? 'disabled':'')}</p>
        ${seat===0 ? button('end','Encerrar sala','class="minor"') : ''}`;
    }
    panel.innerHTML = `<header>THARIS DOOM · SIMULAÇÃO LOCAL</header>
      <h1 id="duel-title" tabindex="-1">${title}</h1>${body}
      ${button('back',next==='lobby'?'Voltar ao portal':next==='end'?'Cancelar':'Voltar','class="minor"')}`;
    if (panel.open) (panel.querySelector('input') || panel.querySelector('h1')).focus();
  }

  document.getElementById('pvp').onclick = () => {
    render('lobby');
    panel.showModal();
  };
  panel.oncancel = event => {
    if (screen==='field') {
      event.preventDefault();
      render('room');
    }
  };
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && screen==='field') render('room');
  });
  panel.onsubmit = event => {
    event.preventDefault();
    try {
      players[1]('join',{code:panel.querySelector('input').value.trim().toUpperCase()});
    } catch {
      panel.querySelector('[role=alert]').textContent = 'Código inválido. Confira os seis caracteres.';
      return;
    }
    seat = 1;
    render('room');
  };
  panel.onclick = event => {
    const action = event.target.closest('button')?.dataset.action;
    if (!action) return;
    if (screen==='field') return play(action,Number(event.target.closest('button').dataset.index));
    switch (action) {
      case 'reveal': return render('field');
      case 'back':
        if (screen==='lobby') return panel.close();
        return render(screen==='room'?'lobby':'room');
      case 'create':
        room = createRoom('A');
        players = ['A','B'].map(id=>client(room,id));
        seat = 0;
        break;
      case 'seat1':
        if (room.sync('A').seats.length===1) return render('join');
        seat = 1;
        break;
      case 'seat0': seat = 0; break;
      case 'sol': case 'lua': players[seat]('select',{deck:action}); break;
      case 'ready':
        if (players[seat]('ready').phase==='waiting') seat = 1-seat;
        break;
      case 'end': return render('end');
      case 'discard':
        if (room.sync('A').phase==='waiting') players[0]('close');
        room = players = null;
        return render('lobby');
    }
    render('room');
  };
})();
