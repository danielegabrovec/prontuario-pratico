---
argomento: ricette-pagine
titolo: Pagine complete solo con il DOM (senza framework)
intro: Applicazioni piccole ma intere, scritte senza framework: rubrica, carrello, tabella, galleria, form a passi, dashboard, router e accordion.
---

## Creare una rubrica con modifica ed eliminazione {#ricetta-rubrica-spa}
tipo: ricetta
cosa: Una rubrica nel browser: elenco, ricerca, nuovo contatto, modifica sul posto ed eliminazione, con i dati salvati in `localStorage`.
cerca: rubrica crud spa localStorage lista filtro aggiungi modifica elimina app contatti
concetto: web.salva-locale
livello: medio
vedi: dom.render-stato, dom.render-delega-azioni, dom.storage-json

### 1. Lo stato e il salvataggio
cosa: Un oggetto `stato` con i contatti, il filtro e l’id del contatto in modifica; ogni cambiamento salva l’array in `localStorage`.

```js
const chiave = 'rubrica-spa'
const stato = { contatti: JSON.parse(localStorage.getItem(chiave) ?? '[]'), filtro: '', inModifica: null }
const salva = () => localStorage.setItem(chiave, JSON.stringify(stato.contatti))
```

### 2. Disegnare la lista dallo stato
cosa: `render()` filtra i contatti e ricrea le righe; la riga in modifica mostra un campo al posto del testo.

```js
function render() {
  const visibili = stato.contatti.filter((c) => c.nome.toLowerCase().includes(stato.filtro.toLowerCase()))
  lista.replaceChildren(...visibili.map(creaRiga))
}
```

### 3. Le azioni con un solo ascoltatore
cosa: I pulsanti portano `data-azione`; un ascoltatore sulla lista li riconosce con `closest` e aggiorna lo stato, poi salva e ridisegna.

```js
lista.addEventListener('click', (evento) => {
  const bottone = evento.target.closest('[data-azione]')
  if (!bottone) return
  // modifica lo stato in base a bottone.dataset.azione
  salva()
  render()
})
```

### Completo

```html prepara
<form id="nuovo">
  <input name="nome" placeholder="Nome" required>
  <input name="citta" placeholder="Città">
  <button>Aggiungi</button>
</form>
<input id="cerca" type="search" placeholder="Cerca">
<ul id="rubrica"></ul>
```

```js
const chiave = 'rubrica-spa'
const salvati = localStorage.getItem(chiave)
const stato = {
  contatti: salvati ? JSON.parse(salvati) : [
    { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
    { id: 2, nome: 'Marco Conti', citta: 'Milano' },
  ],
  filtro: '',
  inModifica: null,
}
const modulo = document.querySelector('#nuovo')
const cerca = document.querySelector('#cerca')
const lista = document.querySelector('#rubrica')

const salva = () => localStorage.setItem(chiave, JSON.stringify(stato.contatti))

function pulsante(azione, testo) {
  const el = document.createElement('button')
  el.type = 'button'
  el.dataset.azione = azione
  el.textContent = testo
  return el
}

function creaRiga(contatto) {
  const riga = document.createElement('li')
  riga.dataset.id = contatto.id
  if (stato.inModifica === contatto.id) {
    const campo = Object.assign(document.createElement('input'), { value: contatto.nome })
    riga.append(campo, ' ', pulsante('salva', 'Salva'))
  } else {
    riga.append(`${contatto.nome} (${contatto.citta}) `, pulsante('modifica', 'Modifica'), ' ', pulsante('elimina', 'Elimina'))
  }
  return riga
}

function render() {
  const testo = stato.filtro.toLowerCase()
  const visibili = stato.contatti.filter((c) => c.nome.toLowerCase().includes(testo))
  lista.replaceChildren(...visibili.map(creaRiga))
}

modulo.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const dati = new FormData(modulo)
  stato.contatti.push({ id: Date.now(), nome: dati.get('nome'), citta: dati.get('citta') })
  salva()
  modulo.reset()
  render()
})

cerca.addEventListener('input', () => {
  stato.filtro = cerca.value
  render()
})

lista.addEventListener('click', (evento) => {
  const bottone = evento.target.closest('[data-azione]')
  if (!bottone) return
  const riga = bottone.closest('li')
  const id = Number(riga.dataset.id)
  const { azione } = bottone.dataset
  if (azione === 'elimina') stato.contatti = stato.contatti.filter((c) => c.id !== id)
  if (azione === 'modifica') stato.inModifica = id
  if (azione === 'salva') {
    stato.contatti.find((c) => c.id === id).nome = riga.querySelector('input').value
    stato.inModifica = null
  }
  salva()
  render()
})

render()

// prova: aggiungo, cerco, modifico ed elimino
modulo.elements.nome.value = 'Giulia Amato'
modulo.elements.citta.value = 'Torino'
modulo.requestSubmit()
console.log(lista.children.length)
cerca.value = 'giu'
cerca.dispatchEvent(new Event('input'))
console.log(lista.children.length)
lista.querySelector('[data-azione=elimina]').click()
cerca.value = ''
cerca.dispatchEvent(new Event('input'))
lista.querySelector('[data-azione=modifica]').click()
lista.querySelector('input').value = 'Anna B.'
lista.querySelector('[data-azione=salva]').click()
console.log(JSON.parse(localStorage.getItem(chiave)).map((c) => c.nome).join(', '))
```

