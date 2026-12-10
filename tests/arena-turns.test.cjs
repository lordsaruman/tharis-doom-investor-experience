const assert=require("node:assert/strict");
const {createState,startMatch,endTurn}=require("../assets/js/arena-state.js");
const deck=Array.from({length:30},(_,i)=>({id:String(i),cost:1,attack:2,defense:1,life:3}));
for(const first of ["player","enemy"]){
 const s=createState({playerDeck:deck,enemyDeck:deck,firstPlayer:first,maxRounds:null});
 const second=first==="player"?"enemy":"player";
 startMatch(s);assert.equal(s.players[first].hand.length,6);assert.equal(s.players[second].hand.length,5);
 assert.equal(s.players[first].supplies,1);assert.throws(()=>startMatch(s));
 const before=JSON.stringify(s);assert.throws(()=>endTurn(s,second));assert.equal(JSON.stringify(s),before);
 s.players[first].supplies=0;endTurn(s,first);assert.equal(s.round,1);assert.equal(s.players[first].supplies,0);
 endTurn(s,second);assert.equal(s.round,2);assert.equal(s.players[first].supplies,2);
 for(let i=0;i<24;i++)endTurn(s,s.active);
 assert.equal(s.round,14);assert.equal(s.players[s.active].supplies,10);assert.equal(s.players[first].hand.length,10);
}
const empty=createState({playerDeck:[],enemyDeck:[],firstPlayer:"player",maxRounds:null});startMatch(empty);assert.equal(empty.players.player.hand.length,0);
console.log("Arena turn tests passed");
