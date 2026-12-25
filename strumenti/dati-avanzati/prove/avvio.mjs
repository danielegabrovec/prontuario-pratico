import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as pausa} from 'node:timers/promises'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {client,verifica} from './contratto.mjs'
import assert from 'node:assert/strict'

const win=process.platform==='win32'
export const python=win?'.venv/Scripts/python.exe':'.venv/bin/python'
const programmi={
  py:[python,'python/api.py'],
  node:[process.execPath,'node/api.ts'],
  cs:['dotnet','csharp/bin/Release/net10.0/Deposito.dll'],
  rust:[join(process.env.CARGO_TARGET_DIR||'rust/target','debug','atlante-avanzato'+(win?'.exe':''))]
}

async function apri(nome,env,chiave){
  const [exe,...args]=nome==='rust'&&env.CARGO_TARGET_DIR?
    [join(env.CARGO_TARGET_DIR,'debug','atlante-avanzato'+(win?'.exe':''))]:programmi[nome]
  const p=spawn(exe,args,{env:{...env,ATLANTE_HTTP:'0',ATLANTE_API_KEY:chiave},windowsHide:true})
  let log=''
  p.on('error',e=>log+=e.code)
  for(const s of [p.stdout,p.stderr])s.on('data',t=>log+=t)
  for(let i=0;i<200 && p.exitCode===null;i++){
    const url=log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    if(url)return {p,url,nome}
    if(!p.pid)break
    await pausa(100)
  }
  if(p.pid&&p.exitCode===null)p.kill()
  throw Error('Avvio fallito '+nome+' '+p.exitCode)
}

export async function prova(env,nomi){
  const chiave=randomUUID(),attivi=[],esiti={}
  try{
    for(const k of nomi){
      const server=await apri(k,env,chiave)
      attivi.push(server)
      const riscontri=[]
      server.api=client(server.url,chiave,riscontri)
      await verifica(server.api)
      esiti[k]=riscontri.length
      console.log(env.ATLANTE_MOTORE,k,riscontri.length,'richieste OK')
    }
    if(attivi.length===4){
      const v={id:7,nome:'Penna blu',pezzi:5,centesimi:180}
      const r=await attivi[0].api('POST','/articoli',201,v)
      const cambia=s=>s.api('PUT','/articoli/7',0,{...v,pezzi:s.nome==='cs'?7:9},r.etag)
      const scritti=await Promise.all(attivi.slice(1,3).map(cambia))
      assert.deepEqual(scritti.map(x=>x.stato).sort(),[200,412])
      const attuale=await attivi[3].api('GET','/articoli/7',200)
      assert.equal(attuale.etag,scritti.find(x=>x.stato===200).etag)
      await attivi[3].api('DELETE','/articoli/7',204,undefined,attuale.etag)
      await attivi[0].api('GET','/articoli/7',404)
      esiti.incrocate=6
      if(env.ATLANTE_QT==='1'){
        const {stdout}=await promisify(execFile)(join('build',win?'scrivi.exe':'scrivi'),['--http'],{
          env:{PATH:env.PATH||env.Path,SystemRoot:env.SystemRoot||env.SYSTEMROOT,
            ATLANTE_HTTP:new URL(attivi[0].url).port,ATLANTE_API_KEY:chiave},
          windowsHide:true,timeout:30000
        })
        assert.equal(stdout.trim(),'C++ OK')
        esiti.qtHttp=6
      }
    }
    return esiti
  }finally{
    await Promise.all(attivi.map(async ({p})=>{
      if(p.exitCode===null){const fine=once(p,'exit');p.kill();await fine}
    }))
  }
}
