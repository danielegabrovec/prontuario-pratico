// Collaudo del lettore con Playwright, sull’anteprima aperta da file:// (come farà chi legge).
// Prova: ricerca, tastiera, tabelle, dettaglio, Prova, raccolte (aggiungi/esporta/importa),
// confronta, collegamento diretto, tavolozza, tema scuro, densità, 360 e 1.440 px, stampa,
// contrasto AA; zero errori in console e zero richieste di rete. Salva le schermate.
//   node lettore/prova/anteprima.mjs && node lettore/prova/collaudo.mjs
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const qui = dirname(fileURLToPath(import.meta.url))
const libro = join(qui, '..', '..')
const radici = [join(libro, 'strumenti'), join(libro, '..', 'React Pratico', 'strumenti')]
let playwright
for (const r of radici) { try { playwright = createRequire(join(r, 'package.json'))('playwright'); break } catch { /* prossima */ } }
if (!playwright) throw new Error('Non trovo playwright')
const { chromium } = playwright

const URL_PICCOLA = pathToFileURL(join(qui, 'anteprima.html')).href
const URL_GRANDE = pathToFileURL(join(qui, 'anteprima-grande.html')).href
const SCHERMATE = join(qui, 'schermate')
rmSync(SCHERMATE, { recursive: true, force: true })
mkdirSync(SCHERMATE, { recursive: true })

const esiti = []
const ok = (cond, msg) => { esiti.push([!!cond, msg]); console.log(`${cond ? '✔' : '✖'} ${msg}`) }
const errori = []
const rete = []

const browser = await chromium.launch()
async function nuovoContesto(opz = {}) {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, colorScheme: 'light', ...opz })
  await c.route(/^(https?|wss?):/, (route) => { rete.push(route.request().url()); route.abort() })
  return c
}
function osserva(p, nome) {
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errori.push(`[${nome}] ${m.type()}: ${m.text()}`) })
  p.on('pageerror', (e) => errori.push(`[${nome}] pageerror: ${e.message}`))
  p.on('dialog', (d) => d.accept())
  return p
}
const foto = (p, nome, intera = false) => p.screenshot({ path: join(SCHERMATE, `${nome}.png`), fullPage: intera })
const vai = async (p, hash, attendi) => { await p.evaluate((h) => { location.hash = h }, hash); if (attendi) await p.waitForSelector(attendi) ; await p.waitForTimeout(120) }
// Quanto sporge la pagina oltre la finestra: lo scorrimento del documento e, per sicurezza, il
// bordo destro di ogni blocco che non sta dentro un riquadro che scorre da solo (il codice).
const sbordo = (p) => p.evaluate(() => {
  const larga = document.documentElement.clientWidth
  let peggio = document.documentElement.scrollWidth - larga
  for (const el of document.querySelectorAll('#principale *')) {
    if (el.closest('pre, .chips, .domini, .scegli-lingue') && !el.matches('pre')) continue
    if (el.closest('details:not([open])') && !el.closest('summary')) continue
    const r = el.getBoundingClientRect()
    if (r.width && r.right - larga > peggio) peggio = Math.round(r.right - larga)
  }
  return peggio
})

// ---------------------------------------------------------------- 1.440 px, tema chiaro
const ctx = await nuovoContesto()
const p = osserva(await ctx.newPage(), '1440')
await p.goto(URL_PICCOLA)
await p.waitForSelector('.home .carta-area')
await p.waitForFunction(() => window.__prontuario.tempi.indice)
const tempiPiccola = await p.evaluate(() => window.__prontuario.tempi)
ok(tempiPiccola.primoDisegno < 300, `primo disegno (186 voci): ${tempiPiccola.primoDisegno.toFixed(0)} ms`)
ok(await p.evaluate(() => getComputedStyle(document.querySelector('#cerca')).visibility === 'hidden'), 'sulla home la ricerca della barra si nasconde finché si vede quella grande')
await foto(p, '01-home-1440')
await foto(p, '01b-home-intera-1440', true)

