(function(root){
"use strict";
const rules=typeof module==="object"&&module.exports?require("./arena-state.js"):root.TharisArenaState;
function stats(s,side,u){return rules.effectiveStats(s,side,s.players[side].field.indexOf(u));}
// Cards are read-only to the Arena rules; clone mutable zones and unit wrappers.
function cloneBoard(s){
 const participant=p=>({...p,deck:p.deck.slice(),hand:p.hand.slice(),graveyard:p.graveyard.slice(),field:p.field.map(u=>u?{...u,card:{...u.card},...(u.modifiers?{modifiers:u.modifiers.map(m=>({...m}))}:{})}:null)});
 return {...s,players:{player:participant(s.players.player),enemy:participant(s.players.enemy)}};
}
function predictRisk(s,actor,from,to){
 const copy=cloneBoard(s),other=actor==="enemy"?"player":"enemy";
 rules.attack(copy,actor,from,to);
 const unit=copy.players[actor].field[from];
 if(!unit||copy.phase!=="playing")return 0;
 rules.endTurn(copy,actor);
 if(copy.phase!=="playing"||copy.active!==other)return 0;
 // Explore bounded response sequences, including attacks on the rear guard.
 const seen=new Set();let budget=128;
 function search(board){
  if(!board.players[actor].field[from])return true;
  if(board.phase!=="playing")return false;
  const own=board.players[actor].field, foes=board.players[other].field;
  const victim=own[from],guard=from>=5?own[from-5]:null;
  const available=foes.reduce((sum,w)=>sum+(w?.ready?Math.max(0,stats(board,other,w).attack):0),0);
  if(available<victim.life+(guard?guard.life:0))return false;
  const key=JSON.stringify([victim.life,victim.shadows,guard?.life,guard?.shadows,foes.map(w=>w?[w.life,w.ready]:null)]);
  if(seen.has(key)||budget<=0)return false;seen.add(key);budget--;
  const targets=from>=5?[from,from-5]:[from];
  for(const target of targets)for(let k=0;k<10;k++){
   const w=board.players[other].field[k];
   if(!w?.ready||stats(board,other,w).attack<=0||!rules.canTargetOfficial(board,other,k,target))continue;
   const next=cloneBoard(board);rules.attack(next,other,k,target);
   if(search(next))return true;
  }
  return false;
 }
 return search(copy)?1:0;
}
function exposure(s,actor){
 const other=actor==="enemy"?"player":"enemy",p=s.players[actor],q=s.players[other];
 const damage=q.field.reduce((sum,w)=>sum+(w?Math.max(0,stats(s,other,w).attack):0),0);
 return p.field.reduce((sum,w,k)=>sum+(w&&rules.canTargetOfficial(s,other,0,k)&&damage>=w.life?1+stats(s,actor,w).attack*.25:0),0);
}
function repositionGain(s,actor,type,from,to){
 const copy=cloneBoard(s);
 const before=exposure(copy,actor);
 rules[type](copy,actor,from,to);
 return before-exposure(copy,actor);
}
function actionCost(unit){return unit?.ready?Math.min(2,Math.max(0,unit.card.attack)*.25):0;}
const profiles=Object.freeze({balanced:Object.freeze({attack:1,summon:1,move:1,swap:1,endTurn:1}),offensive:Object.freeze({attack:1.6,summon:1.1,move:.7,swap:.7,endTurn:1}),defensive:Object.freeze({attack:.8,summon:1,move:1.6,swap:1.6,endTurn:1})});
function rankActions(s,actor="enemy",profile="balanced"){
 if(!Object.hasOwn(profiles,profile))throw new RangeError("unknown AI profile");
 if(s.phase!=="playing"||s.active!==actor)return [];
 const p=s.players[actor],q=s.players[actor==="enemy"?"player":"enemy"],options=[];
 for(let i=0;i<10;i++){const u=p.field[i];if(!u||!u.ready)continue;
 for(let j=0;j<10;j++){const v=q.field[j];if(!v||!rules.canTargetOfficial(s,actor,i,j))continue;
 const ua=stats(s,actor,u).attack,va=stats(s,q.id,v).attack,vd=stats(s,q.id,v).defense;
 if(ua===0)continue;
 const lethal=ua>=v.life; const survives=u.life>vd;
 const allies=p.field.filter((w,k)=>k!==i&&w?.ready&&stats(s,actor,w).attack>0&&rules.canTargetOfficial(s,actor,k,j));
 const followup=!lethal&&allies.reduce((sum,w)=>sum+stats(s,actor,w).attack,0)>=v.life-ua;
 const opensRear=lethal&&j<5&&q.field[j+5]&&!q.field[j+5].shadows;
 const rearBonus=opensRear&&allies.length?2:0;
 const exposedThreat=va>0?p.field.filter((w,k)=>w&&w.life<=va&&rules.canTargetOfficial(s,actor==="enemy"?"player":"enemy",j,k)).length:0;
 const futureThreat=va>0?p.field.filter((w,k)=>k>=5&&w&&!w.shadows&&w.life<=va&&p.field[k-5]&&p.field[k-5].life<=va).length:0;
 const threatBonus=lethal?Math.min(3,exposedThreat+futureThreat*0.5):0;
 const nextTurnRisk=survives&&!lethal?predictRisk(s,actor,i,j):0;
 const score=Math.min(ua,v.life)*2+(lethal?6+va*.5:0)+(followup&&ua>0?2+Math.min(2,va*.25):0)-Math.min(vd,u.life)-(survives?0:4)+rearBonus+threatBonus-nextTurnRisk;
 if(score>0)options.push({type:"attack",from:i,to:j,score});}}
 for(let i=0;i<p.hand.length;i++){const c={...p.hand[i],cost:rules.effectiveCost(s,actor,p.hand[i])};if(c.cost>p.supplies)continue;
 for(let j=0;j<10;j++)if(!p.field[j]){
 const rear=j<5?p.field[j+5]:null;
 const guard=j>=5?p.field[j-5]:null;
 const threat=q.field.some(v=>v&&stats(s,q.id,v).attack>0&&stats(s,q.id,v).attack>=c.life);
 const protects=rear&&!rear.shadows&&q.field.some(v=>v&&stats(s,q.id,v).attack>=rear.life)&&c.life>rear.life;
 const position=(j>=5?1:0)+(guard?2:0)+(protects?4:0)-(j<5&&threat?2:0);
 const efficiency=(c.attack+c.defense+c.life)/(1+c.cost);
 const reserveBonus=Math.min(2,Math.max(0,p.supplies-c.cost)*0.25);
 options.push({type:"summon",handIndex:i,slot:j,score:2+c.attack+c.defense+c.life+position+Math.min(2,efficiency*0.4)+reserveBonus});}}
 // Experimental tactical policy: shield a vulnerable rear ally without exposing another.
 for(let i=0;i<10;i++){const u=p.field[i];if(!u?.ready)continue;
 for(let j=0;j<5;j++){const rear=p.field[j+5];if(p.field[j]||!rear||rear===u||rear.shadows||rear.life>=u.life||i===j+5)continue;
 if(i<5&&p.field[i+5])continue;
 if(!q.field.some(v=>v&&stats(s,q.id,v).attack>=rear.life))continue;
 options.push({type:"move",from:i,to:j,score:1+Math.max(0,repositionGain(s,actor,"move",i,j))-actionCost(u)});}}
 // Swap a threatened front unit with a healthier rear ally, only when both can act.
 for(let j=0;j<5;j++){const a=p.field[j],b=p.field[j+5];if(!a?.ready||!b?.ready||a.shadows||b.shadows)continue;
 const threats=q.field.filter(v=>v&&stats(s,q.id,v).attack>=a.life&&stats(s,q.id,v).attack<b.life);
 if(threats.length&&b.life>a.life)options.push({type:"swap",from:j,to:j+5,score:1+Math.min(3,threats.length)+Math.max(0,repositionGain(s,actor,"swap",j,j+5))-actionCost(a)-actionCost(b)});}
 options.push({type:"endTurn",score:0});
 const priority={attack:0,summon:1,move:2,swap:3,endTurn:4};
 if(profile!=="balanced")for(const a of options)a.score*=profiles[profile][a.type];
 options.sort((a,b)=>b.score-a.score||(a.score<=0?Number(b.type==="endTurn")-Number(a.type==="endTurn"):0)||priority[a.type]-priority[b.type]);return options;
}
function applyCandidate(s,actor,a){
 switch(a.type){case "summon":return rules.summon(s,actor,a.handIndex,a.slot);case "attack":case "move":case "swap":return rules[a.type](s,actor,a.from,a.to);default:return rules.endTurn(s,actor);}
}
function selectCandidates(ranked){
 if(!ranked.length)return [];
 const candidates=[ranked[0]],types=new Set([ranked[0].type]);
 for(const a of ranked){if(candidates.length>=4||a.score<=0)break;if(!types.has(a.type)){types.add(a.type);candidates.push(a);}}
 const selected=new Set(candidates);
 for(const a of ranked){if(candidates.length>=4||a.score<=0)break;if(!selected.has(a)){selected.add(a);candidates.push(a);}}
 return candidates;
}
function planTurn(s,actor="enemy",profile="balanced"){
 const ranked=rankActions(s,actor,profile);if(!ranked.length)return null;
 let best=null;
 // Diversify first actions so equivalent summon slots do not monopolize the beam.
 const candidates=selectCandidates(ranked);
 for(const first of candidates){
  if(first.type==="endTurn"){if(!best||first.score>best.score)best={first,second:null,score:first.score};continue;}
  const copy=cloneBoard(s);applyCandidate(copy,actor,first);
  const p=copy.players[actor];
  const canContinue=p.field.some(u=>u?.ready)|| (p.field.some(u=>!u)&&p.hand.some(c=>rules.effectiveCost(copy,actor,c)<=p.supplies));
  const second=first.type!=="endTurn"&&copy.phase==="playing"&&copy.active===actor?(canContinue?rankActions(copy,actor,profile)[0]:{type:"endTurn",score:0}):null;
  const score=first.score+.5*Math.max(0,second?.score??0);
  if(!best||score>best.score)best={first,second,score};
 }
 return best;
}
function choose(s,actor="enemy",profile="balanced"){return planTurn(s,actor,profile)?.first||null;}
function step(s,actor="enemy",profile="balanced"){const a=choose(s,actor,profile);if(!a)return [];switch(a.type){case "attack":return rules.attack(s,actor,a.from,a.to);case "swap":return rules.swap(s,actor,a.from,a.to);case "move":return rules.move(s,actor,a.from,a.to);case "summon":return rules.summon(s,actor,a.handIndex,a.slot);default:return rules.endTurn(s,actor);}}
const api=Object.freeze({choose,step,predictRisk,repositionGain,actionCost,rankActions,planTurn,selectCandidates});if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaAI=api;
})(typeof globalThis!=="undefined"?globalThis:this);
