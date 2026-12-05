// Motore di ricerca: i casi dei vecchi test di Prontuario-Linguaggi (seconda-core e
// revisione-terza) riscritti per il motore nuovo, più quelli propri del Prontuario Pratico.
//   node --test lettore/test/
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analizza, cerca, corrisponde, creaIndice, creaSinonimi, distanza, intervalli, normale, radice, suggerisci, SIMILI } from '../ricerca.js'

// Un indice minimo fatto a mano: ogni voce con i campi del blob.
const voce = (id, t, altro = {}) => ({ id, cat: id.split('.')[0], arg: `${id.split('.')[0]}.a`, t, lv: 1, ...altro })
function indiceDi(voci, extra = {}) {
  const cats = [...new Set(voci.map((v) => v.cat))]
  return creaIndice({
    cataloghi: cats.map((id) => ({ id, titolo: extra.titoli?.[id] ?? id, sigla: id })),
    argomenti: cats.map((id) => ({ id: `${id}.a`, cat: id, titolo: 'Argomento', voci: voci.filter((v) => v.cat === id).map((v) => v.id) })),
    voci, sinonimi: extra.sinonimi ?? [],
  }).tutto()
}
const ids = (r) => r.voci.map((x) => x.v.id)

test('normale: accenti, maiuscole e apostrofi tipografici', () => {
  assert.equal(normale('Città E Proprietà'), 'citta e proprieta')
  assert.equal(normale('l’ultimo'), "l'ultimo")
  assert.equal(normale('Città'), 'citta')
})

test('radici italiane: «ordinare», «ordina», «ordinamento» si incontrano', () => {
  assert.equal(radice('ordinare'), 'ordin')
  assert.equal(radice('ordinata'), 'ordin')
  assert.equal(radice('ordinamento'), 'ordin')
  assert.equal(radice('duplicati'), 'duplic')
  assert.equal(radice('testo'), 'testo') // non diventa «test»
  assert.equal(radice('file'), 'file')
  assert.equal(radice('creazione'), 'creazion') // radice troppo corta: si tiene di più
})

test('la ricerca richiede tutte le parole ma accetta accenti e sinonimi', () => {
  const ix = indiceDi([
    voce('py.compila', 'Python: compilazione e build'),
    voce('java.compila', 'Java: compilazione'),
    voce('x.citta', 'Città e proprietà'),
    voce('py.debug', 'Usare breakpoint e pdb', { q: 'debug debugger' }),
  ], { titoli: { py: 'Python', java: 'Java' } })
  assert.deepEqual(ids(cerca(ix, 'PYTHON compilare')), ['py.compila'])
  assert.deepEqual(ids(cerca(ix, 'citta proprieta')), ['x.citta'])
  assert.deepEqual(ids(cerca(ix, 'debug')), ['py.debug'])
  assert.ok(!ids(cerca(ix, 'java compilare debug')).includes('java.compila') || cerca(ix, 'java compilare debug').vicine)
})

test('frasi esatte tra virgolette dritte, tipografiche e caporali', () => {
  const ix = indiceDi([voce('a.uno', 'Controlla una stringa vuota'), voce('a.due', 'Stringa valida oppure vuota')])
  for (const q of ['"stringa vuota"', '“stringa vuota”', '«stringa vuota»']) assert.deepEqual(ids(cerca(ix, q)), ['a.uno'], q)
  assert.deepEqual(ids(cerca(ix, '"stringa vu')), ['a.uno'], 'virgolette non chiuse mentre si scrive')
})

