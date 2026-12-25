// I frammenti nel lettore sono intervalli dei sorgenti reali. Se un file cambia,
// la verifica fallisce finché non si riallineano intervallo e scheda.
import { readFileSync,readdirSync,writeFileSync,mkdirSync } from 'node:fs'
import { join,relative } from 'node:path'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { libro } from '../schede.mjs'
import fonti from '../../registro/magazzino.json' with {type:'json'}

export const base=join(libro,'strumenti','laboratori-rust')
export function fileProgetto(){
  const files=new Map()
  for(const entry of readdirSync(base,{recursive:true,withFileTypes:true})){
    if(!entry.isFile())continue
    const f=join(entry.parentPath,entry.name)
    const path=relative(base,f).replaceAll('\\','/')
    if(!/^(?:Cargo\.(?:lock|toml)|LEGGIMI\.md|\.gitignore|(?:nucleo|servizio|vista-gpui|vista-slint)\/(?:Cargo\.toml|build\.rs|(?:src|tests|ui)\/[\w./-]+\.(?:rs|slint)))$/.test(path))continue
    files.set(path,readFileSync(f,'utf8').replaceAll('\r\n','\n'))
  }
  return new Map([...files].sort(([a],[b])=>a<b?-1:a>b?1:0))
}

export function firma(){
  const hash=createHash('sha256').update(JSON.stringify(fonti))
  for(const [nome,testo] of fileProgetto())if(!nome.endsWith('.md'))hash.update(nome).update(testo)
  return hash.digest('hex').slice(0,16)
}
export function verificaCodice(id,codice,files,registro=fonti){
  const fonte=registro[id]
  if(!fonte||!files.has(fonte.file))throw Error('Sorgente mancante per '+id)
  const righe=files.get(fonte.file).split('\n').slice(fonte.da-1,fonte.a)
  const rientro=Math.min(...righe.filter(s=>s.trim()).map(s=>s.length-s.trimStart().length))
  const atteso=righe.map(s=>s.slice(rientro)).join('\n').trimEnd()
  if(!atteso||atteso!==codice.trimEnd())throw Error('Frammento diverso dal sorgente in '+id)
}

export async function pacchettoRust(dati){
  const files=fileProgetto()
  const record=JSON.parse(readFileSync(join(libro,'verifiche','magazzino.json'),'utf8'))
  if(record.firma!==firma())throw Error('Progetto Rust modificato. Ripeti node strumenti/magazzino/prova.mjs')
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Magazzino · schede e file', 'Leggi prima LEGGIMI.md. I riferimenti indicano il codice del progetto estratto.']
  for(const [id,f] of Object.entries(fonti)){
    const v=voci.get(id)
    verificaCodice(id,v?.codice?.testo||'',files)
    guida.push(`## ${v.titolo} · ${v.catalogo}

${f.file} · righe ${f.da}–${f.a}

${v.cosa}

${v.nota||''}`)
    if(v.catalogo==='rust'&&record.tracce[f.caso]?.[1].testo!==v.uscita)throw Error('Risultato non allineato: '+id)
    if(v.catalogo==='rust')guida.push(`    cargo run --locked -p nucleo -- ${f.caso}

Primo risultato atteso

    ${v.uscita}`)
  }
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const zip=new JSZip()
  files.set('ESEMPI.md',guida.join('\n\n')+'\n')
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const [n,t] of files)zip.file(n,t,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  mkdirSync(join(libro,'moduli'),{recursive:true})
  writeFileSync(join(libro,'moduli','laboratori-rust.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
