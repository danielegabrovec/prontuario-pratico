// I risultati delle prove si applicano solo al contenuto effettivamente collaudato.
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {libro} from '../schede.mjs'
import {verificaCodice} from '../magazzino/progetto.mjs'
import {indice} from '../dati/indice.mjs'
import {base,firma,sorgenti} from './manifesto.mjs'
import opzioni from '../../registro/viste-frontend.json' with {type:'json'}
import {firma as firmaBackend} from '../backend/manifesto.mjs'
import registro from '../../registro/frontend.json' with {type:'json'}

export function verifica(){
  const dati=JSON.parse(readFileSync(join(libro,'verifiche','frontend.json'),'utf8'))
  const prove=JSON.parse(readFileSync(join(libro,'verifiche','frontend-matrice.json'),'utf8'))
  if(firma()!==dati.firma||firmaBackend()!==dati.backend||prove.firma!==dati.firma||
     prove.backend!==dati.backend||dati.test!==7)throw Error('Ripetere il collaudo dei frontend')
  for(const coppia of ['vue django','angular spring','svelte laravel','lts flask']){
    if(!dati.esiti.includes(coppia))throw Error('Prova mancante '+coppia)
    for(const k of ['django','lts','flask','spring','laravel'])
      if(!prove.campioni.some(x=>x.servizio===k&&x.vista===coppia.split(' ')[0]))
        throw Error('Incrocio mancante '+coppia+' '+k)
  }
  return {...dati,campioni:prove.campioni}
}
export function controlla(id,codice,files){
  verificaCodice(id,codice,files,registro)
}

export async function pacchettoFrontend(dati){
  const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
  const esiti=verifica()
  const files=sorgenti()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Laboratorio Frontend · sorgenti','Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'',files)
    guida.push('## '+v.titolo+' · '+v.catalogo,'['+f.file+']('+f.file+') · '+f.da+'–'+f.a,v.cosa,v.nota)
  }
  const titoli={...opzioni.passi,logica:'Sessione TypeScript'}
  files.set('ALGORITMI.md',guida.join('\n\n')+'\n')
  files.set('INDICE.html',indice(voci,files,{registro,titoli,nome:'Laboratorio Frontend',configurazione:'AVVIO.md',viste:opzioni.nomi,etichetta:'Vista o logica',esempio:'signal, onMount, filtro…'}))
  files.set('RISULTATI.json',JSON.stringify(esiti,null,2)+'\n')
  files.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const n of ['ALGORITMI.md','INDICE.html'])writeFileSync(join(base,n),files.get(n),'utf8')
  const zip=new JSZip()
  for(const [nome,testo] of files)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-frontend.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
