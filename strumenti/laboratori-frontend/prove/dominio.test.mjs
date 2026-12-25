import test from 'node:test'
import assert from 'node:assert/strict'
import {articolo,bozza,cambiata,euro,filtri,percorso,totale} from '../comune/dominio.ts'

const p={id:1,nome:'Quaderno',pezzi:4,centesimi:250,versione:'a'}
test('Una bozza distinta non modifica la riga letta',()=>{
  const b=bozza(p)
  assert.equal(cambiata(b,p),false)
  b.pezzi='5'
  assert.equal(cambiata(b,p),true)
  assert.equal(p.pezzi,4)
})
test('Il prezzo ammette uno o due decimali e nessuna notazione scientifica',()=>{
  for(const [v,c] of [['1,9',190],['0.01',1],['0000',0],['1000000,00',100000000]]){
    assert.equal(articolo({...bozza(p),euro:v}).centesimi,c)
  }
  for(const v of ['','1,009','1e2','-4','1000000.01','NaN']){
    assert.throws(()=>articolo({...bozza(p),euro:v}))
  }
})
test('Il client non invia versione nel corpo né valori fuori soglia',()=>{
  assert.deepEqual(articolo(bozza(p)),{id:1,nome:'Quaderno',pezzi:4,centesimi:250})
  for(const v of [{id:'0'},{id:'2147483648'},{pezzi:'-1'},{pezzi:'1.2'},{nome:'   '},{nome:'x'.repeat(81)}])
    assert.throws(()=>articolo({...bozza(p),...v}))
})
test('Cursore e caratteri speciali rimangono separati',()=>{
  const q='Caffè & 50%_+'
  const url=new URL(percorso({...filtri(),q},9),'http://localhost')
  assert.equal(url.searchParams.get('q'),q)
  assert.equal(url.searchParams.get('dopo'),'9')
  assert.equal(url.searchParams.get('limite'),'6')
  assert.throws(()=>percorso({...filtri(),minimo:'9',massimo:'8'},0))
})
test('Somma su cinque righe anche al massimo consentito',()=>{
  assert.equal(euro(9),'0,09')
  assert.equal(totale([]),'0,00 €')
  assert.equal(totale(Array(5).fill({...p,pezzi:1000000,centesimi:100000000})),'5000000000000,00 €')
})
