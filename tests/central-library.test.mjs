import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gallery} from '../assets/js/central-library.mjs'
const sha='a'.repeat(40),asset='artes/'+'b'.repeat(64)+'.webp'
const ids=['old','new','ready']
const cards=ids.map(id=>({id,path:'cartas/'+id+'.tharis.json',status:'approved'}))
const get=async url=>{
 const id=ids.find(i=>url.endsWith('/'+i+'.tharis.json'))
 return {ok:true,json:async()=>url.includes('/git/ref/')?{object:{sha}}:url.endsWith('catalogo.json')?
 {format:'tharis-library-catalog',version:1,cards}:
 {format:'tharis-forge-card',version:1,data:{libraryCardId:id},libraryCard:{id,name:id,...(id==='new'?{galleryImageAsset:asset}:id==='ready'?{creationMode:'ready',imageAsset:asset}:{})}}}
}
test('catálogo aprovado por revisão, molduras antigas, novas, prontas e remoção',async()=>{
 const [old,added,ready]=await gallery([['old','old.webp'],['removed','removed.webp']],get)
 assert.equal(old[0],'old')
 assert.ok(added[5].endsWith(sha+'/'+asset))
 assert.equal(ready[5],added[5])
 cards.push(cards[0])
 await assert.rejects(gallery([],get),/Entrada/)
 cards.pop()
 cards[0].status='draft'
 await assert.rejects(gallery([],get),/Entrada/)
})
