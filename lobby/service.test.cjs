const test=require('node:test'),assert=require('node:assert/strict'),{lobby}=require('./service.cjs');
function setup(){
  let time=0;
  const hub=lobby(()=>time);
  const players=['a','b','c','d'].map(name=>(action='sync',data={})=>hub.request(name.repeat(32),{name,action,...data}));
  return [...players,t=>{time+=t;hub.tick()}];
}
test('private, capacity, duplicate, confirmations and exit',()=>{
  const [a,b,c]=setup(),{code,id}=a('create');
  assert.throws(()=>a('join',{code}));assert.throws(()=>b('join',{code:'wrong'}));
  assert.equal(b('join',{code:code.toLowerCase()}).id,id);
  assert.throws(()=>c('join',{code}));
  a('accept',{id});assert.equal(b().peerReady,true);
  b('accept',{id});assert.equal(a().phase,'confirmed');
  a('leave',{id});assert.equal(b().phase,'idle');
});
test('queue cancellation and two independent matches',()=>{
  const [a,b,c,d]=setup();
  a('leave',a('queue'));assert.equal(b('queue').phase,'queue');
  assert.throws(()=>b('queue'));c('queue');d('queue');a('queue');
  assert.equal(b().peer,'c');assert.equal(a().peer,'d');assert.notEqual(a().id,b().id);
});
test('decline preserves priority and rejects stale confirmations',()=>{
  const [a,b,c]=setup();a('queue');const {id}=b('queue');c('queue');
  a('accept',{id});b('leave',{id});
  assert.equal(a().peer,'c');assert.throws(()=>a('accept',{id}));
  assert.equal(c().peerReady,false);
});
test('expiry requeues only accepting player',()=>{
  const [a,b,,,advance]=setup();a('queue');a('accept',b('queue'));advance(31000);
  assert.equal(a().phase,'queue');assert.equal(b().phase,'idle');
});
test('departed host releases private room',()=>{
  const [a,b,,,advance]=setup();b('join',a('create'));advance(22000);b();advance(24000);
  assert.equal(b().phase,'idle');
});
