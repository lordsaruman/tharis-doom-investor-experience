const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {lobby}=require('./service.cjs');
function server(){
  const hub=lobby();
  const files=new Map([
    ['/', ['index.html','text/html; charset=utf-8']],
    ['/app.js',['app.js','text/javascript; charset=utf-8']],
    ['/arena.webp',['../assets/arena/portal-v2/cenario_oficial.webp','image/webp']]
  ]);
  const app=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
    const url=req.url.split('?')[0];
    if(req.method==='GET'&&files.has(url)){
      const [file,type]=files.get(url);
      res.setHeader('Content-Type',type);
      return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res);
    }
    if(url!=='/session'||req.method!=='POST'||req.headers['content-type']!=='application/json'){
      res.writeHead(404);return res.end();
    }
    res.setHeader('Content-Type','application/json');
    try{
      let text='';
      req.setEncoding('utf8');
      for await(const chunk of req){text+=chunk;if(text.length>1024)throw Error('Pedido muito grande.')}
      const body=JSON.parse(text);
      res.end(JSON.stringify(hub.request(req.headers['x-player'],body)));
    }catch(e){res.writeHead(400);res.end(JSON.stringify({error:e instanceof SyntaxError||e instanceof TypeError?'Pedido inválido.':e.message}))}
  });
  const timer=setInterval(hub.tick,1000);
  timer.unref();app.on('close',()=>clearInterval(timer));
  return app;
}
module.exports={server};
if(require.main===module) server().listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1',()=>console.log('Lobby de teste ativo'));
