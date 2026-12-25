import { linkFrontend } from '../atlante/frontend.js'
import { linkBackend } from '../atlante/backend.js'
import { linkGui } from '../atlante/scorte.js'
// Area (#area/<id>), catalogo (#c/<id>) e argomento (#a/<id>).
import { linkAvanzato } from '../atlante/avanzati.js'
import { linkDati } from '../atlante/laboratorio-dati.js'
import { linkWeb } from '../atlante/laboratorio-web.js'
import { linkNet } from '../atlante/laboratorio-net.js'
import { linkBanco } from '../atlante/banco-qt.js'
import { linkMagazzino } from '../atlante/magazzino.js'
import { pulsantiLaboratorio } from '../atlante/python.js'
import { azioniDesktop } from '../atlante/desktop.js'
import { catalogoApi } from '../atlante/api.js'
import { sottoindice } from '../atlante/percorsi.js'
import { ctx, cat, arg, tinta, tintaArea } from '../contesto.js'
import { e, icona, inLinea, numero, plurale } from '../util.js'
import { briciole, conteggio, filtriLivello, sigla, tabellaVoci, vuoto } from './comuni.js'

export function area(r) {
  const a = ctx.D.areaPerId.get(r.id)
  if (!a) return null
  const carte = a.cataloghi.map((id) => {
    const c = cat(id)
    const argomenti = c.argomenti.map(arg)
    return `<article class="carta-cat" style="--tinta:${tinta(id)}"><a class="testa-cat" href="#c/${e(id)}">${sigla(c, true)}<span><span class="t">${e(c.titolo)}</span><small>${conteggio(c.n)} · ${plurale(argomenti.length, 'argomento', 'argomenti')}</small></span></a>${c.descrizione ? `<p class="desc">${e(c.descrizione)}</p>` : ''}<ul class="argomenti-mini">${argomenti.slice(0, 8).map((x) => `<li><a href="#a/${e(x.id)}">${e(x.titolo)}</a></li>`).join('')}${argomenti.length > 8 ? `<li><a class="altro" href="#c/${e(id)}">altri ${argomenti.length - 8}…</a></li>` : ''}</ul></article>`
  }).join('')
  return `<div class="vista-area" style="--tinta:${tintaArea(a)}">
${briciole([[a.titolo]])}
<header class="testata"><p class="occhiello"><span class="linguetta-mini">Area ${a.n}</span></p><h1>${e(a.titolo)}</h1>${a.descrizione ? `<p class="intro">${e(a.descrizione)}</p>` : ''}</header>
${carte ? `<div class="griglia-cat">${carte}</div>` : vuoto('libro', 'Quest’area è in preparazione', 'I cataloghi arriveranno con le prossime ondate.')}
</div>`
}

