// Domande realistiche sui dati di prova (lettore/prova/esempio.json): per ognuna la voce
// che deve uscire per prima. `atteso` può essere un id, una lista di id accettabili o
// { co } (qualsiasi voce di quel concetto). `vicine: true` se va bene il ripiego.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cerca, creaIndice } from '../ricerca.js'
import { preparaDati } from '../dati.js'

const dati = preparaDati(JSON.parse(readFileSync(new URL('../prova/esempio.json', import.meta.url), 'utf8')))
const indice = creaIndice(dati).tutto()

const DOMANDE = [
  ['togliere i doppioni da una lista python', 'py.doppioni'],
  ['leggere file riga per riga', { co: 'file.leggi-righe' }],
  ['leggere un file riga per riga in python', 'py.leggi-righe'],
  ['come leggo un file riga per riga in rust', 'rust.leggi-righe'],
  ['join sinistro', 'sql.left-join'],
  ['LEFT JOIN', 'sql.left-join'],
  ['unire due tabelle', 'sql.inner-join'],
  ['git annullare ultimo commit', 'git.annulla-ultimo-commit'],
  ['git reset --soft', 'git.annulla-ultimo-commit'],
  ['annullare un commit già pubblicato', 'git.revert'],
  ['py: ordinare', ['py.ordina-copia', 'py.ordina-sul-posto']],
  ['rust: vec', 'rust.vec'],
  ['std::vector<int>', 'cpp.vector'],
  ['?.', 'js.optional'],
  ['=>', 'js.funzione-freccia'],
  ['SELECT *', 'sql.select-tutto'],
  ['dizionario python', 'py.dizionario'],
  ['hashmap rust', 'rust.hashmap'],
  ['convertire stringa in numero java', 'java.numero'],
  ['ciclo for c#', 'cs.for'],
  ['maiuscolo go', 'go.maiuscolo'],
  ['dividere una stringa javascript', 'js.dividi'],
  ['contare per gruppo sql', 'sql.group-by'],
  ['eliminare righe sql', 'sql.delete'],
  ['creare un ramo git', 'git.branch'],
  ['scartare le modifiche a un file git', 'git.ripristina-file'],
  ['mettere da parte le modifiche', 'git.stash'],
  ['centrare un div', ['css.centra-flex', 'css.centra-grid']],
  ['ricerca binaria', 'algoritmi.ricerca-binaria'],
  ['binary search', 'algoritmi.ricerca-binaria'],
  ['ordinamento per inserzione', 'algoritmi.insertion'],
  ['leggere csv e contare per gruppo', 'ricette.rubrica-csv'],
  ['queryselector', 'dom.query-selector'],
  ['salvare un dato nel browser', 'dom.local-storage'],
  ['aspettare più promesse insieme', 'js.promise-all'],
  ['valore predefinito se manca la chiave', 'py.get-predefinito'],
  ['numero casuale', 'js.casuale'],
  ['arrotondare python', 'py.arrotonda'],
  ['togliere gli spazi da una stringa', ['py.togli-spazi', 'js.togli-spazi']],
  ['sostituire testo', ['py.sostituisci', 'js.sostituisci']],
  ['data e ora attuali c#', 'cs.oggi'],
  ['gestire errore rust', 'rust.result'],
  ['eccezione java', 'java.try'],
  ['cercare un testo nei file', 'bash.cerca-testo'],
  ['trovare file per nome powershell', 'ps.trova-file'],
  ['contare le righe di un file', 'bash.conta-righe'],
  ['usestate', 'react.usestate'],
  ['"riga per riga"', { co: 'file.leggi-righe' }],
  ['duplicati', ['py.doppioni', 'js.doppioni', 'cs.doppioni', 'java.doppioni', 'rust.doppioni', 'cpp.doppioni', 'sql.distinct']],
  ['filtrare un array', 'js.filtra'],
  ['reduce somma', 'js.reduce'],
  ['sorted python', 'py.ordina-copia'],
  ['controllare email regex', 'regex.email'],
  ['griglia colonne uguali', 'css.griglia-colonne'],
  ['variabile css', 'css.variabili'],
  ['lista in yaml', 'formati.yaml-lista'],
  ['ordinare un vettore c++', 'cpp.ordina'],
  ['f-string', 'py.fstring'],
  ['scrivere un file go', [], { vicine: true }],
  ['leggere tutto il file node', 'node.leggi-tutto'],
  ['raggruppare per chiave', 'js.raggruppa'],
  ['ultimo commit sbagliato', ['git.annulla-ultimo-commit', 'git.modifica-ultimo']],
  ['finestra electron', 'electron.finestra'],
  ['valori mancanti null sql', 'sql.is-null'],
]

test(`${DOMANDE.length} domande realistiche trovano la voce giusta per prima`, () => {
  const errori = []
  for (const [q, atteso, opz = {}] of DOMANDE) {
    const r = cerca(indice, q)
    const primo = r.voci[0]?.v
    if (opz.vicine) { if (!r.vicine && !r.voci.length) errori.push(`«${q}»: nessun risultato`); continue }
    const ok = !primo ? false
      : typeof atteso === 'string' ? primo.id === atteso
        : Array.isArray(atteso) ? atteso.includes(primo.id)
          : primo.co === atteso.co
    if (!ok || r.vicine) errori.push(`«${q}»: primo ${primo?.id ?? 'nessuno'}${r.vicine ? ' (vicine)' : ''}, atteso ${JSON.stringify(atteso)} — poi ${r.voci.slice(1, 4).map((x) => x.v.id).join(', ')}`)
  }
  assert.deepEqual(errori, [])
})

test('un refuso porta a «Forse cercavi…»', () => {
  assert.equal(cerca(indice, 'qureySelector').suggerimento, 'queryselector')
  assert.match(cerca(indice, 'ordinre lista').suggerimento ?? '', /ordinare lista/)
  assert.equal(cerca(indice, 'py: dizonario').suggerimento, 'py: dizionario')
  assert.equal(cerca(indice, 'py: dizionaro').voci[0]?.v.id, 'py.dizionario', 'un refuso in fondo alla parola si trova già con la radice')
})

test('le ricerche sono veloci anche su 8.000 voci', () => {
  const grande = { ...dati, voci: [], argomenti: [...dati.argomenti] }
  for (let k = 0; k < 44; k++) for (const v of dati.voci) grande.voci.push({ ...v, id: `${v.id}-${k}` })
  const ix = creaIndice(grande)
  let t = performance.now()
  ix.tutto()
  const preparazione = performance.now() - t
  const tempi = []
  for (const q of ['leggere file riga per riga', 'join sinistro', 'std::vector<int>', 'git annullare ultimo commit', 'zzz yyy', 'py: ordinare']) {
    t = performance.now()
    cerca(ix, q)
    tempi.push(performance.now() - t)
  }
  const peggiore = Math.max(...tempi)
  console.log(`  ${grande.voci.length} voci: indice ${preparazione.toFixed(0)} ms, ricerca peggiore ${peggiore.toFixed(1)} ms, media ${(tempi.reduce((a, b) => a + b) / tempi.length).toFixed(1)} ms`)
  assert.ok(peggiore < 250, `ricerca troppo lenta: ${peggiore.toFixed(0)} ms`)
})
