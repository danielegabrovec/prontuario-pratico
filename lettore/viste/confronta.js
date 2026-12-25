import { titoloFrontend,confrontoFrontend } from '../atlante/frontend.js'
import { titoloBackend,confrontoBackend } from '../atlante/backend.js'
import { titoloGui,confrontoGui } from '../atlante/scorte.js'
// Confronta: #confronta (scelta), #confronta/<dominio> (matrice concetti × linguaggi scelti),
// #confronta/<concetto> (un concetto in tutti i linguaggi).
import { avanzati,titoloAvanzato } from '../atlante/avanzati.js'
import { laboratorioDati,titoloDati } from '../atlante/laboratorio-dati.js'
import { laboratorioWeb,titoloWeb } from '../atlante/laboratorio-web.js'
import { laboratorioNet,titoloNet } from '../atlante/laboratorio-net.js'
import { bancoQt,titoloBanco } from '../atlante/banco-qt.js'
import { magazzino,titoloMagazzino } from '../atlante/magazzino.js'
import { confrontoPython } from '../atlante/python.js'
import { confrontoDesktop } from '../atlante/desktop.js'
import { ctx, cat, tinta } from '../contesto.js'
import { e, icona, numero, plurale } from '../util.js'
import { figura, badge, briciole, codiceBreve, esempioDi, sigla, tabellaVoci, vuoto } from './comuni.js'

const PREDEFINITI = ['py', 'js', 'java', 'rust', 'cs', 'go', 'cpp', 'c', 'ts']

export function lingueScelte() {
  const D = ctx.D
  const salvate = ctx.memoria.leggi('confronta', []).filter((id) => D.conConcetti.includes(id))
  if (salvate.length >= 2) return salvate.slice(0, 4)
  const base = PREDEFINITI.filter((id) => D.conConcetti.includes(id))
  return [...new Set([...salvate, ...base, ...D.conConcetti])].slice(0, 3)
}

function sceltaLingue(scelte) {
  const D = ctx.D
  return `<div class="scegli-lingue" role="group" aria-label="Linguaggi da confrontare"><span class="et">Linguaggi <small>da 2 a 4</small></span>${D.conConcetti.map((id) => `<button type="button" class="pillola lingua" data-fa="lingua-confronta" data-cat="${e(id)}" aria-pressed="${scelte.includes(id)}" style="--tinta:${tinta(id)}">${sigla(cat(id))}${e(cat(id).titolo)}</button>`).join('')}</div>`
}

const nomeDominio = (d) => ctx.D.domini[d] ?? d.charAt(0).toUpperCase() + d.slice(1)

function schedeDomini(attivo) {
  return `<nav class="domini" aria-label="Domini">${[...ctx.D.perDominio.keys()].map((d) => `<a class="pillola" href="#confronta/${e(d)}"${d === attivo ? ' aria-current="page"' : ''}>${e(nomeDominio(d))}<small>${ctx.D.perDominio.get(d).length}</small></a>`).join('')}</nav>`
}

function indice() {
  const D = ctx.D
  const scelte = lingueScelte()
  if (!D.perDominio.size) return `<div class="vista-confronta">
${briciole([['Confronta']])}<header class="testata"><h1>Confronta i linguaggi</h1></header>${vuoto('confronta', 'Ancora nessun concetto da confrontare', 'I concetti arrivano con le voci dei linguaggi.')}</div>`
  return `<div class="vista-confronta">
${briciole([['Confronta']])}
<header class="testata"><h1>Confronta i linguaggi</h1><p class="intro">La stessa operazione scritta in linguaggi diversi, una accanto all’altra. Scegli i linguaggi e un dominio.</p></header>
<nav class="modi"><a href="#confronta/client.righe.vue.angular">Laboratorio frontend</a><a href="#confronta/server.modifica.django.flask">Laboratorio backend</a><a href="#confronta/gui.elenco.tkinter.pyside">Scorte desktop</a><a href="#confronta/av.api.modifica.fastapi.aspnet">Dati avanzati</a><a href="#confronta/dati.connessioni.sqlite.py">Atlante dati</a><a href="#confronta/webreact.react.scorta-stato">Magazzino web</a><a href="#confronta/netapi.lista">Tre API a confronto</a><a href="#confronta/banco.avvio">Magazzino Qt</a><a href="#confronta/viste.eventi">GPUI e Slint</a><a href="#confronta/python.saluto">Interfacce Python</a><a href="#confronta/desktop.saluto">WPF e Avalonia a confronto</a><a href="#confronta/interfacce.saluto">.NET MAUI e Blazor a confronto</a></nav>
${sceltaLingue(scelte)}
<div class="griglia-domini">${[...D.perDominio].map(([d, concetti]) => `<a class="carta-dominio" href="#confronta/${e(d)}"><span class="t">${e(nomeDominio(d))}</span><small>${plurale(concetti.length, 'concetto', 'concetti')}</small><span class="esempi-concetti">${concetti.slice(0, 4).map((k) => e(D.concetti[k]?.t ?? k)).join(' · ')}${concetti.length > 4 ? ' …' : ''}</span></a>`).join('')}</div>
</div>`
}

