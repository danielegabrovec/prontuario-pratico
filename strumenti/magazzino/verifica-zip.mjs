// Confronta la copia estratta con il workspace controllato e ripete la build e le prove.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join,resolve,dirname } from 'node:path'
import { mkdirSync,mkdtempSync,readFileSync,writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileProgetto,verificaCodice } from './progetto.mjs'
import { ambienteFigli } from '../adattatori/comune.mjs'
import { verificaCargo } from '../adattatori/magazzino.mjs'
import { libro,leggiContenuti,daProvare } from '../schede.mjs'
import record from '../../verifiche/magazzino.json' with {type:'json'}
import lista from '../../registro/magazzino.json' with {type:'json'}
const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
const pacchetto=join(resolve(process.argv[2]||libro),'moduli','laboratori-rust.zip')
const zip=await JSZip.loadAsync(readFileSync(pacchetto),{checkCRC32:true})
const originali=fileProgetto()
const files=new Map()
assert.deepEqual(Object.keys(zip.files).sort(),[...originali.keys(),'ESEMPI.md','LICENSE'].sort())
mkdirSync(join(libro,'tmp'),{recursive:true})
const destinazione=mkdtempSync(join(libro,'tmp','Prove Rust '))
for(const [path,testo] of originali){
  const contenuto=await zip.file(path).async('string')
  assert.equal(contenuto,testo,path)
  const f=join(destinazione,path)
  mkdirSync(dirname(f),{recursive:true})
  writeFileSync(f,contenuto)
  files.set(path,contenuto)
}
const dati=await leggiContenuti()
const elementi=dati.voci.filter(v=>Object.hasOwn(lista,v.id)).flatMap(daProvare)
assert.equal(elementi.length,Object.keys(lista).length)
for(const el of elementi)verificaCodice(el.id,el.testo,files)
const target=join(libro,'tmp','rust-target')
const esiti=await verificaCargo(destinazione,target,elementi)
for(const [i,x] of esiti.entries()){
  assert.ok(x.ok,elementi[i].id)
  if(elementi[i].uscita!==null)assert.equal(x.uscita,elementi[i].uscita,elementi[i].id)
}
const bin=join(target,'debug')
const eseguibile=join(bin,process.platform==='win32'?'nucleo.exe':'nucleo')
const datiLive=JSON.parse(execFileSync(eseguibile,['--traccia'],{env:ambienteFigli(),cwd:destinazione,encoding:'utf8'}))
assert.deepEqual(datiLive,record.tracce)
console.log('ZIP, 116 schede, programmi e 40 sequenze verificate')
execFileSync(process.execPath,[join(libro,'strumenti','prova-rust-api.mjs'),bin,'--viste'],
  {env:ambienteFigli(),cwd:destinazione,stdio:'inherit',timeout:145000})