```uscita
3
1
Anna B., Marco Conti
```

## Creare un carrello con quantità e totale {#ricetta-carrello}
tipo: ricetta
cosa: Un elenco prodotti con «Aggiungi» e un carrello con più e meno; il totale è calcolato dal carrello a ogni cambiamento.
cerca: carrello shopping cart totale quantità prodotti ecommerce prezzo Intl valuta Map
concetto: web.stato-derivato
livello: base
vedi: dom.render-valori-derivati, dom.render-delega-azioni

### 1. Il carrello come Map
cosa: Una `Map` dall’id del prodotto alla voce con nome, prezzo e quantità: aggiungere un prodotto già presente ne aumenta la quantità.

```js
const carrello = new Map()
const voce = carrello.get(id) ?? { nome, prezzo, quantita: 0 }
voce.quantita += 1
carrello.set(id, voce)
```

### 2. Il totale si calcola, non si salva
cosa: Il totale è la somma di prezzo per quantità: lo ricalcoli in `render()` e lo formatti con `Intl.NumberFormat`.

```js
const somma = [...carrello.values()].reduce((s, v) => s + v.prezzo * v.quantita, 0)
totale.value = euro.format(somma)
```

### Completo

```html prepara
<ul id="prodotti">
  <li data-id="penna" data-prezzo="1.5">Penna <button data-azione="aggiungi">Aggiungi</button></li>
  <li data-id="quaderno" data-prezzo="3.2">Quaderno <button data-azione="aggiungi">Aggiungi</button></li>
</ul>
<ul id="carrello"></ul>
<p>Totale: <output id="totale">0</output></p>
```

```js
const carrello = new Map()
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
const elenco = document.querySelector('#carrello')
const totale = document.querySelector('#totale')

function render() {
  elenco.replaceChildren(...[...carrello].map(([id, voce]) => {
    const riga = document.createElement('li')
    riga.dataset.id = id
    riga.innerHTML = '<span></span> <button data-azione="meno">-</button> <button data-azione="piu">+</button>'
    riga.firstElementChild.textContent = `${voce.nome} x ${voce.quantita}`
    return riga
  }))
  const somma = [...carrello.values()].reduce((s, v) => s + v.prezzo * v.quantita, 0)
  totale.value = euro.format(somma)
}

function cambia(id, delta, nuova = {}) {
  const voce = carrello.get(id) ?? { ...nuova, quantita: 0 }
  voce.quantita += delta
  if (voce.quantita > 0) carrello.set(id, voce)
  else carrello.delete(id)
  render()
}

document.addEventListener('click', (evento) => {
  const bottone = evento.target.closest('[data-azione]')
  if (!bottone) return
  const riga = bottone.closest('li')
  const { azione } = bottone.dataset
  if (azione === 'aggiungi') {
    const nuova = { nome: riga.firstChild.textContent.trim(), prezzo: Number(riga.dataset.prezzo) }
    cambia(riga.dataset.id, 1, nuova)
  }
  if (azione === 'piu') cambia(riga.dataset.id, 1)
  if (azione === 'meno') cambia(riga.dataset.id, -1)
})

// prova
const aggiungi = document.querySelectorAll('#prodotti [data-azione]')
aggiungi[0].click()
aggiungi[0].click()
aggiungi[1].click()
console.log([...elenco.querySelectorAll('span')].map((s) => s.textContent).join(', '))
console.log(totale.value.replace(/\s/g, ' '))
document.querySelector('#carrello [data-azione=meno]').click()
console.log(totale.value.replace(/\s/g, ' '))
```