// Ricerca dalla home con la tastiera
await p.keyboard.press('/')
ok(await p.evaluate(() => document.activeElement.id === 'q-grande'), '«/» mette il cursore nella ricerca grande')
await p.keyboard.type('togliere i doppioni da una lista python', { delay: 4 })
await p.waitForFunction(() => location.hash.startsWith('#cerca/') && document.querySelector('.gruppo tr.riga'))
await p.waitForTimeout(250)
ok(await p.evaluate(() => document.activeElement.id === 'q'), 'scrivendo nella home si passa alla barra senza perdere il cursore')
ok((await p.$eval('tr.riga', (r) => r.dataset.id)) === 'py.doppioni', 'prima voce per «togliere i doppioni da una lista python»: py.doppioni')
ok(await p.$('mark'), 'le parole cercate sono evidenziate')
await foto(p, '02-risultati-1440')
await p.keyboard.press('ArrowDown')
ok(await p.evaluate(() => document.activeElement.classList.contains('apri')), '↓ dalla ricerca va alla prima voce')
await p.keyboard.press('Enter')
await p.waitForSelector('tr.dettaglio:not([hidden]) .dentro-voce')
ok(true, 'Invio apre il dettaglio della voce')
await p.keyboard.press('s')
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('prontuario-pratico:v1:raccolte')).raccolte[0].voci.includes('py.doppioni')), 'il tasto «s» mette la voce nei preferiti')
ok((await p.$eval('#n-preferiti', (x) => x.textContent)) === '1', 'il contatore dei preferiti nella barra si aggiorna')
await p.waitForTimeout(400)
await foto(p, '03-risultati-dettaglio-1440')
await p.keyboard.press('Escape')
ok(await p.evaluate(() => document.querySelector('tr.riga + tr.dettaglio').hidden && document.activeElement.classList.contains('apri')), 'Esc chiude il dettaglio e lascia il fuoco sulla voce')
await p.keyboard.press('ArrowUp')
ok(await p.evaluate(() => document.activeElement.id === 'q'), '↑ dalla prima voce torna alla ricerca')

// Refuso, prefisso, codice letterale, filtri
await p.fill('#q', 'qureySelector')
await p.waitForSelector('.forse a')
ok((await p.$eval('.forse a', (a) => a.textContent)) === 'queryselector', '«Forse cercavi queryselector?»')
await foto(p, '04-forse-cercavi-1440')
await p.click('.forse a')
await p.waitForFunction(() => document.querySelector('tr.riga')?.dataset.id === 'dom.query-selector')
ok(true, 'il suggerimento porta alla voce giusta')
for (const [q, atteso] of [['py: ordinare', 'py.ordina-copia'], ['std::vector<int>', 'cpp.vector'], ['?.', 'js.optional'], ['join sinistro', 'sql.left-join'], ['git annullare ultimo commit', 'git.annulla-ultimo-commit']]) {
  await p.fill('#q', q)
  await p.waitForFunction((a) => document.querySelector('tr.riga')?.dataset.id === a, atteso, { timeout: 3000 }).catch(() => {})
  ok((await p.$eval('tr.riga', (r) => r.dataset.id).catch(() => null)) === atteso, `«${q}» → ${atteso}`)
}
await p.fill('#q', 'leggere file riga per riga')
await p.waitForTimeout(300)
const gruppi = await p.$$eval('.gruppo', (g) => g.length)
ok(gruppi >= 5, `risultati raggruppati per catalogo (${gruppi} gruppi)`)
await foto(p, '05-risultati-gruppi-1440')
await p.selectOption('select[data-chiave="area"]', 'linguaggi')
await p.waitForFunction(() => location.hash.includes('area=linguaggi'))
await p.waitForTimeout(150)
ok(!(await p.$('.gruppo[data-cat="node"]')), 'il filtro di area toglie i cataloghi di altre aree')
await p.click('[data-fa="livello-cerca"][data-lv="2"]')
await p.waitForFunction(() => location.hash.includes('lv=2'))
await p.waitForTimeout(150)
ok((await p.$$eval('tr.riga', (r) => r.length)) > 0, 'filtro di livello applicato')
await foto(p, '06-risultati-filtri-1440')