test('il codice con la punteggiatura resta letterale', () => {
  const ix = indiceDi([
    voce('cpp.vettore', 'Creare un vettore', { s: 'std::vector<int> v{1, 2}' }),
    voce('cpp.double', 'Vettore di decimali', { s: 'std::vector<double>' }),
    voce('x.lingue', 'Differenze fra C++ e C#'),
    voce('js.opt', 'Proprietà facoltativa', { s: 'oggetto?.proprieta' }),
    voce('js.punto', 'Leggere una proprietà', { s: 'oggetto.proprieta' }),
  ])
  assert.deepEqual(ids(cerca(ix, 'std::vector<int>')), ['cpp.vettore'])
  assert.deepEqual(ids(cerca(ix, 'C++ C#')), ['x.lingue'])
  assert.deepEqual(ids(cerca(ix, '?.')), ['js.opt'])
  const a = analizza('std::vector<int>')
  assert.equal(a.cat, null, 'i doppi due punti non sono un prefisso di catalogo')
  assert.equal(a.gruppi[0].tipo, 'codice')
})

test('un nome nel titolo prevale su un esempio o un riferimento nel codice', () => {
  const ix = indiceDi([
    voce('js.altro', 'source-map'),
    voce('js.import', 'import', { k: { l: 'js', t: 'new Map()' } }),
    voce('js.map', 'Map'),
  ])
  assert.deepEqual(ids(cerca(ix, 'Map')).slice(0, 1), ['js.map'])
  assert.ok(ids(cerca(ix, 'Map')).includes('js.import'), 'anche il codice conta, ma meno')
})

test('i suggerimenti correggono i refusi ma non la sintassi', () => {
  assert.equal(suggerisci('qureySelector', ['queryselector', 'queryselectorall'])[0], 'queryselector')
  assert.equal(suggerisci('std::vactor', ['std::vector']).length, 0)
  assert.equal(suggerisci('ordinre', new Map([['ordinare', 5], ['ordine', 2]]))[0], 'ordinare')
  assert.equal(distanza('qurey', 'query'), 1, 'lo scambio di due lettere vicine costa 1')
  const ix = indiceDi([voce('dom.qs', 'Trovare un elemento', { s: 'document.querySelector(selettore)' })])
  const r = cerca(ix, 'qureySelector')
  assert.equal(r.voci.length, 0)
  assert.equal(r.suggerimento, 'queryselector')
})

test('evidenziare conserva gli intervalli con emoji, accenti composti e separati', () => {
  const t = (testo, q) => intervalli(testo, analizza(q).termini)
  assert.deepEqual(t('🙂 Città', 'citta'), [[3, 8]])
  assert.deepEqual(t('Città', 'citta'), [[0, 6]])
  assert.deepEqual(t('compilazione', 'compilare'), [[0, 12]], 'la parola si evidenzia tutta')
  assert.deepEqual(t('array', 'a'), [], 'una lettera sola non si evidenzia')
  assert.deepEqual(t('a?.b e a.b', '?.'), [[1, 3]])
})

test('le domande lunghe o strane non rompono niente', () => {
  const a = analizza(`${'a'.repeat(1000)} py`)
  assert.ok(a.testo.length <= 300)
  const ix = indiceDi([voce('a.uno', 'Uno')])
  assert.deepEqual(cerca(ix, '').voci, [])
  assert.deepEqual(cerca(ix, '   ').voci, [])
  assert.doesNotThrow(() => cerca(ix, '((( [[[ *** \\ $ ^'))
})

test('prefisso di catalogo: «py: ordinare», «rust: vec», «c#: for»', () => {
  const ix = indiceDi([
    voce('py.ordina', 'Ordinare una lista'), voce('js.ordina', 'Ordinare un array'),
    voce('rust.vec', 'Creare un vettore', { s: 'vec![a, b]' }), voce('cs.for', 'Ciclo for', { s: 'for (int i = 0; …)' }),
    voce('js.for', 'Ciclo for'),
  ], { titoli: { py: 'Python', js: 'JavaScript', rust: 'Rust', cs: 'C#' } })
  assert.deepEqual(ids(cerca(ix, 'py: ordinare')), ['py.ordina'])
  assert.deepEqual(ids(cerca(ix, 'python: ordinare')), ['py.ordina'], 'anche il nome per esteso')
  assert.deepEqual(ids(cerca(ix, 'rust: vec')), ['rust.vec'])
  assert.deepEqual(ids(cerca(ix, 'c#: for')), ['cs.for'])
  assert.equal(cerca(ix, 'py: ordinare').cat, 'py')
  assert.equal(analizza('nessuno: ordinare', ix).cat, null, 'un prefisso sconosciuto resta testo')
})

