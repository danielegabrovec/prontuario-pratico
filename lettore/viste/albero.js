// L’indice a sinistra: aree → cataloghi → argomenti del catalogo aperto, con i conteggi.
import { ramiTrasversali, scegliPercorso } from '../atlante/percorsi.js'
import { ctx, cat, arg, tintaArea } from '../contesto.js'
import { e, icona, numero } from '../util.js'

// Il catalogo e l’argomento della vista corrente.
export function posizione(r) {
  const D = ctx.D
  if (r.vista === 'catalogo') return { cat: r.id }
  if (r.vista === 'argomento') return { cat: arg(r.id)?.cat, arg: r.id }
  if (r.vista === 'voce') { const v = D.perId.get(r.id); return { cat: v?.cat, arg: v?.arg } }
  if (r.vista === 'area') return { area: r.id }
  return {}
}

export function albero(r) {
  const D = ctx.D
  const p = posizione(r)
  const areaAperta = p.area ?? cat(p.cat)?.area
  const scelta=ctx.memoria.leggi('percorso',0)
  const aree = ramiTrasversali(scelta,location.hash)||D.aree.filter((a) => a.cataloghi.length).map((a) => {
    const totale = a.cataloghi.reduce((s, id) => s + (cat(id)?.n ?? 0), 0)
    const cataloghi = a.cataloghi.map((id) => {
      const c = cat(id)
      const qui = id === p.cat
      const collegati = qui ? (c.cg ?? []).map(cat).filter(Boolean).map((k) => `<li class="collegato"><a href="#c/${e(k.id)}"><span class="t">${icona('destra')}${e(k.titolo)}</span><small>${numero(k.n)}</small></a></li>`).join('') : ''
      const argomenti = qui ? `<ul class="rami">${c.argomenti.map(arg).map((x) => `<li><a href="#a/${e(x.id)}"${x.id === p.arg ? ' aria-current="page"' : ''}><span class="t">${e(x.titolo)}</span><small>${numero(x.voci.length)}</small></a></li>`).join('')}${collegati}</ul>` : ''
      return `<li${qui ? ' class="qui"' : ''}><a href="#c/${e(id)}"${qui && r.vista === 'catalogo' ? ' aria-current="page"' : ''}><span class="t">${e(c.titolo)}</span><small>${numero(c.n)}</small></a>${argomenti}</li>`
    }).join('')
    return `<li class="ramo-area" style="--tinta:${tintaArea(a)}"><details${a.id === areaAperta ? ' open' : ''}><summary><span class="punto" aria-hidden="true"></span><span class="t">${e(a.titolo)}</span><small>${numero(totale)}</small></summary><ul>${cataloghi}</ul></details></li>`
  }).join('')
  return `<div class="indice-testa"><a href="#/" class="indice-casa">${icona('casa')}Inizio</a><button type="button" class="solo-stretto icona-sola" data-fa="chiudi-indice" title="Chiudi l’indice">${icona('chiudi')}<span class="vh">Chiudi l’indice</span></button></div>
${scegliPercorso(scelta)}
<ul class="albero">${aree}</ul>
<div class="indice-piede solo-stretto">
  <a href="#confronta">${icona('confronta')}Confronta</a><a href="#raccolte">${icona('raccolta')}Raccolte</a><a href="#recenti">${icona('recenti')}Cronologia</a>
  <button type="button" data-fa="tema">${icona('luna')}Tema chiaro o scuro</button><button type="button" data-fa="densita">${icona('compatta')}Densità delle tabelle</button>
</div>`
}
