const assert=require("node:assert/strict"),{createTutorial}=require("../assets/js/arena-tutorial.js");
const t=createTutorial();assert.equal(t.observe({type:"attack.resolved",player:"enemy"}),false);
assert.equal(t.observe({type:"attack.resolved",player:"player"}),true);
assert.equal(t.observe({type:"attack.resolved",player:"player"}),false);
assert.equal(t.snapshot().next.id,"draw");
for(const type of ["card.drawn","creature.summoned","card.inspected","turn.ended"])t.observe({type,player:"player"});
assert.equal(t.snapshot().finished,true);assert.equal(t.snapshot().next,null);
assert.equal(createTutorial().snapshot().completed.length,0);
