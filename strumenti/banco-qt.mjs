// I sorgenti distribuiti e quelli controllati dal compilatore coincidono.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join,relative} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {libro} from './schede.mjs'
import {verificaCodice} from './magazzino/progetto.mjs'
import registro from '../registro/banco-qt.json' with {type:'json'}

export const base=join(libro,'strumenti','laboratori-qt')
export const files=new Map()
for(const path of readdirSync(base,{recursive:true}).sort()){
  const nome=relative(base,join(base,path)).replaceAll('\\','/')
  if(!/^(?:CMakeLists.txt|LEGGIMI.md|\.gitignore|(?:nucleo|app|python|servizi|prove|viste)\/[\w-]+\.(?:cpp|hpp|py|json|qml|ui))$/.test(nome))continue
  files.set(nome,readFileSync(join(base,path),'utf8').replaceAll('\r\n','\n'))
}
const hash=createHash('sha256').update(JSON.stringify(registro))
for(const [nome,testo] of files)if(!nome.endsWith('.md'))hash.update(nome).update(testo)
export const firma=hash.digest('hex').slice(0,16)
export function controlla(id,codice){verificaCodice(id,codice,files,registro)}

export async function pacchettoQt(dati){
  const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
  const zip=new JSZip()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Esempi del laboratorio','Apri prima LEGGIMI.md. Trovi qui le righe dei sorgenti e le verifiche da ripetere.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'')
    guida.push('## '+v.titolo+' · '+v.catalogo,f.file+' · '+f.da+'–'+f.a,v.cosa,v.nota)
    if(f.caso)guida.push('    .\\build\\esercizi.exe '+f.caso,'Risultato atteso · '+v.uscita)
  }
  const elementi=new Map(files)
  elementi.set('ESEMPI.md',guida.join('\n\n')+'\n')
  elementi.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const [nome,testo] of elementi)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-qt.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
