(function(root){
"use strict";
const rules=typeof module==="object"&&module.exports?require("./arena-state.js"):root.TharisArenaState;
function choose(s,actor="enemy"){
 if(s.phase!=="playing"||s.active!==actor)return null;
 const p=s.players[actor],q=s.players[actor==="enemy"?"player":"enemy"],options=[];
 for(let i=0;i<10;i++){const u=p.field[i];if(!u||!u.ready)continue;
 for(let j=0;j<10;j++){const v=q.field[j];if(!v||!rules.canTargetOfficial(s,actor,i,j))continue;
 const score=Math.min(u.card.attack,v.life)*2+(u.card.attack>=v.life?6:0)-Math.min(v.card.defense,u.life)-(v.card.defense>=u.life?4:0);
 if(score>0)options.push({type:"attack",from:i,to:j,score});}}
 for(let i=0;i<p.hand.length;i++){const c=p.hand[i];if(c.cost>p.supplies)continue;
 for(let j=0;j<10;j++)if(!p.field[j])options.push({type:"summon",handIndex:i,slot:j,score:2+c.attack+c.defense+c.life+(j>=5?1:0)});}
 // Experimental tactical policy: shield a vulnerable rear ally without exposing another.
 for(let i=0;i<10;i++){const u=p.field[i];if(!u?.ready)continue;
 for(let j=0;j<5;j++){const rear=p.field[j+5];if(p.field[j]||!rear||rear===u||rear.shadows||rear.life>=u.life||i===j+5)continue;
 if(i<5&&p.field[i+5])continue;
 if(!q.field.some(v=>v&&v.card.attack>=rear.life))continue;
 options.push({type:"move",from:i,to:j,score:1});}}
 options.sort((a,b)=>b.score-a.score);return options[0]||{type:"endTurn"};
}
function step(s,actor="enemy"){const a=choose(s,actor);if(!a)return [];switch(a.type){case "attack":return rules.attack(s,actor,a.from,a.to);case "move":return rules.move(s,actor,a.from,a.to);case "summon":return rules.summon(s,actor,a.handIndex,a.slot);default:return rules.endTurn(s,actor);}}
const api=Object.freeze({choose,step});if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaAI=api;
})(typeof globalThis!=="undefined"?globalThis:this);
