// La stessa estrazione dei sorgenti alimenta l'adattatore e il pacchetto da scaricare.
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { daProvare,libro } from '../schede.mjs'
import passi from './passi.json' with {type:'json'}
const leggi=nome=>readFileSync(new URL(nome,import.meta.url),'utf8')
export const framework=['tkinter','pyside','pyqt','qml']

export function sorgenti(elementi){
  const files=new Map([['avvia.py',leggi('avvia.py')]])
  const casi={}
  for(const el of elementi){
    const [cat,slug]=el.id.split('.')
    if(!framework.includes(cat)||!/^lab-[a-z0-9-]+$/.test(slug))throw Error(el.id)
    const nome=slug.slice(4),dir=cat+'/'+nome+'/'
    if(!passi[nome]||!el.prepara.length||el.uscita==null)throw Error('Esempio incompleto '+el.id)
    if(cat==='qml')files.set(dir+'vista.qml',el.prepara[0].testo+'\n')
    files.set(dir+'vista.py',el.prepara[cat==='qml'?1:0].testo+'\n')
    const db=el.prepara.find(p=>p.testo.startsWith('# file: archivio.py'))
    if(db)files.set(dir+'archivio.py',db.testo+'\n')
    files.set(dir+'logica.py',el.testo+'\n')
    casi[cat]??={}
    casi[cat][nome]={titolo:el.titolo??nome,passi:passi[nome],atteso:el.uscita}
  }
  files.set('casi.json',JSON.stringify(casi,null,2))
  return {files,casi}
}
export function scriviProve(dir,elementi){
  const {files}=sorgenti(elementi)
  for(const [path,s] of files){
    const parts=path.split('/'),nome=parts.pop()
    mkdirSync(join(dir,...parts),{recursive:true})
    writeFileSync(join(dir,...parts,nome),s)
  }
}
export async function pacchettoPython(dati){
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const elementi=dati.voci.filter(v=>framework.includes(v.catalogo)&&v.id.includes('.lab-'))
    .map(v=>({...daProvare(v)[0],titolo:v.titolo}))
  const {files,casi}=sorgenti(elementi)
  for(const cat of framework){
    if(Object.keys(casi[cat]).sort().join()!==Object.keys(passi).sort().join())throw Error('Casi non allineati: '+cat)
  }
  const guida=dati.voci.filter(v=>v.catalogo==='tkinter'&&v.id.includes('.lab-')).map(v=>{
    const nome=v.id.split('.lab-')[1]
    return `## ${v.titolo}

${v.cosa}

${v.nota}

${framework.map(f=>'    python avvia.py '+f+' '+nome).join('\n')}

Risultato della prova

${v.uscita.split('\n').map(l=>'    '+l).join('\n')}`
  })
  files.set('ESEMPI.md','# Esempi e gesti di verifica\n\n'+guida.join('\n\n')+'\n')
  for(const nome of ['LEGGIMI.md','requirements.txt'])files.set(nome,leggi(nome))
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  const zip=new JSZip()
  for(const [nome,corpo] of files)zip.file(nome,corpo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  mkdirSync(join(libro,'moduli'),{recursive:true})
  writeFileSync(join(libro,'moduli/laboratori-python.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
