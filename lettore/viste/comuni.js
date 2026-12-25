import { delFrontend,dettaglioFrontend } from '../atlante/frontend.js'
import { deiBackend,dettaglioBackend } from '../atlante/backend.js'
import { diScorte,dettaglioGui } from '../atlante/scorte.js'
// Pezzi di interfaccia usati da più viste: righe delle tabelle, dettaglio di una voce,
// blocchi di codice, briciole di pane. Restituiscono HTML; gli eventi li gestisce app.js.
import { ctx, cat, arg, tinta } from '../contesto.js'
import { e, icona, plurale } from '../util.js'
import { linguaDi, nomeLingua } from '../colora.js'
import { contiene, PREFERITI } from '../raccolte.js'
import { provabile } from '../esegui.js'

export const STATI = {
  E: ['Eseguito', 'l’esempio è stato eseguito e la sua uscita controllata'],
  C: ['Compilato', 'il codice è stato compilato o controllato nei tipi'],
  S: ['Sintassi controllata', 'è stato controllato che il codice sia scritto bene'],
  D: ['Da documentazione', 'non eseguibile qui: controllato sulla documentazione ufficiale'],
}
export const LIVELLI = { 1: 'base', 2: 'medio', 3: 'avanzato' }

export const badge = (st) => (STATI[st]
  ? `<span class="badge b-${st}" title="${STATI[st][0]}: ${STATI[st][1]}"><span aria-hidden="true">${st}</span><span class="vh">${STATI[st][0]}</span></span>`
  : '')

export const livello = (lv = 1) => `<span class="lv" data-lv="${lv}" title="Livello ${LIVELLI[lv] ?? 'base'}"><i></i><i></i><i></i><span class="vh">Livello ${LIVELLI[lv] ?? 'base'}</span></span>`

export const testoStella = (si) => (si ? 'Nei preferiti' : 'Aggiungi ai preferiti')
export function stella(id, conTesto = false) {
  const si = contiene(ctx.raccolte, PREFERITI, id)
  const etichetta = conTesto ? `<span class="solo-largo">${testoStella(si)}</span><span class="solo-corto">Preferito</span>` : '<span class="vh">Preferito</span>'
  return `<button type="button" class="stella${conTesto ? ' con-testo' : ''}" data-fa="stella" data-id="${e(id)}" aria-pressed="${si}" title="${si ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'} (tasto s)">${icona('stella')}${etichetta}</button>`
}

export const sigla = (c, grande = false) => (c ? `<span class="sigla${grande ? ' grande' : ''}" style="--tinta:${tinta(c.id)}" aria-hidden="true">${e(c.sigla)}</span>` : '')

// La lingua e il testo dell’esempio da mostrare nella tabella.
export function esempioDi(v) {
  if (v.k) return { l: v.k.l, t: v.k.t }
  if (v.tp === 'r' && v.cm) return { l: v.cm.l, t: v.cm.t }
  if (v.tp === 'a' && v.va?.length) return varianteScelta(v)
  return null
}
export function varianteScelta(v) {
  const voluta = ctx.memoria?.leggi('variante', null)
  return v.va.find((x) => linguaDi(x.l) === voluta) ?? v.va[0]
}

