// Solo istanze nuove. Le porte pubblicate sono vincolate singolarmente al loopback.
import {firma} from './manifesto.mjs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {conPostgres,conMysql,conLocalDb} from '../adattatori/server-locali.mjs'
import * as mongo from '../adattatori/mongod.mjs'
import {ambienteFigli,libro,nuovaCartella,pulisciGiro} from '../adattatori/comune.mjs'

const dir=resolve(process.argv[2]||'strumenti/dati-avanzati')
const profilo=process.argv[3]||'tutti'
const nomi=(process.argv[4]||'py,node,cs,rust').split(',')
const {contenitore,supabase}=await import(pathToFileURL(join(dir,'prove/temporanei.mjs')))
const {prova,python}=await import(pathToFileURL(join(dir,'prove/avvio.mjs')))
process.chdir(dir)
const env=ambienteFigli({PATH:[process.env.PATH,join(libro,'.cache','dati-msys','ucrt64','bin'),'C:/msys64/ucrt64/bin'].join(';'),QT_PLUGIN_PATH:join(libro,'.cache','qt-mysql-6.12','plugin'),DOTNET_CLI_HOME:join(libro,'tmp','dotnet-home'),DOTNET_NOLOGO:'1',
  CARGO_TARGET_DIR:process.env.CARGO_TARGET_DIR||join(libro,'tmp','dati-cargo')})
const rapporto={},iniziale=firma(dir)
async function verifica(motore,extra){
  const parametri={...env,ATLANTE_MOTORE:motore,...extra}
  const args=motore==='sqlite'?['python/manutenzione.py','crea',extra.ATLANTE_FILE]:['python/campione.py']
  execFileSync(python,args,{env:{...parametri,ATLANTE_CAMPIONE:'nuovo'},windowsHide:true,stdio:'pipe',timeout:30000})
  function controllo(exe,args,atteso){
    const letto=execFileSync(exe,args,{env:parametri,encoding:'utf8',windowsHide:true,stdio:'pipe',timeout:45000})
    assert.equal(letto.trim(),atteso)
  }
  controllo(process.execPath,['node/crud.ts'],'TypeScript OK')
  const sql=['sqlite','pg','mysql','sqlserver'].includes(motore)
  controllo(join(dir,'build',sql||motore==='supabase'?'scrivi.exe':'documenti.exe'),[],'C++ OK')
  rapporto[motore]=await prova({...parametri,ATLANTE_QT:'1'},nomi)
  controllo(python,['python/portabile.py','prova'],'Ripristino 1240 OK')
  Object.assign(rapporto[motore],{ripristino:true,qtDiretto:true,typescript:true})
  if(['mysql','pg'].includes(motore)){
    controllo(python,['python/copie_server.py',join(nuovaCartella('dump'),'copia'),'lab_ripristino'],'Copia verificata 3')
    rapporto[motore].dump=true
  }
  console.log(motore,'ripristino OK')
}

const motori={
  sqlite:()=>verifica('sqlite',{ATLANTE_FILE:join(nuovaCartella('avanzato'),'archivio.sqlite')}),
  pg:()=>conPostgres(({nome,porta})=>verifica('pg',{ATLANTE_PORTA:String(porta),ATLANTE_DB:nome,ATLANTE_UTENTE:'postgres'})),
  mysql:()=>conMysql(({nome,porta,chiave})=>verifica('mysql',{ATLANTE_PORTA:porta,ATLANTE_DB:nome,ATLANTE_UTENTE:'prova',ATLANTE_PASSWORD:chiave}),{ripristino:true}),
  sqlserver:()=>conLocalDb(({nome})=>verifica('sqlserver',{ATLANTE_ISTANZA:nome})),
  mongo:async()=>{
    try{
      const c=await mongo.prendi()
      await verifica('mongo',{ATLANTE_PORTA:String(c.porta),ATLANTE_DB:c.nome})
    }finally{await mongo.ferma()}
  },
  redis:()=>contenitore('redis:8.4-alpine','6379',[],{},porta=>verifica('redis',{ATLANTE_PORTA:porta})),
  supabase:async()=>{await supabase(verifica);rapporto.supabase.isolamento=true}
}
try{
  for(const [k,azione] of Object.entries(motori)){
    if(profilo!=='tutti'&&!profilo.split(',').includes(k))continue
    try{await azione()}catch(e){
      const nota=e.stderr?String(e.stderr).split(/\r?\n/).filter(Boolean).at(-1):e.message
      const sicura=nota?.replace(/eyJ[\w.-]+/g,'…').replace(/[a-f0-9]{40,}/g,'…')
      console.error(k,'fallito',sicura?.slice(0,350))
      process.exitCode=1
    }
  }
  if(!process.exitCode&&profilo==='tutti'&&nomi.join(',')==='py,node,cs,rust'){
    function leggi(exe,args){
      return execFileSync(exe,args,{env:{...env,PYTHONOPTIMIZE:'0'},windowsHide:true,timeout:120000,
        encoding:'utf8',stdio:'pipe'}).trim()
    }
    const orm=leggi(process.execPath,['prove/orm.mjs']).split(/\r?\n/)
    const manutenzione=leggi(python,['prove/manutenzione.py'])
    const misure=JSON.parse(leggi(python,['prove/misura.py']))
    const esempio=leggi(process.execPath,['prove/percorso.mjs']).split(/\r?\n/)
    assert.equal(orm.length,9)
    assert.equal(esempio.length,5)
    assert.equal(rapporto.supabase.isolamento,true)
    assert.equal(firma(dir),iniziale)
    writeFileSync(join(libro,'verifiche','avanzati.json'),
      JSON.stringify({firma:iniziale,rapporto,orm,manutenzione,misure,esempio},null,2)+'\n')
    console.log('Prove complete',orm.length,manutenzione,misure)
  }
}finally{pulisciGiro()}
