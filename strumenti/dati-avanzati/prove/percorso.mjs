// Avvio rapido. Il file viene creato per l'esercizio e chiuso al termine della prova.
import {spawn,execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {setTimeout as aspetta} from 'node:timers/promises'
import {join} from 'node:path'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {python} from './avvio.mjs'
import {client} from './contratto.mjs'

const dir=mkdtempSync(join(tmpdir(),'percorso-atlante-'))
const file=join(dir,'inventario.sqlite')
const chiave=randomUUID()
const env={...process.env,ATLANTE_FILE:file,ATLANTE_MOTORE:'sqlite',ATLANTE_HTTP:'0',ATLANTE_API_KEY:chiave}
let server
try {
  execFileSync(python,['python/manutenzione.py','crea',file],{env,windowsHide:true})
  server=spawn(process.execPath,['node/api.ts'],{env,windowsHide:true})
  let log=''
  server.stdout.on('data',t=>log+=t)
  for(let i=0;i<100&&!log.includes('http://')&&server.exitCode===null;i++)await aspetta(100)
  const api=client(log.trim(),chiave,[])
  const ordine={id:7,nome:'Penna blu',pezzi:4,centesimi:125}
  const a=await api('POST','/articoli',201,ordine)
  console.log('Creato',a.p.nome,'·',a.p.pezzi,'pezzi')
  const b=await api('GET','/articoli/7',200)
  const modifica={...ordine,pezzi:3}
  const c=await api('PUT','/articoli/7',200,modifica,b.etag)
  console.log('Modificato',c.p.pezzi,'pezzi')
  const obsoleto=await api('PUT','/articoli/7',412,ordine,a.etag)
  console.log('Versione precedente rifiutata',obsoleto.stato)
  const filtro=await api('GET','/articoli?q=pena&modo=simile',200)
  console.log('Ricerca simile',filtro.p.map(p=>p.nome).join(', '))
  await api('DELETE','/articoli/7',204,undefined,c.etag)
  await api('GET','/articoli/7',404)
  console.log('Cancellazione verificata')
}finally{
  if(server?.pid&&server.exitCode===null){
    const fine=once(server,'exit')
    server.kill()
    await fine
  }
  rmSync(dir,{recursive:true,force:true})
}
