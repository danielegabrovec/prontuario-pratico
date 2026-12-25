// Prova veloce della versione online: node strumenti/prova-online.mjs [indirizzo]
// Apre il sito in Chromium (Playwright), cerca, apre una voce, prova «Prova», conta gli errori.
import { aree as areePreviste } from '../registro/aree.mjs'
import { chromium } from 'playwright'

const url = process.argv[2] ?? 'https://prontuario-pratico.vercel.app/'
const browser = await chromium.launch(process.env.PP_BROWSER ? {channel:process.env.PP_BROWSER} : {})
const esiti = []
const ok = (cond, msg, extra = '') => { esiti.push(!!cond); console.log(`${cond ? '✔' : '✖'} ${msg}${extra ? ` — ${extra}` : ''}`) }
try {
  for (const [nome, opzioni] of [['computer', { viewport: { width: 1440, height: 900 } }], ['telefono', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await browser.newContext(opzioni)
    const P = await ctx.newPage()
    const errori = []
    P.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errori.push(m.text()) })
    P.on('pageerror', (e) => errori.push(e.message))
    const fuori = []
    P.on('request', (r) => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:') && r.url() !== 'about:srcdoc') fuori.push(r.url()) })
    const t0 = Date.now()
    const risposta = await P.goto(url, { waitUntil: 'load' })
    ok(risposta?.ok(), `${nome}: la pagina risponde`, `${risposta?.status()} ${risposta?.headers()['content-encoding'] ?? 'senza compressione'}`)
    await P.waitForSelector('.carta-area', { timeout: 15000 })
    ok(true, `${nome}: pagina iniziale disegnata`, `${Date.now() - t0} ms`)
    const aree = await P.$$eval('.carta-area', (a) => a.length)
    const attese = areePreviste.length
    ok(aree === attese, `${nome}: aree previste`, String(aree))
    await P.goto(`${url}#c/js`)
    const collegati = await P.waitForSelector('section.collegato', { timeout: 15000 }).then(() => P.$$eval('section.collegato .testa-collegato .t', (t) => t.map((x) => x.textContent))).catch(() => [])
    ok(collegati.includes('DOM e API del browser'), `${nome}: la pagina di JavaScript mostra anche il DOM`, collegati.join(', '))
    await P.goto(`${url}#cerca/${encodeURIComponent('togliere i doppioni da una lista python')}`)
    await P.waitForSelector('.vista-cerca .gruppo', { timeout: 15000 })
    const primo = await P.$eval('.vista-cerca .riga[data-id]', (r) => r.dataset.id).catch(() => '')
    ok(/py\./.test(primo), `${nome}: la ricerca trova la voce di Python per prima`, primo)
    await P.goto(`${url}#cerca/QPushButton.clicked?modo=api&cat=pyside`)
    const api = await P.waitForSelector('.firma summary', {timeout: 10000}).then(el=>el.textContent()).catch(()=>null)
    ok(api?.includes('QAbstractButton.clicked'), `${nome}: riferimento ereditato nel modulo PySide6`)
    await P.goto(`${url}#v/js.promise-all`)
    const dettaglio = await P.waitForSelector('.vista-voce', { timeout: 15000 }).then(() => true).catch(() => false)
    ok(dettaglio, `${nome}: il collegamento diretto apre la voce`)
    if (nome === 'computer') {
      const pulsante = await P.$('.vista-voce [data-fa="prova"]')
      if (pulsante) {
        await pulsante.click()
        const esito = await P.waitForSelector('.vista-voce .prova-uscita .esito', { timeout: 10000 }).then((e) => e.textContent()).catch(() => null)
        ok(esito && /Uguale/.test(esito), '«Prova» esegue l’esempio nella pagina e l’uscita coincide', (esito ?? 'nessun esito').trim().slice(0, 60))
      } else ok(false, 'computer: pulsante «Prova» trovato')
    }
    ok(errori.length === 0, `${nome}: nessun errore in console`, errori.slice(0, 3).join(' | '))
    ok(fuori.length === 0, `${nome}: nessuna richiesta verso altri siti`, fuori.slice(0, 3).join(' | '))
    await ctx.close()
  }
} finally {
  await browser.close()
}
const fatti = esiti.filter(Boolean).length
console.log(`\n${fatti}/${esiti.length} controlli superati`)
process.exit(fatti === esiti.length ? 0 : 1)
