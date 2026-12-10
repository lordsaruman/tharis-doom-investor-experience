(function(root){
"use strict";
const tasks=Object.freeze([
 {id:"draw",text:"Observe a compra natural de cartas.",event:"card.drawn"},
 {id:"summon",text:"Invoque uma criatura em uma posição livre.",event:"creature.summoned"},
 {id:"inspect",text:"Examine uma carta.",event:"card.inspected"},
 {id:"pass",text:"Encerre seu turno.",event:"turn.ended"},
 {id:"attack",text:"Ataque uma criatura adversária.",event:"attack.resolved"}
].map(Object.freeze));
function createTutorial(){
 const completed=new Set();
 return Object.freeze({observe(event){if(!event||event.player!=="player")return false;const task=tasks.find(t=>t.event===event.type);if(!task||completed.has(task.id))return false;completed.add(task.id);return true;},snapshot(){return {completed:tasks.filter(t=>completed.has(t.id)).map(t=>t.id),next:tasks.find(t=>!completed.has(t.id))||null,total:tasks.length,finished:completed.size===tasks.length};}});
}
const api=Object.freeze({createTutorial,tasks});if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaTutorial=api;
})(typeof globalThis!=="undefined"?globalThis:this);
