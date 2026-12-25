import test from 'node:test'
import assert from 'node:assert/strict'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const esegui=promisify(execFile)
test('Primo avvio SQLite e riapertura dallo stesso file',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'dati-atlante-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const env={...process.env,ATLANTE_FILE:join(dir,'prova.sqlite')}
  for(const client of ['py','js','ts']){
    const r=await esegui(process.execPath,['percorso.mjs','sqlite',client],{env,windowsHide:true})
    assert.equal(r.stdout.trim().split(/\r?\n/).at(-1),'Penna')
  }
})
