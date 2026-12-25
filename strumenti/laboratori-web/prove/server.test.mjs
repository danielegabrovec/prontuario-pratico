import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {creaServer} from '../server/avvio.mjs'
import {apri} from '../server/archivio.mjs'
import {campione,controlla,seleziona,iniziale,riepilogo} from '../dominio/inventario.mjs'
import {verifica} from './contratto.mjs'

test('40 richieste con chiavi temporanee',async t => {
  const gestore=randomUUID(),lettore=randomUUID()
  const s=creaServer(':memory:',{gestore,lettore})
  s.listen(0,'127.0.0.1')
  await once(s,'listening')
  t.after(()=>s.close())
  const base='http://127.0.0.1:'+s.address().port
  const esiti=await verifica(base,true,gestore,lettore)
  assert.equal(esiti.length,40)
  for(const [corpo,stato] of [['{',400],['x'.repeat(70000),413]]){
    const r=await fetch(base+'/prodotti',{method:'POST',body:corpo,
      headers:{'X-Laboratorio':gestore,'Content-Type':'application/json'}})
    assert.equal(r.status,stato)
  }
  assert.equal((await fetch(base+'/package.json')).status,404)
  assert.equal((await fetch(base+'/prodotti?minimo=ciao')).status,400)
})

test('SQLite conserva il saldo alla riapertura',async t => {
  const dir=await mkdtemp(join(tmpdir(),'atlante-web-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const file=join(dir,'prova.sqlite')
  const primo=apri(file)
  try { primo.preleva(1,3) } finally { primo.chiudi() }
  const secondo=apri(file)
  try { assert.equal(riepilogo(secondo.elenco()).valore,'4,90 EUR') }
  finally { secondo.chiudi() }
})

test('filtri, importi grandi e dati http errati',()=>{
  const righe=campione()
  assert.equal(seleziona(righe,{...iniziale,ordine:'nome'})[0].nome,'Gomma')
  assert.equal(righe[0].nome,'Quaderno')
  assert.equal(seleziona(righe,{...iniziale,testo:' pen '}).length,1)
  assert.throws(()=>controlla([righe[0],righe[0]]))
  assert.throws(()=>controlla([{...righe[0],nome:' '}]))
  assert.throws(()=>controlla([{...righe[0],pezzi:0.5}]))
  assert.equal(riepilogo([{pezzi:1000000,centesimi:100000000},{pezzi:1,centesimi:1}]).valore,'1000000000000,01 EUR')
})
