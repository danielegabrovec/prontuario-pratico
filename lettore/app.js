// Prontuario Pratico — avvio offline e navigazione.
import './atlante/atlante.css'
import { preparaPannelli, aDestra, liberaPannello } from './atlante/pannelli.js'
import { preparaSpazio, barraSpazio } from './atlante/spazio.js'
// Avvio: apre il blob dei dati, disegna la vista corrente, poi prepara l’indice di
// ricerca nei momenti liberi. Gli eventi sono delegati: ogni pulsante ha un data-fa.
import { $, $$, avviso, copia, e, icona, quandoLibero, rimanda, scarica } from './util.js'
import { ctx, cat } from './contesto.js'
import { apriBlob, preparaDati } from './dati.js'
import { cerca, creaIndice, intervalli } from './ricerca.js'
import { conRecente, conRicerca, creaMemoria, hashDi, leggiRotta } from './stato.js'
import * as R from './raccolte.js'
import { coloraHtml } from './colora.js'
import { esegui } from './esegui.js'
import { home, titoloRotta } from './viste/home.js'
import { area, argomento, catalogo } from './viste/cataloghi.js'
import { voce } from './viste/voce.js'
import { PER_GRUPPO, risultati } from './viste/risultati.js'
import { confronta, lingueScelte } from './viste/confronta.js'
import { raccolta, raccolte, recenti } from './viste/raccolte.js'
import { albero } from './viste/albero.js'
import { dettaglio, rigaVoce, tabellaVoci, testoStella, vuoto } from './viste/comuni.js'
import { creaTavolozza } from './tavolozza.js'
import { collegaProveAvanzate } from './atlante/prove-avanzate.js'
import { collegaAnteprimaWeb } from './atlante/anteprima-web.js'
import { collegaMagazzino } from './atlante/magazzino.js'
import { collegaPython } from './atlante/python.js'
import { collegaPriorita } from './atlante/priorita.js'
import { collegaHome, aggiornaHome } from './atlante/esplora.js'
import { classifica } from './atlante/percorsi.js'
import { avviaApi, mostraApi } from './atlante/api.js'
import { preparaStampa } from './stampa.js'

const tempi = {}
// Per il collaudo (strumenti/verifica.mjs): i tempi dell’avvio e la classifica dell’ultima ricerca,
// che sullo schermo è raggruppata per catalogo.
window.__prontuario = { tempi, classifica: () => ctx.risultati?.voci.map((x) => x.v.id) ?? [] }
const radice = document.documentElement
const principale = $('#principale')
const indiceEl = $('#indice')
const q = $('#q')

// ---------- memoria, tema, densità ----------
const archivio = () => { try { const s = window.localStorage; s.getItem('x'); return s } catch { return null } }
ctx.memoria = creaMemoria(archivio())
const sistemaScuro = matchMedia('(prefers-color-scheme: dark)')

function applicaTema(t) {
  radice.dataset.tema = t
  const b = $('#b-tema')
  if (b) { b.innerHTML = icona(t === 'scuro' ? 'sole' : 'luna') + `<span class="vh">${t === 'scuro' ? 'Passa al tema chiaro' : 'Passa al tema scuro'}</span>`; b.title = t === 'scuro' ? 'Tema chiaro' : 'Tema scuro' }
}
function applicaDensita(d) {
  if (d === 'compatta') radice.dataset.densita = 'compatta'
  else delete radice.dataset.densita
  const b = $('#b-densita')
  if (b) { b.innerHTML = icona(d === 'compatta' ? 'comoda' : 'compatta') + `<span class="vh">${d === 'compatta' ? 'Tabelle comode' : 'Tabelle compatte'}</span>`; b.title = d === 'compatta' ? 'Tabelle comode' : 'Tabelle compatte' }
}
function alternaTema() {
  const t = radice.dataset.tema === 'scuro' ? 'chiaro' : 'scuro'
  ctx.memoria.scrivi('tema', t)
  applicaTema(t)
  avviso(t === 'scuro' ? 'Tema scuro' : 'Tema chiaro')
}
function alternaDensita() {
  const d = radice.dataset.densita === 'compatta' ? 'comoda' : 'compatta'
  ctx.memoria.scrivi('densita', d)
  applicaDensita(d)
  avviso(d === 'compatta' ? 'Tabelle compatte' : 'Tabelle comode')
}
applicaTema(ctx.memoria.leggi('tema', null) ?? (sistemaScuro.matches ? 'scuro' : 'chiaro'))
applicaDensita(ctx.memoria.leggi('densita', 'comoda'))
sistemaScuro.addEventListener?.('change', (ev) => { if (!ctx.memoria.leggi('tema', null)) applicaTema(ev.matches ? 'scuro' : 'chiaro') })

