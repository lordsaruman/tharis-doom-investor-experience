const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const test=require('node:test');
const path=require('node:path');
const {resolveDeck,validFieldImage,validCompleteImage}=require('../assets/js/arena-catalog.js');
const root=path.join(__dirname,'..');
const read=name=>JSON.parse(readFileSync(path.join(root,name),'utf8'));
const gallery=read('assets/galeria/cartas/catalogo-publico.json');
const prior=read('assets/arena-creature-catalog.snapshot.json').records;
const next=read('assets/arena-creature-catalog.library.json').records;

test('approved Library assets are available to free Arena and preserve legacy rules and identities',()=>{
 const rendered=gallery.filter(row=>row[4]?.startsWith('library-f4fcae52/'));
 assert.equal(rendered.length,43);
 assert.equal(new Set(gallery.map(row=>row[1])).size,gallery.length);
 for(const row of rendered){
  assert.ok(validCompleteImage(row[1],row[4]));
  const bytes=readFileSync(path.join(root,'assets/galeria/cartas',row[4]));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }
 assert.equal(next.filter(card=>card.completeImage).length,27);
 assert.equal(rendered.filter(row=>!next.some(card=>card.image===row[1])).length,16);
 for(const card of prior){
  const {fieldImage,completeImage,...newStats}=next.find(x=>x.image===card.image);
  const {fieldImage:oldField,...oldStats}=card;
  assert.deepEqual(newStats,oldStats);
 }
 const deck=resolveDeck(next.map(card=>card.image),gallery,next);
 for(const card of deck.filter(x=>x.completeImage)){
  assert.ok(validFieldImage(card.fieldImage));
  assert.ok(validCompleteImage(card.id,card.completeImage));
  assert.equal(validCompleteImage(card.id,'../'+card.id),false);
  assert.equal(validCompleteImage(card.id,'library-f4fcae52/other.webp'),false);
 }
 const shell=readFileSync(path.join(root,'index.html'),'utf8');
 const legacy=JSON.parse(shell.match(/window\.tharisLegacyPublicCards=(\[.*?\]);/)[1]);
 const tutorial=resolveDeck(prior.map(card=>card.image),legacy,prior);
 assert.ok(tutorial.every(card=>!card.completeImage));
});