// Argomento: la tabella
await vai(p, '#a/py.collezioni', '.vista-argomento table.voci')
await foto(p, '07-argomento-1440')
await p.focus('tr.riga .apri')
await p.keyboard.press('ArrowDown')
ok((await p.evaluate(() => document.activeElement.closest('tr')?.dataset.id)) === 'py.ordina-sul-posto', '↓ passa da una voce alla successiva')
await p.click('tr.riga[data-id="py.ordina-copia"] td.c-cosa')
await p.waitForSelector('tr.riga[data-id="py.ordina-copia"] + tr.dettaglio:not([hidden]) figure.codice')
ok(true, 'un clic sulla riga apre il dettaglio')
await p.waitForTimeout(200)
await foto(p, '08-argomento-dettaglio-1440')
await p.fill('[data-fa="filtra-tabella"]', 'ordin')
await p.waitForTimeout(150)
const visibili = await p.$$eval('.vista-argomento tr.riga:not([hidden])', (r) => r.map((x) => x.dataset.id))
ok(visibili.length === 2 && visibili.includes('py.ordina-sul-posto'), `il filtro rapido tiene 2 voci su 9 (${visibili.join(', ')})`)
await p.fill('[data-fa="filtra-tabella"]', '')
await p.click('[data-fa="livello-tabella"][data-lv="2"]')
await p.waitForTimeout(100)
ok((await p.$$eval('.vista-argomento tr.riga:not([hidden])', (r) => r.length)) === 1, 'filtro di livello nella tabella')
await p.click('[data-fa="livello-tabella"][data-lv="2"]')
const sticky = await p.evaluate(() => { scrollTo(0, 700); const th = document.querySelector('table.voci thead th'); return Math.round(th.getBoundingClientRect().top) })
ok(sticky === 58, `l’intestazione della tabella resta sotto la barra (${sticky}px)`)
await foto(p, '09-argomento-scorrimento-1440')
await p.evaluate(() => scrollTo(0, 0))

// Catalogo e area
await vai(p, '#c/py', '.vista-catalogo .lista-argomenti')
await foto(p, '10-catalogo-1440')
await p.fill('[data-fa="filtra-catalogo"]', 'dizionario')
await p.waitForSelector('.risultati-rapidi tr.riga')
ok((await p.$eval('.risultati-rapidi tr.riga', (r) => r.dataset.id)) === 'py.dizionario', 'il filtro rapido del catalogo trova le voci')
await vai(p, '#area/linguaggi', '.griglia-cat')
await foto(p, '11-area-1440')

// Voce singola, ricetta, algoritmo, Prova
await vai(p, '#v/js.reduce', '.vista-voce')
await p.click('.vista-voce [data-fa="prova"]')
await p.waitForSelector('.prova-uscita .esito.ok')
ok((await p.$eval('.prova-uscita samp', (s) => s.textContent)) === '50.5', 'il pulsante Prova esegue l’esempio e confronta l’uscita')
await foto(p, '12-voce-prova-1440')
await vai(p, '#v/node.leggi-righe', '.vista-voce')
ok(!(await p.$('.vista-voce [data-fa="prova"]')), 'niente Prova per gli esempi Node con import')
await vai(p, '#v/ricette.rubrica-csv', '.vista-voce table.passi')
await foto(p, '13-ricetta-1440', true)
await vai(p, '#v/algoritmi.ricerca-binaria', '.vista-voce .varianti')
await p.click('[data-fa="variante"][data-l="rust"]')
ok(await p.$eval('.variante[data-l="rust"]', (x) => !x.hidden), 'le linguette dell’algoritmo cambiano linguaggio')
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('prontuario-pratico:v1:variante')) === 'rust'), 'il linguaggio scelto si ricorda')
await foto(p, '14-algoritmo-1440', true)
ok((await sbordo(p)) <= 0, 'algoritmo a 1.440 px: niente sporge dalla pagina')