// ---------- raccolte ----------
ctx.raccolte = R.normalizza(ctx.memoria.leggi('raccolte', null))
ctx.salvaRaccolte = () => { ctx.memoria.scrivi('raccolte', ctx.raccolte); contaPreferiti() }
function contaPreferiti() {
  const n = R.trova(ctx.raccolte, R.PREFERITI).voci.length
  const el = $('#n-preferiti')
  if (el) { el.textContent = n ? String(n) : ''; el.title = n ? `${n} preferiti` : '' }
}

// ---------- codice colorato quando arriva sullo schermo ----------
const colora = (el) => {
  if (el.dataset.colorato != null) return
  el.innerHTML = coloraHtml(el.textContent, el.dataset.l)
  el.dataset.colorato = ''
}
const osservatore = 'IntersectionObserver' in window
  ? new IntersectionObserver((voci) => { for (const x of voci) if (x.isIntersecting) { osservatore.unobserve(x.target); colora(x.target) } }, { rootMargin: '400px 0px' })
  : null
const osservaCodice = (dove) => { for (const el of dove.querySelectorAll('code[data-l]:not([data-colorato])')) osservatore ? osservatore.observe(el) : colora(el) }
const coloraTutto = () => $$('#principale code[data-l]:not([data-colorato])').forEach(colora)

// Evidenzia le parole cercate nei titoli, nella sintassi e in «cosa fa».
function evidenzia(dove, termini) {
  if (!termini?.length) return
  for (const el of dove.querySelectorAll('.c-voce .t, .c-sint code, .c-cosa')) {
    const giro = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const nodi = []
    while (giro.nextNode()) nodi.push(giro.currentNode)
    for (const n of nodi) {
      const pezzi = intervalli(n.data, termini)
      if (!pezzi.length) continue
      const fr = document.createDocumentFragment()
      let da = 0
      for (const [a, b] of pezzi) {
        if (a > da) fr.append(n.data.slice(da, a))
        const m = document.createElement('mark')
        m.textContent = n.data.slice(a, b)
        fr.append(m)
        da = b
      }
      if (da < n.data.length) fr.append(n.data.slice(da))
      n.replaceWith(fr)
    }
  }
}

// ---------- viste ----------
const VISTE = { home, area, catalogo, argomento, voce, cerca: risultati, confronta, raccolte, raccolta, recenti }
let hashDisegnato = null

function nonTrovata(r) {
  const parola = r.id ? r.id.split('.').pop().replace(/-/g, ' ') : ''
  const cerca = parola ? `<a class="bottone" href="#cerca/${encodeURIComponent(parola)}">Cerca «${e(parola)}»</a>` : ''
  return `<div class="vista-vuota">${vuoto('cerca', 'Pagina non trovata', `Il collegamento <code>${e(location.hash)}</code> non porta a niente in questa edizione. Forse la voce ha cambiato nome.`, `<p class="azioni-vuoto"><a class="bottone pieno" href="#/">Torna all’inizio</a>${cerca}</p>`)}</div>`
}

// Sulla home la ricerca grande basta: quella della barra compare quando la grande esce di vista.
const vediEroe = 'IntersectionObserver' in window
  ? new IntersectionObserver(([x]) => { radice.toggleAttribute('data-eroe', x.isIntersecting) }, { rootMargin: '-60px 0px 0px 0px' })
  : null

function disegna({ daRicerca = false } = {}) {
  const rotta = leggiRotta(location.hash)
  const stessaVista = rotta.vista === ctx.rotta.vista
  liberaPannello()
  ctx.rotta = rotta
  barraSpazio()
  ctx.ultimaAperta = rotta.vista === 'voce' ? rotta.id : null
  hashDisegnato = location.hash
  radice.dataset.vista = rotta.vista
  let html = null
  try { html = (VISTE[rotta.vista] ?? (() => null))(rotta) } catch (err) { console.error(err) }
  principale.innerHTML = html ?? nonTrovata(rotta)
  vediEroe?.disconnect()
  radice.removeAttribute('data-eroe')
  if (rotta.vista === 'home' && $('.cerca-grande')) { radice.setAttribute('data-eroe', ''); vediEroe?.observe($('.cerca-grande')) }
  osservaCodice(principale)
  if (rotta.vista === 'cerca' && ctx.risultati) evidenzia(principale, ctx.risultati.analisi.termini)
  if (rotta.vista === 'voce' && $('.vista-voce')) { colora($('.vista-voce .sintassi code') ?? document.createElement('code')); segnaRecente(rotta.id) }
  indiceEl.innerHTML = albero(rotta)
  if (rotta.vista==='cerca') mostraApi(rotta)
  if (rotta.vista==='home') aggiornaHome()
  $('.albero [aria-current]', indiceEl)?.scrollIntoView({ block: 'nearest' })
  if (!daRicerca) q.value = rotta.vista === 'cerca' ? rotta.testo : ''
  for (const a of $$('#barra .azioni a')) a.toggleAttribute('aria-current', a.dataset.vista === rotta.vista || (a.dataset.vista === 'raccolte' && rotta.vista === 'raccolta'))
  const titolo = titoloRotta(rotta)
  document.title = rotta.vista === 'home' ? ctx.D.titolo : `${titolo} · ${ctx.D.titolo}`
  if (rotta.vista !== 'home' && rotta.vista !== 'ignota' && html) ctx.memoria.scrivi('ultimo', location.hash)
  chiudiIndice()
  if (!daRicerca && !(stessaVista && rotta.vista === 'cerca')) {
    scrollTo(0, 0)
    const a = document.activeElement
    if (!a || a === document.body || !a.isConnected || indiceEl.contains(a)) principale.focus({ preventScroll: true })
  }
}

