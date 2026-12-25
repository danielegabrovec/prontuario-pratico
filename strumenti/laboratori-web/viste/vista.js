import {controlla,euro,filtroSicuro,iniziale,riepilogo,seleziona,valore} from '../dominio/inventario.mjs'

const campo = id => document.getElementById(id)
const elenco = campo('elenco')
const desktop = window.atlante
const form = document.querySelector('form')
let dati = [], filtri = {...iniziale}, scelta = null
let sequenza = 0

function scrivi(id,testo) {
  campo(id).textContent = testo
}

function riga(p) {
  const copia = campo('riga').content.cloneNode(true)
  const pulsante = copia.querySelector('button')
  pulsante.dataset.id = String(p.id)
  pulsante.setAttribute('aria-pressed',String(scelta === p.id))
  copia.querySelector('.nome').textContent = p.nome
  const scorta = copia.querySelector('.scorta')
  scorta.textContent = p.pezzi ? p.pezzi+' pz' : 'Esaurito'
  scorta.classList.toggle('esaurito',p.pezzi === 0)
  copia.querySelector('.importo').textContent = euro(valore(p))
  return copia
}

function disegna() {
  const righe = seleziona(dati,filtri)
  const selezionato = righe.find(p => p.id === scelta)
  if (!selezionato) scelta = null
  const totali = riepilogo(righe)
  for (const [id,n] of Object.entries(totali)) scrivi(id,n)
  elenco.replaceChildren(...righe.map(riga))
  campo('vuoto').hidden = righe.length !== 0
  campo('invito').hidden = Boolean(selezionato)
  campo('dettaglio').hidden = !selezionato
  if (selezionato) {
    scrivi('nome',selezionato.nome)
    scrivi('quantita',selezionato.pezzi)
    scrivi('prezzo',euro(selezionato.centesimi))
    scrivi('subtotale',euro(valore(selezionato)))
  }
}

elenco.addEventListener('click',evento => {
  const bottone = evento.target.closest('button[data-id]')
  if (!bottone) return
  scelta = Number(bottone.dataset.id)
  disegna()
  elenco.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
})

async function carica() {
  const n = ++sequenza
  campo('aggiorna').disabled = true
  scrivi('messaggio','Caricamento…')
  try {
    let nuovi
    if (desktop) nuovi = await desktop.elenco()
    else {
      const r = await fetch('/dati',{signal:AbortSignal.timeout(6000)})
      if (!r.ok) throw new Error('Lettura fallita')
      nuovi = await r.json()
    }
    if (n !== sequenza) return
    dati = controlla(nuovi)
    disegna()
    scrivi('messaggio','Dati aggiornati')
  } catch {
    if (n === sequenza) scrivi('messaggio','Servizio non disponibile. Riprova con Aggiorna.')
  } finally {
    if (n === sequenza) campo('aggiorna').disabled = false
  }
}

function aggiorna(f) {
  filtri = filtroSicuro(f)
  for (const [k,v] of Object.entries(filtri)) campo(k).value = v
  disegna()
  if (desktop) desktop.salva(filtri).catch(() => scrivi('messaggio','Preferenze non salvate'))
}

form.addEventListener('submit',e => e.preventDefault())
form.addEventListener('input',e => aggiorna({...filtri,[e.target.id]:e.target.value}))
form.addEventListener('reset',e => {
  e.preventDefault()
  scelta = null
  aggiorna(iniziale)
  campo('testo').focus()
})
campo('aggiorna').addEventListener('click',carica)

async function avvio() {
  if (desktop) {
    scrivi('tecnologia','Atlante / Electron')
    const salvati = await desktop.preferenze().catch(() => iniziale)
    filtri = filtroSicuro(salvati)
    for (const [k,v] of Object.entries(filtri)) campo(k).value = v
  }
  await carica()
}
avvio()
