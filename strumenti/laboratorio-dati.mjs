// Manifesto esplicito, senza chiavi, file locali di database, dipendenze o output di build.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {libro} from './schede.mjs'
import {verificaCodice} from './magazzino/progetto.mjs'
import registro from '../registro/laboratorio-dati.json' with {type:'json'}
import extra from '../registro/dati-extra.json' with {type:'json'}
import {indice} from './dati/indice.mjs'
import info from './laboratori-dati/percorsi.json' with {type:'json'}

export const base=join(libro,'strumenti','laboratori-dati')
const inclusi=[
  '.gitignore',
  'algoritmi/cache.py',
  'algoritmi/mongo.py',
  'algoritmi/mysql.sql',
  'algoritmi/pg.sql',
  'algoritmi/sqlite.sql',
  'algoritmi/sqlserver.sql',
  'client/leggi.js',
  'client/leggi.ts',
  'client/server.ts',
  'cloud/avvia.mjs',
  'cloud/concedi.sql',
  'cloud/crea.sql',
  'cloud/permessi.sql',
  'cloud/prefisso.sql',
  'cloud/prepara.ps1',
  'cloud/prova.mjs',
  'cpp/CMakeLists.txt',
  'cpp/nosql.cpp',
  'cpp/sql.cpp',
  'csharp/Inventario.csproj',
  'csharp/Program.cs',
  'csharp/packages.lock.json',
  'package-lock.json',
  'package.json',
  'percorsi.json',
  'percorso.mjs',
  'prove/ambiente.test.mjs',
  'prove/http.mjs',
  'prove/indice.py',
  'prove/nosql.py',
  'prove/sql.py',
  'python/connessioni.py',
  'python/finestra.py',
  'python/ricerca.ui',
  'python/requirements.in',
  'python/requirements.txt',
  'python/scrittura.py',
  'python/server.py',
  'rust/Cargo.lock',
  'rust/Cargo.toml',
  'rust/src/main.rs',
  'supabase/.gitignore',
  'supabase/config.toml',
  'supabase/functions/riepilogo/index.ts',
  'tsconfig.json',
  'LEGGIMI.md'
]

export function sorgenti(dir=base){
  return new Map(inclusi.map(n=>[n,readFileSync(join(dir,n),'utf8').replaceAll('\r\n','\n')]))
}
export function firma(dir=base){
  const hash=createHash('sha256').update(JSON.stringify(registro))
  for(const [nome,testo] of sorgenti(dir))if(!nome.endsWith('.md'))hash.update(nome).update(testo)
  return hash.digest('hex')
}
export function controlla(id,codice,files){
  verificaCodice(id,codice,files,registro)
  const f=registro[id]
  for(const [i,[da,a]] of (f.extra||[]).entries())
    verificaCodice(id,extra[id][i],files,{[id]:{file:f.file,da,a}})
}
export function conferma(){
  const dati=JSON.parse(readFileSync(join(libro,'verifiche','dati-eseguiti.json'),'utf8'))
  if(dati.firma!==firma()||!dati.cloud||Object.keys(dati.letture).length!==42||
     Object.keys(dati.http).length!==7||dati.misure.length!==4)
    throw Error('Ripetere le verifiche complete di strumenti/dati/prova.mjs')
  return dati
}
export async function pacchettoDati(dati){
  const esiti=conferma()
  const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
  const zip=new JSZip()
  const files=sorgenti()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Repository di algoritmi e connessioni','Inizia da LEGGIMI.md. I riferimenti indicano file e righe nel progetto estratto.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'',files)
    const intervalli=[[f.da,f.a],...(f.extra||[])].map(r=>r.join('–')).join(', ')
    guida.push('## '+v.titolo+' · '+v.catalogo,f.file+' · '+intervalli,v.cosa,v.nota)
    if(f.client)guida.push('    node percorso.mjs '+f.db+' '+f.client)
    if(f.atteso)guida.push('Controllo · '+f.atteso)
    if(f.client&&esiti.letture[id]!==v.uscita)throw Error('Uscita non allineata '+id)
  }
  files.set('ALGORITMI.md',guida.join('\n\n')+'\n')
  const conn=['# Connessioni','Prima installa i prerequisiti comuni e leggi le precauzioni in LEGGIMI.md.']
  for(const [id,d] of Object.entries(info.motori)){
    conn.push('## '+d.titolo,d.prerequisiti,d.prepara,'```powershell\n'+d.variabili+'\n```',d.nota,d.errore)
    for(const [k,l] of Object.entries(info.lingue)){
      const f=registro['dbcodice.arch-'+k+'-'+id]
      const driver=info.driver[k][Object.keys(info.motori).indexOf(id)]
      conn.push('### '+l.titolo+' · '+driver,l.requisiti,'```powershell\n'+l.installa+
        (k==='cpp'&&['mongo','redis'].includes(id)?'\n'+l.nosql:'')+
        '\nnode percorso.mjs '+id+' '+k+'\n```',l.nota,'Apri '+f.file+' e verifica che la ricerca di 2 restituisca Penna.')
    }
  }
  files.set('CONNESSIONI.md',conn.join('\n\n')+'\n')
  files.set('INDICE.html',indice(voci,files))
  for(const n of ['ALGORITMI.md','CONNESSIONI.md','INDICE.html'])writeFileSync(join(base,n),files.get(n),'utf8')
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const [nome,testo] of files)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-dati.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
