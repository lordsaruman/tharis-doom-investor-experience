const test = require('node:test');
const assert = require('node:assert/strict');
const {createRoom, client} = require('./private-duel.cjs');

function pair() {
  const r = createRoom('a'), a = client(r,'a'), b = client(r,'b');
  b('join', {code:r.code});
  a('select', {deck:'sol'});
  b('select', {deck:'lua'});
  a('ready');
  return {r,a,b};
}

test('code, capacity, membership and host cancellation', () => {
  const {r,a,b} = pair();
  const c = client(r,'c');
  assert.throws(()=>c('join',{code:'wrong'}), /CODE/);
  assert.throws(()=>c('join',{code:r.code}), /FULL/);
  assert.throws(()=>r.sync('c'), /FORBIDDEN/);
  assert.throws(()=>b('close'), /FORBIDDEN/);
  a('close');
  assert.throws(()=>b('ready'), /ENDED/);
});

test('changing deck revokes readiness', () => {
  const {a,b} = pair();
  assert.throws(()=>a('select',{deck:'custom'}), /DECK/);
  a('select',{deck:'lua'});
  assert.equal(b('ready').phase,'waiting');
  assert.equal(a('ready').phase,'playing');
});

test('isolated hands and detached snapshots', () => {
  const {r,b} = pair();
  b('ready');
  for (const [id,other] of [['a','lua'],['b','sol']]) {
    const view = r.sync(id);
    assert.ok(!JSON.stringify(view).includes(other));
    assert.ok(!('hand' in view.opponent) && !('deck' in view.self));
    view.self.hand.length = 0;
    assert.ok(r.sync(id).self.hand.length);
  }
});

test('replay, stale writes and illegal actions are atomic', () => {
  const {r,b} = pair();
  const before = b('ready');
  assert.throws(()=>b('pass',{actor:'player'}), /TURN/);
  const msg = {v:1,requestId:'x',expected:before.version,type:'summon',args:{handIndex:0,slot:0}};
  const after = r.send('a',msg);
  assert.deepEqual(r.send('a',msg),after);
  assert.throws(()=>r.send('a',{...msg,type:'pass'}), /ID_REUSED/);
  assert.throws(()=>r.send('a',{...msg,requestId:'y'}), /STALE/);
  assert.throws(()=>r.send('a',{...msg,requestId:'z',expected:after.version}), /summon unavailable/);
  assert.deepEqual(r.sync('a'),after);
});

test('two clients finish the same match, including reconnect', () => {
  const {r,a,b} = pair();
  b('ready');
  a('summon',{handIndex:0,slot:0});
  a('pass');
  b('summon',{handIndex:0,slot:0});
  b('pass');
  const resumed = client(r,'a');
  resumed('attack',{from:0,to:0});
  for(let i=0;i<50 && r.sync('a').phase==='playing';i++) {
    (r.sync('a').active==='player'?a:b)('pass');
  }
  assert.equal(r.sync('a').phase,'finished');
  assert.deepEqual(r.sync('a').result,r.sync('b').result);
  assert.throws(()=>a('pass'),/ENDED/);
});
