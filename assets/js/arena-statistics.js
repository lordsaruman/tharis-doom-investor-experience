(function(root){
"use strict";
function summarize(state){
 if(!state||state.phase!=="finished"||!state.result)throw new Error("finished match required");
 const sides={};
 for(const id of ["player","enemy"]){
 const p=state.players[id],opponent=state.players[id==="player"?"enemy":"player"];
 sides[id]={score:state.result.score[id],destroyed:opponent.graveyard.length,lost:p.graveyard.length,field:p.field.filter(Boolean).length,hand:p.hand.length,deck:p.deck.length};
 }
 return {winner:state.result.winner,reason:state.result.reason,rounds:state.result.round,sides};
}
const api=Object.freeze({summarize});
if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaStatistics=api;
})(typeof globalThis!=="undefined"?globalThis:this);
