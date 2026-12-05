// Voce singola (#v/<id>): la scheda completa, con il confronto negli altri linguaggi.
import { ctx, cat, arg, tinta } from '../contesto.js'
import { e, icona } from '../util.js'
import { linguaDi } from '../colora.js'
import { briciole, codiceBreve, dettaglio, esempioDi, sigla, stessoConcetto } from './comuni.js'

function confronto(v) {
  const altri = stessoConcetto(v)
  if (!altri.length) return ''
  const nome = ctx.D.concetti[v.co]?.t ?? v.co
  const righe = [v, ...altri].map((x) => {
    const c = cat(x.cat)
    const es = esempioDi(x)
    return `<tr style="--tinta:${tinta(x.cat)}"${x === v ? ' class="questa"' : ''}><th scope="row">${sigla(c)}<span>${e(c?.titolo ?? '')}</span></th><td>${x === v ? `<b>${e(x.t)}</b>` : `<a href="#v/${e(x.id)}">${e(x.t)}</a>`}</td><td>${x.s ? `<code>${e(x.s)}</code>` : ''}</td><td>${es ? codiceBreve(es.t, es.l) : ''}</td></tr>`
  }).join('')
  return `<section class="confronto-voce"><h2>${icona('confronta')}Lo stesso negli altri linguaggi</h2><p class="intro-piccola">Concetto: <a href="#confronta/${e(v.co)}">${e(nome)}</a></p><table class="confronto-tab"><colgroup><col class="k-lingua"><col class="k-voce"><col class="k-sint"><col class="k-es"></colgroup><thead><tr><th scope="col">Linguaggio</th><th scope="col">Voce</th><th scope="col">Sintassi</th><th scope="col">Esempio</th></tr></thead><tbody>${righe}</tbody></table></section>`
}

export function voce(r) {
  const v = ctx.D.perId.get(r.id)
  if (!v) return null
  const c = cat(v.cat)
  const a = arg(v.arg)
  const area = ctx.D.areaPerId.get(c?.area)
  const lista = a?.voci ?? []
  const i = lista.indexOf(v.id)
  const prima = ctx.D.perId.get(lista[i - 1]), dopo = ctx.D.perId.get(lista[i + 1])
  const tipo = v.tp === 'r' ? '<span class="tipo">Ricetta</span>' : v.tp === 'a' ? '<span class="tipo">Algoritmo</span>' : ''
  const lingua = linguaDi(v.k?.l ?? v.cm?.l ?? c?.lingua)
  return `<article class="vista-voce" data-id="${e(v.id)}" style="--tinta:${tinta(v.cat)}">
${briciole([[area?.titolo ?? '', area ? `#area/${area.id}` : ''], [c?.titolo ?? '', `#c/${v.cat}`], [a?.titolo ?? '', `#a/${v.arg}`], [v.t]].filter(([t]) => t))}
<header class="testata"><p class="occhiello">${sigla(c)}<a href="#c/${e(v.cat)}">${e(c?.titolo ?? '')}</a><span class="sep" aria-hidden="true">·</span><a href="#a/${e(v.arg)}">${e(a?.titolo ?? '')}</a>${tipo}</p><h1>${e(v.t)}</h1>${v.c ? `<p class="cosa">${v.c}</p>` : ''}${v.s ? `<pre class="sintassi"><code data-l="${e(lingua)}">${e(v.s)}</code></pre>` : ''}</header>
${dettaglio(v, { pagina: true })}
${v.co ? confronto(v) : ''}
<nav class="avanti" aria-label="Altre voci di ${e(a?.titolo ?? '')}">${prima ? `<a class="prec" href="#v/${e(prima.id)}">${icona('sinistra')}<span><small>Voce precedente</small>${e(prima.t)}</span></a>` : '<span></span>'}${dopo ? `<a class="succ" href="#v/${e(dopo.id)}"><span><small>Voce successiva</small>${e(dopo.t)}</span>${icona('destra')}</a>` : ''}</nav>
</article>`
}