// ---------- righe e dettagli ----------
function segnaRecente(id) {
  ctx.memoria.scrivi('recenti', conRecente(ctx.memoria.leggi('recenti', []), id))
}
function apriRiga(riga, apri, { silenziosa = false } = {}) {
  const det = riga?.nextElementSibling
  if (!det?.classList.contains('dettaglio')) return
  const ora = apri ?? det.hidden
  if (ora && det.dataset.pronto == null) {
    det.firstElementChild.innerHTML = dettaglio(ctx.D.perId.get(riga.dataset.id))
    det.dataset.pronto = ''
    osservaCodice(det)
  }
  if(!silenziosa && aDestra(riga,apri)){
    if(riga.classList.contains('aperta')){ctx.ultimaAperta=riga.dataset.id;segnaRecente(riga.dataset.id)}
    return
  }
  det.hidden = !ora
  riga.classList.toggle('aperta', ora)
  riga.querySelector('.apri')?.setAttribute('aria-expanded', String(ora))
  if(!ora && ctx.ultimaAperta===riga.dataset.id)ctx.ultimaAperta=null
  if (ora && !silenziosa) {
    ctx.ultimaAperta = riga.dataset.id
    segnaRecente(riga.dataset.id)
    if (ctx.rotta.vista === 'cerca') salvaRicerca.subito(ctx.rotta.testo)
  }
}

function aggiornaStelle(id, presente) {
  for (const b of $$(`.stella[data-id="${CSS.escape(id)}"]`)) {
    b.setAttribute('aria-pressed', String(presente))
    b.title = `${presente ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'} (tasto s)`
    const testo = b.querySelector('.solo-largo')
    if (testo) testo.textContent = testoStella(presente)
  }
  for (const c of $$(`input[data-fa="in-raccolta"][data-racc="${R.PREFERITI}"][data-id="${CSS.escape(id)}"]`)) c.checked = presente
}
function aggiornaMenuRaccolte(id) {
  for (const m of $$(`details.menu-raccolte`)) {
    const box = m.querySelector(`input[data-id="${CSS.escape(id)}"]`)
    if (!box) continue
    const quante = R.doveSta(ctx.raccolte, id).length
    let s = m.querySelector('summary .quante')
    if (quante && !s) { s = document.createElement('span'); s.className = 'quante'; m.querySelector('summary').append(' ', s) }
    if (s) { s.textContent = quante || ''; if (!quante) s.remove() }
    for (const c of m.querySelectorAll('input[data-fa="in-raccolta"]')) {
      c.checked = R.contiene(ctx.raccolte, c.dataset.racc, id)
      const n = c.parentElement.querySelector('small')
      if (n) n.textContent = R.trova(ctx.raccolte, c.dataset.racc)?.voci.length ?? 0
    }
  }
}
function alternaStella(id) {
  const v = ctx.D.perId.get(id)
  if (!v) return
  const { stato, presente } = R.alterna(ctx.raccolte, R.PREFERITI, id)
  ctx.raccolte = stato
  ctx.salvaRaccolte()
  aggiornaStelle(id, presente)
  aggiornaMenuRaccolte(id)
  avviso(presente ? `★ «${v.t}» è nei preferiti` : `«${v.t}» tolta dai preferiti`)
}

async function prova(fig) {
  const codice = fig.querySelector('pre code').textContent
  const atteso = fig.querySelector('.uscita samp')?.textContent
  let out = fig.querySelector('.prova-uscita')
  if (!out) { out = document.createElement('div'); out.className = 'prova-uscita'; out.setAttribute('role', 'status'); fig.append(out) }
  out.innerHTML = '<span class="etichetta">Eseguo…</span>'
  const testo = await esegui(codice)
  const norma = (s) => String(s).trim().replace(/\s+/g, ' ')
  const esito = atteso == null ? '' : norma(testo) === norma(atteso)
    ? `<span class="esito ok">${icona('spunta')}Uguale all’uscita attesa</span>`
    : '<span class="esito">Diversa dall’uscita registrata con Node: capita con date, numeri casuali e oggetti lunghi.</span>'
  out.innerHTML = `<span class="etichetta">Uscita di questa prova</span><pre><samp>${e(testo || '(nessuna uscita)')}</samp></pre>${esito}`
}

