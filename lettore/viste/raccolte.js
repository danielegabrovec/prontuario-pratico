// Raccolte (#raccolte, #raccolta/<id>) e cronologia (#recenti).
import { ctx, cat } from '../contesto.js'
import { e, icona, numero } from '../util.js'
import { PREFERITI, trova } from '../raccolte.js'
import { briciole, conteggio, sigla, tabellaVoci, vuoto } from './comuni.js'

const io = (ids) => `<div class="io"><button type="button" class="bottone" data-fa="esporta"${ids ? ` data-racc="${e(ids)}"` : ''}>${icona('scarica')}Esporta${ids ? '' : ' tutte'}</button>${ids ? '' : `<label class="bottone">${icona('carica')}Importa…<input type="file" accept=".json,application/json" data-fa="importa" class="vh"></label>`}</div>`

export function raccolte() {
  const R = ctx.raccolte.raccolte
  const carte = R.map((r) => {
    const voci = r.voci.map((id) => ctx.D.perId.get(id)).filter(Boolean)
    const sigle = [...new Set(voci.map((v) => v.cat))].slice(0, 6).map((id) => sigla(cat(id))).join('')
    return `<li class="carta-raccolta${r.id === PREFERITI ? ' preferiti' : ''}"><a href="#raccolta/${e(r.id)}">${icona(r.id === PREFERITI ? 'stella' : 'raccolta')}<span class="t">${e(r.nome)}</span><small>${conteggio(voci.length)}</small><span class="sigle">${sigle}</span></a></li>`
  }).join('')
  return `<div class="vista-raccolte">
${briciole([['Raccolte']])}
<header class="testata"><h1>Raccolte</h1><p class="intro">Le voci che vuoi ritrovare, divise come preferisci. Restano in questo browser: per portarle su un altro computer o tenerle al sicuro, <b>esportale</b> in un file e importale dall’altra parte.</p>${io('')}</header>
<ul class="griglia-raccolte">${carte}</ul>
<form class="crea-raccolta" data-fa="crea-raccolta"><label for="nuova-raccolta" class="vh">Nome della nuova raccolta</label><input id="nuova-raccolta" name="nome" maxlength="60" placeholder="Nome della nuova raccolta, per esempio «Esame di giugno»" autocomplete="off"><button type="submit" class="bottone pieno">${icona('piu')}Crea raccolta</button></form>
</div>`
}

export function raccolta(r) {
  const R = trova(ctx.raccolte, r.id)
  if (!R) return null
  const voci = R.voci.map((id) => ctx.D.perId.get(id)).filter(Boolean)
  const perse = R.voci.length - voci.length
  const preferiti = R.id === PREFERITI
  return `<div class="vista-raccolta">
${briciole([['Raccolte', '#raccolte'], [R.nome]])}
<header class="testata"><p class="occhiello">${icona(preferiti ? 'stella' : 'raccolta')}Raccolta</p><h1>${e(R.nome)}</h1><p class="intro">${conteggio(voci.length)}${perse ? ` · ${numero(perse)} non più presenti in questa edizione` : ''}</p>
<div class="azioni-raccolta">${io(R.id)}<button type="button" class="bottone" data-fa="stampa">${icona('stampa')}Stampa</button>${preferiti ? '' : `<details class="rinomina"><summary class="bottone">${icona('matita')}Rinomina</summary><form data-fa="rinomina-raccolta" data-racc="${e(R.id)}"><input name="nome" value="${e(R.nome)}" maxlength="60" aria-label="Nuovo nome" autocomplete="off"><button type="submit" class="bottone pieno">Salva</button></form></details>`}<button type="button" class="bottone pericolo" data-fa="elimina-raccolta" data-racc="${e(R.id)}">${icona('cestino')}${preferiti ? 'Svuota' : 'Elimina'}</button></div></header>
${voci.length ? tabellaVoci(voci, { dove: 'cat', togli: R.id }) : vuoto('raccolta', 'Raccolta vuota', preferiti ? 'Premi la stella accanto a una voce per aggiungerla qui.' : 'Apri una voce e scegli «Raccolte» per aggiungerla qui.')}
</div>`
}

export function recenti() {
  const voci = ctx.memoria.leggi('recenti', []).map((id) => ctx.D.perId.get(id)).filter(Boolean)
  const ricerche = ctx.memoria.leggi('ricerche', [])
  return `<div class="vista-recenti">
${briciole([['Cronologia']])}
<header class="testata"><h1>Cronologia</h1><p class="intro">Le ultime ricerche e le ultime voci aperte, solo in questo browser.</p>${voci.length || ricerche.length ? `<div class="azioni-raccolta"><button type="button" class="bottone pericolo" data-fa="cancella-cronologia">${icona('cestino')}Cancella la cronologia</button></div>` : ''}</header>
${ricerche.length ? `<h2 class="sezione">${icona('cerca')}Ricerche recenti</h2><p class="chips-riga">${ricerche.map((x) => `<a class="pillola" href="#cerca/${encodeURIComponent(x)}">${e(x)}</a>`).join('')}</p>` : ''}
<h2 class="sezione">${icona('recenti')}Voci aperte di recente</h2>
${voci.length ? tabellaVoci(voci, { dove: 'cat' }) : vuoto('recenti', 'Nessuna voce aperta', 'Le voci che apri dalle tabelle compaiono qui.')}
</div>`
}
