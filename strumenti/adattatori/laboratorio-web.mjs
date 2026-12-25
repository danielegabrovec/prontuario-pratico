// Testa la coppia JS/TS e costruisce le viste dai file effettivamente scaricabili.
import {join} from 'node:path'
import {ambienteFigli,esegui} from './comune.mjs'
import {base,controlla,firma} from '../laboratorio-web.mjs'

export async function compila(dir=base){
  const env=ambienteFigli({NEXT_TELEMETRY_DISABLED:'1'})
  async function node(...args){
    const r=await esegui(process.execPath,args,{cwd:dir,env,timeout:180000})
    if(r.codice!==0||r.scaduto||r.troppo)throw Error(args.join(' ')+' '+(r.stdout+'\n'+r.stderr).slice(-950))
    return r.stdout.trim()
  }
  await node('--test','prove/coppie.test.mjs','prove/server.test.mjs')
  await node('prepara.mjs')
  await node('node_modules/typescript/lib/tsc.js','--noEmit')
  await node('node_modules/next/dist/bin/next','build','--webpack')
  for(const f of ['desktop/principale.cjs','desktop/ponte.cjs','impacchetta.mjs'])await node('--check',f)
  const esiti=new Map()
  for(const l of (await node('esercizi/avvia.mjs')).split(/\r?\n/)){
    const [cat,id,uscita]=l.split('\t')
    esiti.set(cat+'.scorta-'+id,uscita)
  }
  if(esiti.size!==40)throw Error('Esercizi incompleti')
  return esiti
}
let verifica
export default {
  nome:'laboratorioWeb',versione:'1-'+firma,
  async strumento(){return 'Node '+process.version+' · React, Next.js, TypeScript ed Electron'},
  async prova(elementi){
    for(const el of elementi)controlla(el.id,el.testo)
    const risultati=await (verifica??=compila())
    return elementi.map(el=>el.prova==='esegui'
      ?{ok:true,livello:'eseguito',uscita:risultati.get(el.id)}
      :{ok:true,livello:['html','electron','node'].includes(el.catalogo)?'sintassi':'compilato'})
  }
}