```uscita
Penna x 2, Quaderno x 1
6,20 €
4,70 €
```

## Creare una tabella ordinabile e filtrabile {#ricetta-tabella-dati}
tipo: ricetta
cosa: Una tabella da un array di oggetti: clic sull’intestazione per ordinare, campo di ricerca per filtrare, con `aria-sort` per l’accessibilità.
cerca: tabella ordina filtra sort filter th aria-sort ricerca colonne dati griglia datatable
livello: medio
vedi: dom.render-tabella, dom.render-tabella-ordina, dom.ricetta-ordina-tabella

### 1. Lo stato della tabella
cosa: Colonna, verso e testo di ricerca bastano a descrivere ciò che si vede; i dati originali non cambiano mai.

```js
const stato = { colonna: 'nome', verso: 1, testo: '' }
```

### 2. Filtrare e ordinare una copia
cosa: `filter` restituisce già un nuovo array: lo ordini con `localeCompare` e il verso (1 o -1).

```js
const visibili = () => contatti
  .filter((c) => `${c.nome} ${c.citta}`.toLowerCase().includes(stato.testo.toLowerCase()))
  .sort((a, b) => a[stato.colonna].localeCompare(b[stato.colonna], 'it') * stato.verso)
```

### 3. Il clic sull’intestazione
cosa: Stessa colonna: inverti il verso; colonna diversa: ripartire da crescente.

```js
stato.verso = th.dataset.colonna === stato.colonna ? -stato.verso : 1
stato.colonna = th.dataset.colonna
```

### Completo

```html prepara
<input id="cerca" type="search" placeholder="Cerca">
<table id="tabella">
  <thead>
    <tr><th data-colonna="nome" scope="col">Nome</th><th data-colonna="citta" scope="col">Città</th></tr>
  </thead>
  <tbody></tbody>
</table>
```

```js
const contatti = [
  { nome: 'Anna Bianchi', citta: 'Roma' },
  { nome: 'Marco Conti', citta: 'Milano' },
  { nome: 'Giulia Amato', citta: 'Torino' },
  { nome: 'Luca Ferri', citta: 'Milano' },
]
const stato = { colonna: 'nome', verso: 1, testo: '' }
const cerca = document.querySelector('#cerca')
const tabella = document.querySelector('#tabella')
const corpo = tabella.tBodies[0]

function visibili() {
  const testo = stato.testo.toLowerCase()
  return contatti
    .filter((c) => `${c.nome} ${c.citta}`.toLowerCase().includes(testo))
    .sort((a, b) => a[stato.colonna].localeCompare(b[stato.colonna], 'it') * stato.verso)
}

function render() {
  corpo.replaceChildren(...visibili().map((contatto) => {
    const riga = document.createElement('tr')
    riga.insertCell().textContent = contatto.nome
    riga.insertCell().textContent = contatto.citta
    return riga
  }))
  for (const th of tabella.querySelectorAll('th')) {
    const attiva = th.dataset.colonna === stato.colonna
    th.ariaSort = attiva ? (stato.verso === 1 ? 'ascending' : 'descending') : 'none'
  }
}

tabella.tHead.addEventListener('click', (evento) => {
  const th = evento.target.closest('th')
  if (!th) return
  stato.verso = th.dataset.colonna === stato.colonna ? -stato.verso : 1
  stato.colonna = th.dataset.colonna
  render()
})

cerca.addEventListener('input', () => {
  stato.testo = cerca.value
  render()
})

render()

// prova
const nomi = () => [...corpo.rows].map((riga) => riga.cells[0].textContent).join(', ')
const intestazioneCitta = tabella.querySelector('[data-colonna=citta]')
console.log(nomi())
intestazioneCitta.click()
console.log(nomi())
intestazioneCitta.click()
console.log(nomi())
cerca.value = 'milano'
cerca.dispatchEvent(new Event('input'))
console.log(nomi(), '|', intestazioneCitta.getAttribute('aria-sort'))
```

