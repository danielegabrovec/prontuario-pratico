import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {join,resolve} from 'node:path'
import {setTimeout as pausa} from 'node:timers/promises'
import {ambienteFigli,esegui,nuovaCartella,pulisciGiro} from './adattatori/comune.mjs'
import {conPostgres,conLocalDb,conMysql} from './adattatori/server-locali.mjs'
import {interfacce} from './prova-net-web.mjs'
import {pathToFileURL} from 'node:url'

const sorgenti=resolve(process.argv[2]||'strumenti/laboratori-net')
const {verifica}=await import(pathToFileURL(join(sorgenti,'Prove/contratto.mjs')))
const profilo=process.argv[3]||'tutti'
async function servizio(nome,opzioni={},dopo){
  const cwd=nuovaCartella('net')
  const gestore=randomUUID(),lettore=randomUUID()
  const py=nome==='python',rust=nome==='rust',pub=nome==='pubblicato'
  const env=ambienteFigli({...opzioni,ASPNETCORE_CONTENTROOT:join(sorgenti,pub?'pubblicato':'Servizio'),Porta:'0',Chiavi__gestore:gestore,Chiavi__lettore:lettore,
    Logging__LogLevel__Default:'Warning',Logging__LogLevel__Microsoft__Hosting__Lifetime:'Information',
    DOTNET_CLI_HOME:resolve('tmp/dotnet-home'),PYTHONPATH:resolve('.cache/fastapi-lab'),
    ATLANTE_PORTA:'0',ATLANTE_DATABASE_URL:'sqlite::memory:'})
  if(!py&&!rust)env['Logging__LogLevel__Microsoft.Hosting.Lifetime']='Information'
  const exe=py?'python':rust?resolve('tmp/rust-target/debug/servizio.exe'):'dotnet'
  const args=py?['-B',join(sorgenti,'Python/server.py')]:rust?['--esempio']:
    [pub?join(sorgenti,'pubblicato/Servizio.dll'):join(sorgenti,'Servizio/bin/Release',nome,'Servizio.dll')]
  const child=spawn(exe,args,{cwd,env,windowsHide:true})
  let log=''
  for(const pipe of [child.stdout,child.stderr])pipe.on('data',d=>log+=d)
  try{
    for(let i=0;i<300&&!log.match(/http:\/\/127\.0\.0\.1:\d+/)&&child.exitCode===null;i++)await pausa(100)
    const base=log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    if(!base)throw Error('Servizio indisponibile')
    const prove=await verifica(base,!rust,gestore,lettore)
    console.log(nome,opzioni.Motore||'sqlite',prove.length,'richieste OK')
    const r=await esegui('dotnet',[join(sorgenti,'ProveClient/bin/Release/net10.0/ProveClient.dll')],
      {cwd,env:ambienteFigli({Porta:new URL(base).port,DOTNET_CLI_HOME:resolve('tmp/dotnet-home')})})
    if(r.codice!==0||!r.stdout.includes('errore OK'))throw Error(r.stderr||r.stdout)
    console.log(r.stdout.trim())
    if(dopo)await dopo(base)
  }catch(e){
    console.error(log.slice(-350).replaceAll(gestore,'***').replaceAll(lettore,'***'))
    throw e
  }finally{
    if(child.pid && child.exitCode===null){const fine=once(child,'exit');child.kill();await fine}
  }
}
try {
  if(['tutti','base'].includes(profilo))
    for(const nome of ['net10.0','net11.0','python','rust'])await servizio(nome)
  if(profilo==='viste-web'){
    const {confronta}=await import('./web/backend.mjs')
    for(const nome of ['net10.0','net11.0','python','rust'])await servizio(nome,{},confronta)
  }
  if(profilo==='pubblicato')await servizio('pubblicato',{},base=>interfacce(base,'pubblicato'))
  if(['tutti','web'].includes(profilo))for(const nome of ['net10.0','net11.0'])
    await servizio(nome,{},base=>interfacce(base,nome))
  const prova=(Motore,connessione)=>servizio('net10.0',{Motore,ConnectionStrings__Magazzino:connessione})
  if(['tutti','postgres'].includes(profilo))await conPostgres(({nome,porta})=>
    prova('postgres','Host=127.0.0.1;Port='+porta+';Username=postgres;Database='+nome))
  if(['tutti','mysql'].includes(profilo))await conMysql(({nome,porta,chiave})=>
    prova('mysql','Server=127.0.0.1;Port='+porta+';Database='+nome+';User ID=prova;Password='+chiave))
  if(['tutti','sqlserver'].includes(profilo))await conLocalDb(({nome})=>
    prova('sqlserver','Server=(localdb)\\'+nome+';Database='+nome+';AttachDbFilename='+join(nuovaCartella('mdf'),nome+'.mdf')+';Integrated Security=true;TrustServerCertificate=true'))
} finally {pulisciGiro()}
