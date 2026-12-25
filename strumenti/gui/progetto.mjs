// I risultati delle prove si applicano solo al contenuto effettivamente collaudato.
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {libro} from '../schede.mjs'
import {verificaCodice} from '../magazzino/progetto.mjs'
import {indice} from '../dati/indice.mjs'
import {base,firma,sorgenti} from './manifesto.mjs'
import opzioni from '../../registro/viste-gui.json' with {type:'json'}
import registro from '../../registro/scorte.json' with {type:'json'}

export function verifica(){
  const dati=JSON.parse(readFileSync(join(libro,'verifiche','gui.json'),'utf8'))
  if(firma()!==dati.firma)throw Error('Ripetere il collaudo delle viste desktop')
  for(const k of [...Object.keys(opzioni.nomi),'modello','backend']){
    const atteso=({backend:'Axum OK',modello:'Riapertura e limiti OK',electron:'Tastiera, conflitto e riapertura OK'})[k]||
      (['gpui','slint','iced','egui'].includes(k)?'1 passed':'24 gesti OK')
    if(dati.esiti[k]?.esito!==atteso)throw Error('Prova incompleta '+k)
  }
  return dati
}
export function controlla(id,codice,files){
  verificaCodice(id,codice,files,registro)
}

export async function pacchettoGui(dati){
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const esiti=verifica()
  const files=sorgenti()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Scorte desktop · sorgenti','Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'',files)
    guida.push('## '+v.titolo+' · '+v.catalogo,'['+f.file+']('+f.file+') · '+f.da+'–'+f.a,v.cosa,v.nota)
  }
  const titoli={...opzioni.passi,motore:'Modello e archivio'}
  files.set('ALGORITMI.md',guida.join('\n\n')+'\n')
  files.set('INDICE.html',indice(voci,files,{registro,titoli,nome:'Scorte desktop',configurazione:'AVVIO.md',viste:{...opzioni.nomi,...opzioni.comuni}}))
  files.set('RISULTATI.json',JSON.stringify(esiti,null,2)+'\n')
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const n of ['ALGORITMI.md','INDICE.html'])writeFileSync(join(base,n),files.get(n),'utf8')
  const zip=new JSZip()
  for(const [nome,testo] of files)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-gui.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
