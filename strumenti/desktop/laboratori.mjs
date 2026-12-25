// I sorgenti scaricabili provengono dalle stesse schede passate al collaudo.
import { readFileSync, readdirSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createRequire } from 'node:module'
import { daProvare, libro } from '../schede.mjs'
import { creaProgetto } from './progetto.mjs'
const ambiente = createRequire(new URL('../prova-ambiente/package.json',import.meta.url))
const data=new Date('2026-01-01T00:00:00Z')

export async function laboratori(dati,radice=libro){
  const JSZip=ambiente('jszip')
  const zip=new JSZip()
  const tmp=join(libro,'tmp')
  mkdirSync(tmp,{recursive:true})
  const base=mkdtempSync(join(tmp,'sorgenti-desktop-'))
  let id=[]
  for(const cat of ['wpf','avalonia']){
    const voci=dati.voci.filter(v=>v.catalogo===cat&&!v.id.includes('.net-')&&!v.id.includes('.scorte-'))
    const elementi=voci.flatMap(daProvare)
    if(!elementi.length||elementi.some(el=>el.uscita==null))throw Error('Manca una verifica per '+cat)
    const casi=elementi.map(x=>x.id.split('.')[1])
    if(id.length&&casi.join()!==id.join())throw Error('Le coppie WPF e Avalonia non coincidono')
    id=casi
    const dir=join(base,cat)
    creaProgetto(dir,cat,elementi)
    const istruzioni=voci.map((v,i)=>`## ${v.titolo}

${v.cosa}

${v.nota||''}

    dotnet run -- apri ${casi[i]}

Uscita della prova

${elementi[i].uscita.split('\n').map(s=>'    '+s).join('\n')}`)
    writeFileSync(join(dir,'ESEMPI.md'),'# Esempi · '+cat+'\n\n'+istruzioni.join('\n\n')+'\n')
    for(const nome of readdirSync(dir).sort()){
      const path=join(dir,nome)
      zip.file(relative(base,path).replaceAll('\\','/'),readFileSync(path),{date:data,createFolders:false})
    }
  }
  zip.file('LEGGIMI.md',readFileSync(new URL('./LEGGIMI.md',import.meta.url)),{date:data})
  zip.file('LICENSE',readFileSync(join(libro,'LICENSE')),{date:data})
  mkdirSync(join(radice,'moduli'),{recursive:true})
  const pacchetto=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:9}})
  writeFileSync(join(radice,'moduli','laboratori-desktop.zip'),pacchetto)
}
