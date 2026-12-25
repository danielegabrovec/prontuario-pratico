import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {prova,python} from './avvio.mjs'

const dir=await mkdtemp(join(tmpdir(),'atlante-v2-'))
try{
  const file=join(dir,'inventario.sqlite')
  execFileSync(python,['python/manutenzione.py','crea',file],{windowsHide:true})
  await prova({...process.env,ATLANTE_FILE:file,ATLANTE_MOTORE:'sqlite'},
    (process.argv[2]||'py,node,cs,rust').split(','))
}finally{await rm(dir,{recursive:true,force:true})}
