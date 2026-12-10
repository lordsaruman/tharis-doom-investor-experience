const assert=require("node:assert/strict"),{resolveDeck}=require("../assets/js/arena-catalog.js");
const images=[["Example","a.webp","neutral","Bronze"]],r={image:"a.webp",type:"creature",cost:0,attack:2,defense:1,life:3};
assert.equal(resolveDeck(["a.webp","a.webp"],images,[r]).length,2);
assert.throws(()=>resolveDeck(["a.webp"],images,[]));
assert.throws(()=>resolveDeck(["a.webp"],images,[{...r,type:"spell"}]));
assert.throws(()=>resolveDeck(["a.webp"],images,[{...r,life:undefined}]));
assert.throws(()=>resolveDeck(["a.webp"],images,[r,r]));