// ---------- filtri locali (argomento e catalogo) ----------
function filtraTabella() {
  liberaPannello()
  const vista = $('.vista-argomento')
  if (!vista) return
  const testo = $('[data-fa="filtra-tabella"]', vista).value
  const livelli = $$('[data-fa="livello-tabella"][aria-pressed="true"]', vista).map((b) => b.dataset.lv).join('')
  const righe = $$('tr.riga', vista)
  const ids = new Set(righe.map((r) => r.dataset.id))
  const tenute = testo.trim() ? new Set(cerca(ctx.indice, testo, { solo: ids, lv: livelli }).voci.filter((x) => !x.quanti).map((x) => x.v.id)) : null
  let viste = 0
  for (const r of righe) {
    const v = ctx.D.perId.get(r.dataset.id)
    const si = (!tenute || tenute.has(v.id)) && (!livelli || livelli.includes(String(v.lv ?? 1)))
    r.hidden = !si
    r.nextElementSibling.hidden = !si || !r.classList.contains('aperta')
    if (si) viste++
  }
  $$('mark', vista).forEach((m) => m.replaceWith(m.textContent))
  vista.querySelectorAll('.c-voce .t, .c-cosa').forEach((x) => x.normalize())
  if (testo.trim()) evidenzia(vista, cerca(ctx.indice, testo, { solo: ids }).analisi.termini)
  $('.quante-viste', vista).textContent = viste === righe.length ? `${righe.length} voci` : `${viste} di ${righe.length} voci`
  $('.nessuna', vista).hidden = viste > 0
}

function filtraCatalogo(input) {
  const vista = $('.vista-catalogo')
  const testo = input.value.trim()
  const uscita = $('.risultati-rapidi', vista)
  const basso = testo.toLowerCase()
  for (const lista of $$('.lista-argomenti', vista)) for (const li of lista.children) li.hidden = !!testo && !li.dataset.titolo.includes(basso)
  if (!testo) { uscita.innerHTML = ''; return }
  const cats = input.dataset.cat.split(' ')
  const ris = cerca(ctx.indice, testo, { cat: cats.length > 1 ? cats : cats[0] }, { quante: 60 })
  const voci = ris.voci.filter((x) => !x.quanti).map((x) => x.v)
  uscita.innerHTML = voci.length
    ? `<h2 class="sezione">${voci.length} ${voci.length === 1 ? 'voce' : 'voci'} per «${e(testo)}»</h2>${tabellaVoci(voci, { dove: cats.length > 1 ? 'cat' : 'arg' })}`
    : `<p class="nessuna">Nessuna voce di ${e(cats.map((id) => cat(id)?.titolo ?? '').join(', '))} contiene «${e(testo)}».</p>`
  osservaCodice(uscita)
  evidenzia(uscita, ris.analisi.termini)
}

// ---------- ricerca dalla barra ----------
const salvaRicerca = rimanda((testo) => {
  if (ctx.rotta.vista === 'cerca' && testo?.trim()) ctx.memoria.scrivi('ricerche', conRicerca(ctx.memoria.leggi('ricerche', []), testo))
}, 2500)

function vaiACercare(testo) {
  const r = ctx.rotta
  const hash = hashDi({ vista: 'cerca', testo, filtri: r.vista === 'cerca' ? r.filtri : {} })
  if (r.vista === 'cerca') history.replaceState(null, '', hash)
  else history.pushState(null, '', hash)
  disegna({ daRicerca: true })
  salvaRicerca(testo)
}
const cercaRimandata = rimanda(vaiACercare, 130)
const primoRisultato = () => $('#principale .apri:not([hidden])')

function campoDaUsare() {
  const grande = $('#q-grande')
  if (grande) { const r = grande.getBoundingClientRect(); if (r.bottom > 60 && r.top < innerHeight) return grande }
  return q
}

function tastiCampo(ev, campo) {
  if (ev.key === 'Enter') {
    ev.preventDefault()
    cercaRimandata.subito(campo.value)
    salvaRicerca.subito(campo.value)
    primoRisultato()?.focus()
  } else if (ev.key === 'ArrowDown') {
    const p = primoRisultato()
    if (p && ctx.rotta.vista === 'cerca') { ev.preventDefault(); p.focus() }
  } else if (ev.key === 'Escape') {
    if (campo.value) { campo.value = ''; if (ctx.rotta.vista === 'cerca') cercaRimandata.subito('') } else campo.blur()
  }
}
q.addEventListener('input', () => cercaRimandata(q.value))
q.addEventListener('keydown', (ev) => tastiCampo(ev, q))
$('#cerca').addEventListener('submit', (ev) => ev.preventDefault())

