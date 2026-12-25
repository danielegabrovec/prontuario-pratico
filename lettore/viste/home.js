import { titoloFrontend } from '../atlante/frontend.js'
import { titoloBackend } from '../atlante/backend.js'
import { titoloGui } from '../atlante/scorte.js'
// Home (#/): ricerca grande, le aree con i cataloghi, «Riprendi», recenti e preferiti.
import { titoloAvanzato } from '../atlante/avanzati.js'
import { titoloDati } from '../atlante/laboratorio-dati.js'
import { titoloWeb } from '../atlante/laboratorio-web.js'
import { titoloNet } from '../atlante/laboratorio-net.js'
import { titoloBanco } from '../atlante/banco-qt.js'
import { titoloMagazzino } from '../atlante/magazzino.js'
import { accessiPrincipali } from '../atlante/priorita.js'
import { selettoreHome } from '../atlante/esplora.js'
import { ctx, cat, arg, tintaArea } from '../contesto.js'
import { e, icona, numero } from '../util.js'
import { leggiRotta } from '../stato.js'
import { PREFERITI, trova } from '../raccolte.js'
import { elencoBreve, vuoto, badge, STATI, sigla } from './comuni.js'

export const ESEMPI = ['togliere i doppioni da una lista python', 'leggere file riga per riga', 'join sinistro', 'git annullare ultimo commit', 'py: ordinare', '?.']

// Un nome leggibile per una vista: serve a «Riprendi», al titolo della scheda e alla cronologia.
export function titoloRotta(r) {
  const D = ctx.D
  switch (r.vista) {
    case 'home': return D.titolo
    case 'area': return D.areaPerId.get(r.id)?.titolo ?? 'Area'
    case 'catalogo': return cat(r.id)?.titolo ?? 'Catalogo'
    case 'argomento': { const a = arg(r.id); return a ? `${cat(a.cat)?.titolo} › ${a.titolo}` : 'Argomento' }
    case 'voce': { const v = D.perId.get(r.id); return v ? `${cat(v.cat)?.titolo} › ${v.t}` : 'Voce' }
    case 'cerca': return r.testo ? `Ricerca «${r.testo}»` : 'Ricerca'
    case 'confronta': if(titoloFrontend(r.chiave))return titoloFrontend(r.chiave)
      if(titoloBackend(r.chiave))return titoloBackend(r.chiave)
      if(titoloGui(r.chiave))return titoloGui(r.chiave)
      if(titoloAvanzato(r.chiave))return titoloAvanzato(r.chiave)
      if(titoloDati(r.chiave))return titoloDati(r.chiave)
      if(titoloWeb(r.chiave))return titoloWeb(r.chiave)
      if(titoloNet(r.chiave))return titoloNet(r.chiave)
      if(titoloBanco(r.chiave))return titoloBanco(r.chiave)
      if(titoloMagazzino(r.chiave))return titoloMagazzino(r.chiave)
      return r.chiave?.startsWith('python.') ? 'Interfacce Python · '+(D.perId.get('tkinter.lab-'+r.chiave.slice(7))?.t||'Confronto') : r.chiave?.startsWith('interfacce.') ? 'MAUI e Blazor · '+(D.perId.get('maui.'+r.chiave.slice(11))?.t||'Confronto') : r.chiave?.startsWith('desktop.') ? 'WPF e Avalonia · '+(D.perId.get('wpf.'+r.chiave.slice(8))?.t||'Confronto') : r.chiave ? `Confronta: ${D.concetti[r.chiave]?.t ?? D.domini[r.chiave] ?? r.chiave}` : 'Confronta i linguaggi'
    case 'raccolte': return 'Raccolte'
    case 'raccolta': return trova(ctx.raccolte, r.id)?.nome ?? 'Raccolta'
    case 'recenti': return 'Cronologia'
    default: return 'Pagina non trovata'
  }
}

function areaCarta(a) {
  const totale = a.cataloghi.reduce((s, id) => s + (cat(id)?.n ?? 0), 0)
  const cataloghi = a.cataloghi.map((id) => {
    const c = cat(id)
    return `<li><a href="#c/${e(id)}">${sigla(c)}<span class="t">${e(c.titolo)}</span><small>${numero(c.n)}</small></a></li>`
  }).join('')
  return `<article class="carta-area" style="--tinta:${tintaArea(a)}"><a class="linguetta" href="#area/${e(a.id)}"><span class="n">${a.n}</span><span class="t">${e(a.titolo)}</span><small>${numero(totale)} voci</small></a><p class="desc">${e(a.descrizione ?? '')}</p>${cataloghi ? `<ul class="cataloghi">${cataloghi}</ul>` : '<p class="presto">In preparazione</p>'}</article>`
}