test('parole vuote italiane, elisioni e punteggiatura finale', () => {
  const a = analizza('come si fa a leggere dall’elenco, l’ultimo?')
  assert.deepEqual(a.gruppi.map((g) => g.orig), ['leggere', 'elenco', 'ultimo'])
  assert.deepEqual(analizza('come').gruppi.map((g) => g.orig), ['come'], 'se restano solo parole vuote, si usano quelle')
})

test('sinonimi del registro e quelli interni', () => {
  const sin = creaSinonimi(SIMILI, [['ciclo', 'loop', 'iterare']])
  assert.ok(sin.get(radice('loop')).has(radice('ciclo')))
  assert.ok(sin.get(radice('doppioni')).has(radice('duplicati')))
  const ix = indiceDi([voce('a.dup', 'Togliere i duplicati'), voce('a.altro', 'Altro')])
  assert.deepEqual(ids(cerca(ix, 'eliminare doppioni')), ['a.dup'])
})

test('voci più vicine quando nessuna voce contiene tutte le parole', () => {
  const ix = indiceDi([voce('a.uno', 'Leggere un file'), voce('a.due', 'Scrivere un file'), voce('a.tre', 'Ordinare')])
  const r = cerca(ix, 'leggere file zanzibar')
  assert.equal(r.vicine, true)
  assert.deepEqual(ids(r).slice(0, 1), ['a.uno'])
})

test('filtri: area, catalogo, livello, solo una raccolta', () => {
  const ix = indiceDi([voce('py.a', 'Ordinare', { lv: 1 }), voce('py.b', 'Ordinare sul posto', { lv: 2 }), voce('js.c', 'Ordinare un array', { lv: 1 })])
  const aree = new Map([['linguaggi', { cataloghi: ['py'] }]])
  assert.deepEqual(ids(cerca(ix, 'ordinare', { area: 'linguaggi', aree })).sort(), ['py.a', 'py.b'])
  assert.deepEqual(ids(cerca(ix, 'ordinare', { cat: 'js' })), ['js.c'])
  assert.deepEqual(ids(cerca(ix, 'ordinare', { lv: '2' })), ['py.b'])
  assert.deepEqual(ids(cerca(ix, 'ordinare', { solo: new Set(['js.c']) })), ['js.c'])
})

test('indice a pezzi: prima che sia pronto la ricerca dà lo stesso risultato', () => {
  const voci = Array.from({ length: 900 }, (_, i) => voce(`a.v${i}`, i % 3 ? `Voce numero ${i}` : `Ordinare ${i}`))
  const dati = { cataloghi: [{ id: 'a', titolo: 'A', sigla: 'A' }], argomenti: [{ id: 'a.a', cat: 'a', titolo: 'A', voci: voci.map((v) => v.id) }], voci }
  const crudo = creaIndice(dati)
  assert.equal(crudo.pronto, false)
  const prima = ids(cerca(crudo, 'ordinare'))
  let giri = 0
  while (!crudo.avanza(250)) giri++
  assert.equal(giri, 3)
  assert.equal(crudo.pronto, true)
  assert.deepEqual(ids(cerca(crudo, 'ordinare')), prima)
  assert.ok(crudo.vocabolario.get('ordinare') === 300)
})

test('corrisponde: per la tavolozza (titoli di argomenti e cataloghi)', () => {
  assert.ok(corrisponde(normale('Collezioni: liste, tuple e insiemi Python'), analizza('liste python')))
  assert.ok(!corrisponde(normale('Testi Python'), analizza('liste python')))
})