// Dalla ricerca grande della home si passa a quella della barra, senza perdere il cursore.
document.addEventListener('input', (ev) => {
  const t = ev.target
  if (t.id === 'q-grande') {
    cercaRimandata.annulla()
    q.value = t.value
    vaiACercare(t.value)
    q.focus()
    q.setSelectionRange(q.value.length, q.value.length)
  } else if (t.dataset?.fa === 'filtra-tabella') filtraTabella()
  else if (t.dataset?.fa === 'filtra-catalogo') filtraCatalogo(t)
})
document.addEventListener('keydown', (ev) => { if (ev.target.id === 'q-grande') tastiCampo(ev, ev.target) }, true)

// ---------- indice laterale (finestre strette) ----------
function apriIndice() {
  document.body.classList.add('indice-aperto')
  $('#velo').hidden = false
  $('#apri-indice').setAttribute('aria-expanded', 'true')
  ;($('.albero [aria-current]', indiceEl) ?? $('a, button', indiceEl))?.focus()
}
function chiudiIndice() {
  if (!document.body.classList.contains('indice-aperto')) return
  document.body.classList.remove('indice-aperto')
  $('#velo').hidden = true
  $('#apri-indice').setAttribute('aria-expanded', 'false')
}

// ---------- raccolte: import ed export ----------
function esporta(ids) {
  const oggi = new Date().toISOString().slice(0, 10)
  const nome = ids ? `prontuario-${ids}-${oggi}.json` : `prontuario-raccolte-${oggi}.json`
  scarica(nome, R.esporta(ctx.raccolte, ids ? [ids] : null))
  avviso(`Esportato «${nome}»`)
}
function importa(file) {
  if (!file) return
  const lettore = new FileReader()
  lettore.onload = () => {
    try {
      const { stato, nuove, aggiornate, vociAggiunte } = R.unisci(ctx.raccolte, R.leggiFile(String(lettore.result)))
      ctx.raccolte = stato
      ctx.salvaRaccolte()
      avviso(`Importate: ${nuove} raccolte nuove, ${aggiornate} aggiornate, ${vociAggiunte} voci`)
      disegna()
    } catch (err) { avviso(err.message) }
  }
  lettore.readAsText(file)
}
const inputImporta = () => {
  const i = document.createElement('input')
  i.type = 'file'
  i.accept = '.json,application/json'
  i.addEventListener('change', () => importa(i.files[0]))
  i.click()
}