```uscita
Anna Bianchi, Giulia Amato, Luca Ferri, Marco Conti
Marco Conti, Luca Ferri, Anna Bianchi, Giulia Amato
Giulia Amato, Anna Bianchi, Marco Conti, Luca Ferri
Marco Conti, Luca Ferri | descending
```

## Creare una galleria con finestra modale {#ricetta-galleria-modale}
tipo: ricetta
cosa: Miniature che aprono l’immagine grande in un `<dialog>`, con avanti e indietro (anche con le frecce), chiusura con il pulsante o fuori dall’immagine.
cerca: galleria lightbox modale dialog immagini miniature carosello frecce tastiera showModal foto
livello: medio
vedi: dom.dialog-modale, dom.app-modale-stato

### 1. Le miniature
cosa: Ogni miniatura è un `<button>` con dentro l’immagine: si raggiunge con la tastiera e porta l’indice in `data-indice`.

```js
const pulsante = document.createElement('button')
pulsante.dataset.indice = i
pulsante.append(Object.assign(new Image(), { src: foto.src, alt: foto.titolo }))
```

### 2. Aprire e navigare
cosa: `mostra(indice)` cambia l’immagine grande e la didascalia; l’operatore `%` fa ricominciare dal primo dopo l’ultimo.

```js
corrente = (indice + foto.length) % foto.length
grande.src = foto[corrente].src
```

### 3. Aprire il dialogo
cosa: `showModal()` apre il `<dialog>` sopra la pagina, blocca il resto e gestisce il tasto Esc da solo.

```js
mostra(Number(pulsante.dataset.indice))
finestra.showModal()
```

### Completo

```html prepara
<div id="galleria"></div>
<dialog id="lightbox">
  <img id="grande" alt="">
  <p id="didascalia"></p>
  <button id="indietro" type="button">Indietro</button>
  <button id="avanti" type="button">Avanti</button>
  <button id="chiudi" type="button">Chiudi</button>
</dialog>
```

```js
const foto = [
  { src: 'foto1.png', titolo: 'Roma' },
  { src: 'foto2.png', titolo: 'Milano' },
  { src: 'foto3.png', titolo: 'Torino' },
]
const galleria = document.querySelector('#galleria')
const finestra = document.querySelector('#lightbox')
const grande = document.querySelector('#grande')
const didascalia = document.querySelector('#didascalia')
let corrente = 0

galleria.replaceChildren(...foto.map((f, i) => {
  const pulsante = document.createElement('button')
  pulsante.type = 'button'
  pulsante.dataset.indice = i
  pulsante.append(Object.assign(new Image(), { src: f.src, alt: f.titolo }))
  return pulsante
}))

function mostra(indice) {
  corrente = (indice + foto.length) % foto.length
  grande.src = foto[corrente].src
  grande.alt = foto[corrente].titolo
  didascalia.textContent = `${corrente + 1} di ${foto.length}: ${foto[corrente].titolo}`
}

galleria.addEventListener('click', (evento) => {
  const pulsante = evento.target.closest('button')
  if (!pulsante) return
  mostra(Number(pulsante.dataset.indice))
  finestra.showModal()
})
document.querySelector('#avanti').addEventListener('click', () => mostra(corrente + 1))
document.querySelector('#indietro').addEventListener('click', () => mostra(corrente - 1))
document.querySelector('#chiudi').addEventListener('click', () => finestra.close())
finestra.addEventListener('keydown', (evento) => {
  if (evento.key === 'ArrowRight') mostra(corrente + 1)
  if (evento.key === 'ArrowLeft') mostra(corrente - 1)
})
finestra.addEventListener('click', (evento) => {
  if (evento.target === finestra) finestra.close()
})

// prova
galleria.querySelectorAll('button')[2].click()
console.log(finestra.open, didascalia.textContent)
finestra.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
console.log(didascalia.textContent)
document.querySelector('#chiudi').click()
console.log(finestra.open)
```

```uscita
true 3 di 3: Torino
1 di 3: Roma
false
```

## Creare un form a più passi con validazione {#ricetta-form-passi}
tipo: ricetta
cosa: Un modulo diviso in passi con Avanti e Indietro: ogni passo si convalida prima di proseguire, una barra mostra l’avanzamento e l’ultimo passo riassume i dati.
cerca: wizard form passi step multi step validazione checkValidity reportValidity progress avanti indietro
livello: medio
vedi: dom.form-check-validity, dom.form-form-data, dom.progress-valore

