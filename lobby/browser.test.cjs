const {test}=require('node:test'),assert=require('node:assert/strict');
const {server}=require('./server.cjs');
test('private and casual meetings with independent clients',async t=>{
  const {chromium}=require('playwright');
  const app=server();
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
  t.after(()=>app.close());
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const url='http://127.0.0.1:'+app.address().port;
  const [a,b]=await Promise.all(['Ana','Bruno'].map(async (name,i)=>{
    const p=await browser.newPage({viewport:i?{width:390,height:844}:{width:1280,height:720}});
    p.setDefaultTimeout(6000);
    await p.goto(url);
    await p.fill('#name',name);return p;
  }));
  const act=(p,x)=>p.click('[data-act='+x+']');
  const both=fn=>Promise.all([a,b].map(fn));
  for(const mode of ['create','queue']){
    await act(a,mode);
    if(mode==='create'){
      await a.waitForSelector('#code:visible');
      await b.fill('#invite',await a.textContent('#code'));await b.click('form button');
      await b.waitForSelector('[data-act=accept]');await b.reload();
    }else await act(b,'queue');
    await both(p=>p.waitForSelector('[data-act=accept]'));
    assert.match(await a.textContent('#people'),/Bruno/);
    assert.match(await b.textContent('#people'),/Ana/);
    await both(p=>act(p,'accept'));
    await both(p=>p.getByText('Encontro confirmado',{exact:true}).waitFor());
    await act(a,'leave');await both(p=>p.waitForSelector('#home'));
  }
});