// ---------- azioni delegate ----------
const AZIONI = {
  apri: (b) => apriRiga(b.closest('tr.riga')),
  stella: (b) => alternaStella(b.dataset.id),
  tutto: (b) => {
    const es = b.closest('.es')
    const aperto = es.classList.toggle('aperto')
    b.setAttribute('aria-expanded', String(aperto))
  },
  copia: async (b) => {
    const ok = await copia(b.closest('figure').querySelector('pre code').textContent)
    avviso(ok ? 'Codice copiato' : 'Non riesco a copiare: seleziona il codice e premi Ctrl+C')
  },
  collegamento: async (b) => {
    const ok = await copia(`${location.href.split('#')[0]}#v/${b.dataset.id}`)
    avviso(ok ? 'Collegamento copiato' : 'Non riesco a copiare il collegamento')
  },
  prova: (b) => prova(b.closest('figure')),
  variante: (b) => {
    const box = b.closest('.varianti')
    for (const x of $$('[data-fa="variante"]', box)) x.setAttribute('aria-selected', String(x === b))
    for (const p of $$('.variante', box)) p.hidden = p.dataset.l !== b.dataset.l
    osservaCodice(box)
    ctx.memoria.scrivi('variante', b.dataset.l)
  },
  'apri-tutte': (b) => {
    liberaPannello()
    const apri = b.getAttribute('aria-pressed') !== 'true'
    for (const r of $$('#principale tr.riga:not([hidden])')) apriRiga(r, apri, { silenziosa: true })
    b.setAttribute('aria-pressed', String(apri))
    b.querySelector('span').textContent = apri ? 'Chiudi tutte' : 'Apri tutte'
  },
  'livello-tabella': (b) => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); filtraTabella() },
  'livello-cerca': (b) => {
    const f = { ...ctx.rotta.filtri }
    const lv = new Set(f.lv ?? '')
    if (!lv.delete(b.dataset.lv)) lv.add(b.dataset.lv)
    f.lv = [...lv].sort().join('')
    location.hash = hashDi({ vista: 'cerca', testo: ctx.rotta.testo, filtri: f })
  },
  altri: (b) => {
    const voci = ctx.risultati?.voci.filter((x) => x.v.cat === b.dataset.cat).slice(PER_GRUPPO).map((x) => x.v) ?? []
    const corpo = b.closest('.gruppo').querySelector('tbody')
    corpo.insertAdjacentHTML('beforeend', voci.map((v) => rigaVoce(v, { dove: 'arg' })).join(''))
    osservaCodice(corpo)
    evidenzia(corpo, ctx.risultati.analisi.termini)
    b.remove()
  },
  'lingua-confronta': (b) => {
    const scelte = lingueScelte()
    const id = b.dataset.cat
    let nuove = scelte.includes(id) ? scelte.filter((x) => x !== id) : [...scelte, id]
    if (nuove.length < 2) { avviso('Servono almeno due linguaggi'); return }
    if (nuove.length > 4) nuove = nuove.slice(-4)
    ctx.memoria.scrivi('confronta', nuove)
    const y = scrollY
    disegna({ daRicerca: true })
    scrollTo(0, y)
  },
  tema: alternaTema,
  densita: alternaDensita,
  tavolozza: () => tavolozza.apri(),
  'apri-indice': () => (document.body.classList.contains('indice-aperto') ? chiudiIndice() : apriIndice()),
  'chiudi-indice': chiudiIndice,
  esporta: (b) => esporta(b.dataset.racc || null),
  stampa: () => print(),
  togli: (b) => {
    const { stato } = R.alterna(ctx.raccolte, b.dataset.racc, b.dataset.id, false)
    ctx.raccolte = stato
    ctx.salvaRaccolte()
    if (b.dataset.racc === R.PREFERITI) aggiornaStelle(b.dataset.id, false)
    const riga = b.closest('tr.riga')
    riga.nextElementSibling?.remove()
    riga.remove()
    avviso('Voce tolta dalla raccolta')
    if (!$('#principale tr.riga')) disegna({ daRicerca: true })
  },
  'elimina-raccolta': (b) => {
    const r = R.trova(ctx.raccolte, b.dataset.racc)
    if (!r) return
    const svuota = r.id === R.PREFERITI
    if (!confirm(svuota ? 'Togliere tutte le voci dai preferiti?' : `Eliminare la raccolta «${r.nome}»? Le voci restano nel prontuario.`)) return
    ctx.raccolte = R.elimina(ctx.raccolte, r.id)
    ctx.salvaRaccolte()
    avviso(svuota ? 'Preferiti svuotati' : `Raccolta «${r.nome}» eliminata`)
    if (svuota) disegna(); else location.hash = '#raccolte'
  },
  'cancella-cronologia': () => {
    if (!confirm('Cancellare le ricerche e le voci recenti?')) return
    ctx.memoria.togli('recenti')
    ctx.memoria.togli('ricerche')
    ctx.memoria.togli('ultimo')
    disegna()
  },
}

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-fa]')
  if (b && AZIONI[b.dataset.fa] && !(b.tagName === 'INPUT' || b.tagName === 'FORM' || b.tagName === 'SELECT')) {
    ev.preventDefault()
    AZIONI[b.dataset.fa](b, ev)
    return
  }
  // Un clic su una riga (fuori da pulsanti, collegamenti e codice selezionato) la apre.
  const riga = ev.target.closest('tr.riga')
  if (riga && !ev.target.closest('a, button, input, label, select, summary') && !String(getSelection()).trim()) apriRiga(riga)
  // Un collegamento interno chiude l’indice laterale.
  if (ev.target.closest('#indice a')) chiudiIndice()
})

