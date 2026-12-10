/* Independent PE state foundation. No DOM, no automatic game rules. */
(function(root){
"use strict";
function integer(value,name,min,max){
 if(!Number.isSafeInteger(value)||value<min||value>max)throw new RangeError(name);
 return value;
}
function creature(card){
 if(!card||typeof card.id!=="string"||!card.id.trim())throw new TypeError("card.id");
 return Object.freeze({id:card.id,name:String(card.name||card.id),cost:integer(card.cost,"cost",0,10),attack:integer(card.attack,"attack",0,Number.MAX_SAFE_INTEGER),defense:integer(card.defense,"defense",0,Number.MAX_SAFE_INTEGER),life:integer(card.life,"life",1,Number.MAX_SAFE_INTEGER)});
}
function participant(id,deck){
 if(!Array.isArray(deck))throw new TypeError("deck");
 return {id,deck:deck.map(creature),hand:[],field:Array(10).fill(null),graveyard:[],supplies:0};
}
function createState(config){
 if(!config||!Array.isArray(config.playerDeck)||!Array.isArray(config.enemyDeck))throw new TypeError("decks required");
 const first=config.firstPlayer;
 if(first!=="player"&&first!=="enemy")throw new RangeError("firstPlayer");
 return {phase:"setup",round:1,active:first,players:{player:participant("player",config.playerDeck),enemy:participant("enemy",config.enemyDeck)},result:null};
}
function createEventBus(){
 const listeners=new Set();
 return Object.freeze({subscribe(fn){if(typeof fn!=="function")throw new TypeError("listener");listeners.add(fn);return ()=>listeners.delete(fn);},publish(event){const errors=[];for(const fn of [...listeners]){try{fn(event)}catch(error){errors.push(error)}}return errors;}});
}
const api=Object.freeze({createState,createEventBus});
if(typeof module==="object"&&module.exports)module.exports=api;
else root.TharisArenaState=api;
})(typeof globalThis!=="undefined"?globalThis:this);
