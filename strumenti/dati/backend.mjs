import {esegui as comando,ambienteFigli} from '../adattatori/comune.mjs'
import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as pausa} from 'node:timers/promises'

export async function provaBackend(dir,env,programmi){
  const {verifica}=await import(pathToFileURL(join(dir,'prove/http.mjs')))
  const chiave=randomUUID()
  const avvii={
    py:[programmi.py[0],'python/server.py'],
    ts:[process.execPath,'client/server.ts'],
    cs:[...programmi.cs,'--api'],
    rust:[...programmi.rust,'--api']
  }
  const esiti={py:await esegui('py'),pyside:true}
  for(const k of ['ts','cs','rust'])esiti[k]=await esegui(k)
  return esiti
  async function esegui(lingua){
    const [exe,...args]=avvii[lingua]
    const child=spawn(exe,args,{cwd:dir,windowsHide:true,env:{...env,ATLANTE_HTTP:'0',ATLANTE_API_KEY:chiave}})
    let log=''
    for(const pipe of [child.stdout,child.stderr])pipe.on('data',t=>log+=t)
    try{
      for(let i=0;i<240&&!log.match(/http:\/\/127\.0\.0\.1:\d+/)&&child.exitCode===null;i++)await pausa(100)
      const base=log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
      if(!base)throw Error('Avvio fallito '+lingua+' '+child.exitCode)
      const n=await verifica(base,chiave,lingua==='py')
      if(lingua==='py'){
        const qt=await comando('python',['-B','python/finestra.py','--verifica'],{cwd:dir,timeout:20000,
          env:ambienteFigli({ATLANTE_HTTP:new URL(base).port,ATLANTE_API_KEY:chiave,QT_QPA_PLATFORM:'offscreen'})})
        if(qt.codice!==0)throw Error('PySide6 '+qt.codice+' '+qt.stderr.slice(-380))
        console.log(env.ATLANTE_MOTORE,'PySide6 OK')
      }
      console.log(env.ATLANTE_MOTORE,lingua,n,'richieste HTTP OK')
      return n
    }finally{
      if(child.pid && child.exitCode===null){const fine=once(child,'exit');child.kill();await fine}
    }
  }
}
