// Risultati della ricerca (#cerca/<testo>?area=…&cat=…&lv=…&racc=…), raggruppati per catalogo.
import { nelGruppo, gruppoDi } from '../../registro/priorita.mjs'
import { filtriExtra, modalita, inAmbito } from '../atlante/api.js'
import { ctx, cat, tinta, tintaArea } from '../contesto.js'
import { e, icona, numero } from '../util.js'
import { cerca } from '../ricerca.js'
import { hashDi } from '../stato.js'
import { trova } from '../raccolte.js'
import { filtriLivello, sigla, tabellaVoci, vuoto } from './comuni.js'
import { ESEMPI } from './home.js'

export const PER_GRUPPO = 8

function barraFiltri(f, prefisso) {
  const D = ctx.D
  const cataloghi = D.cataloghi.filter((c) => (!f.area || c.area === f.area) && nelGruppo(c.id,f.gruppo))
  const opz = (v, t, s) => `<option value="${e(v)}"${s ? ' selected' : ''}>${e(t)}</option>`
  const attivi = Object.keys(f).filter(k=>k!=='modo'&&f[k]).length
  // Sul telefono i filtri stanno in un pannello che si apre; sullo schermo grande sono sempre visibili.
  const largo = typeof matchMedia !== 'function' || matchMedia('(min-width: 761px)').matches
  return `<details class="pannello-filtri"${largo || attivi ? ' open' : ''}><summary class="pillola">${icona('filtro')}Filtri${attivi ? ` <small>${attivi} attivi</small>` : ''}</summary><div class="filtri" role="group" aria-label="Filtri" data-modo="${e(f.modo)}">
<label class="scelta"><span>Area</span><select data-fa="filtro" data-chiave="area">${opz('', 'Tutte le aree', !f.area)}${D.aree.filter((a) => a.cataloghi.length).map((a) => opz(a.id, a.titolo, f.area === a.id)).join('')}</select></label>
<label class="scelta"><span>Catalogo</span><select data-fa="filtro" data-chiave="cat"${prefisso ? ' disabled' : ''}>${opz('', 'Tutti i cataloghi', !f.cat)}${cataloghi.map((c) => opz(c.id, c.titolo, f.cat === c.id)).join('')}</select></label>
${filtriExtra(f)}
${filtriLivello([...(f.lv ?? '')], 'livello-cerca')}
<label class="scelta"><span>Raccolta</span><select data-fa="filtro" data-chiave="racc">${opz('', 'Tutte le voci', !f.racc)}${ctx.raccolte.raccolte.map((r) => opz(r.id, `${r.nome} (${r.voci.length})`, f.racc === r.id)).join('')}</select></label>
${attivi ? `<a class="azzera" href="${e(hashDi({ vista: 'cerca', testo: ctx.rotta.testo ?? '',filtri:{modo:f.modo} }))}">${icona('chiudi')}Azzera filtri</a>` : ''}
</div></details>`
}

function guida() {
  const ricerche = ctx.memoria.leggi('ricerche', [])
  return `<div class="guida-cerca">
<h1>Cerca nel prontuario</h1>
<ul class="consigli">
<li><b>Scrivi il compito</b> come lo diresti a voce: <a href="#cerca/${encodeURIComponent('leggere un file riga per riga')}">leggere un file riga per riga</a>.</li>
<li><b>Scegli il catalogo</b> con un prefisso: <a href="#cerca/${encodeURIComponent('py: ordinare')}"><code>py: ordinare</code></a>, <code>rust: vec</code>, <code>sql: join</code>.</li>
<li><b>Frase esatta</b> tra virgolette: <code>"riga per riga"</code>.</li>
<li><b>Codice letterale</b> così com’è: <a href="#cerca/%3F."><code>?.</code></a>, <code>::</code>, <code>=&gt;</code>, <code>std::vector&lt;int&gt;</code>, <code>SELECT *</code>.</li>
<li><b>Accenti e maiuscole</b> non contano; «ordinare», «ordina» e «ordinamento» trovano le stesse voci.</li>
</ul>
${ricerche.length ? `<h2 class="sezione">${icona('recenti')}Ricerche recenti</h2><p class="chips-riga">${ricerche.map((x) => `<a class="pillola" href="#cerca/${encodeURIComponent(x)}">${e(x)}</a>`).join('')}</p>` : `<h2 class="sezione">Per cominciare</h2><p class="chips-riga">${ESEMPI.map((x) => `<a class="pillola" href="#cerca/${encodeURIComponent(x)}">${e(x)}</a>`).join('')}</p>`}
</div>`
}