// Confronta
await vai(p, '#confronta', '.griglia-domini')
await foto(p, '15-confronta-domini-1440')
await vai(p, '#confronta/lista', 'table.matrice')
await p.click('[data-fa="lingua-confronta"][data-cat="go"]')
await p.waitForTimeout(150)
const colonne = await p.$$eval('table.matrice thead th', (t) => t.length - 1)
ok(colonne === 4, `matrice con 4 linguaggi scelti (${colonne})`)
ok(await p.$('table.matrice td.vuota'), 'celle vuote con «—»')
await foto(p, '16-confronta-matrice-1440')
await vai(p, '#confronta/testo.dividi', '.vista-confronta table.voci')
await foto(p, '17-confronta-concetto-1440')

// Raccolte: crea, aggiungi, esporta, cancella tutto, importa
await vai(p, '#raccolte', '.griglia-raccolte')
await p.fill('#nuova-raccolta', 'Da ripassare')
await p.click('.crea-raccolta button[type="submit"]')
await p.waitForSelector('a[href="#raccolta/da-ripassare"]')
ok(true, 'creata la raccolta «Da ripassare»')
await vai(p, '#v/sql.left-join', '.vista-voce')
await p.click('.vista-voce .menu-raccolte summary')
await p.check('.vista-voce input[data-racc="da-ripassare"]')
await p.waitForTimeout(100)
await vai(p, '#a/git.annullare', 'table.voci')
await p.click('tr.riga[data-id="git.revert"] .apri')
await p.click('tr.riga[data-id="git.revert"] + tr.dettaglio .menu-raccolte summary')
await p.fill('tr.riga[data-id="git.revert"] + tr.dettaglio .nuova input', 'Git')
await p.click('tr.riga[data-id="git.revert"] + tr.dettaglio .nuova button')
await p.waitForTimeout(150)
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('prontuario-pratico:v1:raccolte')).raccolte.some((r) => r.nome === 'Git' && r.voci.includes('git.revert'))), 'dal dettaglio: nuova raccolta creata con la voce dentro')
await foto(p, '18-menu-raccolte-1440')
await vai(p, '#raccolta/da-ripassare', '.vista-raccolta table.voci')
await foto(p, '19-raccolta-1440')
await vai(p, '#raccolte', '.griglia-raccolte')
await foto(p, '20-raccolte-1440')
const [scaricato] = await Promise.all([p.waitForEvent('download'), p.click('[data-fa="esporta"]')])
const percorso = join(qui, 'schermate', 'raccolte-esportate.json')
await scaricato.saveAs(percorso)
const esportato = JSON.parse(readFileSync(percorso, 'utf8'))
ok(esportato.formato === 'prontuario-pratico/raccolte' && esportato.raccolte.find((r) => r.id === 'da-ripassare')?.voci.includes('sql.left-join'), `esportazione: ${scaricato.suggestedFilename()}`)
await p.evaluate(() => localStorage.removeItem('prontuario-pratico:v1:raccolte'))
await p.reload()
await vai(p, '#raccolte', '.griglia-raccolte')
ok((await p.$$eval('.carta-raccolta', (x) => x.length)) === 1, 'dopo aver cancellato il localStorage resta solo «Preferiti»')
await p.setInputFiles('input[data-fa="importa"]', percorso)
await p.waitForSelector('a[href="#raccolta/da-ripassare"]')
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('prontuario-pratico:v1:raccolte')).raccolte[0].voci.includes('py.doppioni')), 'importazione: raccolte e preferiti tornano')
rmSync(percorso)

