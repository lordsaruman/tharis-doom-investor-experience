'use strict';
const {createRoom, client} = require('../assets/js/private-duel.js');
module.exports = {createRoom, client};
function check(ok, code) { if (!ok) throw new Error(code); }
if (require.main === module) {
  const room = createRoom('A');
  const a = client(room,'A'), b = client(room,'B');
  console.log('Sala', room.code);
  b('join', {code: room.code});
  a('select', {deck:'sol'});
  b('select', {deck:'lua'});
  a('ready');
  let state = b('ready');
  for (let turn = 0; state.phase === 'playing' && turn < 100; turn++) {
    const play = state.active === 'player' ? a : b;
    if (turn < 2) play('summon', {handIndex:0, slot:0});
    state = play('pass');
    console.log(state.version, state.round, state.phase, state.active);
  }
  check(state.phase === 'finished', 'TIMEOUT');
  console.log(state.result);
}