export function home() {
  const D = ctx.D
  const k = D.conteggi
  const recenti = ctx.memoria.leggi('recenti', []).map((id) => D.perId.get(id)).filter(Boolean).slice(0, 6)
  const preferiti = trova(ctx.raccolte, PREFERITI).voci.map((id) => D.perId.get(id)).filter(Boolean)
  const ultimo = ctx.memoria.leggi('ultimo', '')
  const rUltimo = ultimo ? leggiRotta(ultimo) : null
  const riprendi = rUltimo && rUltimo.vista !== 'home' && rUltimo.vista !== 'ignota'
    ? `<a class="riprendi" href="${e(ultimo)}">${icona('recenti')}<span>Riprendi da <b>${e(titoloRotta(rUltimo))}</b></span>${icona('destra')}</a>` : ''
  const eseguite = k.eseguiti != null && k.voci ? Math.round(((k.eseguiti + (k.compilati ?? 0)) / k.voci) * 100) : null
  return `<div class="home">
<section class="eroe">
  <div class="eroe-testa"><img class="eroe-icona" src="${e(ctx.icona)}" alt="" width="76" height="76"><div><h1>${e(D.titolo)}</h1><p class="sotto">${numero(k.voci)} voci schematiche in ${numero(k.cataloghi)} cataloghi. Cerca un compito, confronta i linguaggi, salva quello che usi.</p></div></div>
  <form class="cerca-grande" role="search" data-fa="cerca-grande"><label class="vh" for="q-grande">Cerca nel prontuario</label>${icona('cerca')}<input id="q-grande" name="q" type="search" placeholder="Che cosa vuoi fare? Per esempio: leggere un file riga per riga" autocomplete="off" spellcheck="false" enterkeyhint="search"><kbd title="Premi / per cercare da qualsiasi pagina">/</kbd></form>
  <nav class="modi" aria-label="Accessi rapidi"><a href="#confronta/client.righe.vue.angular">Laboratorio frontend</a><a href="#confronta/server.modifica.django.flask">Laboratorio backend</a><a href="#confronta/gui.elenco.tkinter.pyside">Scorte desktop</a><a href="#confronta/av.api.modifica.fastapi.aspnet">Dati avanzati</a><a href="#confronta/dati.connessioni.sqlite.py">Atlante dati</a><a href="#confronta/webreact.react.scorta-stato">Magazzino web</a><a href="#confronta/netapi.lista">Tre API a confronto</a><a href="#confronta/banco.avvio">Magazzino Qt</a><a href="#confronta/rust.scarico">Magazzino Rust</a><a href="#confronta/python.saluto">Interfacce Python</a><a href="#a/py.collezioni">Collezioni Python</a><a href="#cerca/?modo=api">Riferimento API</a><a href="#confronta">Confronta</a><a href="#confronta/desktop.saluto">WPF e Avalonia</a><a href="#confronta/interfacce.saluto">MAUI e Blazor</a><button data-lavoro="apri">Il mio spazio</button></nav>
  <p class="esempi"><span>Prova con</span>${ESEMPI.map((x) => `<a href="#cerca/${encodeURIComponent(x)}">${e(x)}</a>`).join('')}</p>
  ${riprendi}
</section>
${accessiPrincipali()}
${selettoreHome()}
<section class="aree" aria-labelledby="t-aree"><h2 id="t-aree" class="sezione">Esplora le ${D.aree.length} aree</h2><div class="griglia-aree">${D.aree.map(areaCarta).join('')}</div></section>
<section class="colonne">
  <div class="colonna"><h2 class="sezione">${icona('recenti')}Aperte di recente</h2>${recenti.length ? elencoBreve(recenti) + '<a class="altro" href="#recenti">Tutta la cronologia</a>' : vuoto('recenti', 'Ancora niente', 'Le voci che apri compaiono qui.')}</div>
  <div class="colonna"><h2 class="sezione">${icona('stella')}Preferiti</h2>${preferiti.length ? elencoBreve(preferiti.slice(0, 6)) + `<a class="altro" href="#raccolta/${PREFERITI}">Tutti i preferiti (${numero(preferiti.length)})</a>` : vuoto('stella', 'Nessun preferito', 'Premi la stella accanto a una voce, o il tasto <kbd>s</kbd> con la voce aperta.')}</div>
</section>
<footer class="piede">
  <p class="legenda">${Object.keys(STATI).map((s) => `<span>${badge(s)} ${STATI[s][0]}</span>`).join('')}</p>
  <p>${eseguite != null ? `${eseguite}% degli esempi eseguiti o compilati davvero · ` : ''}Costruito il ${e(D.costruito ?? '')} · <kbd>/</kbd> cerca · <kbd>Ctrl</kbd> <kbd>K</kbd> comandi</p>
</footer>
</div>`
}
