// I laboratori vengono generati in una cartella nuova. Lo ZIP contiene solo sorgenti e guide.
import { readFileSync, readdirSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createRequire } from 'node:module'
import { daProvare, libro } from '../schede.mjs'
import { creaMaui } from './maui.mjs'
import { creaBlazor } from './blazor.mjs'
import { casi } from './azioni.mjs'
const ambiente=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))
const data=new Date('2026-01-01T00:00:00Z')

export function esempi(dati,cat){
  return dati.voci.filter(v=>v.catalogo===cat&&!v.id.includes('.net-')&&!v.id.includes('.scorte-')).map(v=>{
    const [el]=daProvare(v)
    const k=el.id.split('.')[1]
    if(!/^[a-z0-9-]+$/.test(k)||!casi[k]||el.uscita==null)throw Error('Caso incompleto '+el.id)
    return {...el,titolo:v.titolo,nota:v.nota}
  })
}
export async function interfacce(dati,radice=libro){
  const JSZip=ambiente('jszip')
  const zip=new JSZip()
  const tmp=join(libro,'tmp')
  mkdirSync(tmp,{recursive:true})
  const base=mkdtempSync(join(tmp,'sorgenti-maui-blazor-'))
  const elenco=esempi(dati,'maui'), web=esempi(dati,'blazor')
  if(!elenco.length||elenco.length!==web.length)throw Error('Laboratori incompleti')
  const guida=elenco.map((x,i)=>{
    const nome=x.id.split('.')[1]
    if(web[i].id!=='blazor.'+nome)throw Error('Coppia mancante per '+nome)
    const classe='Vista_'+nome.replaceAll('-','_')
    return `## ${i+1}. ${x.titolo}

- MAUI · App/Viste/${classe}.xaml e relativo .cs
- Blazor · Viste/${classe}.razor e relativo .cs, pagina /${nome}

${x.nota}
${web[i].nota!==x.nota?'\n'+web[i].nota+'\n':''}
Risultato MAUI

${x.uscita.split('\n').map(l=>'    '+l).join('\n')}

Risultato Blazor

${web[i].uscita.split('\n').map(l=>'    '+l).join('\n')}`
  })
  creaMaui(join(base,'maui'),elenco)
  creaBlazor(join(base,'blazor'),web)
  writeFileSync(join(base,'ESEMPI.md'),'# Gesti e risultati attesi\n\n'+guida.join('\n\n')+'\n')
  for(const entry of readdirSync(base,{recursive:true,withFileTypes:true}).filter(x=>x.isFile())
      .sort((a,b)=>a.parentPath.localeCompare(b.parentPath)||a.name.localeCompare(b.name))){
    const path=join(entry.parentPath,entry.name)
    zip.file(relative(base,path).replaceAll('\\','/'),readFileSync(path),{date:data,createFolders:false})
  }
  zip.file('LEGGIMI.md',readFileSync(new URL('./LEGGIMI.md',import.meta.url)),{date:data})
  zip.file('LICENSE',readFileSync(join(libro,'LICENSE')),{date:data})
  mkdirSync(join(radice,'moduli'),{recursive:true})
  writeFileSync(join(radice,'moduli','laboratori-maui-blazor.zip'),
    await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:9}}))
}
