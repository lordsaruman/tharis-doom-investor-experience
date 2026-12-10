const assert=require("node:assert/strict"),r=require("../assets/js/arena-state.js");
const c={id:"x",cost:0,attack:3,defense:3,life:3};
const make=(p,e,maxRounds=2)=>r.createState({playerDeck:p,enemyDeck:e,firstPlayer:"player",maxRounds});
let s=make([c],[]);r.startMatch(s);assert.equal(s.result.winner,"player");
s=make([c],[c],1);r.startMatch(s);r.endTurn(s,"player");assert.equal(s.phase,"playing");r.endTurn(s,"enemy");assert.equal(s.result.winner,null);assert.equal(s.result.reason,"round_limit");assert.throws(()=>r.endTurn(s,"player"));
s=make([c],[c]);r.startMatch(s);r.summon(s,"player",0,0);r.endTurn(s,"player");r.summon(s,"enemy",0,0);r.endTurn(s,"enemy");r.attack(s,"player",0,0);assert.equal(s.result.reason,"elimination");assert.equal(s.result.winner,null);
s=make([c,{...c,life:5}],[{...c,defense:0},c]);r.startMatch(s);r.summon(s,"player",0,0);r.endTurn(s,"player");r.summon(s,"enemy",0,0);r.endTurn(s,"enemy");r.attack(s,"player",0,0);r.endTurn(s,"player");r.endTurn(s,"enemy");assert.equal(s.result.winner,"player");assert.equal(s.result.reason,"round_limit");
console.log("Arena victory tests passed");