### 1. Un fieldset per passo
cosa: Ogni passo è un `<fieldset data-passo>`; il form ha `novalidate` perché la validazione la fai tu, passo per passo.

```html
<form id="iscrizione" novalidate>
  <fieldset data-passo="1"><input name="nome" required></fieldset>
  <fieldset data-passo="2" hidden><input name="email" type="email" required></fieldset>
</form>
```

### 2. Controllare solo il passo corrente
cosa: `checkValidity()` su ogni campo del passo; `reportValidity()` mostra il messaggio del primo non valido.

```js
const campi = [...passi[passo].querySelectorAll('input')]
const valido = campi.every((campo) => campo.checkValidity())
```

### Completo

```html prepara
<form id="iscrizione" novalidate>
  <progress id="avanzamento" max="3" value="1"></progress>
  <fieldset data-passo="1">
    <legend>Dati personali</legend>
    <input name="nome" placeholder="Nome" required>
  </fieldset>
  <fieldset data-passo="2" hidden>
    <legend>Contatti</legend>
    <input name="email" type="email" placeholder="Email" required>
  </fieldset>
  <fieldset data-passo="3" hidden>
    <legend>Riepilogo</legend>
    <pre id="riepilogo"></pre>
  </fieldset>
  <button type="button" id="indietro">Indietro</button>
  <button type="button" id="avanti">Avanti</button>
  <button id="invia" hidden>Invia</button>
</form>
```

```js
const modulo = document.querySelector('#iscrizione')
const passi = [...modulo.querySelectorAll('fieldset')]
const avanzamento = document.querySelector('#avanzamento')
const indietro = document.querySelector('#indietro')
const avanti = document.querySelector('#avanti')
const invia = document.querySelector('#invia')
let passo = 0

function mostra() {
  passi.forEach((fieldset, i) => {
    fieldset.hidden = i !== passo
  })
  avanzamento.value = passo + 1
  indietro.disabled = passo === 0
  avanti.hidden = passo === passi.length - 1
  invia.hidden = !avanti.hidden
  if (avanti.hidden) {
    document.querySelector('#riepilogo').textContent = JSON.stringify(Object.fromEntries(new FormData(modulo)))
  }
}

function passoValido() {
  const campi = [...passi[passo].querySelectorAll('input')]
  const nonValido = campi.find((campo) => !campo.checkValidity())
  nonValido?.reportValidity()
  return !nonValido
}

avanti.addEventListener('click', () => {
  if (!passoValido()) return
  passo++
  mostra()
})
indietro.addEventListener('click', () => {
  passo--
  mostra()
})
modulo.addEventListener('submit', (evento) => {
  evento.preventDefault()
  console.log('inviato')
})
mostra()

// prova
avanti.click()
console.log('passo', passo + 1)
modulo.elements.nome.value = 'Anna'
avanti.click()
modulo.elements.email.value = 'anna@example.com'
avanti.click()
console.log('passo', passo + 1, document.querySelector('#riepilogo').textContent)
modulo.requestSubmit()
```

```uscita
passo 1
passo 3 {"nome":"Anna","email":"anna@example.com"}
inviato
```

## Creare una dashboard con dati da fetch {#ricetta-dashboard}
tipo: ricetta
cosa: Una pagina che carica le statistiche dal server e disegna schede con i totali e barre proporzionali, con stato di caricamento e messaggio d’errore.
cerca: dashboard statistiche fetch json schede barre grafico caricamento errore aria-busy cruscotto
livello: medio
vedi: dom.fetch-get-json, dom.render-caricamento-errore, dom.render-funzione-h

### 1. Mostrare che si sta caricando
cosa: Il contenitore parte con un messaggio e `aria-busy="true"`, che avvisa gli screen reader.

```html
<section id="dashboard" aria-busy="true"><p>Carico…</p></section>
```

### 2. Leggere i dati con controllo dell’errore
cosa: `fetch` non fallisce sugli errori HTTP: controlla `ok` e lancia un errore tuo.

