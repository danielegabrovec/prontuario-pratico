import test from 'node:test'
import assert from 'node:assert/strict'
import { creaMemoria, leggiRotta, hashDi } from '../stato.js'
import { iniziale, apri, fissa, annota, leggiSpazio, unisciSpazi } from '../atlante/progetti.js'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { preparaDati } from '../dati.js'
import { creaIndice, cerca } from '../ricerca.js'
import { esempioApi } from '../atlante/legami.js'
import { classifica } from '../atlante/percorsi.js'

test('quota esaurita: la modifica rimane disponibile e poi si salva',()=>{
  let rotto=true, persistente='"vecchia"'
  const m=creaMemoria({getItem:()=>persistente,setItem(k,v){if(rotto)throw Error(); persistente=v}})
  assert.equal(m.scrivi('nota','locale'),false)
  assert.equal(m.leggi('nota'),'locale')
  assert.equal(m.temporanea(),true)
  rotto=false
  assert.equal(m.scrivi('nota','salvata'),true)
  assert.equal(m.leggi('nota'),'salvata')
  assert.equal(m.temporanea(),false)
})
test('ricerca con modalità e filtri combinati sopravvive al collegamento',()=>{
  const r={vista:'cerca',testo:'tuple.count',filtri:{cat:'py',modo:'api',lingua:'python',versione:'py-3.13.17',membro:'metodo',arg:'py.tuple'}}
  assert.deepEqual(leggiRotta(hashDi(r)),r)
})
test('una scheda per chiave, varianti protette, importazione ripetibile',()=>{
  const s=iniziale(),p=s.progetti[0]
  apri(p,'py.tupla-count');apri(p,'py.tupla-count');fissa(p,'py.tupla-count')
  annota(p,'py.tupla-count','prova','print(1)')
  assert.equal(p.schede.length,1)
  const dati=leggiSpazio(s)
  dati.progetti[0].appunti[0].nota='altro'
  const a=unisciSpazi(s,dati)
  assert.equal(a.stato.progetti.length,2)
  assert.equal(a.stato.progetti[0].appunti[0].nota,'prova')
  assert.deepEqual(unisciSpazi(a.stato,dati).stato,a.stato)
  dati.progetti[0].ricerche.push({nome:'x',hash:'https://example.com'})
  assert.throws(()=>leggiSpazio(dati))
})
test('tipo e operazione sulle tuple nel file consegnabile',()=>{
  const html=readFileSync(new URL('../../manuale.html',import.meta.url),'utf8')
  const dati=preparaDati(JSON.parse(gunzipSync(Buffer.from(html.match(/<script id="dati"[^>]*>([^<]+)</)[1],'base64'))))
  classifica(dati)
  assert.equal(dati.argPerId.get('py.collezioni').figli.length,5)
  const gruppi=dati.argomenti.filter(a=>a.id.endsWith('.collezioni'))
  assert.ok(gruppi.length>=13)
  for(const a of gruppi){
    assert.ok(a.figli?.length>=2,a.id)
    if(a.cat==='py')continue
    const figli=a.figli.flatMap(id=>dati.argPerId.get(id).voci)
    assert.deepEqual(figli.sort(),[...a.voci].sort(),a.id)
  }
  for(const versione of ['3.13.17','3.15']){
    const js=readFileSync(new URL('../../moduli/py-'+versione+'.js',import.meta.url),'utf8')
    const [righe]=JSON.parse(gunzipSync(Buffer.from(js.split('"')[3],'base64')))
    const metodi=righe.filter(([nome,tipo])=>/^(list|tuple|set|frozenset|dict)\.[a-z]/.test(nome)&&tipo==='metodo')
    assert.ok(metodi.length>=49)
    for(const [nome] of metodi){
      const voce=dati.perId.get(esempioApi('py',nome))
      assert.ok(voce,nome)
      assert.equal(voce.st,'E',nome)
    }
  }
  const indice=creaIndice(dati)
  for(const [q,voce] of [['tuple.count','count'],['contare gli elementi in una tupla','len'],['cercare posizione in una tupla','index']]){
    assert.equal(cerca(indice,'py: '+q).voci[0].v.id,'py.tupla-'+voce)
  }
})
