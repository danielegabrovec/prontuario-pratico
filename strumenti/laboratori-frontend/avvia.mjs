import {randomBytes} from 'node:crypto'
import {join} from 'node:path'
import {existsSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import {avvia,crea,varianti} from '../laboratori-backend/strumenti.mjs'

const [vista='vue',nome='django']=process.argv.slice(2)
if(!['vue','angular','svelte','lts'].includes(vista)||!varianti.includes(nome))
  throw Error('Usa node avvia.mjs vue|angular|lts|svelte django|lts|flask|spring|laravel')
const {interfaccia}=await import('./dist/'+vista+'/ponte.mjs')
const dir=process.env.SCORTEDB_DIR||mkdtempSync(join(tmpdir(),'scorte-vista-'))
const file=join(dir,'scorte-laboratorio.sqlite')
if(!existsSync(file))crea(file)
const chiave=randomBytes(32).toString('hex')
const servizio=await avvia(nome,file,chiave)
let web
try{
  web=await interfaccia(servizio,chiave,nome)
  console.log('Archivio',file)
  console.log('Apri',web.url,'· premi Ctrl+C per terminare')
  await once(process,'SIGINT')
}finally{
  await web?.chiudi()
  await servizio.chiudi()
}