```js
const risposta = await fetch('/statistiche.json')
if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`)
const dati = await risposta.json()
```

### 3. Barre proporzionali
cosa: La larghezza di ogni barra è la percentuale rispetto al valore massimo.

```js
barra.style.width = `${Math.round((m.minuti / massimo) * 100)}%`
```

### Completo

```html prepara
<section id="dashboard" aria-busy="true"><p>Carico…</p></section>
```

```json prepara
file: statistiche.json
{
  "chiamate": 7,
  "minuti": 78,
  "preferiti": 3,
  "per_mese": [
    { "mese": "mag", "minuti": 16 },
    { "mese": "giu", "minuti": 35 },
    { "mese": "lug", "minuti": 27 }
  ]
}
```

```js
const cruscotto = document.querySelector('#dashboard')

function scheda(etichetta, valore) {
  const el = document.createElement('div')
  el.className = 'scheda'
  el.append(Object.assign(document.createElement('strong'), { textContent: valore }), ` ${etichetta}`)
  return el
}

function barre(mesi) {
  const massimo = Math.max(...mesi.map((m) => m.minuti))
  return mesi.map((m) => {
    const barra = document.createElement('div')
    barra.className = 'barra'
    barra.style.width = `${Math.round((m.minuti / massimo) * 100)}%`
    barra.textContent = `${m.mese} ${m.minuti}`
    return barra
  })
}

try {
  const risposta = await fetch('/statistiche.json')
  if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`)
  const dati = await risposta.json()
  cruscotto.replaceChildren(
    scheda('chiamate', dati.chiamate),
    scheda('minuti', dati.minuti),
    scheda('preferiti', dati.preferiti),
    ...barre(dati.per_mese),
  )
} catch (errore) {
  cruscotto.textContent = `Dati non disponibili: ${errore.message}`
} finally {
  cruscotto.removeAttribute('aria-busy')
}

console.log([...cruscotto.querySelectorAll('.scheda')].map((s) => s.textContent).join(' | '))
console.log([...cruscotto.querySelectorAll('.barra')].map((b) => b.style.width).join(' '))
```

```uscita
7 chiamate | 78 minuti | 3 preferiti
46% 100% 77%
```

## Creare un sito a tre pagine con il router hash {#ricetta-router-tre-pagine}
tipo: ricetta
cosa: Home, Contatti e Informazioni in un solo file: il menu cambia l’hash, il router disegna la pagina, aggiorna titolo e link attivo, sposta il focus e gestisce il 404.
cerca: router spa hash pagine navigazione menu hashchange titolo focus 404 routing sito
concetto: web.routing
livello: medio
vedi: dom.app-router-hash, dom.app-link-attivo, dom.app-focus-navigazione

### 1. La tabella delle pagine
cosa: Un oggetto dal percorso alla pagina: titolo e funzione che costruisce il contenuto.

```js
const pagine = {
  '/': { titolo: 'Home', crea: () => testo('Benvenuta nella rubrica') },
  '/contatti': { titolo: 'Contatti', crea: () => lista(contatti) },
}
```

### 2. Disegnare la pagina giusta
cosa: Leggi il percorso da `location.hash`, scegli la pagina (o il 404), sostituisci il contenuto e dai il focus al titolo.

```js
const percorso = location.hash.slice(1) || '/'
const pagina = pagine[percorso] ?? paginaNonTrovata
```

### Completo

```html prepara
<nav>
  <a href="#/">Home</a>
  <a href="#/contatti">Contatti</a>
  <a href="#/informazioni">Informazioni</a>
</nav>
<main id="vista"></main>
```

```js
const contatti = ['Anna Bianchi', 'Marco Conti']
const vista = document.querySelector('#vista')

const testo = (frase) => Object.assign(document.createElement('p'), { textContent: frase })
const lista = (voci) => {
  const ul = document.createElement('ul')
  ul.append(...voci.map((voce) => Object.assign(document.createElement('li'), { textContent: voce })))
  return ul
}

const pagine = {
  '/': { titolo: 'Home', crea: () => testo('Benvenuta nella rubrica') },
  '/contatti': { titolo: 'Contatti', crea: () => lista(contatti) },
  '/informazioni': { titolo: 'Informazioni', crea: () => testo('Rubrica di prova') },
}

function naviga() {
  const percorso = location.hash.slice(1) || '/'
  const pagina = pagine[percorso] ?? { titolo: 'Non trovata', crea: () => testo(`Nessuna pagina in ${percorso}`) }
  const titolo = Object.assign(document.createElement('h1'), { textContent: pagina.titolo, tabIndex: -1 })
  vista.replaceChildren(titolo, pagina.crea())
  document.title = `${pagina.titolo} · Rubrica`
  for (const link of document.querySelectorAll('nav a')) {
    if (link.getAttribute('href') === `#${percorso}`) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  titolo.focus()
}

