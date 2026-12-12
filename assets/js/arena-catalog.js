(function(root){
"use strict";
function validFieldImage(value){
 return typeof value==="string" && value.length<=65536 &&
  /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
function validCompleteImage(id,value){
 return typeof value==="string"&&typeof id==="string"&&/^[a-f0-9-]{36}\.webp$/.test(id)&&
  /^library-[a-f0-9]{8}\//.test(value)&&value.slice(17)===id;
}
function resolveDeck(ids,publicCards,records){
 if(!Array.isArray(ids)||!Array.isArray(publicCards)||!Array.isArray(records))throw new TypeError("catalog arrays required");
 const images=new Map(publicCards.map(c=>[c[1],c])),byId=new Map();
 for(const r of records){if(!r||typeof r.image!=="string"||byId.has(r.image))throw new Error("invalid or duplicate catalog image");byId.set(r.image,r);}
 return ids.map(id=>{
 const image=images.get(id),r=byId.get(id);
 if(!image||!r||r.type!=="creature")throw new Error("Missing verified creature: "+id);
 for(const key of ["cost","attack","defense","life"])if(!Number.isSafeInteger(r[key])||r[key]<(key==="life"?1:0)||r[key]>10)throw new Error("Invalid "+key+": "+id);
 return {id,name:image[0],cost:r.cost,attack:r.attack,defense:r.defense,life:r.life,...(validCompleteImage(id,r.completeImage)?{completeImage:r.completeImage}:{}),...(validFieldImage(r.fieldImage)?{fieldImage:r.fieldImage}:{}),...(Array.isArray(r.traits)?{traits:r.traits.slice()}:{})};
 });
}
const api=Object.freeze({resolveDeck,validFieldImage,validCompleteImage});if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaCatalog=api;
})(typeof globalThis!=="undefined"?globalThis:this);
