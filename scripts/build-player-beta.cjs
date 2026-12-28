const fs=require('node:fs');
const out='_site/';
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','arena-portal-v2.html','Tharis_Doom_PE_Arena_Portal_V2_Matriz_PvE_PvP_Homologada.webp','assets','lobby/index.html','lobby/app.js']){
  fs.cpSync(file,out+file,{recursive:true});
}
for(const file of ['assets/js/arena-state.js','assets/js/arena-controller.js','assets/arena/portal-v2/cenario_oficial.webp','assets/financas/financas.css','assets/galeria/cartas/catalogo-publico.json']){
  if(!fs.statSync(out+file).size)throw Error(file);
}
if(process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_GIT_COMMIT_REF==='codex/player-beta'){
 const index=out+'index.html'
 const html=fs.readFileSync(index,'utf8')
 if(!html.includes('</body>'))throw Error('Missing Player body')
 fs.copyFileSync('scripts/profile-trial.js',out+'profile-trial.js')
 fs.writeFileSync(index,html.replace(/<\/body>(?![\s\S]*<\/body>)/i,'<script src="/assets/js/private-duel.js"></script><script src="/profile-trial.js"></script></body>'))
}
