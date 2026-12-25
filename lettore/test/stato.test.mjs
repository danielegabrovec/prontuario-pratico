// Instradamento con l’hash, memoria del browser e raccolte.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { conRecente, conRicerca, creaMemoria, hashDi, leggiFiltri, leggiRotta } from '../stato.js'
import * as R from '../raccolte.js'

test('ogni vista va e torna dall’hash senza perdere niente', () => {
  const rotte = [
    { vista: 'home' }, { vista: 'area', id: 'linguaggi' }, { vista: 'catalogo', id: 'py' }, { vista: 'argomento', id: 'py.collezioni' },
    { vista: 'voce', id: 'py.ordina-copia' }, { vista: 'cerca', testo: 'std::vector<int> & città «x»', filtri: { area: 'linguaggi', cat: 'cpp', lv: '12', racc: 'preferiti' } },
    { vista: 'cerca', testo: '', filtri: {} }, { vista: 'confronta', chiave: '' }, { vista: 'confronta', chiave: 'testo' }, { vista: 'confronta', chiave: 'testo.dividi' },
    { vista: 'raccolte' }, { vista: 'raccolta', id: 'esame-di-giugno' }, { vista: 'recenti' },
  ]
  for (const r of rotte) {
    const h = hashDi(r)
    assert.ok(!/[<>\s]/.test(h), `hash pulito: ${h}`)
    const indietro = leggiRotta(h)
    if (r.vista === 'confronta') assert.deepEqual(indietro, { vista: 'confronta', chiave: r.chiave })
    else assert.deepEqual(indietro, r, h)
  }
})

test('hash strani, troppo lunghi o rotti non fanno danni', () => {
  assert.deepEqual(leggiRotta(''), { vista: 'home' })
  assert.deepEqual(leggiRotta('#'), { vista: 'home' })
  assert.deepEqual(leggiRotta('#/'), { vista: 'home' })
  assert.equal(leggiRotta('#boh/qualcosa').vista, 'ignota')
  assert.equal(leggiRotta('#v/').vista, 'ignota')
  assert.equal(leggiRotta('#cerca/%E0%A4%A').testo, '%E0%A4%A', 'percent-encoding rotto: resta com’è')
  assert.equal(leggiRotta(`#cerca/${'a'.repeat(1000)}`).testo.length, 300)
  assert.deepEqual(leggiFiltri('lv=9x1&area=<img>&cat=py&racc=a b'), { cat: 'py', lv: '1' })
  assert.deepEqual(leggiFiltri('lv=123'), {}, 'tutti i livelli = nessun filtro')
})

test('memoria: prefisso, valori rovinati e archivio che non funziona', () => {
  const dati = new Map()
  const finto = { getItem: (k) => dati.get(k) ?? null, setItem: (k, v) => dati.set(k, v), removeItem: (k) => dati.delete(k) }
  const m = creaMemoria(finto)
  m.scrivi('tema', 'scuro')
  assert.equal(dati.get('prontuario-pratico:v1:tema'), '"scuro"')
  assert.equal(m.leggi('tema'), 'scuro')
  dati.set('prontuario-pratico:v1:rotto', '{non json')
  assert.equal(m.leggi('rotto', 'ok'), 'ok')
  const rotto = { getItem() { throw new Error('vietato') }, setItem() { throw new Error('pieno') }, removeItem() {} }
  const m2 = creaMemoria(rotto)
  m2.scrivi('x', 1)
  assert.equal(m2.leggi('x', 0), 1, 'l’ultima modifica resta disponibile in memoria')
  assert.equal(m2.temporanea(), true)
  assert.equal(m2.leggi('mai-scritto', 0), 0)
  const m3 = creaMemoria(null)
  m3.scrivi('y', [1])
  assert.deepEqual(m3.leggi('y'), [1], 'senza archivio si tiene tutto in memoria')
})

test('recenti e ricerche: senza doppioni, la più recente in cima', () => {
  assert.deepEqual(conRecente(['b', 'a'], 'a'), ['a', 'b'])
  assert.equal(conRecente(Array.from({ length: 60 }, (_, i) => `v${i}`), 'nuova').length, 50)
  assert.deepEqual(conRecente('rotto', 'a'), ['a'])
  let r = []
  for (const t of ['o', 'or', 'ord', 'ordin', 'ordinare']) r = conRicerca(r, t)
  assert.deepEqual(r, ['ordinare'], 'chi scrive lascia solo l’ultima')
  r = conRicerca(r, 'join sinistro')
  r = conRicerca(r, 'ORDINARE')
  assert.deepEqual(r, ['ORDINARE', 'join sinistro'])
})

