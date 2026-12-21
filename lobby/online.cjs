const {createHash}=require('node:crypto');
const {lobby}=require('./service.js');

// The caller supplies storage so that each request can run in a fresh process.
async function transact(storage,token,body){
  if(typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token)||
    !body||!['sync','create','join','queue','accept','leave'].includes(body.action))
    return {error:'Pedido inválido.'};
  const key=createHash('sha256').update(token).digest('hex').slice(0,32);
  for(let tries=0;tries<5;tries++){
    const {etag,data}=await storage.read();
    const now=Date.now();
    const hub=lobby(()=>now,data);
    let reply;
    try {reply=hub.request(key,body)}
    catch(e){reply={error:e.message}}
    const next=hub.save();
    if(!data&&!next.users.length || JSON.stringify(data)===JSON.stringify(next))return reply;
    if(await storage.replace(etag,next))return reply;
    await new Promise(resolve=>setTimeout(resolve,40+Math.random()*100));
  }
  throw Error('Concurrent changes');
}
module.exports={transact};
