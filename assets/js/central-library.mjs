const root='https://raw.githubusercontent.com/lordsaruman/tharis-doom-library/'
export async function gallery(existing,get=fetch){
 async function json(url){
  const res=await get(url,{cache:'no-store'})
  if(!res.ok)throw Error('Biblioteca indisponível')
  return res.json()
 }
 const ref=await json('https://api.github.com/repos/lordsaruman/tharis-doom-library/git/ref/heads/preview/library-v1')
 const sha=ref.object.sha
 if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Revisão inválida')
 const base=root+sha+'/'
 const catalog=await json(base+'catalogo.json')
 if(catalog.format!=='tharis-library-catalog'||catalog.version!==1||!Array.isArray(catalog.cards))throw Error('Catálogo inválido')
 const prior=new Map(existing.map(row=>[row[1].replace(/\.webp$/,''),row]))
 const seen=new Set()
 const rows=await Promise.all(catalog.cards.map(async entry=>{
  const {id,status,path}=entry
  if(typeof id!=='string'||!/^[\w-]{1,128}$/.test(id)||seen.has(id)||status!=='approved'||path!=='cartas/'+id+'.tharis.json')throw Error('Entrada inválida')
  seen.add(id)
  const v=await json(base+path),c=v.libraryCard
  if(v.format!=='tharis-forge-card'||v.version!==1||v.data?.libraryCardId!==id||c?.id!==id||typeof c.name!=='string')throw Error('Carta inválida')
  const asset=c.galleryImageAsset||(c.creationMode==='ready'&&c.imageAsset)
  if(!asset)return prior.get(id)
  if(!/^artes\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(asset))throw Error('Arte inválida')
  return [c.name,id+'.webp',String(c.faction||'neutras'),String(c.rarity||'Bronze'),null,base+asset]
 }))
 return rows.filter(Boolean)
}