// Tavolozza dei comandi
await vai(p, '#/', '.home')
await p.keyboard.press('Control+k')
await p.waitForSelector('#tavolozza[open]')
await p.keyboard.type('ordinare', { delay: 5 })
await p.waitForTimeout(100)
await foto(p, '21-tavolozza-1440')
await p.keyboard.press('Enter')
await p.waitForFunction(() => location.hash.startsWith('#v/'))
ok(true, `tavolozza: Invio apre ${await p.evaluate(() => location.hash)}`)
await p.keyboard.press('Control+k')
await p.keyboard.type('>tema')
await p.keyboard.press('Enter')
await p.waitForTimeout(150)
ok(await p.evaluate(() => document.documentElement.dataset.tema === 'scuro'), 'tavolozza: «>tema» passa al tema scuro')
ok(!(await p.$('#tavolozza[open]')), 'la tavolozza si chiude dopo il comando')
await p.keyboard.press('Control+k')
await p.keyboard.press('Escape')
ok(!(await p.$('#tavolozza[open]')), 'Esc chiude la tavolozza')

// Tema scuro
await vai(p, '#/', '.home')
await foto(p, '22-home-scuro-1440')
await vai(p, '#a/js.collezioni', 'table.voci')
await p.click('tr.riga[data-id="js.reduce"] .apri')
await p.waitForTimeout(200)
await foto(p, '23-argomento-scuro-1440')
await vai(p, '#v/algoritmi.ricerca-binaria', '.vista-voce')
await foto(p, '24-voce-scuro-1440')
await vai(p, '#confronta/testo', 'table.matrice')
await foto(p, '25-confronta-scuro-1440')
await p.click('#b-tema')
ok(await p.evaluate(() => document.documentElement.dataset.tema === 'chiaro'), 'il pulsante del tema torna al chiaro')

// Densità compatta
await p.click('#b-densita')
await vai(p, '#a/py.collezioni', 'table.voci')
ok(await p.evaluate(() => document.documentElement.dataset.densita === 'compatta'), 'densità compatta')
await foto(p, '26-argomento-compatto-1440')
await p.click('#b-densita')

