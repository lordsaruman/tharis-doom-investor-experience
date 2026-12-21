const {get,put,BlobPreconditionFailedError}=require('@vercel/blob');
const {transact}=require('../lobby/online.cjs');
const file='beta/lobby-v1.json';
const storage={
  async read(){
    const result=await get(file,{access:'private',useCache:false});
    if(!result)return {};
    if(result.statusCode!==200||!result.blob.etag)throw Error('Incomplete read');
    return {etag:result.blob.etag,data:await new Response(result.stream).json()};
  },
  async replace(etag,data){
    try{
      await put(file,JSON.stringify(data),{access:'private',addRandomSuffix:false,
        contentType:'application/json',allowOverwrite:Boolean(etag),...(etag?{ifMatch:etag}:{})});
      return true;
    }catch(e){
      if(e instanceof BlobPreconditionFailedError||(!etag&&/already exists/i.test(e.message)))return false;
      throw e;
    }
  }
};
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='POST')return res.status(405).end();
  if(!req.headers['content-type']?.startsWith('application/json')||
      Number(req.headers['content-length'])>1024||JSON.stringify(req.body??{}).length>1024)
    return res.status(400).json({error:'Pedido inválido.'});
  try{
    const view=await transact(storage,req.headers['x-player'],req.body);
    return res.status(view.error?400:200).json(view);
  }catch(e){
    console.error('Lobby unavailable',e.constructor.name);
    return res.status(503).json({error:'Sala indisponível. Tente novamente.'});
  }
};