function cella(concetto, idCat, nomeLinguaggio) {
  const voci = (ctx.D.perConcetto.get(concetto) ?? []).filter((v) => v.cat === idCat)
  if (!voci.length) return `<td class="vuota" data-lingua="${e(nomeLinguaggio)}"><span title="Nessuna voce">—</span></td>`
  const v = voci[0]
  const es = esempioDi(v)
  return `<td data-lingua="${e(nomeLinguaggio)}" style="--tinta:${tinta(idCat)}"><a class="cella-voce" href="#v/${e(v.id)}">${e(v.t)}</a>${v.s ? `<code class="sint">${e(v.s)}</code>` : ''}${es ? codiceBreve(es.t, es.l) : ''}${voci.length > 1 ? `<a class="anche" href="#confronta/${e(concetto)}">+${voci.length - 1} ${voci.length === 2 ? 'variante' : 'varianti'}</a>` : ''}</td>`
}

function dominio(d) {
  const D = ctx.D
  const concetti = D.perDominio.get(d)
  if (!concetti) return null
  const scelte = lingueScelte()
  const testa = scelte.map((id) => `<th scope="col" style="--tinta:${tinta(id)}">${sigla(cat(id))}<span>${e(cat(id).titolo)}</span></th>`).join('')
  const righe = concetti.map((k) => `<tr><th scope="row"><a href="#confronta/${e(k)}">${e(D.concetti[k]?.t ?? k)}</a><small>${numero(D.perConcetto.get(k).length)} linguaggi</small></th>${scelte.map((id) => cella(k, id, cat(id).titolo)).join('')}</tr>`).join('')
  return `<div class="vista-confronta">
${briciole([['Confronta', '#confronta'], [nomeDominio(d)]])}
<header class="testata"><h1>${e(nomeDominio(d))}</h1><p class="intro">${plurale(concetti.length, 'concetto', 'concetti')} in ${scelte.map((id) => e(cat(id).titolo)).join(', ')}. Una cella vuota (—) vuol dire che la voce non c’è ancora.</p></header>
${schedeDomini(d)}
${sceltaLingue(scelte)}
<table class="matrice" style="--colonne:${scelte.length}"><thead><tr><th scope="col">Concetto</th>${testa}</tr></thead><tbody>${righe}</tbody></table>
</div>`
}

function concetto(k) {
  const D = ctx.D
  const voci = D.perConcetto.get(k)
  if (!voci) return null
  const c = D.concetti[k] ?? { t: k, d: k.split('.')[0] }
  const d = c.d ?? k.split('.')[0]
  const ordinate = [...voci].sort((a, b) => D.cataloghi.findIndex((x) => x.id === a.cat) - D.cataloghi.findIndex((x) => x.id === b.cat))
  return `<div class="vista-confronta">
${briciole([['Confronta', '#confronta'], [nomeDominio(d), `#confronta/${d}`], [c.t]])}
<header class="testata"><p class="occhiello">${icona('confronta')}<a href="#confronta/${e(d)}">${e(nomeDominio(d))}</a></p><h1>${e(c.t)}</h1><p class="intro">${plurale(new Set(voci.map((v) => v.cat)).size, 'linguaggio', 'linguaggi')}, la stessa operazione.</p></header>
${tabellaVoci(ordinate, { dove: 'cat', classe: 'per-linguaggio' })}
</div>`
}

export function confronta(r) {
  const chiave = r.chiave
  if (titoloFrontend(chiave)) return confrontoFrontend(chiave,{briciole,figura,badge})
  if (titoloBackend(chiave)) return confrontoBackend(chiave,{briciole,figura,badge})
  if (titoloGui(chiave)) return confrontoGui(chiave,{briciole,figura,badge})
  if (titoloAvanzato(chiave)) return avanzati(chiave,{briciole,figura,badge})
  if (titoloDati(chiave)) return laboratorioDati(chiave,{briciole,figura,badge})
  if (titoloWeb(chiave)) return laboratorioWeb(chiave,{briciole,figura,badge})
  if (titoloNet(chiave)) return laboratorioNet(chiave,{briciole,figura,badge})
  if (titoloBanco(chiave)) return bancoQt(chiave,{briciole,figura,badge})
  if (titoloMagazzino(chiave)) return magazzino(chiave,{briciole,figura,badge})
  if (chiave?.startsWith('python.')) return confrontoPython(chiave.slice(7),{briciole,figura,badge})
  if (chiave?.startsWith('interfacce.')) return confrontoDesktop(chiave.slice(11),{briciole,figura,badge},'interfacce')
  if (chiave?.startsWith('desktop.')) return confrontoDesktop(chiave.slice(8),{briciole,figura,badge})
  if (!chiave) return indice()
  return chiave.includes('.') ? concetto(chiave) : dominio(chiave)
}