// Contrasto AA nei due temi
for (const tema of ['chiaro', 'scuro']) {
  const peggiori = await p.evaluate((t) => {
    document.documentElement.dataset.tema = t
    const lum = (c) => {
      const [r, g, b] = c.match(/[\d.]+/g).map(Number).slice(0, 3).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const colore = (v) => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c }
    const rapporto = (a, b) => { const [x, y] = [lum(colore(a)), lum(colore(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
    const coppie = [['--inchiostro', '--carta'], ['--inchiostro', '--velo'], ['--inchiostro', '--scrivania'], ['--tenue', '--carta'], ['--tenue', '--velo'], ['--tenue', '--scrivania'], ['--zucchero', '--carta'], ['--zucchero', '--velo'],
      ['--oro', '--carta'], ['--rosso', '--carta'], ['--b-E', '--carta'], ['--b-C', '--carta'], ['--b-S', '--carta'], ['--b-D', '--carta'], ['--b-E', '--velo'],
      ['--k-key', '--velo'], ['--k-str', '--velo'], ['--k-num', '--velo'], ['--k-com', '--velo'], ['--k-tag', '--velo'], ['--k-comp', '--velo'], ['--k-att', '--velo'], ['--k-com', '--carta'],
      ['--carta', '--zucchero'], ['--carta', '--inchiostro'], ['--inchiostro', '--segno']]
    for (let i = 1; i <= 9; i++) coppie.push([`--t${i}`, '--bianco'])
    document.documentElement.style.setProperty('--bianco', '#fff')
    const r = coppie.map(([a, b]) => [`${a} su ${b}`, rapporto(a, b)]).filter(([, x]) => x < 4.5).map(([n, x]) => `${n} ${x.toFixed(2)}`)
    document.documentElement.style.removeProperty('--bianco')
    return r
  }, tema)
  ok(!peggiori.length, `contrasto AA nel tema ${tema}${peggiori.length ? `: ${peggiori.join('; ')}` : ''}`)
}
await p.evaluate(() => { document.documentElement.dataset.tema = 'chiaro' })

// Stampa: tutto aperto, niente barre
await vai(p, '#a/sql.unire', 'table.voci')
await p.emulateMedia({ media: 'print' })
await p.evaluate(() => dispatchEvent(new Event('beforeprint')))
await p.waitForTimeout(150)
ok(await p.evaluate(() => [...document.querySelectorAll('tr.dettaglio')].every((d) => !d.hidden)), 'in stampa tutte le righe sono aperte')
ok(await p.evaluate(() => getComputedStyle(document.querySelector('#barra')).display === 'none'), 'in stampa la barra sparisce')
await foto(p, '27-stampa-1440', true)
await p.evaluate(() => dispatchEvent(new Event('afterprint')))
await p.emulateMedia({ media: 'screen' })
ok(await p.evaluate(() => [...document.querySelectorAll('tr.dettaglio')].every((d) => d.hidden)), 'dopo la stampa le righe si richiudono')

// Pagina non trovata e «Riprendi»
await vai(p, '#v/py.non-esiste', '.vista-vuota')
await foto(p, '28-non-trovata-1440')
await vai(p, '#a/rust.collezioni', 'table.voci')
await vai(p, '#/', '.home')
ok((await p.$eval('.riprendi', (a) => a.getAttribute('href')).catch(() => '')) === '#a/rust.collezioni', '«Riprendi» porta all’ultima vista')
await foto(p, '29-home-riprendi-1440')
await ctx.close()

// ---------------------------------------------------------------- collegamento diretto (nuova pagina)
const ctxL = await nuovoContesto()
const pl = osserva(await ctxL.newPage(), 'link')
await pl.goto(`${URL_PICCOLA}#v/rust.leggi-righe`)
await pl.waitForSelector('.vista-voce h1')
ok((await pl.$eval('.vista-voce h1', (h) => h.textContent)) === 'Leggere un file riga per riga', 'il collegamento diretto #v/… apre la voce')
ok((await pl.$$eval('.confronto-tab tbody tr', (r) => r.length)) >= 5, 'la scheda mostra lo stesso concetto negli altri linguaggi')
await foto(pl, '30-collegamento-diretto-1440', true)
await ctxL.close()

// ---------------------------------------------------------------- telefono, 360 px
// Niente isMobile: con quello Chrome allarga la finestra di layout quando la pagina sporge e il
// controllo dello sbordo non vedrebbe niente. Il CSS dipende solo dalla larghezza.
const ctxM = await nuovoContesto({ viewport: { width: 360, height: 780 }, hasTouch: true, deviceScaleFactor: 2 })
const m = osserva(await ctxM.newPage(), '360')
await m.goto(URL_PICCOLA)
await m.waitForSelector('.home .carta-area')
ok((await sbordo(m)) <= 0, 'home a 360 px senza scorrimento orizzontale')
await foto(m, '31-home-360')
await m.fill('#q-grande', 'leggere file riga per riga')
await m.waitForSelector('.gruppo tr.riga')
await m.waitForTimeout(200)
ok((await sbordo(m)) <= 0, 'risultati a 360 px senza scorrimento orizzontale')
ok(await m.$eval('tr.riga', (r) => getComputedStyle(r).display === 'grid'), 'a 360 px le righe diventano schede')
await foto(m, '32-risultati-360')
await vai(m, '#a/py.collezioni', 'table.voci')
await m.click('tr.riga[data-id="py.dizionario"] .apri')
await m.waitForTimeout(200)
ok((await sbordo(m)) <= 0, 'argomento con dettaglio aperto a 360 px senza scorrimento orizzontale')
await foto(m, '33-argomento-360')
await foto(m, '33b-argomento-intero-360', true)
await vai(m, '#v/algoritmi.ricerca-binaria', '.vista-voce')
ok((await sbordo(m)) <= 0, 'algoritmo a 360 px senza scorrimento orizzontale')
await foto(m, '34-voce-360', true)
await vai(m, '#v/ricette.rubrica-csv', '.vista-voce table.passi')
ok((await sbordo(m)) <= 0, 'ricetta a 360 px senza scorrimento orizzontale')
await foto(m, '34b-ricetta-360', true)
await vai(m, '#v/rust.leggi-righe', '.vista-voce')
ok((await sbordo(m)) <= 0, 'voce con confronto a 360 px senza scorrimento orizzontale')
await m.click('.vista-voce .menu-raccolte summary')
ok((await sbordo(m)) <= 0, 'il menu delle raccolte aperto a 360 px sta nella pagina')
await foto(m, '34c-menu-raccolte-360')
await vai(m, '#confronta/testo', 'table.matrice')
ok((await sbordo(m)) <= 0, 'matrice di Confronta a 360 px senza scorrimento orizzontale')
await foto(m, '35-confronta-360')
await m.click('#apri-indice')
await m.waitForTimeout(300)
ok(await m.evaluate(() => document.body.classList.contains('indice-aperto')), 'il pulsante apre l’indice a cassetto')
await foto(m, '36-indice-360')
await m.keyboard.press('Escape')
await m.waitForTimeout(250)
ok(!(await m.evaluate(() => document.body.classList.contains('indice-aperto'))), 'Esc chiude l’indice')
await vai(m, '#raccolte', '.griglia-raccolte')
ok((await sbordo(m)) <= 0, 'raccolte a 360 px senza scorrimento orizzontale')
await foto(m, '37-raccolte-360')
await m.evaluate(() => { document.documentElement.dataset.tema = 'scuro' })
await vai(m, '#a/sql.unire', 'table.voci')
await m.click('tr.riga[data-id="sql.left-join"] .apri')
await m.waitForTimeout(200)
await foto(m, '38-argomento-scuro-360')
await ctxM.close()

// ---------------------------------------------------------------- tablet e 8.000 voci
const ctxT = await nuovoContesto({ viewport: { width: 900, height: 1100 } })
const t = osserva(await ctxT.newPage(), '900')
await t.goto(`${URL_PICCOLA}#a/js.collezioni`)
await t.waitForSelector('table.voci')
ok((await sbordo(t)) <= 0, 'tabella a 900 px senza scorrimento orizzontale')
await foto(t, '39-argomento-900')
await ctxT.close()

const ctxG = await nuovoContesto()
const g = osserva(await ctxG.newPage(), 'grande')
const giri = []
for (let i = 0; i < 3; i++) {
  await g.goto(`${URL_GRANDE}?giro=${i}`)
  await g.waitForSelector('.home .carta-area')
  await g.waitForFunction(() => window.__prontuario.tempi.indice, null, { timeout: 15000 })
  giri.push(await g.evaluate(() => window.__prontuario.tempi))
}
const media = (k) => giri.reduce((s, x) => s + x[k], 0) / giri.length
ok(media('primoDisegno') < 300, `8.184 voci: dati ${media('dati').toFixed(0)} ms, primo disegno ${media('primoDisegno').toFixed(0)} ms, indice pronto ${media('indice').toFixed(0)} ms (media di 3)`)
const tCerca = await g.evaluate(async () => {
  const q = document.querySelector('#q-grande')
  const t0 = performance.now()
  q.value = 'leggere file riga per riga'
  q.dispatchEvent(new Event('input', { bubbles: true }))
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
  return performance.now() - t0
})
await g.waitForSelector('.gruppo tr.riga')
ok(tCerca < 200, `8.184 voci: ricerca e disegno dei risultati in ${tCerca.toFixed(0)} ms`)
await foto(g, '40-grande-risultati-1440')
await ctxG.close()

await browser.close()

// ---------------------------------------------------------------- esito
ok(!errori.length, `zero errori o avvisi in console${errori.length ? `:\n  ${errori.join('\n  ')}` : ''}`)
ok(!rete.length, `zero richieste di rete${rete.length ? `: ${rete.join(', ')}` : ''}`)
const falliti = esiti.filter(([x, msg]) => !x && msg)
writeFileSync(join(qui, 'schermate', 'esito.json'), JSON.stringify({ quando: new Date().toISOString(), prove: esiti.filter(([, m]) => m).length, falliti: falliti.map(([, m]) => m), tempi: { piccola: tempiPiccola, grande: giri } }, null, 2))
console.log(`\n${esiti.filter(([x, m]) => x && m).length} prove superate, ${falliti.length} fallite`)
process.exit(falliti.length ? 1 : 0)
