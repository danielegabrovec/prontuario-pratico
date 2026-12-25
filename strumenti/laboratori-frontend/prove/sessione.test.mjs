import {test} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {join} from 'node:path'

const esito=await build({entryPoints:[join(import.meta.dirname,'../comune/sessione.ts')],
  write:false,bundle:true,format:'esm',platform:'node'})
const {Sessione}=await import('data:text/javascript;base64,'+Buffer.from(esito.outputFiles[0].contents).toString('base64'))
const p={id:1,nome:'Quaderno',pezzi:4,centesimi:250,versione:'a'}

test('Errore di rete dopo una PUT confermata e niente doppia scrittura',async t=>{
  let stato,n=0
  const app=new Sessione(s=>stato=s,()=>true)
  t.mock.method(globalThis,'fetch',async(path,op)=>{
    n++
    if(n===1)return Response.json(p,{headers:{ETag:'"a"'}})
    if(n===2){
      assert.equal(path,'/articoli/1')
      assert.equal(op.headers['If-Match'],'"a"')
      assert.equal(op.method,'PUT')
      return Response.json({...p,pezzi:7,versione:'b'},{headers:{ETag:'"b"'}})
    }
    throw new TypeError('Rete interrotta')
  })
  await app.apri(1)
  app.campo('pezzi','7')
  await Promise.all([app.salva(),app.salva()])
  assert.equal(n,3)
  assert.equal(stato.etag,'"b"')
  assert.equal(stato.corrente.pezzi,7)
  assert.equal(stato.attesa,false)
  assert.match(stato.messaggio,/salvato.*aggiornare/)
})
test('Il rifiuto della conferma protegge la bozza, 412 permette la rilettura',async t=>{
  let stato,n=0,consenso=false
  const app=new Sessione(s=>stato=s,()=>consenso)
  t.mock.method(globalThis,'fetch',async()=>{
    n++
    if(n===2)return new Response(null,{status:412})
    const riga=n===1?p:{...p,pezzi:8,versione:'b'}
    return Response.json(n===3?[riga]:riga,{headers:{ETag:'"'+riga.versione+'"'}})
  })
  await app.apri(1)
  app.campo('pezzi','9')
  await app.pagina('prima')
  await app.elimina()
  assert.equal(n,1)
  await app.salva()
  assert.equal(stato.stato,412)
  assert.equal(stato.bozza.pezzi,'9')
  consenso=true
  await app.rileggi()
  assert.equal(stato.bozza.pezzi,'8')
  assert.equal(stato.etag,'"b"')
})
