// I risultati delle prove si applicano solo al contenuto effettivamente collaudato.
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {libro} from '../schede.mjs'
import {verificaCodice} from '../magazzino/progetto.mjs'
import {indice} from '../dati/indice.mjs'
import {base,firma,sorgenti} from './manifesto.mjs'
import opzioni from '../../registro/servizi-backend.json' with {type:'json'}
import registro from '../../registro/backend.json' with {type:'json'}

export function verifica(){
  const dati=JSON.parse(readFileSync(join(libro,'verifiche','backend.json'),'utf8'))
  if(firma()!==dati.firma)throw Error('Ripetere il collaudo Backend')
  for(const k of [...Object.keys(opzioni.nomi),'lts']){
    if(dati.http[k]?.length!==43||!dati.viste.includes(k))throw Error('Prova incompleta '+k)
  }
  if(dati.scorte!==5||dati.http.concorrenza.join(',')!=='200,412,412,412,412')
    throw Error('Ripetere la verifica di concorrenza e dei client')
  return dati
}
export function controlla(id,codice,files){
  verificaCodice(id,codice,files,registro)
}

export async function pacchettoBackend(dati){
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const esiti=verifica()
  const files=sorgenti()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Laboratorio Backend · sorgenti','Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'',files)
    guida.push('## '+v.titolo+' · '+v.catalogo,'['+f.file+']('+f.file+') · '+f.da+'–'+f.a,v.cosa,v.nota)
  }
  const titoli={confronto:'Confronto fra servizi',...opzioni.extra}
  files.set('ALGORITMI.md',guida.join('\n\n')+'\n')
  files.set('INDICE.html',indice(voci,files,{registro,titoli,nome:'Laboratorio Backend',configurazione:'AVVIO.md',viste:{...opzioni.nomi,js:'JavaScript',node:'Node.js',http:'HTTP'},etichetta:'Servizio o client',esempio:'ETag, cursor, QuerySet…'}))
  files.set('RISULTATI.json',JSON.stringify(esiti,null,2)+'\n')
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const n of ['ALGORITMI.md','INDICE.html'])writeFileSync(join(base,n),files.get(n),'utf8')
  const zip=new JSZip()
  for(const [nome,testo] of files)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-backend.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
