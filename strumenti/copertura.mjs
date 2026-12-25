// Confronto tra sorgente generata e riferimento Git, senza cambiare checkout.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import moduli from '../registro/api.json' with {type:'json'}
import { estensioni } from '../registro/estensioni.mjs'
import { classifica } from '../lettore/atlante/percorsi.js'
import { preparaDati } from '../lettore/dati.js'
import { linkApi } from '../lettore/atlante/legami.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const leggi=f=>readFileSync(join(root,f))
const apri=html=>JSON.parse(gunzipSync(Buffer.from(html.toString().match(/<script id="dati"[^>]*>([^<]+)<\/script>/)[1],'base64')))
const riferimento='951b313464b03b92776d86dfc9a7b253d44b0a02'
const prima=apri(execFileSync('git',['show',riferimento+':manuale.html'],{cwd:root,maxBuffer:16000000}))
const manuale=leggi('manuale.html')
const d=preparaDati(apri(manuale))
classifica(d)
const persi=prima.voci.filter(v=>!d.perId.has(v.id)).map(x=>x.id)
const perse=prima.argomenti.filter(v=>!d.argPerId.has(v.id)).map(x=>x.id)
const duplicati=d.voci.length-d.perId.size
const date=new Map()
for(const x of moduli){
  const js=leggi('moduli/'+x.id+'.js').toString()
  const [righe]=JSON.parse(gunzipSync(Buffer.from(js.split('"')[3],'base64')))
  if(!date.has(x.cat))date.set(x.cat,new Set())
  for(const [nome] of righe)date.get(x.cat).add(nome)
}
const legami=d.voci.map(v=>[v,linkApi(v)]).filter(x=>x[1])
const assenti=legami.filter(([v,a])=>{
  const nome=decodeURIComponent(a.split('#cerca/')[1].split('?')[0])
  return !date.get(v.cat)?.has(nome)
}).map(([v])=>v.id)
const vociPerCatalogo=d.cataloghi.map(c=>{
  const v=d.voci.filter(v=>v.cat===c.id)
  const indici=moduli.filter(p=>p.cat===c.id)
  const risultati=Object.fromEntries(['E','C','S','D'].map(k=>[k,v.filter(x=>x.st===k).length]))
  const base=prima.cataloghi.find(x=>x.id===c.id)
  return {id:c.id,titolo:c.titolo,area:d.areaPerId.get(c.area).titolo,precedenti:base?.n??0,voci:v.length,
    introduttivo:estensioni.some(x=>x.id===c.id)&&v.length===1,argomenti:c.argomenti.length,esiti:risultati,
    sottogruppi:d.argPerId.get(c.id+'.collezioni')?.figli?.length||0,
    versioni:[...new Set(indici.map(p=>p.ver))],nomi:date.get(c.id)?.size||0,righe:indici.reduce((tot,x)=>tot+x.n,0)}
})
const rapporto={riferimento,sha256:createHash('sha256').update(manuale).digest('hex'),
  voci:d.voci.length,duplicati,persi,perse,legami:legami.length,assenti,
  cataloghi:vociPerCatalogo.length,moduli:moduli.length,conIndice:date.size,
  righe:moduli.reduce((t,x)=>t+x.n,0),dettaglio:vociPerCatalogo}
writeFileSync(join(root,'verifiche/copertura.json'),JSON.stringify(rapporto,null,2)+'\n')
const {dettaglio,...totali}=rapporto
console.log(totali)
console.log('Classificazione collezioni',dettaglio.filter(x=>x.sottogruppi).map(x=>x.id))
if(duplicati||persi.length||perse.length||assenti.length)process.exitCode=1
