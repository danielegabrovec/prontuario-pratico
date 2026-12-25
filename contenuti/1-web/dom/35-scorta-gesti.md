---
argomento: scorta-gesti
titolo: Magazzino · Eventi e aggiornamenti
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Mostrare testo senza interpretarlo {#scorta-testo}
sintassi: textContent
cosa: Assegna i valori a textContent.
cerca: dom javascript magazzino testo textContent gesti
livello: medio
prova: compila

Un nome proveniente dalla rete viene mostrato come testo.

```js
function scrivi(id,testo) {
  campo(id).textContent = testo
}
```

## Clonare la riga del template {#scorta-riga}
sintassi: cloneNode
cosa: Copia il frammento con tutti i discendenti.
cerca: dom javascript magazzino riga cloneNode gesti
livello: medio
prova: compila

Imposta i valori prima di inserire la riga in pagina.

```js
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
```

## Sostituire le righe in un passaggio {#scorta-aggiorna}
sintassi: replaceChildren
cosa: Calcola prima l’elenco filtrato e il totale.
cerca: dom javascript magazzino aggiorna replaceChildren gesti
livello: medio
prova: compila

Elimina la selezione se il prodotto non è più visibile.

```js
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
```

## Riempire il pannello laterale {#scorta-dettaglio}
sintassi: textContent
cosa: Aggiorna il dettaglio solo quando la riga è presente.
cerca: dom javascript magazzino dettaglio textContent gesti
livello: medio
prova: compila

Distingui prezzo unitario e valore della giacenza.

```js
if (selezionato) {
  scrivi('nome',selezionato.nome)
  scrivi('quantita',selezionato.pezzi)
  scrivi('prezzo',euro(selezionato.centesimi))
  scrivi('subtotale',euro(valore(selezionato)))
}
```

## Delegare il clic alla lista {#scorta-delega}
sintassi: closest
cosa: Intercetta un solo evento sul contenitore.
cerca: dom javascript magazzino delega closest gesti
livello: medio
prova: compila

Risali dal testo al pulsante e ripristina il focus dopo il ridisegno.

```js
elenco.addEventListener('click',evento => {
  const bottone = evento.target.closest('button[data-id]')
  if (!bottone) return
  scelta = Number(bottone.dataset.id)
  disegna()
  elenco.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
})
```

## Caricare i dati con un limite di tempo {#scorta-scarica}
sintassi: fetch
cosa: Disabilita Aggiorna durante la richiesta.
cerca: dom javascript magazzino scarica fetch gesti
livello: medio
prova: compila

Controlla lo stato HTTP prima di leggere il documento JSON.

```js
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
```

## Ignorare le risposte superate {#scorta-ritardo}
sintassi: finally
cosa: Confronta il numero della richiesta con quello corrente.
cerca: dom javascript magazzino ritardo finally gesti
livello: medio
prova: compila

In caso di errore conserva la lista precedente.

```js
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
```

## Sincronizzare i campi del modulo {#scorta-filtra}
sintassi: value
cosa: Applica i filtri validati prima del ridisegno.
cerca: dom javascript magazzino filtra value gesti
livello: medio
prova: compila

La versione desktop salva anche le preferenze.

```js
function aggiorna(f) {
  filtri = filtroSicuro(f)
  for (const [k,v] of Object.entries(filtri)) campo(k).value = v
  disegna()
  if (desktop) desktop.salva(filtri).catch(() => scrivi('messaggio','Preferenze non salvate'))
}
```

## Azzerare e restituire il focus {#scorta-azzera}
sintassi: preventDefault
cosa: Intercetta il reset del modulo e azzera la selezione.
cerca: dom javascript magazzino azzera preventDefault gesti
livello: medio
prova: compila

Porta il cursore nel campo di ricerca.

```js
form.addEventListener('submit',e => e.preventDefault())
form.addEventListener('input',e => aggiorna({...filtri,[e.target.id]:e.target.value}))
form.addEventListener('reset',e => {
  e.preventDefault()
  scelta = null
  aggiorna(iniziale)
  campo('testo').focus()
})
campo('aggiorna').addEventListener('click',carica)
```

## Recuperare i filtri prima dei dati {#scorta-avvio}
sintassi: async
cosa: Carica eventuali preferenze della finestra desktop.
cerca: dom javascript magazzino avvio async gesti
livello: medio
prova: compila

La lettura della rete parte dopo il ripristino dei campi.

```js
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
```
