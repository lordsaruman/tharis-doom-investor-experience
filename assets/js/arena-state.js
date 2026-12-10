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
 return {phase:"setup",round:1,active:first,firstPlayer:first,players:{player:participant("player",config.playerDeck),enemy:participant("enemy",config.enemyDeck)},result:null,maxRounds:config.maxRounds===null?null:config.maxRounds===undefined?15:integer(config.maxRounds,"maxRounds",1,1000)};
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
 for(const unit of p.field)if(unit){unit.ready=true;unit.shadows=false;}
 events.push({type:"turn.started",player:s.active,round:s.round,supplies:p.supplies});
 const card=draw(p);
 events.push({type:card?"card.drawn":"draw.skipped",player:s.active});
}
function remaining(p){return p.deck.length+p.hand.length+p.field.filter(Boolean).length;}
function finishMatch(s,events,reason,winner){
 s.phase="finished";s.result={reason,winner,round:s.round,score:{player:s.players.enemy.graveyard.length,enemy:s.players.player.graveyard.length}};
 events.push({type:"match.finished",...s.result});return true;
}
function checkElimination(s,events){
 if(s.maxRounds===null)return false;
 const p=remaining(s.players.player),e=remaining(s.players.enemy);
 return (!p||!e)?finishMatch(s,events,"elimination",p===e?null:p?"player":"enemy"):false;
}
function finishByScore(s,events){
 const p=s.players.enemy.graveyard.length,e=s.players.player.graveyard.length;
 return finishMatch(s,events,"round_limit",p===e?null:p>e?"player":"enemy");
}
function startMatch(s){
 if(s.phase!=="setup")throw new Error("match already started");
 const events=[];
 for(const p of Object.values(s.players)){
  for(let i=0;i<5;i++)draw(p);
  events.push({type:"hand.initialized",player:p.id,count:p.hand.length});
 }
 s.phase="playing";if(!checkElimination(s,events))beginTurn(s,events);return events;
}
function endTurn(s,actor){
 if(s.phase!=="playing"||actor!==s.active)throw new Error("invalid turn");
 const events=[{type:"turn.ended",player:actor,round:s.round}];
 const next=actor==="player"?"enemy":"player";
 if(checkElimination(s,events))return events;
 if(next===s.firstPlayer&&s.maxRounds!==null&&s.round>=s.maxRounds){finishByScore(s,events);return events;}
 s.active=next;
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
 p.field[slot]={card,life:card.life,ready:false,shadows:slot>=5};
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
// Positional protection is an explicit policy; no implicit PE rule.
function canTargetOfficial(s,actor,from,to){
 const enemy=s.players[actor==='player'?'enemy':'player'];const unit=enemy.field[to];return !!unit&&!unit.shadows&&!(to>=5&&enemy.field[to-5]);
}
function swap(s,actor,from,to){const p=ownTurn(s,actor);integer(from,'from',0,9);integer(to,'to',0,9);const a=p.field[from],b=p.field[to];if(from===to||!a||!b||!a.ready||!b.ready)throw new Error('swap unavailable');p.field[from]=b;p.field[to]=a;a.ready=b.ready=false;return [{type:'creatures.swapped',player:actor,from,to}];}
function attack(s,actor,from,to,canTarget=canTargetOfficial){
 const p=ownTurn(s,actor),enemy=actor==="player"?"enemy":"player",q=s.players[enemy];
 integer(from,"from",0,9);integer(to,"to",0,9);
 const source=p.field[from],target=q.field[to];
 if(!source||!source.ready||!target)throw new Error("attack unavailable");
 if(!canTargetOfficial(s,actor,from,to)||typeof canTarget!=="function"||!canTarget(s,actor,from,to))throw new Error("target policy denied");
 const events=[{type:"attack.declared",player:actor,from,to,sourceInstanceId:source.card.instanceId,targetInstanceId:target.card.instanceId}];
 source.ready=false;source.shadows=false;
 const damage=source.card.attack,retaliation=target.card.defense;
 target.life=Math.max(0,target.life-damage);
 events.push({type:"creature.damaged",player:enemy,slot:to,damage,life:target.life});
 source.life=Math.max(0,source.life-retaliation);
 events.push({type:"creature.retaliated",player:enemy,slot:to,targetSlot:from,damage:retaliation});
 events.push({type:"creature.damaged",player:actor,slot:from,damage:retaliation,life:source.life});
 for(const [owner,slot,unit] of [[q,to,target],[p,from,source]]){
  if(unit.life===0){owner.field[slot]=null;owner.graveyard.push(unit.card);events.push({type:"creature.destroyed",player:owner.id,slot,instanceId:unit.card.instanceId});}
 }
 events.push({type:"attack.resolved",player:actor,from,to});checkElimination(s,events);return events;
}
const api=Object.freeze({createState,createEventBus,startMatch,endTurn,summon,move,swap,attack,canTargetOfficial});
if(typeof module==="object"&&module.exports)module.exports=api;
else root.TharisArenaState=api;
})(typeof globalThis!=="undefined"?globalThis:this);
