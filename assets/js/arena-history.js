(function(root){
"use strict";
const KEY="tharis-arena-history-v1";
function create(storage,locks=root.navigator?.locks){
 function list(){const raw=storage.getItem(KEY);if(raw===null)return [];const data=JSON.parse(raw);if(!Array.isArray(data))throw Error("Invalid history");return data;}
 function record(entry){if(!entry||typeof entry.id!=="string"||!entry.id||!entry.summary||!["free","tutorial"].includes(entry.mode))throw Error("Invalid match");const rows=list();if(rows.some(r=>r.id===entry.id))return false;storage.setItem(KEY,JSON.stringify([entry,...rows]));return true;}
 function recordAtomic(entry){if(!locks?.request)return Promise.reject(Error('Armazenamento seguro indisponível'));return locks.request(KEY,()=>record(entry));}
 return Object.freeze({list,record,recordAtomic});
}
const api=Object.freeze({create,KEY});if(typeof module==="object"&&module.exports)module.exports=api;else root.TharisArenaHistory=api;
})(globalThis);
