// I risultati delle prove si applicano solo al contenuto effettivamente collaudato.
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {libro} from '../schede.mjs'
import {verificaCodice} from '../magazzino/progetto.mjs'
import {indice} from '../dati/indice.mjs'
import {base,firma,sorgenti} from './manifesto.mjs'
import registro from '../../registro/avanzati.json' with {type:'json'}

export function verifica(){
  const dati=JSON.parse(readFileSync(join(libro,'verifiche','avanzati.json'),'utf8'))
  if(firma()!==dati.firma)throw Error('Ripetere il collaudo dei dati avanzati')
  for(const db of ['sqlite','mysql','pg','sqlserver','mongo','redis','supabase']){
    const esiti=dati.rapporto[db]
    if(!esiti||!['py','node','cs','rust'].every(x=>esiti[x]===30)||
       esiti.incrocate!==6||esiti.qtHttp!==6||!esiti.qtDiretto||!esiti.typescript||
       !esiti.ripristino||(['pg','mysql'].includes(db)&&!esiti.dump))throw Error('Prova incompleta '+db)
  }
  if(!dati.rapporto.supabase.isolamento||dati.orm.length!==9||!dati.manutenzione.endsWith('OK'))
    throw Error('Prove degli strumenti incomplete')
  return dati
}
export function controlla(id,codice,files){
  verificaCodice(id,codice,files,registro)
}

export async function pacchettoAvanzato(dati){
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const esiti=verifica()
  const files=sorgenti()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Dati avanzati · sorgenti','Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'',files)
    guida.push('## '+v.titolo+' · '+v.catalogo,'['+f.file+']('+f.file+') · '+f.da+'–'+f.a,v.cosa,v.nota)
  }
  const titoli={api:'Backend',orm:'ORM e SQLx',ricerca:'Ricerca',schema:'Schema',backup:'Backup',
    client:'Client e driver',contratto:'Test HTTP'}
  files.set('ALGORITMI.md',guida.join('\n\n')+'\n')
  files.set('INDICE.html',indice(voci,files,{registro,titoli,nome:'Dati avanzati',configurazione:'AVVIO.md'}))
  files.set('RISULTATI.json',JSON.stringify(esiti,null,2)+'\n')
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const n of ['ALGORITMI.md','INDICE.html'])writeFileSync(join(base,n),files.get(n),'utf8')
  const zip=new JSZip()
  for(const [nome,testo] of files)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','dati-avanzati.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
