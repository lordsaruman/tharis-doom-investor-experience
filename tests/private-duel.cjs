'use strict';
const rules = require('../assets/js/arena-state.js');
const { randomBytes } = require('node:crypto');

function deck(name) {
  return Array.from({length: 40}, (_, i) => ({
    id: name + '-' + i, cost: 1, attack: 2, defense: 1, life: 3
  }));
}

function check(ok, code) {
  if (!ok) throw new Error(code);
}

// One isolated room per simulator. The caller binds identity outside the message.
function createRoom(host) {
  check(typeof host === 'string' && host.length, 'IDENTITY');
  const code = randomBytes(3).toString('hex').toUpperCase();
  const members = [host];
  const choices = new Map(), ready = new Set(), receipts = new Map();
  let version = 0, game, closed = false;
  const side = id => id === host ? 'player' : 'enemy';

  function sync(id) {
    check(members.includes(id), 'FORBIDDEN');
    const view = {v: 1, version, side: side(id), phase: closed ? 'closed' : game?.phase ?? 'waiting',
      seats: members.map(m => ({side: side(m), ready: ready.has(m)})),
      selected: choices.get(id) ?? null};
    if (game) {
      const project = ({field, graveyard, supplies, hand, deck}) =>
        ({field, graveyard, supplies, handCount: hand.length, deckCount: deck.length});
      const me = game.players[side(id)];
      const rival = game.players[id === host ? 'enemy' : 'player'];
      Object.assign(view, {active: game.active, round: game.round, result: game.result,
        self: {...project(me), hand: me.hand}, opponent: project(rival)});
    }
    return structuredClone(view);
  }

  function send(id, message) {
    check(typeof id === 'string' && id.length, 'IDENTITY');
    const {v, requestId, expected, type, args = {}} = message ?? {};
    check(v === 1 && typeof requestId === 'string' && requestId.length &&
      typeof type === 'string' && args && typeof args === 'object' && !Array.isArray(args), 'FORMAT');
    const key = JSON.stringify([id, requestId]);
    const body = JSON.stringify(message);
    if (receipts.has(key)) {
      check(receipts.get(key) === body, 'ID_REUSED');
      return sync(id);
    }
    if (type === 'join') {
      check(args.code === code, 'CODE');
      check(!members.includes(id) && members.length === 1, 'FULL');
    } else {
      check(members.includes(id), 'FORBIDDEN');
      check(expected === version, 'STALE');
    }
    check(!closed && game?.phase !== 'finished', 'ENDED');
    if (!game) {
      switch (type) {
        case 'join': members.push(id); break;
        case 'close':
          check(id === host, 'FORBIDDEN');
          closed = true;
          break;
        case 'select':
          check(['sol','lua'].includes(args.deck), 'DECK');
          choices.set(id, args.deck);
          ready.delete(id);
          break;
        case 'ready':
          check(members.length === 2 && choices.has(id) && !ready.has(id), 'NOT_READY');
          if (ready.size === 1) {
            const next = rules.createState({playerDeck: deck(choices.get(host)),
              enemyDeck: deck(choices.get(members[1])), firstPlayer: 'player'});
            rules.startMatch(next);
            game = next;
          }
          ready.add(id);
          break;
        default: throw new Error('PHASE');
      }
    } else {
      const actor = side(id);
      check(actor === game.active, 'TURN');
      const next = structuredClone(game);
      switch (type) {
        case 'pass': rules.endTurn(next, actor); break;
        case 'summon': rules.summon(next, actor, args.handIndex, args.slot); break;
        case 'attack': case 'move': case 'swap':
          rules[type](next, actor, args.from, args.to);
          break;
        default: throw new Error('PHASE');
      }
      game = next;
    }
    version++;
    receipts.set(key, body);
    return sync(id);
  }
  return {code, send, sync};
}
module.exports = {createRoom};

function client(room, id) {
  return (type, args) => room.send(id, {v:1, requestId:randomBytes(12).toString('hex'),
    expected:type === 'join' ? undefined : room.sync(id).version, type, args});
}
module.exports.client = client;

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
