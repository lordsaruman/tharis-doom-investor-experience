/* Independent PE state foundation. No DOM; explicit turn commands. */
(function(root){
"use strict";
function integer(value,name,min,max){
 if(!Number.isSafeInteger(value)||value<min||value>max)throw new RangeError(name);
 return value;
}
function creature(card){
 if(!card||typeof card.id!=="string"||!card.id.trim())throw new TypeError("card.id");
 return Object.freeze({id:card.id,name:String(card.name||card.id),cost:integer(card.cost,"cost",0,10),attack:integer(card.attack,"attack",0,10),defense:integer(card.defense,"defense",0,10),life:integer(card.life,"life",1,10)});
}
function participant(id,deck){
 if(!Array.isArray(deck))throw new TypeError("deck");
 return {id,deck:deck.map((card,i)=>Object.freeze({...creature(card),instanceId:id+':'+i})),hand:[],field:Array(10).fill(null),graveyard:[],supplies:0};
}
function createState(config){
 if(!config||!Array.isArray(config.playerDeck)||!Array.isArray(config.enemyDeck))throw new TypeError("decks required");
 const first=config.firstPlayer;
 if(first!=="player"&&first!=="enemy")throw new RangeError("firstPlayer");
 return {phase:"setup",round:1,active:first,firstPlayer:first,players:{player:participant("player",config.playerDeck),enemy:participant("enemy",config.enemyDeck)},result:null};
}
function createEventBus(){
 const listeners=new Set();
 return Object.freeze({subscribe(fn){if(typeof fn!=="function")throw new TypeError("listener");listeners.add(fn);return ()=>listeners.delete(fn);},publish(event){const errors=[];for(const fn of [...listeners]){try{fn(event)}catch(error){errors.push(error)}}return errors;}});
}
function draw(p){
 if(p.hand.length>=10||!p.deck.length)return null;
 const card=p.deck.shift();p.hand.push(card);return card;
}
function beginTurn(s,events){
 const p=s.players[s.active];p.supplies=Math.min(s.round,10);
 for(const unit of p.field)if(unit)unit.ready=true;
 events.push({type:"turn.started",player:s.active,round:s.round,supplies:p.supplies});
 const card=draw(p);
 events.push({type:card?"card.drawn":"draw.skipped",player:s.active});
}
function startMatch(s){
 if(s.phase!=="setup")throw new Error("match already started");
 const events=[];
 for(const p of Object.values(s.players)){
  for(let i=0;i<5;i++)draw(p);
  events.push({type:"hand.initialized",player:p.id,count:p.hand.length});
 }
 s.phase="playing";beginTurn(s,events);return events;
}
function endTurn(s,actor){
 if(s.phase!=="playing"||actor!==s.active)throw new Error("invalid turn");
 const events=[{type:"turn.ended",player:actor,round:s.round}];
 s.active=actor==="player"?"enemy":"player";
 if(s.active===s.firstPlayer){s.round++;events.push({type:"round.started",round:s.round});}
 beginTurn(s,events);return events;
}
function ownTurn(s,actor){
 if(s.phase!=="playing"||actor!==s.active)throw new Error("invalid turn");
 return s.players[actor];
}
function summon(s,actor,handIndex,slot){
 const p=ownTurn(s,actor);
 integer(handIndex,"handIndex",0,p.hand.length-1);integer(slot,"slot",0,9);
 const card=p.hand[handIndex];
 if(p.field[slot]||p.supplies<card.cost)throw new Error("summon unavailable");
 p.hand.splice(handIndex,1);p.supplies-=card.cost;
 p.field[slot]={card,life:card.life,ready:false};
 return [{type:"creature.summoned",player:actor,slot,instanceId:card.instanceId},{type:"supplies.changed",player:actor,supplies:p.supplies}];
}
function move(s,actor,from,to){
 const p=ownTurn(s,actor);
 integer(from,"from",0,9);integer(to,"to",0,9);
 const unit=p.field[from];
 if(from===to||!unit||!unit.ready||p.field[to])throw new Error("move unavailable");
 p.field[from]=null;p.field[to]=unit;unit.ready=false;
 return [{type:"creature.moved",player:actor,from,to,instanceId:unit.card.instanceId}];
}
const api=Object.freeze({createState,createEventBus,startMatch,endTurn,summon,move});
if(typeof module==="object"&&module.exports)module.exports=api;
else root.TharisArenaState=api;
})(typeof globalThis!=="undefined"?globalThis:this);
