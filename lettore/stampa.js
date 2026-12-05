// Stampa pulita: prima di stampare si aprono tutte le righe della vista e si colora tutto il
// codice; dopo, si richiude quello che era chiuso. Barre e pulsanti li nasconde il CSS.
import { $$ } from './util.js'

const MASSIMO = 400 // oltre, la stampa diventerebbe un libro: si stampano le righe come sono

export function preparaStampa({ apriRiga, coloraTutto }) {
  let aperte = []
  const prima = () => {
    document.documentElement.classList.add('in-stampa')
    const righe = $$('#principale tr.riga')
    aperte = righe.length <= MASSIMO ? righe.filter((r) => r.nextElementSibling?.hidden) : []
    for (const r of aperte) apriRiga(r, true, { silenziosa: true })
    $$('#principale .es').forEach((x) => x.classList.add('aperto'))
    $$('#principale details.prepara, #principale details.menu-raccolte').forEach((d) => { d.dataset.eraAperto = d.open ? '1' : ''; d.open = d.classList.contains('prepara') })
    $$('#principale .variante[hidden]').forEach((x) => { x.hidden = false; x.dataset.nascosta = '1' })
    coloraTutto()
  }
  const dopo = () => {
    document.documentElement.classList.remove('in-stampa')
    for (const r of aperte) apriRiga(r, false, { silenziosa: true })
    aperte = []
    $$('#principale .es.aperto').forEach((x) => { if (x.querySelector('[data-fa="tutto"]')?.getAttribute('aria-expanded') !== 'true') x.classList.remove('aperto') })
    $$('#principale details[data-era-aperto]').forEach((d) => { d.open = d.dataset.eraAperto === '1'; delete d.dataset.eraAperto })
    $$('#principale .variante[data-nascosta]').forEach((x) => { x.hidden = true; delete x.dataset.nascosta })
  }
  addEventListener('beforeprint', prima)
  addEventListener('afterprint', dopo)
  return { prima, dopo }
}
