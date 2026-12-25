import {execFileSync} from 'node:child_process'
import {prova,python} from './avvio.mjs'
import {supabase} from './temporanei.mjs'

await supabase(async (motore,extra)=>{
  const env={...process.env,...extra,ATLANTE_MOTORE:motore}
  execFileSync(python,['python/campione.py'],{env:{...env,ATLANTE_CAMPIONE:'nuovo'},windowsHide:true})
  const nomi=(process.argv[2]||'py,node,cs,rust').split(',')
  await prova(env,nomi)
  const esito=execFileSync(python,['python/portabile.py','prova'],{env,windowsHide:true,encoding:'utf8'})
  console.log(esito.trim())
})
