const {test}=require("node:test"),assert=require("node:assert/strict"),{createSession}=require("../assets/js/arena-session.js");
const c={id:"x",cost:0,attack:3,defense:1,life:4};
test("session commands and animation lock",async()=>{
 let release,rendered;const s=createSession({playerDeck:[c],enemyDeck:[c],firstPlayer:"player"},{render:x=>rendered=x,animate:()=>new Promise(r=>release=r)});
 const pending=s.dispatch({type:"start"});await assert.rejects(s.dispatch({type:"pass"}));release();await pending;
 assert.equal(rendered.state.phase,"playing");assert.equal(rendered.tutorial.completed.includes("draw"),false);
 const summon=s.dispatch({type:"summon",handIndex:0,slot:0});release();await summon;assert.equal(rendered.state.players.player.field[0].life,4);
 s.close();await assert.rejects(s.dispatch({type:"pass"}));
});
test("animation failure still renders authoritative state",async()=>{
 let rendered;const s=createSession({playerDeck:[c],enemyDeck:[c],firstPlayer:"player"},{render:x=>rendered=x,animate:()=>{throw Error("visual")}});
 await assert.rejects(s.dispatch({type:"start"}));assert.equal(rendered.state.phase,"playing");assert.equal(s.busy,false);
});

test("free mode has no tutorial observer and uses identical rules",async()=>{
 const config={playerDeck:[c],enemyDeck:[c],firstPlayer:"player"};
 const free=createSession({...config,mode:"free"},{render(){}}),guided=createSession(config,{render(){}});
 for(const command of [{type:"start"},{type:"summon",handIndex:0,slot:0},{type:"pass"}]){await free.dispatch(command);await guided.dispatch(command);assert.deepEqual(free.snapshot().state,guided.snapshot().state);}
 assert.equal(free.snapshot().tutorial,null);assert.equal(free.snapshot().mode,"free");assert.ok(guided.snapshot().tutorial.completed.includes("summon"));assert.throws(()=>createSession({...config,mode:"unknown"},{render(){}}));
});
