import {randomBytes} from 'node:crypto'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {avvia,crea,python,base,varianti} from './strumenti.mjs'
import {interfaccia} from './web/ponte.mjs'

const [nome,vista]=process.argv.slice(2)
if(!varianti.includes(nome))throw Error('Scegli '+varianti.join(', '))
const cartella=process.env.SCORTEDB_DIR||mkdtempSync(join(tmpdir(),'scorte-web-'))
const file=join(cartella,'scorte-laboratorio.sqlite')
if(!existsSync(file))crea(file)
const chiave=randomBytes(32).toString('hex')
const servizio=await avvia(nome,file,chiave)
let web
try{
  web=await interfaccia(servizio,chiave,nome)
  console.log('Archivio',file)
  console.log('Apri',web.url,'· premi Ctrl+C per terminare')
  if(vista){
    const env={...process.env,ATLANTE_HTTP:String(servizio.porta),ATLANTE_API_KEY:chiave}
    const figlio=spawn(python,['-B','avvia.py',vista,'--http'],{
      cwd:join(base,'../laboratori-gui'),env,stdio:'inherit'})
    const [codice]=await once(figlio,'exit')
    process.exitCode=codice??1
  }else await once(process,'SIGINT')
}finally{
  await web?.chiudi()
  await servizio.chiudi()
}