// Le righe di import in testa (#include, import, use, using…): nell’anteprima diventano una riga sola.
const IMPORT = /^\s*(?:#\s*include\b|import\b|from\s+\S+\s+import\b|use\s|using\s+[\w.]+;|package\s|extern crate\b)/
function testaImport(righe) {
  let k = 0
  if (/^import \($/.test(righe[0] ?? '')) k = righe.indexOf(')') + 1
  else while (k < righe.length && IMPORT.test(righe[k])) k++
  const importate = k
  while (k < righe.length && !righe[k].trim()) k++
  return importate >= 1 && k >= 2 && righe.length - k >= 2 ? { k, importate: righe.slice(0, importate).filter((r) => IMPORT.test(r) || /^\s*"/.test(r)).length || importate } : null
}

export function codiceBreve(testo, lingua) {
  const l = e(linguaDi(lingua))
  const righe = testo.split('\n')
  const n = righe.length
  const testa = testaImport(righe)
  const codice = testa
    ? `<code class="testa-es" data-l="${l}">${e(righe.slice(0, testa.k).join('\n'))}\n</code><span class="segno-es">${testa.importate === 1 ? '1 riga di import' : `${testa.importate} righe di import`} …</span><code data-l="${l}">${e(righe.slice(testa.k).join('\n'))}</code>`
    : `<code data-l="${l}">${e(testo)}</code>`
  const visibili = testa ? n - testa.k + 1 : n
  return `<div class="es${testa ? ' con-testa' : ''}" data-righe="${Math.min(visibili, 9)}"><pre>${codice}</pre>${visibili > 3 || testa ? `<button type="button" class="tutto" data-fa="tutto" aria-expanded="false"><span class="piu">Mostra tutto · ${n} righe</span><span class="meno">Riduci</span></button>` : ''}</div>`
}

export function figura(testo, lingua, { titolo, uscita, prova = false, classe = '' } = {}) {
  const l = linguaDi(lingua)
  return `<figure class="codice${classe ? ` ${classe}` : ''}" data-l="${e(l)}"><figcaption><span class="lingua">${e(titolo ?? nomeLingua(l))}</span><span class="tasti">${prova ? `<button type="button" data-fa="prova">${icona('prova')}Prova</button>` : ''}<button type="button" data-fa="copia">${icona('copia')}Copia</button></span></figcaption><pre tabindex="0"><code data-l="${e(l)}">${e(testo)}</code></pre>${uscita != null && uscita !== '' ? `<div class="uscita"><span class="etichetta">Uscita</span><pre><samp>${e(uscita)}</samp></pre></div>` : ''}</figure>`
}

const tipoVoce = (v) => (v.tp === 'r' ? '<span class="tipo">Ricetta</span>' : v.tp === 'a' ? '<span class="tipo">Algoritmo</span>' : '')

// dove: '' · 'arg' (argomento sotto il titolo) · 'cat' (catalogo e argomento)
export function rigaVoce(v, { dove = '', togli = '' } = {}) {
  const c = cat(v.cat)
  const a = arg(v.arg)
  const es = esempioDi(v)
  const luogo = dove === 'cat' ? `<span class="dove">${sigla(c)}<span>${e(c?.titolo ?? '')} · ${e(a?.titolo ?? '')}</span></span>`
    : dove === 'arg' ? `<span class="dove"><span>${e(a?.titolo ?? '')}</span></span>` : ''
  const sint = v.s ? `<code>${e(v.s)}</code>` : v.tp === 'a' ? `<span class="costi"><span class="costo">${e(v.tm ?? '')}</span><span class="costo">${e(v.sp ?? '')}</span></span>` : ''
  const via = togli ? `<button type="button" class="togli" data-fa="togli" data-racc="${e(togli)}" data-id="${e(v.id)}" title="Togli dalla raccolta">${icona('chiudi')}<span class="vh">Togli dalla raccolta</span></button>` : ''
  return `<tr class="riga" data-id="${e(v.id)}" style="--tinta:${tinta(v.cat)}"><th scope="row" class="c-voce"><button type="button" class="apri" data-fa="apri" aria-expanded="false">${icona('destra', 'freccia')}<span class="t">${e(v.t)}</span></button>${tipoVoce(v)}${luogo}</th><td class="c-sint">${sint}</td><td class="c-cosa">${v.c ?? ''}</td><td class="c-es">${es ? codiceBreve(es.t, es.l) : ''}${v.u!=null&&v.u.length<70?`<small class="esito-breve">→ ${e(v.u)}</small>`:''}</td><td class="c-stato"><div class="stato">${livello(v.lv)}${badge(v.st)}${stella(v.id)}${via}</div></td></tr><tr class="dettaglio" hidden><td colspan="5"></td></tr>`
}

export function tabellaVoci(voci, opz = {}) {
  if (!voci.length) return ''
  return `<table class="voci${opz.classe ? ` ${opz.classe}` : ''}"><colgroup><col class="k-voce"><col class="k-sint"><col class="k-cosa"><col class="k-es"><col class="k-stato"></colgroup><thead><tr><th scope="col">Voce</th><th scope="col">Sintassi</th><th scope="col">Cosa fa</th><th scope="col">Esempio</th><th scope="col"><span class="vh">Livello, verifica e preferito</span></th></tr></thead><tbody>${voci.map((v) => rigaVoce(v, opz)).join('')}</tbody></table>`
}

// ---------- dettaglio di una voce ----------
function menuRaccolte(v) {
  const dove = ctx.raccolte.raccolte.filter((r) => r.voci.includes(v.id)).length
  return `<details class="menu-raccolte"><summary>${icona('raccolta')}Raccolte${dove ? ` <span class="quante">${dove}</span>` : ''}</summary><div class="menu" role="group" aria-label="Raccolte di questa voce">${ctx.raccolte.raccolte.map((r) => `<label><input type="checkbox" data-fa="in-raccolta" data-racc="${e(r.id)}" data-id="${e(v.id)}"${r.voci.includes(v.id) ? ' checked' : ''}><span>${e(r.nome)}</span><small>${r.voci.length}</small></label>`).join('')}<form class="nuova" data-fa="nuova-raccolta" data-id="${e(v.id)}"><input name="nome" maxlength="60" placeholder="Nuova raccolta…" aria-label="Nome della nuova raccolta" autocomplete="off"><button type="submit">${icona('piu')}<span class="vh">Crea e aggiungi</span></button></form></div></details>`
}

function azioni(v, pagina) {
  const meta = [v.d ? `<span class="da">Da ${e(v.d)}</span>` : '', STATI[v.st] ? `<span>${badge(v.st)} ${STATI[v.st][0]}</span>` : '', `<span>${livello(v.lv)} ${LIVELLI[v.lv ?? 1]}</span>`].filter(Boolean).join('')
  return `<div class="azioni-voce">${stella(v.id, true)}${menuRaccolte(v)}<button type="button" data-fa="collegamento" data-id="${e(v.id)}" title="Copia il collegamento a questa voce">${icona('link')}<span class="solo-largo">Copia collegamento</span><span class="solo-corto">Link</span></button>${pagina ? '' : `<a class="bottone" href="#v/${e(v.id)}" title="Apri la voce in una pagina sua">${icona('esterno')}<span class="solo-largo">Apri la scheda</span><span class="solo-corto">Scheda</span></a>`}<span class="meta">${meta}</span></div>`
}

function prepara(p) {
  if (!p?.length) return ''
  return `<details class="prepara"><summary>Preparazione <small>codice eseguito prima dell’esempio</small></summary>${p.map((x) => figura(x.t, x.l, { titolo: `Preparazione · ${nomeLingua(x.l)}` })).join('')}</details>`
}

const puoProvare = (v, l, t) => v.st === 'E' && provabile(linguaDi(l), t)

function ricetta(v) {
  const passi = (v.ps ?? []).map((p, i) => `<tr><th scope="row"><span class="num">${i + 1}</span><span>${e(p.t)}</span></th><td>${p.c ?? ''}</td><td>${p.k ? codiceBreve(p.k.t, p.k.l) : ''}</td></tr>`).join('')
  return `<section class="ricetta"><h3>Passi</h3><table class="passi"><colgroup><col class="k-passo"><col class="k-cosa"><col class="k-codice"></colgroup><thead><tr><th scope="col">Passo</th><th scope="col">Cosa</th><th scope="col">Codice</th></tr></thead><tbody>${passi}</tbody></table>${v.cm ? `<h3>Programma completo</h3>${prepara(v.p)}${figura(v.cm.t, v.cm.l, { uscita: v.u, prova: puoProvare(v, v.cm.l, v.cm.t) })}` : ''}</section>`
}

function algoritmo(v) {
  const scelta = varianteScelta(v)
  const linguette = (v.va ?? []).map((x) => `<button type="button" role="tab" data-fa="variante" data-l="${e(linguaDi(x.l))}" aria-selected="${x === scelta}">${e(nomeLingua(x.l))}</button>`).join('')
  const pannelli = (v.va ?? []).map((x) => `<div class="variante" role="tabpanel" data-l="${e(linguaDi(x.l))}"${x === scelta ? '' : ' hidden'}>${figura(x.t, x.l, { uscita: x.u, prova: puoProvare(v, x.l, x.t) })}</div>`).join('')
  return `<section class="algoritmo"><p class="costi grandi"><span class="costo"><b>Tempo</b> ${e(v.tm ?? '—')}</span><span class="costo"><b>Spazio</b> ${e(v.sp ?? '—')}</span></p>${v.pa?.length ? `<h3>Passi</h3><ol class="passi-alg">${v.pa.map((p) => `<li>${p}</li>`).join('')}</ol>` : ''}<h3>Codice</h3><div class="varianti">${v.va?.length > 1 ? `<div class="linguette-codice" role="tablist" aria-label="Linguaggio">${linguette}</div>` : ''}${pannelli}</div></section>`
}

function vedi(ids) {
  const voci = ids.map((id) => ctx.D.perId.get(id)).filter(Boolean)
  if (!voci.length) return ''
  return `<section class="vedi"><h3>Vedi anche</h3><ul class="chips">${voci.map((x) => `<li><a href="#v/${e(x.id)}">${sigla(cat(x.cat))}<span>${e(x.t)}</span></a></li>`).join('')}</ul></section>`
}

export function stessoConcetto(v) {
  return (ctx.D.perConcetto.get(v.co) ?? []).filter((x) => x.id !== v.id)
}

function confrontaBreve(v) {
  const altri = stessoConcetto(v)
  if (!altri.length) return ''
  const nome = ctx.D.concetti[v.co]?.t ?? v.co
  return `<section class="mini-confronto"><h3>Confronta negli altri linguaggi <a class="tutti" href="#confronta/${e(v.co)}">${e(nome)}: tutti affiancati ${icona('destra')}</a></h3><ul class="chips">${altri.map((x) => `<li><a href="#v/${e(x.id)}" title="${e(cat(x.cat)?.titolo)}: ${e(x.t)}">${sigla(cat(x.cat))}${x.s ? `<code>${e(x.s)}</code>` : `<span>${e(x.t)}</span>`}</a></li>`).join('')}</ul></section>`
}

import { avanzata,dettaglioAvanzato } from '../atlante/avanzati.js'
import { deiDati,dettaglioDati } from '../atlante/laboratorio-dati.js'
import { delWeb,dettaglioWeb } from '../atlante/laboratorio-web.js'
import { delNet,dettaglioNet } from '../atlante/laboratorio-net.js'
import { delBanco,dettaglioBanco } from '../atlante/banco-qt.js'
import { dettaglioMagazzino, delMagazzino } from '../atlante/magazzino.js'
import { laboratorioPython, laboratorioServizi, dettaglioPython, dettaglioServizi } from '../atlante/python.js'
import { esempioDesktop } from '../atlante/desktop.js'
import { linkApi } from '../atlante/legami.js'
export function dettaglio(v, { pagina = false } = {}) {
  const parti = [azioni(v, pagina), `<div class="modi"><button data-lavoro="scheda" data-id="${e(v.id)}">＋ Scheda</button><button data-lavoro="nota" data-id="${e(v.id)}">Note e codice</button>${linkApi(v)}</div>`]
  if (v.n) parti.push(`<div class="nota">${v.n}</div>`)
  if (v.tp === 'r') parti.push(ricetta(v))
  else if (v.tp === 'a') parti.push(algoritmo(v))
  else if (delFrontend(v)) parti.push(dettaglioFrontend(v,figura))
  else if (deiBackend(v)) parti.push(dettaglioBackend(v,figura))
  else if (diScorte(v)) parti.push(dettaglioGui(v,figura))
  else if (avanzata(v)) parti.push(dettaglioAvanzato(v,figura))
  else if (deiDati(v)) parti.push(dettaglioDati(v,figura))
  else if (delWeb(v)) parti.push(dettaglioWeb(v,figura))
  else if (delNet(v)) parti.push(dettaglioNet(v,figura))
  else if (delBanco(v)) parti.push(dettaglioBanco(v,figura))
  else if (delMagazzino(v)) parti.push(dettaglioMagazzino(v,figura))
  else if (laboratorioPython(v)) parti.push(dettaglioPython(v,figura))
  else if (laboratorioServizi(v)) parti.push(dettaglioServizi(v,figura))
  else if (['wpf','avalonia','maui','blazor'].includes(v.cat) && v.k) parti.push(esempioDesktop(v,figura))
  else if (v.k) parti.push(prepara(v.p), figura(v.k.t, v.k.l, { uscita: v.u, prova: !v.p?.length && puoProvare(v, v.k.l, v.k.t) }))
  if (v.v?.length) parti.push(vedi(v.v))
  if (v.co && !pagina) parti.push(confrontaBreve(v))
  return `<div class="dentro-voce">${parti.join('')}</div>`
}

// ---------- pezzi di pagina ----------
export function briciole(passi) {
  return `<nav class="briciole" aria-label="Sei qui"><ol><li><a href="#/">${icona('casa')}<span class="vh">Inizio</span></a></li>${passi.map(([t, h], i) => (i === passi.length - 1 || !h ? `<li aria-current="page">${e(t)}</li>` : `<li><a href="${h}">${e(t)}</a></li>`)).join('')}</ol></nav>`
}

export function vuoto(nome, titolo, testo, azione = '') {
  return `<div class="vuoto">${icona(nome)}<p class="vuoto-t">${titolo}</p>${testo ? `<p>${testo}</p>` : ''}${azione}</div>`
}

export const conteggio = (n) => plurale(n, 'voce', 'voci')

// Una lista compatta di voci (home, recenti): titolo e catalogo.
export function elencoBreve(voci) {
  return `<ul class="elenco-breve">${voci.map((v) => `<li style="--tinta:${tinta(v.cat)}"><a href="#v/${e(v.id)}">${sigla(cat(v.cat))}<span class="t">${e(v.t)}</span><span class="dove">${e(cat(v.cat)?.titolo ?? '')} · ${e(arg(v.arg)?.titolo ?? '')}</span></a></li>`).join('')}</ul>`
}

export function filtriLivello(scelti, fa = 'livello') {
  return `<div class="livelli" role="group" aria-label="Livello">${[1, 2, 3].map((l) => `<button type="button" class="pillola" data-fa="${fa}" data-lv="${l}" aria-pressed="${scelti.includes(String(l))}">${livello(l)}${LIVELLI[l]}</button>`).join('')}</div>`
}
