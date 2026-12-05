// Piccoli attrezzi comuni a tutte le viste.
export const $ = (s, dove = document) => dove.querySelector(s)
export const $$ = (s, dove = document) => [...dove.querySelectorAll(s)]
export const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Markdown in linea minimo (per la scheda dei cataloghi): `codice` e **grassetto**.
export const inLinea = (s) => e(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')

// Punto delle migliaia anche a 4 cifre (1.996): toLocaleString('it-IT') lo mette solo da 10.000.
export const numero = (n) => Number(n ?? 0).toLocaleString('it-IT', { useGrouping: 'always' })
export const plurale = (n, uno, molti) => `${numero(n)} ${n === 1 ? uno : molti}`

// Lavoro rimandato ai momenti liberi; dove manca requestIdleCallback, un timer breve.
export const quandoLibero = (f) => (typeof requestIdleCallback === 'function'
  ? requestIdleCallback(f, { timeout: 500 })
  : setTimeout(() => f({ timeRemaining: () => 8, didTimeout: false }), 16))

export function rimanda(f, ms) {
  let t
  const g = (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms) }
  g.subito = (...a) => { clearTimeout(t); f(...a) }
  g.annulla = () => clearTimeout(t)
  return g
}

export async function copia(testo) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(testo); return true }
  } catch { /* si prova alla vecchia maniera */ }
  const area = document.createElement('textarea')
  area.value = testo
  area.setAttribute('readonly', '')
  area.style.cssText = 'position:fixed;top:-1000px;left:0;opacity:0'
  document.body.append(area)
  area.select()
  let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  area.remove()
  return ok
}

export function scarica(nome, testo, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([testo], { type: `${tipo};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function avviso(messaggio) {
  const el = $('#avviso')
  if (!el) return
  el.textContent = messaggio
  el.classList.add('visto')
  clearTimeout(avviso.t)
  avviso.t = setTimeout(() => el.classList.remove('visto'), 2600)
}

// Icone disegnate a tratto, 24×24.
const ICONE = {
  cerca: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  stella: '<path d="M12 3.6l2.55 5.2 5.7.83-4.12 4.02.97 5.68L12 16.65l-5.1 2.68.97-5.68L3.75 9.63l5.7-.83z"/>',
  copia: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  link: '<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1"/><path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1"/>',
  sole: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  luna: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  chiudi: '<path d="M6 6l12 12M18 6 6 18"/>',
  compatta: '<path d="M4 5h16M4 9.7h16M4 14.3h16M4 19h16"/>',
  comoda: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  confronta: '<rect x="3.5" y="4" width="7" height="16" rx="1.6"/><rect x="13.5" y="4" width="7" height="16" rx="1.6"/>',
  raccolta: '<path d="M6.5 3.5h11v17l-5.5-3.8-5.5 3.8z"/>',
  recenti: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  prova: '<path d="M8 5v14l11-7z"/>',
  giu: '<path d="m6 9 6 6 6-6"/>',
  destra: '<path d="m9 6 6 6-6 6"/>',
  sinistra: '<path d="m15 6-6 6 6 6"/>',
  stampa: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.6"/><path d="M7 14h10v6.5H7z"/>',
  scarica: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M4.5 20h15"/>',
  carica: '<path d="M12 20V9m-4.5 4.5L12 9l4.5 4.5M4.5 4h15"/>',
  piu: '<path d="M12 5v14M5 12h14"/>',
  matita: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  cestino: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  casa: '<path d="M4 11.5 12 4.5l8 7V20h-5.2v-5.6H9.2V20H4z"/>',
  esterno: '<path d="M14 4h6v6M20 4l-8.5 8.5M18 14v6H4V6h6"/>',
  spunta: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  tastiera: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  libro: '<path d="M4 4.5h6.5A2.5 2.5 0 0 1 13 7v13a2 2 0 0 0-2-2H4z"/><path d="M20 4.5h-6.5A2.5 2.5 0 0 0 11 7v13a2 2 0 0 1 2-2h7z"/>',
  filtro: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>',
}
export const icona = (nome, classe = '') => `<svg class="ic${classe ? ` ${classe}` : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONE[nome] ?? ''}</svg>`
