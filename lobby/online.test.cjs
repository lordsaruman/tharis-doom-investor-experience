const test=require('node:test'),assert=require('node:assert/strict');
const {transact}=require('./online.cjs');
function setup(){
  let etag=0,data;
  const store={
    async read(){return {etag,data:structuredClone(data)}},
    async replace(version,next){
      if(version!==etag)return false;
      data=structuredClone(next);etag++;return true;
    }
  };
  const players=['a','b','c','d'].map(name=>(action='sync',args={})=>
    transact(store,name.repeat(32),{name,action,...args}));
  return {players,store};
}
test('separate instances contest the same last seat and confirm concurrently',async()=>{
  const {players:[a,b,c],store}=setup();
  const {code,id}=await a('create');
  const joined=await Promise.all([b('join',{code}),c('join',{code})]);
  assert.equal(joined.filter(s=>s.error).length,1);
  const peer=joined[0].error?c:b;
  await Promise.all([a('accept',{id}),peer('accept',{id})]);
  assert.equal((await a()).phase,'confirmed');
  assert.equal((await peer()).id,id);
  const old=await store.read();
  await a();await peer();
  assert.equal((await store.read()).etag,old.etag);
  assert(!JSON.stringify(old.data).includes('a'.repeat(32)));
});
test('parallel queue has distinct pairs, no stale acceptance',async()=>{
  const {players}=setup();
  await Promise.all(players.map(p=>p('queue')));
  const views=await Promise.all(players.map(p=>p()));
  assert.equal(new Set(views.map(v=>v.id)).size,2);
  for(const v of views)assert.equal(views.find(x=>x.name===v.peer).peer,v.name);
  const first=players[0];
  await first('leave',{id:views[0].id});
  assert.ok((await first('accept',{id:views[0].id})).error);
});