window.addEventListener('hashchange', naviga)
naviga()

// prova
const stampa = () => {
  const attivo = document.querySelector('[aria-current]')?.textContent
  console.log(document.title, '|', vista.textContent, '|', attivo)
}
stampa()
for (const hash of ['#/contatti', '#/manca']) {
  location.hash = hash
  await new Promise((risolvi) => addEventListener('hashchange', risolvi, { once: true }))
  stampa()
}
```

```uscita
Home · Rubrica | HomeBenvenuta nella rubrica | Home
Contatti · Rubrica | ContattiAnna BianchiMarco Conti | Contatti
Non trovata · Rubrica | Non trovataNessuna pagina in /manca | undefined
```

## Creare un accordion accessibile {#ricetta-accordion}
tipo: ricetta
cosa: Domande che si aprono e chiudono con `aria-expanded` e `aria-controls`: una sola aperta alla volta, frecce su e giù per spostarsi fra le intestazioni.
cerca: accordion faq aria-expanded aria-controls fisarmonica pannello apri chiudi accessibilità tastiera
livello: medio
vedi: dom.attributo-hidden, dom.ricetta-schede, dom.aria-proprieta

### 1. Il markup
cosa: Ogni titolo contiene un `<button>` che dichiara `aria-expanded` e il pannello che controlla; il pannello parte `hidden`.

```html
<h3><button aria-expanded="false" aria-controls="r1">Come aggiungo un contatto?</button></h3>
<div id="r1" role="region" hidden>Usa il pulsante Aggiungi.</div>
```

### 2. Aprire e chiudere
cosa: Una funzione imposta insieme `aria-expanded` sul pulsante e `hidden` sul pannello, così non si separano mai.

```js
pulsante.setAttribute('aria-expanded', aperto)
document.getElementById(pulsante.getAttribute('aria-controls')).hidden = !aperto
```

### Completo

```html prepara
<div id="faq">
  <h3><button aria-expanded="false" aria-controls="r1">Come aggiungo un contatto?</button></h3>
  <div id="r1" role="region" hidden>Usa il pulsante Aggiungi.</div>
  <h3><button aria-expanded="false" aria-controls="r2">Come li esporto?</button></h3>
  <div id="r2" role="region" hidden>Dal menu Esporta.</div>
</div>
```

```js
const faq = document.querySelector('#faq')
const pulsanti = [...faq.querySelectorAll('button[aria-controls]')]

function imposta(pulsante, aperto) {
  pulsante.setAttribute('aria-expanded', aperto)
  document.getElementById(pulsante.getAttribute('aria-controls')).hidden = !aperto
}

faq.addEventListener('click', (evento) => {
  const scelto = evento.target.closest('button[aria-controls]')
  if (!scelto) return
  const apri = scelto.getAttribute('aria-expanded') !== 'true'
  for (const pulsante of pulsanti) imposta(pulsante, pulsante === scelto && apri)
})

faq.addEventListener('keydown', (evento) => {
  const indice = pulsanti.indexOf(document.activeElement)
  if (indice < 0) return
  const destinazioni = { ArrowDown: indice + 1, ArrowUp: indice - 1, Home: 0, End: pulsanti.length - 1 }
  const prossimo = destinazioni[evento.key]
  if (prossimo === undefined) return
  evento.preventDefault()
  pulsanti[(prossimo + pulsanti.length) % pulsanti.length].focus()
})

// prova
pulsanti[0].click()
console.log(pulsanti[0].getAttribute('aria-expanded'), document.querySelector('#r1').hidden)
pulsanti[1].click()
console.log(pulsanti[0].getAttribute('aria-expanded'), document.querySelector('#r2').hidden)
pulsanti[1].focus()
pulsanti[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
console.log(document.activeElement === pulsanti[0])
```

```uscita
true false
false false
true
```
