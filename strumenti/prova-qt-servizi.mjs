// I servizi nascono su loopback con dati sintetici. Nessun DSN preesistente.
import {spawn} from 'node:child_process'

import {once} from 'node:events'
import {createServer} from 'node:http'

import {join,resolve} from 'node:path'
import {setTimeout as pausa} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {ambienteFigli,esegui,nuovaCartella,pulisciGiro} from './adattatori/comune.mjs'
import {conPostgres,conLocalDb,conMysql} from './adattatori/server-locali.mjs'

const dir=resolve(process.argv[2]||'tmp/qt-build')
const cwd=nuovaCartella('atlanteqt')
const prova=join(dir,'prova-servizi.exe')
const env=ambienteFigli({QT_PLUGIN_PATH:resolve('.cache/qt-mysql-6.12/plugin'),QT_QPA_PLATFORM:'offscreen',
  QT_QUICK_BACKEND:'software',QT_QUICK_CONTROLS_STYLE:'Basic'})
async function run(exe,args,extra={},codice=0) {
  const r=await esegui(exe,args,{cwd,env:{...env,...extra},timeout:60000})
  if(r.codice!==codice)throw Error(exe+' '+r.codice+' '+(r.stderr||r.stdout).slice(-600))
  return (codice?r.stderr:r.stdout).trim()
}
async function termina(p){
  if(p.pid&&p.exitCode===null&&p.signalCode===null){
    const fine=once(p,'exit')
    p.kill()
    await fine
  }
}
const postgres=()=>conPostgres(async ({nome,porta})=>console.log(await run(prova,['--server','QPSQL',nome,String(porta)],{ATLANTE_UTENTE:'postgres'})))
const localdb=()=>conLocalDb(async ({nome})=>console.log(await run(prova,['--server','QODBC',nome,'0'])))
const mysql=()=>conMysql(async ({nome,porta,chiave})=>console.log(await run(prova,['--server','QMYSQL',nome,porta],{ATLANTE_UTENTE:'prova',ATLANTE_PASSWORD:chiave})))
async function rete(){
  const servizio=spawn(resolve('tmp/rust-target/debug/servizio.exe'),['--esempio'],{cwd,windowsHide:true,
    env:ambienteFigli({ATLANTE_PORTA:'0',ATLANTE_DATABASE_URL:'sqlite::memory:'})})
  let log=''
  servizio.stdout.on('data',s=>log+=s)
  servizio.stderr.on('data',s=>log+=s)
  try{
    for(let i=0;i<100 && !log.match(/127\.0\.0\.1:\d+/) && servizio.exitCode===null;i++)await pausa(100)
    const porta=log.match(/127\.0\.0\.1:(\d+)/)?.[1]
    assert.ok(porta,log)
    assert.equal(await run(prova,['--api',porta]),'3 | 12,40 EUR')
    for(const modo of [[],['--qml']]){
      const righe=await run(join(dir,'magazzino.exe'),[...modo,'--api',porta,'--verifica'])
      assert.equal(righe.split('\n').length,40)
    }
    console.log('Axum → Qt Network → Widgets e QML · 40 + 40')
  }finally{await termina(servizio)}
  const dati={id:1,nome:'Test',pezzi:1,centesimi:1}
  for(const [stato,corpo,motivo] of [[404,'','HTTP 404'],[302,'','HTTP 302'],[200,'{','array JSON'],
    [200,JSON.stringify([dati,dati]),'duplicato'],[200,'[{}]','non valido']]){
    const s=createServer((req,res)=>{res.writeHead(stato);res.end(corpo)}).listen(0,'127.0.0.1')
    try{
      await once(s,'listening')
      assert.ok((await run(prova,['--api',String(s.address().port)],{},2)).includes(motivo))
    }finally{s.close()}
  }
  console.log('HTTP e JSON · 5 errori respinti')
}
try{
  for(const [id,test] of Object.entries({postgres,localdb,mysql,rete})){
    if(process.argv[3] && process.argv[3]!==id)continue
    try{await test()}catch(e){console.error(id,e.message);process.exitCode=1}
  }
}finally{pulisciGiro()}
