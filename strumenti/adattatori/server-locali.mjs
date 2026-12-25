// Ogni callback lavora su un server isolato. Arresto anche in caso di eccezioni.
import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {setTimeout as pausa} from 'node:timers/promises'
import {ambienteFigli,esegui,nuovaCartella} from './comune.mjs'
import {pronto,ferma} from './postgres.mjs'

const nomeNuovo=()=>'labqt_'+randomUUID().replaceAll('-','').slice(0,14)
async function run(exe,args){
  const r=await esegui(exe,args,{env:ambienteFigli(),cwd:nuovaCartella('avvio'),timeout:60000})
  if(r.codice!==0)throw Error(exe+' '+r.codice+' '+(r.stderr||r.stdout).slice(-600))
}
async function termina(p){
  if(p.pid&&p.exitCode===null&&p.signalCode===null){
    const fine=once(p,'exit')
    p.kill()
    await fine
  }
}
export async function conPostgres(esamina){
  try{
    const cluster=await pronto()
    const nome=nomeNuovo()
    await cluster.admin.query('CREATE DATABASE '+nome+' TEMPLATE template0 ENCODING \'UTF8\'')
    const c={nome,porta:cluster.porta}
    await esamina(c)
  }finally{await ferma()}
}
export async function conLocalDb(esamina){
  const nome=nomeNuovo()
  const istanza=(azione,...args)=>run('sqllocaldb.exe',[azione,nome,...args])
  await istanza('create','17.0')
  try{
    await istanza('start')
    await esamina({nome})
  }finally{
    await istanza('stop')
    await istanza('delete')
  }
}
export async function conMysql(esamina,{ripristino=false}={}){
  const nome=nomeNuovo(), cwd=nuovaCartella('atlanteqt'), env=ambienteFigli()
  const base='C:/Program Files/MySQL/MySQL Server 8.0'
  const server=join(base,'bin','mysqld.exe')
  const args=['--no-defaults','--basedir='+base,'--datadir='+join(cwd,'dati')]
  const socket=createServer().listen(0,'127.0.0.1')
  await once(socket,'listening')
  const porta=String(socket.address().port)
  socket.close()
  const file=join(cwd,'avvio.sql'),chiave=randomUUID()+'Aa7!'
  writeFileSync(file,[
    "ALTER USER 'root'@'localhost' IDENTIFIED BY '"+randomUUID()+"Aa7!';",
    'CREATE DATABASE '+nome+' CHARACTER SET utf8mb4;',
    "CREATE USER 'prova'@'127.0.0.1' IDENTIFIED BY '"+chiave+"';",
    "GRANT ALL ON "+nome+".* TO 'prova'@'127.0.0.1';",
    ...(ripristino?[
      'CREATE DATABASE lab_ripristino CHARACTER SET utf8mb4;',
      "GRANT ALL ON lab_ripristino.* TO 'prova'@'127.0.0.1';"
    ]:[]),
    "GRANT SHUTDOWN ON *.* TO 'prova'@'127.0.0.1';"
  ].join('\n')+'\n')
  await run(server,[...args,'--initialize-insecure'])
  const p=spawn(server,[...args,'--bind-address=127.0.0.1','--port='+porta,'--mysqlx=0','--skip-log-bin',
    '--secure-file-priv=NULL','--console','--skip-name-resolve','--init-file='+file],{env,cwd,windowsHide:true})
  let log=''
  p.stderr.on('data',t=>log+=t)
  try {
    for(let i=0;i<200 && !log.includes('ready for connections') && p.exitCode===null;i++)await pausa(100)
    if(!log.includes('ready for connections'))throw Error(log.slice(-420).replaceAll(chiave,'***'))
    await esamina({nome,porta,chiave})
  }finally{
    // Su Windows mysqld avvia un figlio. Lo arrestiamo tramite il protocollo.
    if(p.exitCode===null && log.includes('ready for connections')){
      const fine=once(p,'exit')
      const config=join(cwd,'arresto.cnf')
      writeFileSync(config,'[client]\nuser=prova\npassword='+chiave+'\nhost=127.0.0.1\nport='+porta+'\n')
      await run(join(base,'bin','mysqladmin.exe'),['--defaults-file='+config,'shutdown'])
      await fine
    }else await termina(p)
  }
}
