// Costruzione end-to-end sulla fixture, con il lettore minimo: blob decodificato in Node (zlib)
// e apertura del manuale da file:// in Chromium (Playwright).
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it, before, after } from 'node:test'
import { pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { costruisci, inLinea, riempiModello } from '../costruisci.mjs'
import { daProvare, impronta, leggiContenuti } from '../schede.mjs'
import { fixture, quiTest } from './aiuto.mjs'

const contenuti = join(fixture, 'contenuti')
const registro = join(fixture, 'registro')
const lettore = join(quiTest, 'lettore-minimo')

// Esiti di prova: alcuni validi, uno scaduto, uno fallito.
async function scriviEsiti(cartella) {
  const dati = await leggiContenuti({ radice: contenuti, registro })
  const el = Object.fromEntries(dati.voci.flatMap(daProvare).map((e) => [e.chiave, e]))
  const valido = (chiave, stato, uscita) => ({ impronta: impronta(el[chiave], 'prova-1'), stato, uscita, strumento: 'prova', quando: '2026-12-05', adattatore: 'prova-1' })
  const per = {
    py: {
      'py.ordina-copia': valido('py.ordina-copia', 'eseguito', "['anna', 'Marco', 'Zoe']"),
      'py.leggi-file': valido('py.leggi-file', 'eseguito', 'diversa dal blocco scritto'),
      'py.scegli-caso': valido('py.scegli-caso', 'eseguito', 'IndexError: Cannot choose from an empty sequence'),
    },
    algoritmi: {
      'algoritmi.ricerca-binaria@js': valido('algoritmi.ricerca-binaria@js', 'eseguito', '2'),
      'algoritmi.ricerca-binaria@python': { ...valido('algoritmi.ricerca-binaria@python', 'eseguito', '2'), impronta: 'vecchia' },
    },
    ricette: { 'ricette.conta-contatti': { ...valido('ricette.conta-contatti', 'fallito', null), errore: 'uscita diversa' } },
  }
  mkdirSync(cartella, { recursive: true })
  for (const [cat, esiti] of Object.entries(per)) writeFileSync(join(cartella, `${cat}.json`), JSON.stringify(esiti, null, 2))
}

const decodifica = (html) => {
  const m = /<script id="dati" type="application\/octet-stream">([^<]*)<\/script>/.exec(html)
  assert.ok(m, 'manca il blob dei dati')
  return JSON.parse(gunzipSync(Buffer.from(m[1], 'base64')).toString('utf8'))
}

describe('costruzione end-to-end', () => {
  let cartella, r, blob
  const voce = (id) => blob.voci.find((v) => v.id === id)

  before(async () => {
    cartella = mkdtempSync(join(tmpdir(), 'prontuario-costruzione-'))
    await scriviEsiti(join(cartella, 'esiti'))
    r = await costruisci({ lettore, contenuti, registro, esiti: join(cartella, 'esiti'), uscita: join(cartella, 'manuale.html'), fileLicenze: join(cartella, 'LICENZE.md') })
    blob = r.html ? decodifica(readFileSync(join(cartella, 'manuale.html'), 'utf8')) : null
  })
  after(() => rmSync(cartella, { recursive: true, force: true }))

  it('costruisce senza errori e scrive manuale e licenze', () => {
    assert.deepEqual(r.problemi.filter((p) => p.livello === 'errore'), [])
    assert.ok(existsSync(join(cartella, 'manuale.html')))
    assert.match(readFileSync(join(cartella, 'LICENZE.md'), 'utf8'), /@fontsource-variable\/literata/)
    assert.deepEqual(r.conteggio, { fallito: 1, scaduto: 1, mancante: 0 })
  })

  it('blob: intestazione, conteggi, aree, cataloghi, argomenti', () => {
    assert.equal(blob.v, 1)
    assert.equal(blob.titolo, 'Prontuario Pratico')
    assert.match(blob.costruito, /^\d{4}-\d{2}-\d{2}$/)
    assert.deepEqual(blob.conteggi, { voci: 7, cataloghi: 3, argomenti: 3, eseguiti: 3, compilati: 0 })
    assert.deepEqual(blob.aree.map((a) => [a.id, a.cataloghi]), [['linguaggi', ['py']], ['algoritmi', ['algoritmi', 'ricette']]])
    const py = blob.cataloghi.find((c) => c.id === 'py')
    assert.deepEqual(py.fonti[0], { t: 'Documentazione ufficiale', u: 'https://docs.python.org/3/' })
    assert.equal(py.n, 5)
    assert.equal(py.sigla, 'Py')
    assert.deepEqual(py.argomenti, ['py.collezioni'])
    assert.deepEqual(blob.argomenti[0], { id: 'py.collezioni', cat: 'py', titolo: 'Liste di prova', intro: 'Voci che coprono tutta la grammatica del contratto.', voci: ['py.ordina-copia', 'py.blocco-markdown', 'py.leggi-file', 'py.scegli-caso', 'py.cancella-cartella'] })
  })

  it('blob: voce completa con HTML sicuro', () => {
    const v = voce('py.ordina-copia')
    assert.equal(v.cat, 'py')
    assert.equal(v.arg, 'py.collezioni')
    assert.equal(v.t, 'Ordinare una copia')
    assert.equal(v.s, 'sorted(iterabile, key=funzione, reverse=False)')
    assert.match(v.c, /<strong>nuova<\/strong>/)
    assert.match(v.c, /<code>sorted<\/code>/)
    assert.match(v.c, /<a href="https:\/\/docs\.python\.org\/3\/howto\/sorting\.html" target="_blank" rel="noopener noreferrer">guida<\/a>/)
    assert.match(v.c, /&lt;b&gt;questa&lt;\/b&gt;/)
    assert.doesNotMatch(v.c, /http:\/\/example/)
    assert.match(v.c, / pagina\.$/)
    assert.equal(v.n, 'Con <code>key=str.casefold</code> ignora maiuscole e minuscole. La lista originale non cambia.')
    assert.deepEqual(v.k, { l: 'python', t: "nomi = ['Zoe', 'anna', 'Marco']\nprint(sorted(nomi, key=str.casefold))" })
    assert.equal(v.u, "['anna', 'Marco', 'Zoe']")
    assert.equal(v.lv, 2)
    assert.equal(v.co, 'lista.ordina')
    assert.equal(v.q, 'sort ordine alfabetico ordinamento key lambda')
    assert.deepEqual(v.v, ['py.leggi-file', 'js.ordina-copia'])
    assert.equal(v.d, 'Python 3.8')
    assert.equal(v.st, 'E')
    assert.equal(v.tp, undefined)
    assert.equal(v.p, undefined)
  })

  it('blob: uscita scritta prima di quella registrata, prepara, stati D', () => {
    assert.equal(voce('py.leggi-file').u, "['Anna', 'Marco']")
    assert.deepEqual(voce('py.leggi-file').p, [{ l: 'bash', t: "printf 'Anna\\nMarco\\n' > contatti.txt" }])
    assert.equal(voce('py.scegli-caso').u, 'IndexError: Cannot choose from an empty sequence')
    assert.equal(voce('py.scegli-caso').lv, 3)
    assert.equal(voce('py.blocco-markdown').st, 'D')
    assert.equal(voce('py.cancella-cartella').st, 'D')
    assert.equal(voce('py.blocco-markdown').k.t, "Esempio di blocco:\n```python\nprint('ciao')\n```")
  })

  it('blob: algoritmo e ricetta', () => {
    const a = voce('algoritmi.ricerca-binaria')
    assert.equal(a.tp, 'a')
    assert.equal(a.tm, 'O(log n)')
    assert.equal(a.sp, 'O(1)')
    assert.equal(a.pa[1], 'Se è quello cercato, hai <strong>finito</strong>.')
    assert.deepEqual(a.va.map((x) => [x.l, x.u]), [['js', '2'], ['python', '2']])
    assert.equal(a.st, 'D') // la variante python è scaduta
    assert.equal(a.k, undefined)
    const ric = voce('ricette.conta-contatti')
    assert.equal(ric.tp, 'r')
    assert.equal(ric.ps.length, 3)
    assert.deepEqual(ric.ps[0].k, { l: 'js', t: "const righe = readFileSync('contatti.csv', 'utf8').trim().split('\\n')" })
    assert.equal(ric.ps[0].c, '<code>readFileSync</code> restituisce tutto il testo; lo dividi in righe.')
    assert.equal(ric.ps[2].k, undefined)
    assert.equal(ric.cm.l, 'js')
    assert.equal(ric.u, '{ Famiglia: 2, Lavoro: 1 }')
    assert.equal(ric.st, 'D') // fallita
  })

  it('blob: concetti usati, domini, sinonimi, linguaggi', () => {
    assert.deepEqual(blob.concetti, {
      'lista.ordina': { t: 'Ordinare una lista', d: 'lista' },
      'file.leggi-tutto': { t: 'Leggere un file intero', d: 'file' },
      'ricerca.binaria': { t: 'Ricerca binaria', d: 'ricerca' },
    })
    assert.deepEqual(blob.domini, { lista: 'Liste', file: 'File', ricerca: 'Ricerca' })
    assert.equal(blob.sinonimi.length, 2)
    assert.equal(blob.linguaggi.python.nome, 'Python')
  })

  it('HTML: segnaposto riempiti, script e stile protetti', () => {
    const html = r.html
    assert.doesNotMatch(html, /\{\{[A-Z]+\}\}/)
    assert.equal((html.match(/<\/script>/gi) ?? []).length, 2)
    assert.equal((html.match(/<\/style>/gi) ?? []).length, 1)
    assert.equal((html.match(/@font-face/g) ?? []).length, 4)
    assert.match(html, /<title>Prontuario Pratico<\/title>/)
    assert.doesNotMatch(html.slice(html.indexOf('<script>')), /<!--/)
  })

  it('markdown in linea: solo code, strong, em e link https', () => {
    assert.equal(inLinea('a <img src=x onerror=alert(1)> b'), 'a &lt;img src=x onerror=alert(1)&gt; b')
    assert.equal(inLinea('*corsivo* e ~~barrato~~ e ![img](https://x/y.png)'), '<em>corsivo</em> e barrato e img')
    assert.equal(inLinea('[js](javascript:alert(1))'), 'js')
    assert.equal(inLinea('`<b>` & "x"'), '<code>&lt;b&gt;</code> &amp; &quot;x&quot;')
  })

  it('modello: DATI e SCRIPT anche senza il tag intorno', () => {
    const { html, problemi } = riempiModello('<body>{{DATI}}{{STILE}}{{SCRIPT}}{{STRANO}}</body>', { titolo: 't', icona: '', stile: 'p{}', dati: 'QUJD', script: 'x("</script>")' })
    assert.match(html, /<script id="dati" type="application\/octet-stream">QUJD<\/script>/)
    assert.match(html, /<style>p\{\}<\/style>/)
    assert.match(html, /<script>x\("<\\\/script>"\)<\/script>/)
    assert.deepEqual(problemi, ['Segnaposto sconosciuto nel modello: {{STRANO}}'])
  })

  it('con --severo gli esiti scaduti e falliti fermano la costruzione', async () => {
    const s = await costruisci({ lettore, contenuti, registro, esiti: join(cartella, 'esiti'), severo: true, scrivi: false })
    const errori = s.problemi.filter((p) => p.livello === 'errore')
    assert.deepEqual(errori.map((p) => p.id).sort(), ['algoritmi.ricerca-binaria@python', 'ricette.conta-contatti'])
    assert.equal(s.html, undefined)
  })

  it('si apre da file:// in Chromium e mostra il numero giusto di voci', async (t) => {
    const { chromium } = await import('playwright')
    if (!process.env.PP_BROWSER && !existsSync(chromium.executablePath())) return t.skip('Chromium di Playwright non installato')
    const browser = await chromium.launch(process.env.PP_BROWSER ? {channel:process.env.PP_BROWSER} : {})
    try {
      const pagina = await browser.newPage()
      const errori = []
      pagina.on('console', (m) => { if (m.type() === 'error') errori.push(m.text()) })
      pagina.on('pageerror', (e) => errori.push(e.message))
      await pagina.goto(pathToFileURL(join(cartella, 'manuale.html')).href)
      await pagina.waitForSelector('body[data-pronto="1"]', { timeout: 10000 })
      assert.equal(await pagina.getAttribute('body', 'data-voci'), '7')
      assert.equal(await pagina.textContent('#stato'), '7 voci')
      assert.equal(await pagina.locator('#elenco li').count(), 7)
      assert.equal(await pagina.locator('li[data-id="py.ordina-copia"] b').count(), 0)
      assert.equal(await pagina.locator('li[data-id="py.ordina-copia"] a[href^="https://"]').count(), 1)
      const caricati = await pagina.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family) })
      assert.ok(caricati.some((f) => f.includes('Literata')), `caratteri caricati: ${caricati}`)
      assert.deepEqual(errori, [])
    } finally {
      await browser.close()
    }
  })
})
