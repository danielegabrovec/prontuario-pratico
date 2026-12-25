// Avvio nella cartella estratta. Solo per ambienti di prova locali con dati sintetici.
import {spawn} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {account,chiudi,esempio} from './cloud/prova.mjs'

const [motore='sqlite',azione='py']=process.argv.slice(2)
const sql=['sqlite','pg','mysql','sqlserver']
if(![...sql,'redis','mongo','supabase'].includes(motore))throw Error('Motore sconosciuto')
const dir=fileURLToPath(new URL('.',import.meta.url))
const windows=process.platform==='win32'
const py=join(dir,windows?'.venv/Scripts/python.exe':'.venv/bin/python')
const env={...process.env,ATLANTE_MOTORE:motore,PYTHONUTF8:'1'}
const radice=join(dir,'dati-locali')
const cpp=['redis','mongo'].includes(motore)?'documenti':'leggi'
const exe=nome=>join(dir,nome+(windows?'.exe':''))
const programmi={
  py:[py,'python/connessioni.py'],js:[process.execPath,'client/leggi.js'],
  ts:[process.execPath,'client/leggi.ts'],cs:['dotnet','csharp/bin/Release/net10.0/Inventario.dll'],
  rust:[exe('rust/target/debug/atlante-dati')],cpp:[exe('build/'+cpp)],
  fastapi:[py,'python/server.py'],node:[process.execPath,'client/server.ts'],
  aspnet:['dotnet','csharp/bin/Release/net10.0/Inventario.dll','--api'],
  axum:[exe('rust/target/debug/atlante-dati'),'--api']
}
if(!Object.hasOwn(programmi,azione))throw Error('Selezionare un client o un backend descritto nella guida')

async function esegui([comando,...argomenti]){
  await new Promise((ok,no)=>{
    const processo=spawn(comando,argomenti,{cwd:dir,env,stdio:'inherit',windowsHide:true})
    processo.once('error',no)
    processo.once('exit',codice=>codice===0?ok():no(Error('Uscita '+codice)))
  })
}

if(motore==='sqlite'){
  if(!env.ATLANTE_FILE){
    mkdirSync(radice,{recursive:true})
    env.ATLANTE_FILE=join(mkdtempSync(join(radice,'demo-')),'inventario.sqlite')
  }else env.ATLANTE_FILE=resolve(env.ATLANTE_FILE)
  console.log('File SQLite:',env.ATLANTE_FILE)
  if(!existsSync(env.ATLANTE_FILE))await esegui([py,'prove/sql.py'])
}else if(motore!=='supabase'){
  if(env.ATLANTE_PREPARA==='campione'){
    if(motore!=='sqlserver' && motore!=='redis' && !env.ATLANTE_DB?.startsWith('lab_'))
      throw Error('Per il campione indicare un database vuoto con prefisso lab_')
    if(motore==='sqlserver'&&!env.ATLANTE_ISTANZA?.startsWith('lab_'))throw Error('Usare una nuova istanza lab_')
    await esegui([py,sql.includes(motore)?'prove/sql.py':'prove/nosql.py'])
  }
}
let sessione
try {
  if(motore==='supabase'){
    sessione=await account()
    const {error}=await sessione.client.from('scorte_atlante').insert(esempio)
    if(error)throw Error(error.message)
    env.ATLANTE_SESSIONE=sessione.token
  }
  await esegui(programmi[azione])
}finally{
  if(sessione)await chiudi(sessione)
}