test('raccolte: dati rovinati o vecchi diventano uno stato valido con i Preferiti in cima', () => {
  assert.deepEqual(R.normalizza(null), R.vuoto())
  assert.deepEqual(R.normalizza('{rotto'), R.vuoto())
  assert.deepEqual(R.normalizza(['py.a', 'py.a', 3, null, 'js.b']).raccolte[0].voci, ['py.a', 'js.b'], 'un vecchio elenco di preferiti')
  const s = R.normalizza({ raccolte: [{ id: 'x', nome: '  Esame  ', voci: ['py.a'] }, { id: 'preferiti', nome: 'Altro', voci: ['js.b'] }, { nome: '' }, { id: 'x', nome: 'Doppione', voci: [] }] })
  assert.deepEqual(s.raccolte.map((r) => [r.id, r.nome, r.voci]), [['preferiti', 'Preferiti', ['js.b']], ['x', 'Esame', ['py.a']], ['doppione', 'Doppione', []]])
})

test('raccolte: creare, aggiungere, togliere, rinominare, eliminare', () => {
  let s = R.vuoto()
  let x = R.crea(s, 'Esame di giugno')
  s = x.stato
  assert.equal(x.id, 'esame-di-giugno')
  assert.equal(R.crea(s, 'esame di GIUGNO').id, 'esame-di-giugno', 'stesso nome: stessa raccolta')
  s = R.alterna(s, 'esame-di-giugno', 'py.a').stato
  s = R.alterna(s, 'esame-di-giugno', 'py.b').stato
  const t = R.alterna(s, 'esame-di-giugno', 'py.a')
  assert.equal(t.presente, false)
  s = t.stato
  assert.deepEqual(R.trova(s, 'esame-di-giugno').voci, ['py.b'])
  assert.equal(R.alterna(s, 'esame-di-giugno', 'py.b', true).stato.raccolte[1].voci.length, 1, 'aggiungere due volte non duplica')
  s = R.rinomina(s, 'esame-di-giugno', 'Ripasso')
  assert.equal(R.trova(s, 'esame-di-giugno').nome, 'Ripasso')
  assert.equal(R.rinomina(s, 'preferiti', 'Nuovo').raccolte[0].nome, 'Preferiti', 'i Preferiti non si rinominano')
  s = R.alterna(s, 'preferiti', 'js.c').stato
  assert.deepEqual(R.doveSta(s, 'js.c'), ['preferiti'])
  assert.equal(R.elimina(s, 'preferiti').raccolte[0].voci.length, 0, 'eliminare i Preferiti li svuota')
  assert.equal(R.elimina(s, 'esame-di-giugno').raccolte.length, 1)
})

test('raccolte: esportare e importare unendo', () => {
  let a = R.vuoto()
  a = R.alterna(a, 'preferiti', 'py.a').stato
  a = R.crea(a, 'Esame').stato
  a = R.alterna(a, 'esame', 'sql.join').stato
  const file = R.esporta(a, null, new Date('2026-12-05T10:00:00Z'))
  const letto = R.leggiFile(file)
  assert.equal(JSON.parse(file).formato, R.FORMATO)
  assert.equal(JSON.parse(file).esportato, '2026-12-05')
  let b = R.vuoto()
  b = R.alterna(b, 'preferiti', 'js.b').stato
  b = R.crea(b, 'esame').stato
  b = R.alterna(b, 'esame', 'git.reset').stato
  const u = R.unisci(b, letto)
  assert.deepEqual(R.trova(u.stato, 'preferiti').voci, ['js.b', 'py.a'])
  assert.deepEqual(R.trova(u.stato, 'esame').voci, ['git.reset', 'sql.join'])
  assert.equal(u.nuove, 0)
  assert.equal(u.vociAggiunte, 2)
  const v = R.unisci(R.vuoto(), letto)
  assert.equal(v.nuove, 1)
  assert.deepEqual(R.unisci(u.stato, letto).vociAggiunte, 0, 'importare due volte non cambia niente')
  assert.throws(() => R.leggiFile('non json'), /JSON valido/)
  assert.throws(() => R.leggiFile('{"formato":"altro","raccolte":[]}'), /Prontuario Pratico/)
  assert.equal(R.esporta(a, ['esame']).includes('py.a'), false, 'esportare una sola raccolta')
})