document.addEventListener('change', (ev) => {
  const t = ev.target
  if(t.matches('select[data-dati-vai]')&&/^#confronta\/(dati|av|gui|server|client)\./.test(t.value)){
    const tipo=t.dataset.datiVai
    location.hash=t.value
    requestAnimationFrame(()=>document.querySelector('.lab-dati select[data-dati-vai="'+CSS.escape(tipo)+'"]')?.focus({preventScroll:true}))
    return
  }
  if(t.id==='caso-desktop'){
    location.hash='#confronta/'+t.dataset.viaLab+'.'+encodeURIComponent(t.value)
    return
  }
  if (t.id==='percorso') {
    ctx.memoria.scrivi('percorso', Number(t.value))
    aggiornaHome()
    indiceEl.innerHTML = albero(ctx.rotta)
    $('#percorso').focus()
  } else if (t.dataset.fa === 'in-raccolta') {
    const { stato, presente } = R.alterna(ctx.raccolte, t.dataset.racc, t.dataset.id, t.checked)
    ctx.raccolte = stato
    ctx.salvaRaccolte()
    if (t.dataset.racc === R.PREFERITI) aggiornaStelle(t.dataset.id, presente)
    aggiornaMenuRaccolte(t.dataset.id)
    avviso(`${presente ? 'Aggiunta a' : 'Tolta da'} «${R.trova(ctx.raccolte, t.dataset.racc).nome}»`)
  } else if (t.dataset.fa === 'filtro') {
    const f = { ...ctx.rotta.filtri, [t.dataset.chiave]: t.value || undefined }
    if(t.dataset.chiave==='gruppo'){
      for(const k of ['area','cat','arg','versione','lingua','ambito'])delete f[k]
    }
    if (['area','cat'].includes(t.dataset.chiave)) { delete f.arg; delete f.versione }
    if (['membro','versione'].includes(t.dataset.chiave) && t.value && f.modo==='esempi') f.modo='api'
    if (t.dataset.chiave === 'area' && f.cat && cat(f.cat)?.area !== f.area) delete f.cat
    location.hash = hashDi({ vista: 'cerca', testo: ctx.rotta.testo, filtri: f })
  } else if (t.dataset.fa === 'importa') {
    importa(t.files[0])
    t.value = ''
  }
})

document.addEventListener('submit', (ev) => {
  const f = ev.target
  const nome = f.elements?.nome?.value ?? ''
  if (f.dataset.fa === 'cerca-grande') { ev.preventDefault(); return }
  if (f.dataset.fa === 'nuova-raccolta') {
    ev.preventDefault()
    const { stato, id } = R.crea(ctx.raccolte, nome)
    if (!id) return
    ctx.raccolte = R.alterna(stato, id, f.dataset.id, true).stato
    ctx.salvaRaccolte()
    const menu = f.closest('details.menu-raccolte')
    const riga = f.closest('tr.dettaglio')?.previousElementSibling
    if (riga) { riga.nextElementSibling.removeAttribute('data-pronto'); apriRiga(riga, true, { silenziosa: true }); riga.nextElementSibling.querySelector('details.menu-raccolte').open = true }
    else if (menu) { disegna({ daRicerca: true }); const m = $('details.menu-raccolte'); if (m) m.open = true }
    avviso(`Aggiunta alla nuova raccolta «${R.trova(ctx.raccolte, id).nome}»`)
  } else if (f.dataset.fa === 'crea-raccolta') {
    ev.preventDefault()
    const { stato, id } = R.crea(ctx.raccolte, nome)
    if (!id) { avviso('Scrivi un nome per la raccolta'); return }
    ctx.raccolte = stato
    ctx.salvaRaccolte()
    avviso(`Raccolta «${R.trova(stato, id).nome}» pronta`)
    disegna()
  } else if (f.dataset.fa === 'rinomina-raccolta') {
    ev.preventDefault()
    ctx.raccolte = R.rinomina(ctx.raccolte, f.dataset.racc, nome)
    ctx.salvaRaccolte()
    avviso('Raccolta rinominata')
    disegna()
  }
})

// ---------- tastiera ----------
function voceDa(el) {
  const det = el?.closest?.('tr.dettaglio')
  if (det) return det.previousElementSibling.dataset.id
  const riga = el?.closest?.('tr.riga')
  if (riga) return riga.dataset.id
  if (ctx.rotta.vista === 'voce') return ctx.rotta.id
  return ctx.ultimaAperta
}

document.addEventListener('keydown', (ev) => {
  const t = ev.target
  const scrivendo = t.closest?.('input, textarea, select, [contenteditable="true"]')
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'k') {
    ev.preventDefault()
    tavolozza.aperta() ? tavolozza.chiudi() : tavolozza.apri()
    return
  }
  if (ev.key === 'Escape') {
    if (document.body.classList.contains('indice-aperto')) { chiudiIndice(); $('#apri-indice').focus(); return }
    const menu = t.closest?.('details[open].menu-raccolte, details[open].rinomina')
    if (menu) { menu.open = false; menu.querySelector('summary').focus(); return }
    const r = t.closest?.('tr.riga') ?? t.closest?.('tr.dettaglio')?.previousElementSibling
    if (r && !scrivendo && r.classList.contains('aperta')) { apriRiga(r, false); r.querySelector('.apri').focus() }
    return
  }
  if (scrivendo || ev.ctrlKey || ev.metaKey || ev.altKey) return
  if (ev.key === '/') {
    ev.preventDefault()
    const c = campoDaUsare()
    c.focus()
    c.select()
  } else if (ev.key === 's' || ev.key === 'S') {
    const id = voceDa(t)
    if (id) { ev.preventDefault(); alternaStella(id) }
  } else if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && t.classList?.contains('apri')) {
    ev.preventDefault()
    const tutti = $$('#principale tr.riga:not([hidden]) .apri')
    const i = tutti.indexOf(t) + (ev.key === 'ArrowDown' ? 1 : -1)
    if (i < 0) { q.focus(); return }
    tutti[i]?.focus()
    tutti[i]?.closest('tr').scrollIntoView({ block: 'nearest' })
  }
})

