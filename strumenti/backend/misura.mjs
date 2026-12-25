// Confronto a parità di archivio, una sola richiesta alla volta e server già avviato.
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import {avvia,crea,varianti,python} from '../laboratori-backend/strumenti.mjs'

const dir=mkdtempSync(join(tmpdir(),'misure-web-'))
const chiave=randomBytes(32).toString('hex')
const risultati={}
try{
  for(const n of [3,1000]){
    const file=join(dir,'inventario-'+n+'.sqlite')
    crea(file)
    if(n===1000)execFileSync(python,['-B','-c',`
import sqlite3,sys,uuid
with sqlite3.connect(sys.argv[1]) as db:
    db.executemany("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,1,100,?)",
                   [(i,"Quaderno "+str(i),uuid.uuid4().hex) for i in range(4,1001)])
`,file],{windowsHide:true})
    risultati[n]={}
    for(const nome of varianti){
      const s=await avvia(nome,file,chiave)
      try{
        const tempi=[]
        for(let i=0;i<23;i++){
          const inizio=performance.now()
          const r=await fetch(s.url+'/articoli?q=pen&modo=prefisso&limite=20',{
            headers:{'X-Laboratorio':chiave},redirect:'error',signal:AbortSignal.timeout(10000)})
          assert.equal(r.status,200)
          const lista=await r.json()
          assert.deepEqual(lista.map(x=>x.id),[2])
          if(i>=3)tempi.push(performance.now()-inizio)
        }
        tempi.sort((a,b)=>a-b)
        risultati[n][nome]={n:tempi.length,mediana:+((tempi[9]+tempi[10])/2).toFixed(2),p95:+tempi[18].toFixed(2)}
        console.log(n,nome,risultati[n][nome])
      }finally{await s.chiudi()}
    }
  }
  writeFileSync(new URL('../../verifiche/tempi-backend.json',import.meta.url),JSON.stringify(risultati,null,2)+'\n')
}finally{rmSync(dir,{recursive:true,force:true,maxRetries:4})}