export function catalogo(r) {
  const c = cat(r.id)
  if (!c) return null
  const a = ctx.D.areaPerId.get(c.area)
  const argomenti = c.argomenti.map(arg)
  const voci = argomenti.flatMap((x) => x.voci).map((id) => ctx.D.perId.get(id))
  const provate = voci.filter((v) => v.st === 'E' || v.st === 'C').length
  const conConcetti = ctx.D.conConcetti.includes(c.id)
  const scheda = c.scheda?.length ? `<h2>Scheda</h2><table class="scheda-tab"><tbody>${c.scheda.map(([k, v]) => `<tr><th scope="row">${inLinea(k)}</th><td>${inLinea(v)}</td></tr>`).join('')}</tbody></table>` : ''
  const fonti = c.fonti?.length ? `<h2>Fonti</h2><ul class="fonti">${c.fonti.map((f) => `<li><a href="${e(f.u)}" target="_blank" rel="noopener noreferrer">${e(f.t)}${icona('esterno')}</a></li>`).join('')}</ul>` : ''
  // Cataloghi collegati (es. il DOM e Node.js nella pagina di JavaScript): i loro argomenti, qui sotto.
  const collegati = (c.cg ?? []).map(cat).filter(Boolean)
  const altri = collegati.map((k) => {
    const lista = k.argomenti.map(arg)
    return `<section class="collegato" style="--tinta:${tinta(k.id)}" aria-label="${e(k.titolo)}">
    <h2 class="testa-collegato"><a class="testa-cat" href="#c/${e(k.id)}">${sigla(k, true)}<span><span class="t">${e(k.titolo)}</span><small>${conteggio(k.n)} · ${plurale(lista.length, 'argomento', 'argomenti')} · catalogo collegato</small></span></a></h2>
    ${k.descrizione ? `<p class="desc">${e(k.descrizione)}</p>` : ''}
    <ol class="lista-argomenti">${lista.map((x, i) => `<li data-titolo="${e(x.titolo.toLowerCase())}"><a href="#a/${e(x.id)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${e(x.titolo)}${x.intro ? `<small>${e(x.intro)}</small>` : ''}</span><span class="quante">${numero(x.voci.length)}</span></a></li>`).join('')}</ol>
  </section>`
  }).join('')
  const ancheIn = collegati.length ? `<p class="anche-in">Qui sotto anche ${collegati.map((k) => `<a href="#c/${e(k.id)}">${e(k.titolo)}</a>`).join(' e ')}.</p>` : ''
  return `<div class="vista-catalogo" style="--tinta:${tinta(c.id)}">
${briciole([[a?.titolo ?? '', a ? `#area/${a.id}` : ''], [c.titolo]].filter(([t]) => t))}
<header class="testata"><div class="titolo-cat">${sigla(c, true)}<h1>${e(c.titolo)}</h1></div>${linkFrontend(c)}${linkBackend(c)}${linkGui(c)}${linkAvanzato(c)}${linkDati(c)}${linkWeb(c)}${linkNet(c)}${linkBanco(c)}${linkMagazzino(c)}${pulsantiLaboratorio(c)}${azioniDesktop(c)}${catalogoApi(c.id)}${c.descrizione ? `<p class="intro">${e(c.descrizione)}</p>` : ''}
<p class="numeri"><span><b>${numero(voci.length)}</b> voci</span><span><b>${numero(argomenti.length)}</b> argomenti</span>${voci.length ? `<span><b>${Math.round((provate / voci.length) * 100)}%</b> eseguite o compilate</span>` : ''}${conConcetti ? `<a class="bottone" href="#confronta">${icona('confronta')}Confronta con altri linguaggi</a>` : ''}</p></header>
<div class="cat-griglia">
  <section class="argomenti-cat" aria-label="Argomenti">
    <div class="filtro-rapido">${icona('filtro')}<input type="search" data-fa="filtra-catalogo" data-cat="${e([c.id, ...collegati.map((k) => k.id)].join(' '))}" placeholder="Filtra argomenti e voci di ${e(c.titolo)}${collegati.length ? ` e collegati` : ''}…" aria-label="Filtra argomenti e voci di ${e(c.titolo)}" autocomplete="off" spellcheck="false"></div>
    ${ancheIn}
    <ol class="lista-argomenti">${argomenti.map((x, i) => `<li data-titolo="${e(x.titolo.toLowerCase())}"><a href="#a/${e(x.id)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${e(x.titolo)}${x.intro ? `<small>${e(x.intro)}</small>` : ''}</span><span class="quante">${numero(x.voci.length)}</span></a></li>`).join('')}</ol>
    <div class="risultati-rapidi" aria-live="polite"></div>
    ${altri}
  </section>
  ${scheda || fonti ? `<aside class="scheda">${scheda}${fonti}</aside>` : ''}
</div>
</div>`
}

export function argomento(r) {
  const a = arg(r.id)
  if (!a) return null
  const c = cat(a.cat)
  const area = ctx.D.areaPerId.get(c?.area)
  const voci = a.voci.map((id) => ctx.D.perId.get(id))
  const i = c.argomenti.indexOf(a.padre || a.id)
  const prima = arg(c.argomenti[i - 1]), dopo = arg(c.argomenti[i + 1])
  const navi = `<nav class="avanti" aria-label="Altri argomenti">${prima ? `<a class="prec" href="#a/${e(prima.id)}">${icona('sinistra')}<span><small>Argomento precedente</small>${e(prima.titolo)}</span></a>` : '<span></span>'}${dopo ? `<a class="succ" href="#a/${e(dopo.id)}"><span><small>Argomento successivo</small>${e(dopo.titolo)}</span>${icona('destra')}</a>` : ''}</nav>`
  return `<div class="vista-argomento" style="--tinta:${tinta(c.id)}">
${briciole([[area?.titolo ?? '', area ? `#area/${area.id}` : ''], [c.titolo, `#c/${c.id}`], [a.titolo]].filter(([t]) => t))}
<header class="testata"><p class="occhiello">${sigla(c)}<a href="#c/${e(c.id)}">${e(c.titolo)}</a></p><h1>${e(a.titolo)}</h1>${a.intro ? `<p class="intro">${e(a.intro)}</p>` : ''}</header>
${sottoindice(a)}
<div class="barra-tabella">
  <div class="filtro-rapido">${icona('filtro')}<input type="search" data-fa="filtra-tabella" placeholder="Filtra le ${voci.length} voci…" aria-label="Filtra le voci di questo argomento" autocomplete="off" spellcheck="false"></div>
  ${filtriLivello([], 'livello-tabella')}
  <button type="button" class="pillola" data-fa="apri-tutte" aria-pressed="false">${icona('giu')}<span>Apri tutte</span></button>
  <span class="quante-viste" aria-live="polite">${conteggio(voci.length)}</span>
</div>
${voci.length ? tabellaVoci(voci) : vuoto('libro', 'Argomento ancora vuoto', '')}
<p class="nessuna" hidden>Nessuna voce corrisponde al filtro.</p>
${navi}
</div>`
}
