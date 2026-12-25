// Confronto sulla rete locale con un file nuovo e un cluster PostgreSQL temporaneo.
// Non si leggono le variabili DATABASE_URL dell'utente né si riusano database reali.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { join,resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { ambienteFigli, esegui, nuovaCartella, pulisciGiro } from './adattatori/comune.mjs'
import { prendi,ferma } from './adattatori/postgres.mjs'

const bin=resolve(process.argv[2]||'tmp/rust-target/debug')
const exe=nome=>join(bin,nome+(process.platform==='win32'?'.exe':''))
const dbFile='sqlite://prova.sqlite?mode=rwc'
const dati={id:71,nome:"Quaderno d'arte",pezzi:4,centesimi:250}

async function conServer(url,cwd,prova){
  const env=ambienteFigli({ATLANTE_PORTA:'0',ATLANTE_DATABASE_URL:url})
  const server=spawn(exe('servizio'),[],{cwd,env,windowsHide:true,stdio:['ignore','pipe','pipe']})
  let log=''
  server.stderr.on('data',t=>log+=t)
  try {
    const base=await new Promise((ok,no)=>{
      const timer=setTimeout(()=>no(Error('Nessuna risposta dal server')),12000)
      server.once('error',e=>{clearTimeout(timer);no(e)})
      server.once('exit',()=>{clearTimeout(timer);no(Error(log))})
      server.stdout.on('data',s=>{
        log+=s
        const url=log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
        if(url){clearTimeout(timer);ok(url)}
      })
    })
    async function invia(metodo,path,dati,atteso){
      const r=await fetch(base+path,{method:metodo,signal:AbortSignal.timeout(12000),
        headers:{'content-type':'application/json'},body:dati===undefined?undefined:JSON.stringify(dati)})
      const corpo=await r.text()
      if(atteso)assert.equal(r.status,atteso,metodo+' '+path+' '+corpo)
      assert.equal(r.headers.get('cache-control'),'no-store')
      return {stato:r.status,dati:corpo&&r.headers.get('content-type')?.includes('application/json')?JSON.parse(corpo):corpo}
    }
    await prova(invia,new URL(base).port)
  }finally{
    if(server.exitCode===null&&server.pid){
      const fine=once(server,'exit')
      server.kill()
      await fine
    }
  }
}

async function percorso(tipo,url){
  const cwd=nuovaCartella('atlante-'+tipo)
  await conServer(url,cwd,async api=>{
    assert.equal((await api('GET','/stato',undefined,200)).dati.pronto,true)
    assert.deepEqual((await api('GET','/prodotti',undefined,200)).dati,[])
    await api('POST','/prodotti',{...dati,nome:' '},422)
    await api('POST','/prodotti',dati,201)
    await api('POST','/prodotti',dati,409)
    await api('POST','/importa',[{...dati,id:72,nome:'Gomma'},dati],409)
    await api('GET','/prodotti/72',undefined,404)
    await api('POST','/importa',[{...dati,id:72,nome:'Gomma'}],201)
    await api('PUT','/prodotti/72',{...dati,id:72,nome:'Penna'},200)
    assert.equal((await api('GET','/prodotti?q=ENN&minimo=2',undefined,200)).dati.length,1)
    await api('DELETE','/prodotti/72',undefined,204)
    const risultati=await Promise.all([1,2].map(()=>api('POST','/prodotti/71/prelievo',{pezzi:3})))
    assert.deepEqual(risultati.map(r=>r.stato).sort(),[200,409])
    assert.deepEqual((await api('GET','/riepilogo',undefined,200)).dati,{articoli:1,pezzi:1,valore:'2,50 EUR'})
  })
  // Il secondo processo deve leggere i dati lasciati dal primo.
  await conServer(url,cwd,async(api,porta)=>{
    assert.deepEqual((await api('GET','/prodotti/71',undefined,200)).dati,{...dati,pezzi:1})
    if(process.argv.includes('--viste')){
      for(const nome of ['vista-gpui','vista-slint']){
        const r=await esegui(exe(nome),['--leggi',porta],{cwd,env:ambienteFigli(),timeout:10000})
        assert.equal(r.codice,0,r.stderr)
        assert.equal(r.stdout.trim(),"71 | Quaderno d'arte | 1 | 250")
      }
    }
  })
  console.log(tipo,'· CRUD, filtro, errori, rollback, accesso simultaneo e riapertura superati')
}

try{
  await percorso('SQLite',dbFile)
  const db=await prendi()
  try{await percorso('PostgreSQL 18',db.url)}finally{db.rilascia()}
}finally{
  await ferma()
  pulisciGiro()
}
