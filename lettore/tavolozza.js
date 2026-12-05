// Tavolozza dei comandi (Ctrl+K): voci, argomenti, cataloghi, concetti e comandi (`>tema`…).
import { ctx, cat, arg, tinta } from './contesto.js'
import { $, e, icona } from './util.js'
import { analizza, cerca, corrisponde, normale } from './ricerca.js'
import { sigla } from './viste/comuni.js'

export function creaTavolozza(comandi) {
  const finestra = $('#tavolozza')
  const campo = $('#tv-q')
  const lista = $('#tv-lista')
  let elementi = []
  let attivo = 0

  const perComandi = (testo) => {
    const a = analizza(testo, ctx.indice)
    return comandi.filter((c) => !testo.trim() || corrisponde(normale(`${c.t} ${c.k ?? ''}`), a))
  }

  function trova(testo) {
    const D = ctx.D
    const t = testo.trim()
    if (t.startsWith('>')) return perComandi(t.slice(1)).map((c) => ({ ...c, tipo: 'Comando' }))
    if (!t) {
      const ricerche = ctx.memoria.leggi('ricerche', []).slice(0, 4).map((x) => ({ tipo: 'Ricerca recente', t: x, hash: `#cerca/${encodeURIComponent(x)}`, ic: 'recenti' }))
      const recenti = ctx.memoria.leggi('recenti', []).map((id) => D.perId.get(id)).filter(Boolean).slice(0, 4).map(daVoce)
      return [...ricerche, ...recenti.map((x) => ({ ...x, tipo: 'Aperta di recente' })), ...comandi.map((c) => ({ ...c, tipo: 'Comando' }))]
    }
    const a = analizza(t, ctx.indice)
    // Invio apre la prima: una voce con il titolo identico alla domanda va sempre in cima
    // (il motore la mette già prima; qui si garantisce anche a parità di punti).
    const esatto = (v) => a.esatta && normale(v.t).replace(/[^\p{L}\p{N}_#+]+/gu, ' ').trim() === a.esatta
    const trovate = cerca(ctx.indice, t, {}, { quante: 7 }).voci.filter((x) => !x.quanti || x.quanti === a.gruppi.length).slice(0, 7)
    const voci = [...trovate.filter((x) => esatto(x.v)), ...trovate.filter((x) => !esatto(x.v))].map((x) => daVoce(x.v))
    const argomenti = D.argomenti.filter((x) => corrisponde(normale(`${x.titolo} ${cat(x.cat)?.titolo} ${x.cat}`), a)).slice(0, 5)
      .map((x) => ({ tipo: 'Argomento', t: x.titolo, s: cat(x.cat)?.titolo, hash: `#a/${x.id}`, sigla: x.cat }))
    const cataloghi = D.cataloghi.filter((c) => corrisponde(normale(`${c.titolo} ${c.sigla} ${c.id} ${c.descrizione ?? ''}`), a)).slice(0, 4)
      .map((c) => ({ tipo: 'Catalogo', t: c.titolo, s: `${c.n} voci`, hash: `#c/${c.id}`, sigla: c.id }))
    const concetti = Object.entries(D.concetti).filter(([k, c]) => D.perConcetto.has(k) && corrisponde(normale(`${c.t} ${k}`), a)).slice(0, 4)
      .map(([k, c]) => ({ tipo: 'Confronta', t: c.t, s: `${D.perConcetto.get(k).length} linguaggi`, hash: `#confronta/${k}`, ic: 'confronta' }))
    const coms = perComandi(t).slice(0, 3).map((c) => ({ ...c, tipo: 'Comando' }))
    return [...voci, ...argomenti, ...cataloghi, ...concetti, ...coms, { tipo: 'Cerca', t: `Cerca «${t}» in tutte le voci`, hash: `#cerca/${encodeURIComponent(t)}`, ic: 'cerca' }]
  }

  const daVoce = (v) => ({ tipo: 'Voce', t: v.t, s: `${cat(v.cat)?.titolo} · ${arg(v.arg)?.titolo}`, hash: `#v/${v.id}`, sigla: v.cat })

  function disegna() {
    elementi = trova(campo.value)
    attivo = Math.min(attivo, Math.max(0, elementi.length - 1))
    let gruppo = ''
    lista.innerHTML = elementi.map((x, i) => {
      const testa = x.tipo !== gruppo ? `<li role="presentation" class="tv-gruppo">${e(x.tipo)}</li>` : ''
      gruppo = x.tipo
      const segno = x.sigla ? sigla(cat(x.sigla)) : icona(x.ic ?? 'destra')
      return `${testa}<li role="option" id="tv-${i}" data-i="${i}" aria-selected="${i === attivo}"${x.sigla ? ` style="--tinta:${tinta(x.sigla)}"` : ''}>${segno}<span class="tv-t">${e(x.t)}</span>${x.s ? `<span class="tv-s">${e(x.s)}</span>` : ''}</li>`
    }).join('') || '<li class="tv-vuoto" role="presentation">Niente da mostrare.</li>'
    campo.setAttribute('aria-activedescendant', elementi.length ? `tv-${attivo}` : '')
    lista.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }

  function sposta(d) {
    if (!elementi.length) return
    attivo = (attivo + d + elementi.length) % elementi.length
    lista.querySelectorAll('[role="option"]').forEach((li) => li.setAttribute('aria-selected', li.dataset.i === String(attivo)))
    campo.setAttribute('aria-activedescendant', `tv-${attivo}`)
    lista.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }

  function esegui(i) {
    const x = elementi[i]
    if (!x) return
    chiudi()
    if (x.hash) location.hash = x.hash
    else x.fa?.()
  }

  function apri(iniziale = '') {
    campo.value = iniziale
    attivo = 0
    disegna()
    if (!finestra.open) finestra.showModal()
    campo.focus()
    campo.setSelectionRange(campo.value.length, campo.value.length)
  }
  function chiudi() { if (finestra.open) finestra.close() }

  campo.addEventListener('input', () => { attivo = 0; disegna() })
  campo.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); sposta(1) }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); sposta(-1) }
    else if (ev.key === 'Enter') { ev.preventDefault(); esegui(attivo) }
  })
  lista.addEventListener('click', (ev) => { const li = ev.target.closest('[role="option"]'); if (li) esegui(Number(li.dataset.i)) })
  lista.addEventListener('mousemove', (ev) => {
    const li = ev.target.closest('[role="option"]')
    if (li && Number(li.dataset.i) !== attivo) { attivo = Number(li.dataset.i); sposta(0) }
  })
  finestra.addEventListener('click', (ev) => { if (ev.target === finestra) chiudi() })
  return { apri, chiudi, aperta: () => finestra.open }
}
