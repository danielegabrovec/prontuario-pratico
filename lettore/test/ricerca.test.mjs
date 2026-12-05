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

// ---------- ondata 7: cataloghi per tema (PDF, Excel, XML…), strumenti, nomi di catalogo ----------
test('cataloghi per tema: «leggere file» preferisce i linguaggi, «pdf leggere file» il tema', () => {
  const ix = indiceDi([
    voce('go.leggi', 'Leggere un file intero'),
    voce('pdf.go-leggi', 'Leggere un file PDF', { k: { l: 'go', t: 'pdf.Open()' } }),
    voce('xml.go-leggi', 'Leggere un file XML in una struct', { k: { l: 'go', t: 'xml.Unmarshal()' } }),
  ])
  assert.equal(ids(cerca(ix, 'leggere un file'))[0], 'go.leggi')
  assert.equal(ids(cerca(ix, 'go leggere file'))[0], 'go.leggi', 'il linguaggio nominato non basta a far passare avanti il tema')
  assert.equal(ids(cerca(ix, 'leggere un file pdf'))[0], 'pdf.go-leggi')
  assert.equal(ids(cerca(ix, 'leggere file xml'))[0], 'xml.go-leggi')
  assert.equal(ids(cerca(ix, 'pdf: leggere'))[0], 'pdf.go-leggi', 'anche con il prefisso')
})

test('un titolo scritto per intero vince anche nei cataloghi per tema', () => {
  const ix = indiceDi([voce('py.aggiungi', 'Aggiungere righe in fondo a un file'), voce('excel.py-append', 'Aggiungere righe in fondo')])
  assert.equal(ids(cerca(ix, 'Aggiungere righe in fondo'))[0], 'excel.py-append')
})

test('gli strumenti nominati portano alle loro voci, non a quelle dei «sinonimi»', () => {
  const ix = creaIndice({
    cataloghi: [{ id: 'dbcodice', titolo: 'Database dal codice', sigla: 'DB' }, { id: 'py', titolo: 'Python', sigla: 'Py' }],
    argomenti: [
      { id: 'dbcodice.sa', cat: 'dbcodice', titolo: 'SQLAlchemy 2 Core', voci: ['dbcodice.sa-core-inserisci'] },
      { id: 'dbcodice.orm', cat: 'dbcodice', titolo: 'ORM per JavaScript e TypeScript', voci: ['dbcodice.orm-prisma-inserisci'] },
      { id: 'py.db', cat: 'py', titolo: 'Database', voci: ['py.inserisci-riga'] },
    ],
    voci: [voce('dbcodice.sa-core-inserisci', 'Inserire una riga', { cat: 'dbcodice', arg: 'dbcodice.sa' }),
      voce('dbcodice.orm-prisma-inserisci', 'Inserire una riga con Prisma', { cat: 'dbcodice', arg: 'dbcodice.orm' }),
      voce('py.inserisci-riga', 'Inserire una riga in una tabella', { cat: 'py', arg: 'py.db' })],
    sinonimi: [['orm', 'prisma', 'sqlalchemy']],
  }).tutto()
  assert.deepEqual(ids(cerca(ix, 'sqlalchemy inserire')), ['dbcodice.sa-core-inserisci'])
  assert.equal(ids(cerca(ix, 'inserire una riga python'))[0], 'py.inserisci-riga', 'senza nominare il tema vincono i linguaggi')
})

test('«dom», «pdf»: la domanda è solo il nome di un catalogo, le sue voci vengono per prime', () => {
  const ix = indiceDi([
    voce('ts.lib-dom', 'Attivare i tipi del DOM'), voce('xml.java-dom', 'Leggere un file XML con DOM'),
    voce('dom.query', 'Trovare il primo elemento'), voce('dom.crea', 'Creare un elemento'),
  ])
  const primi = ids(cerca(ix, 'dom')).slice(0, 2).sort()
  assert.deepEqual(primi, ['dom.crea', 'dom.query'])
  assert.equal(cerca(ix, 'dom: elemento').cat, 'dom')
})

test('un titolo identico alla domanda non diventa un prefisso («Node: validare…»)', () => {
  const ix = indiceDi([
    voce('node.sec', 'Controllare i dati ricevuti prima di usarli', { q: 'validare input api' }),
    voce('ricette.valida', 'Node: validare l’input di un’API'),
  ])
  assert.equal(ids(cerca(ix, 'Node: validare l’input di un’API'))[0], 'ricette.valida')
  assert.equal(cerca(ix, 'node: validare').cat, 'node', 'un prefisso vero resta un prefisso')
})

test('«differenza» non esclude le voci che spiegano i due termini', () => {
  const ix = indiceDi([voce('http.put', 'PUT: sostituire una risorsa', { n: 'per cambiare un solo campo usa patch' }), voce('http.altro', 'Altro')])
  assert.deepEqual(ids(cerca(ix, 'differenza put patch')), ['http.put'])
  assert.equal(cerca(ix, 'differenza put patch').vicine, false)
  assert.deepEqual(analizza('differenza').gruppi.map((g) => !!g.facoltativo), [false], 'da sola resta una parola cercata')
})

test('la voce «-base» di un argomento viene prima delle sue varianti', () => {
  const ix = creaIndice({
    cataloghi: [{ id: 'cpp', titolo: 'C++', sigla: 'C++' }],
    argomenti: [{ id: 'cpp.lambda', cat: 'cpp', titolo: 'Argomento', voci: ['cpp.lambda-generica', 'cpp.lambda-iife', 'cpp.lambda-base'] }],
    voci: [
      voce('cpp.lambda-generica', 'Scrivere una lambda generica con auto', { arg: 'cpp.lambda' }),
      voce('cpp.lambda-iife', 'Chiamare una lambda subito dopo averla scritta', { arg: 'cpp.lambda' }),
      voce('cpp.lambda-base', 'Scrivere una lambda, cioè una funzione senza nome', { arg: 'cpp.lambda' }),
    ],
  }).tutto()
  assert.equal(ids(cerca(ix, 'lambda c++'))[0], 'cpp.lambda-base')
  // «metadataBase» è il nome di una funzione, non la voce di partenza: «base» nel titolo conta come parola
  const iy = indiceDi([voce('next.metadata-base', 'Impostare il dominio con metadataBase'), voce('next.metadata-statico', 'Descrivere la pagina con metadata')])
  assert.equal(ids(cerca(iy, 'next metadata'))[0], 'next.metadata-statico')
})

test('nomi di più parole: «foglio di calcolo» è excel, «data frame» è dataframe', () => {
  assert.ok(analizza('leggere un foglio di calcolo').gruppi.some((g) => g.orig === 'excel'))
  assert.ok(analizza('creare una data frame vuota').gruppi.some((g) => g.orig === 'dataframe'))
  assert.ok(analizza('creare un codice qr').gruppi.some((g) => g.orig === 'qr'))
})