export function risultati(r) {
  const testo = r.testo ?? ''
  const f = r.filtri ?? {}
  if (!testo.trim()&&f.modo!=='api') {
    ctx.risultati = null
    const gruppo=gruppoDi(f.gruppo)
    return `<div class="vista-cerca">${modalita(r)}${barraFiltri(f,null)}
      ${gruppo?`<p>Ricerca limitata a <b>${e(gruppo.titolo)}</b>. Scrivi nella barra in alto.</p>`:''}${guida()}</div>`
  }
  let solo = f.racc ? new Set(trova(ctx.raccolte, f.racc)?.voci ?? []) : null
  if (f.arg || f.lingua || f.ambito || f.gruppo) solo = new Set(ctx.D.voci.filter(v =>
    nelGruppo(v.cat,f.gruppo) && (!solo || solo.has(v.id)) && (!f.arg || v.arg===f.arg) &&
    (!f.lingua || cat(v.cat)?.lingua===f.lingua || v.k?.l===f.lingua) &&
    (!f.ambito || inAmbito(cat(v.cat),f.ambito))).map(v=>v.id))
  const t0 = performance.now()
  const ris = cerca(ctx.indice, testo, { area: f.area, cat: f.cat, lv: f.lv, solo, aree: ctx.D.areaPerId }, { quante: f.modo==='api'?0:400 })
  const ms = Math.max(1, Math.round(performance.now() - t0))
  ctx.risultati = ris
  const prefisso = ris.cat ? cat(ris.cat) : null
  const gruppi = new Map()
  for (const x of ris.voci) {
    if (!gruppi.has(x.v.cat)) gruppi.set(x.v.cat, [])
    gruppi.get(x.v.cat).push(x.v)
  }
  const forse = ris.suggerimento ? `<p class="forse">${icona('cerca')}Forse cercavi <a href="${e(hashDi({ vista: 'cerca', testo: ris.suggerimento, filtri: f }))}">${e(ris.suggerimento)}</a>?</p>` : ''
  let corpo
  if (!ris.voci.length) {
    corpo = vuoto('cerca', 'Nessuna voce trovata', `Prova con altre parole, togli un filtro o cerca in tutte le voci.${ctx.indice.pronto ? '' : ' (L’indice si sta ancora preparando.)'}`)
  } else {
    corpo = [...gruppi].map(([id, voci]) => {
      const c = cat(id)
      const tutte = gruppi.size === 1
      const mostrate = tutte ? voci : voci.slice(0, PER_GRUPPO)
      return `<section class="gruppo" data-cat="${e(id)}" style="--tinta:${tinta(id)}"><h2 class="testa-gruppo"><a href="#c/${e(id)}">${sigla(c)}<span>${e(c?.titolo ?? id)}</span></a><small>${numero(voci.length)} ${voci.length === 1 ? 'voce' : 'voci'}</small></h2>${tabellaVoci(mostrate, { dove: 'arg' })}${voci.length > mostrate.length ? `<button type="button" class="altri" data-fa="altri" data-cat="${e(id)}">${icona('giu')}Mostra altre ${voci.length - mostrate.length} in ${e(c?.titolo ?? id)}</button>` : ''}</section>`
    }).join('')
  }
  const quante = ris.vicine
    ? `<p class="conteggio" role="status">Nessuna voce contiene tutte le parole di «${e(testo)}». ${ris.voci.length ? 'Ecco le più vicine.' : ''}</p>`
    : `<p class="conteggio" role="status"><b>${numero(ris.totale)}</b> ${ris.totale === 1 ? 'voce' : 'voci'} per «${e(testo)}»${gruppi.size > 1 ? ` in ${gruppi.size} cataloghi` : ''} <small>${ms} ms</small></p>`
  const area = f.area ? ctx.D.areaPerId.get(f.area) : null
  return `<div class="vista-cerca"${area ? ` style="--tinta:${tintaArea(area)}"` : ''}>
<header class="testata-cerca"><h1 class="vh">Risultati della ricerca</h1>${modalita(r)}${f.modo==='api'?'':quante}${prefisso ? `<p class="prefisso">${sigla(prefisso)}Solo <b>${e(prefisso.titolo)}</b>, dal prefisso <code>${e(ris.cat)}:</code></p>` : ''}${forse}${barraFiltri(f, !!prefisso)}</header>
${f.modo==='api'?'':corpo}
<section id="schede-api" aria-live="polite" hidden></section>
</div>`
}