// ---------- tavolozza ----------
const tavolozza = creaTavolozza([
  { t: 'Tema chiaro o scuro', k: 'tema scuro chiaro notte colori', fa: alternaTema, ic: 'luna' },
  { t: 'Densità delle tabelle: compatta o comoda', k: 'densita compatta comoda righe spazio', fa: alternaDensita, ic: 'compatta' },
  { t: 'Vai all’inizio', k: 'home inizio copertina', hash: '#/', ic: 'casa' },
  { t: 'Confronta i linguaggi', k: 'confronta matrice linguaggi', hash: '#confronta', ic: 'confronta' },
  { t: 'Preferiti', k: 'preferiti stella', hash: `#raccolta/${R.PREFERITI}`, ic: 'stella' },
  { t: 'Raccolte', k: 'raccolte collezioni liste', hash: '#raccolte', ic: 'raccolta' },
  { t: 'Cronologia', k: 'recenti cronologia storia', hash: '#recenti', ic: 'recenti' },
  { t: 'Esporta tutte le raccolte', k: 'esporta salva file backup json', fa: () => esporta(null), ic: 'scarica' },
  { t: 'Importa raccolte da un file', k: 'importa carica file json', fa: inputImporta, ic: 'carica' },
  { t: 'Stampa questa pagina', k: 'stampa pdf carta', fa: () => print(), ic: 'stampa' },
])

// ---------- avvio ----------
async function avvia() {
  ctx.icona = $('link[rel="icon"]')?.href ?? ''
  let dati
  try {
    dati = await apriBlob($('#dati').textContent)
  } catch (err) {
    principale.innerHTML = vuoto('libro', 'Non riesco ad aprire i dati del prontuario', `Il file potrebbe essere rovinato o incompleto. Dettaglio: ${e(err.message)}`)
    console.error(err)
    return
  }
  tempi.dati = performance.now()
  ctx.D = preparaDati(dati)
  classifica(ctx.D)
  ctx.indice = creaIndice(ctx.D)
  avviaApi()
  collegaHome()
  collegaPriorita()
  collegaPython(disegna)
  collegaMagazzino()
  collegaAnteprimaWeb()
  collegaProveAvanzate()
  preparaPannelli(apriRiga)
  const ripristina = sessione => {
    if(!sessione)return
    if(location.hash!==sessione.hash)history.replaceState(null,'',sessione.hash)
    disegna()
    if(sessione.id){
      const tr=principale.querySelector('tr.riga[data-id="'+CSS.escape(sessione.id)+'"]')
      if(tr){
        apriRiga(tr,true)
        tr.querySelector('.apri')?.focus({preventScroll:true})
      }
    }
    scrollTo(0,sessione.y||0)
  }
  const sessione=preparaSpazio(ripristina,()=>{
    const id=ctx.ultimaAperta
    contaPreferiti()
    disegna({daRicerca:true})
    if(id){
      const tr=principale.querySelector('tr.riga[data-id="'+CSS.escape(id)+'"]')
      if(tr)apriRiga(tr,true)
    }
  })
  contaPreferiti()
  if(sessione&&(!location.hash||location.hash===sessione.hash))ripristina(sessione)
  else disegna()
  tempi.primoDisegno = performance.now()
  requestAnimationFrame(() => setTimeout(() => { tempi.dipinto = performance.now() }, 0))
  addEventListener('hashchange', () => { if (location.hash !== hashDisegnato) disegna() })
  // La cronologia conserva l'approfondimento da cui si è aperta una scheda.
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href^="#"]')
    if(!a||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||!location.hash)return
    history.replaceState({ritorno:{hash:location.hash,y:scrollY,id:ctx.ultimaAperta}},'',location.href)
  },true)
  addEventListener('popstate', ev=>{
    if(location.hash===hashDisegnato)return
    if(ev.state?.ritorno?.hash===location.hash)ripristina(ev.state.ritorno)
    else disegna()
  })
  preparaStampa({ apriRiga, coloraTutto })
  // L’indice di ricerca si costruisce a pezzi, quando il browser non ha altro da fare.
  quandoLibero(function passo(scadenza) {
    do ctx.indice.avanza(300)
    while (!ctx.indice.pronto && scadenza.timeRemaining() > 6)
    if (!ctx.indice.pronto) { quandoLibero(passo); return }
    tempi.indice = performance.now()
    if (ctx.rotta.vista === 'cerca' && ctx.risultati?.vicine) disegna({ daRicerca: true })
  })
}
avvia()
