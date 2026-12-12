const assert=require("node:assert/strict"),{resolveDeck}=require("../assets/js/arena-catalog.js");
const images=[["Example","a.webp","neutral","Bronze"]],r={image:"a.webp",type:"creature",cost:0,attack:2,defense:1,life:3};
assert.equal(resolveDeck(["a.webp","a.webp"],images,[r]).length,2);
assert.throws(()=>resolveDeck(["a.webp"],images,[]));
assert.throws(()=>resolveDeck(["a.webp"],images,[{...r,type:"spell"}]));
assert.throws(()=>resolveDeck(["a.webp"],images,[{...r,life:undefined}]));
assert.throws(()=>resolveDeck(["a.webp"],images,[r,r]));

const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const catalog=require('../assets/js/arena-catalog.js');
const state=require('../assets/js/arena-state.js');
const controller=readFileSync(require.resolve('../assets/js/arena-controller.js'),'utf8');
const field='data:image/webp;base64,AA==';
const fixture={...r,fieldImage:field};

test('field art survives catalog resolution and the stable match identity',()=>{
 const deck=resolveDeck(['a.webp'],images,[fixture]);
 const match=state.createState({playerDeck:deck,enemyDeck:deck,firstPlayer:'player'});
 assert.equal(match.players.player.deck[0].fieldImage,field);
 assert.equal(match.players.player.deck[0].id,'a.webp');
 assert.equal(match.players.player.deck[0].instanceId,'player:0');
 for(const value of [undefined,'https://invalid.test/image.webp','data:image/svg+xml;base64,AA==','data:image/webp;base64,'+'A'.repeat(65536)]){
  assert.equal(resolveDeck(['a.webp'],images,[{...fixture,fieldImage:value}])[0].fieldImage,undefined);
 }
});

test('board uses field art and dynamic orbs; inspection and load failure use complete art',()=>{
 const elements={tdBattleLarge:{}};
 const classes=new WeakMap();
 function element(){
  const node={dataset:{},children:[],addEventListener(type,fn){this[type]=fn},setAttribute(){},
   append(...nodes){for(const item of nodes)item.parentElement=this;this.children.push(...nodes)}};
  node.classList={add(name){classes.get(node).add(name)},remove(name){classes.get(node).delete(name)}};
  classes.set(node,new Set());
  return node;
 }
 const ctx=vm.createContext({document:{createElement:element},TharisArenaCatalog:catalog,
  $:id=>elements[id],inspectionTray:{children:[]}});
 const cut=(start,end)=>controller.slice(controller.indexOf(start),controller.indexOf(end,controller.indexOf(start)));
 vm.runInContext(cut('function imageFor(','let inspection,')+
  cut('function showInspectionImage(','function populateInspectionHand(')+
  cut('function statOrbs(','function paint(snap)'),ctx);
 const card={id:'a.webp',name:'Example',fieldImage:field,cost:2,attack:4,defense:3};
 const image=ctx.imageFor(card),visual=ctx.cardVisual(image,card,5,false,'negative');
 assert.equal(image.src,field);
 assert.ok(classes.get(visual).has('td-card-visual-field'));
 assert.deepEqual(visual.children[1].children.map(x=>x.textContent),['2','5','4','3']);
 assert.equal(visual.children[1].children[1].dataset.condition,'negative');
 ctx.showInspectionImage(image);
 assert.equal(elements.tdBattleLarge.src,'assets/galeria/cartas/a.webp');
 image.error();
 assert.equal(image.src,'assets/galeria/cartas/a.webp');
 assert.ok(!classes.get(visual).has('td-card-visual-field'));
 assert.equal(ctx.imageFor({...card,fieldImage:undefined}).src,'assets/galeria/cartas/a.webp');
 const hand=ctx.cardVisual(element(),card,5,true);
 assert.equal(hand.children[1].children.length,1);
});
