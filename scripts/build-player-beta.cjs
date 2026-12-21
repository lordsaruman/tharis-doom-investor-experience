const fs=require('node:fs');
const out='_site/';
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','arena-portal-v2.html','Tharis_Doom_PE_Arena_Portal_V2_Matriz_PvE_PvP_Homologada.webp','assets','lobby/index.html','lobby/app.js','lobby/shared.js']){
  fs.cpSync(file,out+file,{recursive:true});
}
fs.copyFileSync('lobby/service.js',out+'lobby/service.js');
for(const file of ['assets/js/arena-state.js','assets/js/arena-controller.js','assets/arena/portal-v2/cenario_oficial.webp','assets/financas/financas.css','assets/galeria/cartas/catalogo-publico.json']){
  if(!fs.statSync(out+file).size)throw Error(file);
}
