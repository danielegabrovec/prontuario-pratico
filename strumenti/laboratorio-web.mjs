// I sorgenti distribuiti e quelli controllati dal compilatore coincidono.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {libro} from './schede.mjs'
import {verificaCodice} from './magazzino/progetto.mjs'
import registro from '../registro/laboratorio-web.json' with {type:'json'}

export const base=join(libro,'strumenti','laboratori-web')
export const files=new Map()
// Lista esplicita per lasciare fuori dati, impostazioni personali e prodotti di build.
const inclusi=[
  '.gitignore',
  'LEGGIMI.md',
  'app/articoli/[id]/page.tsx',
  'app/azioni.ts',
  'app/layout.tsx',
  'app/not-found.tsx',
  'app/page.tsx',
  'desktop/package.json',
  'desktop/ponte.cjs',
  'desktop/principale.cjs',
  'dominio/inventario.mjs',
  'esercizi/avvia.mjs',
  'esercizi/casi.js',
  'esercizi/casi.ts',
  'impacchetta.mjs',
  'next.config.mjs',
  'package-lock.json',
  'package.json',
  'prepara.mjs',
  'prove/contratto.mjs',
  'prove/coppie.test.mjs',
  'prove/server.test.mjs',
  'server/archivio.mjs',
  'server/avvio.mjs',
  'server/esterno.mjs',
  'server/rotte.mjs',
  'tsconfig.json',
  'viste/Inventario.tsx',
  'viste/index.html',
  'viste/react.html',
  'viste/react.tsx',
  'viste/stile.css',
  'viste/vista.js'
]
for(const nome of inclusi){
  files.set(nome,readFileSync(join(base,nome),'utf8').replaceAll('\r\n','\n'))
}
const hash=createHash('sha256').update(JSON.stringify(registro))
for(const [nome,testo] of files)if(!nome.endsWith('.md'))hash.update(nome).update(testo)
export const firma=hash.digest('hex').slice(0,16)
export function controlla(id,codice){verificaCodice(id,codice,files,registro)}

export async function pacchettoWeb(dati){
  const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
  const zip=new JSZip()
  const contratto=readFileSync(join(libro,'strumenti/laboratori-net/Prove/contratto.mjs'),'utf8').replaceAll('\r\n','\n')
  if(files.get('prove/contratto.mjs')!==contratto)throw Error('Contratto web diverso dal collaudo .NET')
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Esempi del laboratorio','Apri prima LEGGIMI.md. Trovi qui le righe dei sorgenti e le verifiche da ripetere.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'')
    guida.push('## '+v.titolo+' · '+v.catalogo,f.file+' · '+f.da+'–'+f.a,v.cosa,v.nota)
    if(f.caso)guida.push('    node esercizi/avvia.mjs '+f.caso,'Risultato atteso · '+v.uscita)
  }
  const elementi=new Map(files)
  elementi.set('ESEMPI.md',guida.join('\n\n')+'\n')
  elementi.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const [nome,testo] of elementi)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-web.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
