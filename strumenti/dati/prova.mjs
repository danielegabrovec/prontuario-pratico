// I motori vengono creati qui. Nessuna connessione viene letta dal profilo personale.
import {writeFileSync} from 'node:fs'
import {firma} from '../laboratorio-dati.mjs'
import {provaBackend} from './backend.mjs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'
import {ambienteFigli,esegui,libro,nuovaCartella,pulisciGiro} from '../adattatori/comune.mjs'
import {conPostgres,conLocalDb,conMysql} from '../adattatori/server-locali.mjs'
import * as mongo from '../adattatori/mongod.mjs'
const dir=resolve(process.argv[2]||'strumenti/laboratori-dati')
const registro={firma:firma(dir),letture:{},http:{},misure:[],cloud:false}
const profilo=process.argv[3]||'tutti'
const linguaggi=process.argv[4]||'py'
const py=join(dir,'.venv','Scripts','python.exe')
const script=path=>pathToFileURL(join(dir,path)).href
const env=ambienteFigli({QT_PLUGIN_PATH:join(libro,'.cache','qt-mysql-6.12','plugin'),
  PATH:[process.env.PATH,join(libro,'.cache','dati-msys','ucrt64','bin'),'C:/msys64/ucrt64/bin'].join(';'),
  DOTNET_CLI_HOME:join(libro,'tmp','dotnet-home')})

async function lancia(exe,args,parametri={},tempo=60000) {
  const r=await esegui(exe,args,{cwd:dir,env:{...env,...parametri},timeout:tempo})
  if(r.codice!==0||r.scaduto){
    let testo=(r.stdout+'\n'+r.stderr).trim().slice(-1100)
    for(const k of ['ATLANTE_PASSWORD','ATLANTE_SESSIONE','ATLANTE_PUBBLICA','ATLANTE_API_KEY'])
      if(parametri[k])testo=testo.replaceAll(parametri[k],'***')
    throw Error(exe+' '+(args[0]||'')+' '+r.codice+' '+testo)
  }
  return r.stdout.trim()
}

async function redis(fn){
  const nome='atlante-dati-'+randomUUID().slice(0,12)
  const id=await lancia('docker',['run','--rm','-d','--name',nome,'-p','127.0.0.1::6379',
    'redis:8.4-alpine'])
  if(!/^[a-f0-9]{64}$/.test(id))throw Error('Avvio Redis non riuscito')
  try{
    const indirizzo=await lancia('docker',['port',id,'6379/tcp'])
    if(!/^127\.0\.0\.1:\d+$/.test(indirizzo))throw Error('Porta Redis inattesa')
    await fn({porta:indirizzo.split(':')[1]})
  }finally{await lancia('docker',['stop','--timeout','5',id])}
}

async function utente(fn){
  const {account,chiudi,esempio}=await import(script('cloud/prova.mjs'))
  if(!process.env.ATLANTE_PUBBLICA?.startsWith('sb_publishable_'))throw Error('Chiave pubblicabile locale mancante')
  const a=await account()
  try{
    const r=await a.client.from('scorte_atlante').insert(esempio)
    if(r.error)throw Error(r.error.message)
    await fn({ATLANTE_SESSIONE:a.token,ATLANTE_PUBBLICA:process.env.ATLANTE_PUBBLICA})
  }finally{await chiudi(a)}
}

async function verifica(motore,extra){
  const p={ATLANTE_MOTORE:motore,...extra}
  if(['sqlite','pg','mysql','sqlserver'].includes(motore)){
    console.log(await lancia(py,['prove/sql.py'],p))
    const dati=JSON.parse(await lancia(py,['prove/indice.py'],p,120000))
    console.log(dati.motore,'indice',dati.prima.p95,'→',dati.dopo.p95)
    registro.misure.push(dati)
  }
  if(['mongo','redis'].includes(motore))
    console.log(await lancia(py,['prove/nosql.py'],p))
  const programmi={py:[py,'python/connessioni.py'],js:[process.execPath,'client/leggi.js'],
    ts:[process.execPath,'client/leggi.ts'],cs:['dotnet','csharp/bin/Release/net10.0/Inventario.dll'],
    rust:[join(libro,'tmp','dati-cargo','debug','atlante-dati.exe')],
    cpp:[join(libro,'tmp',dir===join(libro,'tmp','dati-zip')?'dati-cpp-zip':'dati-cpp',['redis','mongo'].includes(motore)?'documenti.exe':'leggi.exe')]}
  for(const [lingua,[exe,...argomenti]] of Object.entries(programmi)){
    if(linguaggi!=='tutti'&&!linguaggi.split(',').includes(lingua))continue
    const letto=await lancia(exe,argomenti,p)
    if(letto!=='Penna')throw Error(motore+' '+lingua+' risultato inatteso '+letto.slice(-100))
    registro.letture['dbcodice.arch-'+lingua+'-'+motore]=letto
    console.log(motore,lingua,letto)
  }
  if(linguaggi==='tutti'||linguaggi.includes('api'))registro.http[motore]=await provaBackend(dir,{...env,...p},programmi)
}

const esecuzioni={
  sqlite:()=>verifica('sqlite',{ATLANTE_FILE:join(nuovaCartella('inventario'),'dati.sqlite')}),
  pg:()=>conPostgres(({nome,porta})=>verifica('pg',{ATLANTE_PORTA:String(porta),ATLANTE_DB:nome,ATLANTE_UTENTE:'postgres'})),
  mysql:()=>conMysql(({nome,porta,chiave})=>verifica('mysql',{ATLANTE_PORTA:porta,ATLANTE_DB:nome,ATLANTE_UTENTE:'prova',ATLANTE_PASSWORD:chiave})),
  sqlserver:()=>conLocalDb(({nome})=>verifica('sqlserver',{ATLANTE_ISTANZA:nome})),
  mongo:async()=>{
    try{
      const c=await mongo.prendi()
      await verifica('mongo',{ATLANTE_PORTA:String(c.porta),ATLANTE_DB:c.nome})
    }finally{await mongo.ferma()}
  },
  redis:()=>redis(({porta})=>verifica('redis',{ATLANTE_PORTA:porta})),
  supabase:()=>utente(extra=>verifica('supabase',extra))
}
try{
  for(const [motore,eseguiMotore] of Object.entries(esecuzioni)){
    if(profilo!=='tutti'&&!profilo.split(',').includes(motore))continue
    try{await eseguiMotore()}catch(e){console.error(motore,e.message);process.exitCode=1}
  }
  if(!process.exitCode&&profilo==='tutti'&&linguaggi==='tutti'){
    console.log(await lancia(process.execPath,['cloud/avvia.mjs'],{ATLANTE_PUBBLICA:process.env.ATLANTE_PUBBLICA},90000))
    registro.cloud=true
    if(registro.firma!==firma(dir))throw Error('Sorgente modificato durante la prova')
    writeFileSync(join(libro,'verifiche','dati-eseguiti.json'),JSON.stringify(registro,null,2)+'\n')
  }
}finally{pulisciGiro()}
