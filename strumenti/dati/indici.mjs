import {estrai} from '../web/dichiarazioni.mjs'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('../laboratori-dati/node_modules/',import.meta.url))
const righe=new Map()
let versione
for(const modulo of ['supabase','auth','storage','realtime','functions','postgrest']){
  const [, , v, , , elementi]=estrai('supabase','@supabase/'+modulo+'-js',modulo,'','',base)
  if(versione&&v!==versione)throw Error('Versioni Supabase non allineate')
  versione=v
  for(const el of elementi)righe.set(JSON.stringify(el),el)
}
const js=['supabase','Supabase JS · client e servizi',versione,'TypeScript',
  'https://supabase.com/docs/reference/javascript/introduction',[...righe.values()]]
const mongo=estrai('mongo','mongodb','MongoDB · Node','https://www.mongodb.com/docs/drivers/node/current/','mongodb.d.ts',base)
const sql=estrai('sqlserver','msnodesqlv8','SQL Server · msnodesqlv8','https://github.com/TimelordUK/node-sqlserver-v8','lib/index.d.ts',base)
process.stdout.write(JSON.stringify([js,mongo,sql]))
