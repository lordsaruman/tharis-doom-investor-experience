(function(root){
"use strict";
const common=typeof module==="object"&&module.exports;
const rules=common?require("./arena-state.js"):root.TharisArenaState;
const ai=common?require("./arena-ai.js"):root.TharisArenaAI;
const tutorial=common?require("./arena-tutorial.js"):root.TharisArenaTutorial;
function createSession(config,view){
 if(!view||typeof view.render!=="function")throw new TypeError("view.render");
 const mode=config.mode??"tutorial";if(!["tutorial","free"].includes(mode))throw new RangeError("invalid mode");
 const requestedProfile=config.aiProfile??"balanced";if(!["balanced","offensive","defensive"].includes(requestedProfile))throw new RangeError("invalid AI profile");const aiProfile=mode==="tutorial"?"balanced":requestedProfile;
 const state=rules.createState(config),guide=mode==="tutorial"?tutorial.createTutorial():null;
 let busy=false,closed=false;
 function snapshot(){return {state:JSON.parse(JSON.stringify(state)),mode,aiProfile,tutorial:guide?guide.snapshot():null};}
 async function dispatch(command){
  if(closed||busy)throw new Error("session unavailable");
  busy=true;
  try{
   let events;
   switch(command.type){
    case "start":events=rules.startMatch(state);break;
    case "summon":events=rules.summon(state,"player",command.handIndex,command.slot);break;
    case "attack":events=rules.attack(state,"player",command.from,command.to);break;
    case "move":events=rules.move(state,"player",command.from,command.to);break;
    case "swap":events=rules.swap(state,"player",command.from,command.to);break;
    case "pass":events=rules.endTurn(state,"player");break;
    case "inspect":events=[{type:"card.inspected",player:"player"}];break;
    case "enemy":events=ai.step(state,"enemy",aiProfile);break;
    default:throw new Error("unknown command");
   }
   for(const event of events)guide?.observe(event);
   const next=snapshot();
   try{if(view.animate)await view.animate(events,next);}
   finally{if(!closed)view.render(next);}
   return next;
  }finally{busy=false;}
 }
 return Object.freeze({dispatch,snapshot,close(){closed=true;},get busy(){return busy;}});
}
const api=Object.freeze({createSession});if(common)module.exports=api;else root.TharisArenaSession=api;
})(typeof globalThis!=="undefined"?globalThis:this);
