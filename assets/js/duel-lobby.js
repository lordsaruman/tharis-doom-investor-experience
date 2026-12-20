(() => {
  const panel = document.getElementById('notice');
  const {createRoom, client} = PrivateDuel;
  let room, players, seat, screen;
  const button = (action, label, attrs='') =>
    `<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
  const names = ['Anfitrião', 'Convidado'];
  const code = () => `<p>Código da sala <strong>${room.code}</strong></p>`;
  function render(next) {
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
    } else if (state.phase === 'playing') {
      title = 'Duelo iniciado';
      body = `<p>Rodada ${state.round} · Vez do anfitrião</p>
        <div class="modes">${state.seats.map((s,i) =>
          `<div>${names[i]}<small>${(seat === i ? state.self : state.opponent).handCount} cartas na mão</small></div>`).join('')}</div>
        <p>O motor iniciou a partida. O campo de combate PvP ainda não está disponível.</p>
        ${button('end','Encerrar simulação')}`;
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
    switch (action) {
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
