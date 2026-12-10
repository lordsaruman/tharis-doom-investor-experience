(function(root){
"use strict";
function summarize(rows){
 const ordered=[...rows].sort((a,b)=>String(a.finishedAt).localeCompare(String(b.finishedAt)));
 function metrics(items){let wins=0,losses=0,draws=0,score=0,rounds=0,destroyed=0,streak=0,best=0;for(const r of items){const s=r.summary;if(s.winner==="player"){wins++;streak++;best=Math.max(best,streak)}else{streak=0;if(s.winner===null)draws++;else losses++}score+=s.sides.player.score;destroyed+=s.sides.player.destroyed;rounds+=s.rounds}const n=items.length;return {total:n,wins,losses,draws,winRate:n?100*wins/n:0,averageScore:n?score/n:0,averageRounds:n?rounds/n:0,averageDestroyed:n?destroyed/n:0,streak,best}}
 const decks=[...new Set(ordered.map(r=>r.deckName))].map(name=>({name,...metrics(ordered.filter(r=>r.deckName===name))}));
 return {overall:metrics(ordered),modes:{free:metrics(ordered.filter(r=>r.mode==="free")),tutorial:metrics(ordered.filter(r=>r.mode==="tutorial"))},decks,recent:ordered.slice(-10).map(r=>({date:r.finishedAt,winner:r.summary.winner,score:r.summary.sides.player.score}))};
}
const api=Object.freeze({summarize});if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaAggregate=api;
})(globalThis);
