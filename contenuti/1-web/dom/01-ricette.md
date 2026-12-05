---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si fanno in quasi ogni pagina web, complete e da copiare.
---

## Filtrare una lista mentre scrivi {#ricetta-filtro-lista}
tipo: ricetta
cosa: Un campo di ricerca che nasconde le voci di una lista che non contengono il testo scritto.
cerca: filtro ricerca live search input nascondere elenco lista
livello: base
vedi: dom.evento-input, dom.attributo-hidden

### 1. Il markup
cosa: Un campo di ricerca e una lista di voci con il testo da confrontare.

```html
<input id="cerca" type="search">
<ul id="elenco">
  <li>Anna Bianchi</li>
  <li>Marco Conti</li>
</ul>
```

### 2. Filtrare a ogni tasto
cosa: L’evento `input` scatta a ogni modifica; confronta il testo in minuscolo e usa `hidden` per nascondere.

```js
campo.addEventListener('input', () => {
  const testo = campo.value.trim().toLowerCase()
  for (const voce of voci) {
    voce.hidden = !voce.textContent.toLowerCase().includes(testo)
  }
})
```

### Completo

```html prepara
<input id="cerca" type="search" placeholder="Cerca un contatto">
<ul id="elenco">
  <li>Anna Bianchi</li>
  <li>Marco Conti</li>
  <li>Giulia Amato</li>
  <li>Luca Ferri</li>
</ul>
```

```js
const campo = document.querySelector('#cerca')
const voci = document.querySelectorAll('#elenco li')

function filtra() {
  const testo = campo.value.trim().toLowerCase()
  for (const voce of voci) {
    voce.hidden = !voce.textContent.toLowerCase().includes(testo)
  }
}

campo.addEventListener('input', filtra)

campo.value = 'ia'
campo.dispatchEvent(new Event('input'))
const visibili = [...voci].filter((voce) => !voce.hidden)
console.log(visibili.map((voce) => voce.textContent).join(', '))
```

```uscita
Anna Bianchi, Giulia Amato
```

## Creare un tema chiaro e scuro con salvataggio {#ricetta-tema-scuro}
tipo: ricetta
cosa: Un pulsante alterna tema chiaro e scuro con una classe sulla pagina e ricorda la scelta in `localStorage`.
cerca: dark mode tema scuro chiaro preferenza salvare classList toggle
livello: base
vedi: dom.storage-scrivi, dom.classlist-toggle

### 1. Applicare il tema
cosa: Aggiungi o togli la classe `scuro` sull’elemento `<html>` e salva la scelta.

```js
function applica(scuro) {
  radice.classList.toggle('scuro', scuro)
  localStorage.setItem('tema', scuro ? 'scuro' : 'chiaro')
}
```

### 2. Leggere la scelta all’avvio
cosa: Al caricamento la funzione parte dal valore salvato.

```js
applica(localStorage.getItem('tema') === 'scuro')
```

### 3. Alternare al click
cosa: Il pulsante inverte lo stato attuale.

```js
pulsante.addEventListener('click', () => {
  applica(!radice.classList.contains('scuro'))
})
```

### Completo

```html prepara
<button id="tema">Cambia tema</button>
```

```js
const radice = document.documentElement
const pulsante = document.querySelector('#tema')

function applica(scuro) {
  radice.classList.toggle('scuro', scuro)
  localStorage.setItem('tema', scuro ? 'scuro' : 'chiaro')
}

applica(localStorage.getItem('tema') === 'scuro')

pulsante.addEventListener('click', () => {
  applica(!radice.classList.contains('scuro'))
})

pulsante.click()
console.log(radice.className, localStorage.getItem('tema'))
pulsante.click()
console.log(radice.className === '', localStorage.getItem('tema'))
```

```uscita
scuro scuro
true chiaro
```

## Creare una finestra modale di conferma {#ricetta-modale}
tipo: ricetta
cosa: Una finestra modale con `<dialog>`: si apre con `showModal`, si chiude con un pulsante e restituisce la scelta.
cerca: modal dialog popup conferma showModal returnValue overlay
livello: base
vedi: dom.dialog-modale

### 1. Il dialogo nel markup
cosa: Un `form` con `method="dialog"` chiude il dialogo e salva il `value` del pulsante premuto.

```html
<dialog id="finestra">
  <form method="dialog">
    <button value="annulla">Annulla</button>
    <button value="elimina">Elimina</button>
  </form>
</dialog>
```

### 2. Aprire
cosa: `showModal()` blocca il resto della pagina e porta il focus nel dialogo.

```js
finestra.showModal()
```

### 3. Leggere la scelta
cosa: Alla chiusura scatta l’evento `close`; la scelta sta in `returnValue`.

```js
finestra.addEventListener('close', () => {
  console.log(finestra.returnValue)
})
```

### Completo

```html prepara
<button id="apri">Apri</button>
<dialog id="finestra">
  <p>Vuoi eliminare il contatto?</p>
  <form method="dialog">
    <button value="annulla">Annulla</button>
    <button value="elimina">Elimina</button>
  </form>
</dialog>
```

```js
const finestra = document.querySelector('#finestra')

document.querySelector('#apri').addEventListener('click', () => {
  finestra.showModal()
})

finestra.addEventListener('close', () => {
  console.log(`Scelta: ${finestra.returnValue}`)
})

document.querySelector('#apri').click()
console.log(`Aperta: ${finestra.open}`)
finestra.querySelector('button[value="elimina"]').click()
```

```uscita
Aperta: true
Scelta: elimina
```

## Creare schede con un solo pannello visibile {#ricetta-schede}
tipo: ricetta
cosa: Un gruppo di pulsanti mostra un solo pannello alla volta e segna la scheda attiva con `aria-pressed`.
cerca: tab schede pannelli tabs attiva nascondere aria
livello: base
vedi: dom.delegazione-eventi

### 1. Pulsanti e pannelli
cosa: Ogni pulsante porta in `data-scheda` l’id del pannello da mostrare.

```html
<button data-scheda="uno">Contatti</button>
<section id="uno">…</section>
<section id="due" hidden>…</section>
```

### 2. Cambiare scheda
cosa: Una funzione aggiorna `aria-pressed` sui pulsanti e `hidden` sui pannelli.

```js
function mostra(nome) {
  for (const pulsante of pulsanti) {
    pulsante.setAttribute('aria-pressed', pulsante.dataset.scheda === nome)
  }
  for (const pannello of pannelli) {
    pannello.hidden = pannello.id !== nome
  }
}
```

### Completo

```html prepara
<div id="schede">
  <button data-scheda="uno" aria-pressed="true">Contatti</button>
  <button data-scheda="due" aria-pressed="false">Gruppi</button>
</div>
<section id="uno">Elenco dei contatti</section>
<section id="due" hidden>Elenco dei gruppi</section>
```

```js
const pulsanti = document.querySelectorAll('[data-scheda]')
const pannelli = document.querySelectorAll('section')

function mostra(nome) {
  for (const pulsante of pulsanti) {
    pulsante.setAttribute('aria-pressed', pulsante.dataset.scheda === nome)
  }
  for (const pannello of pannelli) {
    pannello.hidden = pannello.id !== nome
  }
}

document.querySelector('#schede').addEventListener('click', (evento) => {
  const pulsante = evento.target.closest('[data-scheda]')
  if (pulsante) mostra(pulsante.dataset.scheda)
})

document.querySelector('[data-scheda="due"]').click()
console.log(document.querySelector('#due').hidden, document.querySelector('#uno').hidden)
```

```uscita
false true
```

## Creare un contatore con più e meno {#ricetta-contatore}
tipo: ricetta
cosa: Due pulsanti cambiano un numero mostrato nella pagina: lo stato sta in una variabile, la pagina lo riflette.
cerca: counter incrementa decrementa pulsanti numero stato click
livello: base

### 1. Stato e funzione di aggiornamento
cosa: Una variabile tiene il valore; la funzione lo cambia e riscrive il testo.

```js
let conteggio = 0

function aggiorna(passo) {
  conteggio += passo
  valore.textContent = conteggio
}
```

### 2. Collegare i pulsanti
cosa: Ogni pulsante chiama la funzione con il proprio passo.

```js
piu.addEventListener('click', () => aggiorna(1))
meno.addEventListener('click', () => aggiorna(-1))
```

### Completo

```html prepara
<button id="meno">-</button>
<output id="valore">0</output>
<button id="piu">+</button>
```

```js
let conteggio = 0
const valore = document.querySelector('#valore')

function aggiorna(passo) {
  conteggio += passo
  valore.textContent = conteggio
}

document.querySelector('#piu').addEventListener('click', () => aggiorna(1))
document.querySelector('#meno').addEventListener('click', () => aggiorna(-1))

document.querySelector('#piu').click()
document.querySelector('#piu').click()
document.querySelector('#meno').click()
console.log(valore.textContent)
```

```uscita
1
```

## Copiare un testo negli appunti {#ricetta-copia-appunti}
tipo: ricetta
cosa: Un pulsante copia il valore di un campo con `navigator.clipboard.writeText` e mostra l’esito.
cerca: copia incolla clipboard appunti writeText copy codice
livello: base
prova: fermo
vedi: dom.appunti-scrivi

### 1. Scrivere negli appunti
cosa: `writeText` restituisce una promessa; serve un click dell’utente e una pagina sicura (HTTPS o localhost).

```js
await navigator.clipboard.writeText(campo.value)
```

### 2. Gestire il rifiuto
cosa: Se il permesso manca la promessa fallisce: mostra un messaggio invece di restare muto.

```js
try {
  await navigator.clipboard.writeText(campo.value)
  esito.textContent = 'Copiato'
} catch {
  esito.textContent = 'Copia non riuscita'
}
```

### Completo

```html prepara
<input id="codice" value="ANNA-2027">
<button id="copia">Copia</button>
<p id="esito"></p>
```

```js
const campo = document.querySelector('#codice')
const esito = document.querySelector('#esito')

document.querySelector('#copia').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(campo.value)
    esito.textContent = 'Copiato'
  } catch {
    esito.textContent = 'Copia non riuscita'
  }
})
```

## Caricare un JSON e mostrarlo {#ricetta-carica-json}
tipo: ricetta
cosa: Scarica un elenco in JSON con `fetch`, controlla l’esito e lo disegna come lista nella pagina.
cerca: fetch json api elenco caricare rendering lista ajax
livello: base
vedi: dom.fetch-get-json, dom.fetch-errori-http

### 1. Chiedere i dati
cosa: Controlla `risposta.ok`: `fetch` non fallisce per un 404 o un 500. Nel codice completo l’indirizzo è un URL `data:`, così gira anche senza server.

```js
const risposta = await fetch('/api/contatti.json')
if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
const dati = await risposta.json()
```

### 2. Disegnare la lista
cosa: `replaceChildren` sostituisce tutto il contenuto con i nuovi elementi.

```js
elenco.replaceChildren(...dati.map((contatto) => {
  const riga = document.createElement('li')
  riga.textContent = contatto.nome
  return riga
}))
```

### Completo

```html prepara
<ul id="elenco"></ul>
<p id="stato">Caricamento…</p>
```

```js
const contatti = [
  { nome: 'Anna', citta: 'Roma' },
  { nome: 'Marco', citta: 'Milano' },
]
const indirizzo = 'data:application/json,' + encodeURIComponent(JSON.stringify(contatti))
const elenco = document.querySelector('#elenco')
const stato = document.querySelector('#stato')

async function carica(url) {
  const risposta = await fetch(url)
  if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
  return risposta.json()
}

try {
  const dati = await carica(indirizzo)
  elenco.replaceChildren(...dati.map((contatto) => {
    const riga = document.createElement('li')
    riga.textContent = `${contatto.nome} (${contatto.citta})`
    return riga
  }))
  stato.textContent = ''
} catch (errore) {
  stato.textContent = errore.message
}
console.log(`${elenco.children.length}: ${[...elenco.children].map((li) => li.textContent).join(', ')}`)
```

```uscita
2: Anna (Roma), Marco (Milano)
```

## Creare una lista di cose da fare {#ricetta-todo}
tipo: ricetta
cosa: Aggiungi voci da un form e rimuovile con un solo ascoltatore sulla lista, anche per quelle create dopo.
cerca: todo lista attività aggiungere eliminare form delegazione
livello: base
vedi: dom.delegazione-eventi, dom.form-submit

### 1. Aggiungere dal form
cosa: Intercetta `submit`, blocca l’invio e crea un `<li>` con il testo scritto.

```js
form.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const testo = new FormData(form).get('testo').trim()
  if (testo) cose.append(creaRiga(testo))
})
```

### 2. Eliminare con la delegazione
cosa: Un solo ascoltatore sulla lista gestisce tutti i pulsanti, anche quelli futuri.

```js
cose.addEventListener('click', (evento) => {
  if (evento.target.matches('button')) evento.target.closest('li').remove()
})
```

### Completo

```html prepara
<form id="nuovo">
  <input name="testo">
  <button>Aggiungi</button>
</form>
<ul id="cose"></ul>
```

```js
const form = document.querySelector('#nuovo')
const cose = document.querySelector('#cose')

form.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const testo = new FormData(form).get('testo').trim()
  if (!testo) return
  const riga = document.createElement('li')
  riga.innerHTML = '<span></span> <button type="button">Elimina</button>'
  riga.querySelector('span').textContent = testo
  cose.append(riga)
  form.reset()
})

cose.addEventListener('click', (evento) => {
  if (evento.target.matches('button')) evento.target.closest('li').remove()
})

form.elements.testo.value = 'Chiamare Anna'
form.requestSubmit()
form.elements.testo.value = 'Scrivere a Marco'
form.requestSubmit()
cose.querySelector('button').click()
console.log(cose.children.length, cose.querySelector('span').textContent)
```

```uscita
1 Scrivere a Marco
```

## Validare un form con messaggi {#ricetta-validazione-form}
tipo: ricetta
cosa: Controlla i campi con la validazione del browser e scrive un messaggio in italiano accanto al campo.
cerca: validazione form errore messaggio required email validity checkValidity
livello: base
vedi: dom.form-validity, dom.form-check-validity

### 1. Regole nel markup
cosa: `required` e `type="email"` dicono al browser che cosa controllare; `novalidate` spegne i fumetti, così il messaggio lo scrivi tu.

```html
<input name="email" type="email" required>
```

### 2. Leggere il motivo dell’errore
cosa: `validity` dice perché il campo non è valido: mancante, formato sbagliato e così via.

```js
const motivo = email.validity.valueMissing ? 'Scrivi la tua email' : 'Email non valida'
```

### Completo

```html prepara
<form id="iscrizione" novalidate>
  <input name="email" type="email" required>
  <p id="errore-email"></p>
  <button>Iscriviti</button>
</form>
```

```js
const form = document.querySelector('#iscrizione')
const email = form.elements.email
const messaggio = document.querySelector('#errore-email')

form.addEventListener('submit', (evento) => {
  evento.preventDefault()
  if (form.checkValidity()) {
    messaggio.textContent = 'Inviato'
  } else {
    messaggio.textContent = email.validity.valueMissing ? 'Scrivi la tua email' : 'Email non valida'
  }
})

form.requestSubmit()
console.log(messaggio.textContent)
email.value = 'anna@'
form.requestSubmit()
console.log(messaggio.textContent)
email.value = 'anna@example.com'
form.requestSubmit()
console.log(messaggio.textContent)
```

```uscita
Scrivi la tua email
Email non valida
Inviato
```

## Scaricare un file creato dal codice {#ricetta-scarica-file}
tipo: ricetta
cosa: Costruisce un CSV in memoria con `Blob` e lo fa scaricare con un link temporaneo.
cerca: download csv esporta salvare file blob createObjectURL link
livello: base
vedi: dom.scarica-testo, dom.blob-crea

### 1. Creare il Blob
cosa: Un `Blob` è un file in memoria con un tipo MIME.

```js
const blob = new Blob([righe.join('\n')], { type: 'text/csv' })
```

### 2. Link temporaneo
cosa: `URL.createObjectURL` dà un indirizzo al Blob; un `<a download>` cliccato dal codice avvia il salvataggio.

```js
const indirizzo = URL.createObjectURL(blob)
const link = document.createElement('a')
link.href = indirizzo
link.download = 'rubrica.csv'
link.click()
URL.revokeObjectURL(indirizzo)
```

### Completo

```html prepara
<button id="scarica">Scarica la rubrica</button>
```

```js
const contatti = [
  { nome: 'Anna', email: 'anna@example.com' },
  { nome: 'Marco', email: 'marco@example.com' },
]

function scarica(nomeFile, testo, tipo) {
  const blob = new Blob([testo], { type: tipo })
  const indirizzo = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = indirizzo
  link.download = nomeFile
  link.click()
  URL.revokeObjectURL(indirizzo)
  console.log(`${nomeFile}: ${blob.size} byte`)
}

const righe = contatti.map((contatto) => `${contatto.nome},${contatto.email}`)
document.querySelector('#scarica').addEventListener('click', () => {
  scarica('rubrica.csv', righe.join('\n'), 'text/csv')
})
document.querySelector('#scarica').click()
```

```uscita
rubrica.csv: 45 byte
```

## Caricare un contenuto quando compare {#ricetta-compare}
tipo: ricetta
cosa: Un `IntersectionObserver` riempie ogni scheda solo quando entra nello schermo, poi smette di osservarla.
cerca: lazy loading visibile viewport scroll intersection observer carico pigro
livello: medio
vedi: dom.intersection-observer

### 1. Creare l’osservatore
cosa: La funzione riceve le schede che hanno cambiato visibilità; `isIntersecting` dice se sono visibili.

```js
const osservatore = new IntersectionObserver((voci) => {
  for (const voce of voci) {
    if (voce.isIntersecting) riempi(voce.target)
  }
})
```

### 2. Osservare le schede
cosa: Ogni elemento va registrato con `observe`.

```js
document.querySelectorAll('.scheda').forEach((scheda) => osservatore.observe(scheda))
```

### Completo

```html prepara
<div class="scheda" style="height: 40px" data-nome="Anna Bianchi"></div>
<div class="scheda" style="height: 40px" data-nome="Marco Conti"></div>
```

```js
const osservatore = new IntersectionObserver((voci, osservatoreAttuale) => {
  for (const voce of voci) {
    if (!voce.isIntersecting) continue
    voce.target.textContent = `Caricata: ${voce.target.dataset.nome}`
    osservatoreAttuale.unobserve(voce.target)
    console.log(voce.target.textContent)
  }
})

document.querySelectorAll('.scheda').forEach((scheda) => osservatore.observe(scheda))
```

```uscita
Caricata: Anna Bianchi
Caricata: Marco Conti
```

## Salvare un elenco nel browser {#ricetta-elenco-salvato}
tipo: ricetta
cosa: Un elenco di testi si legge e si salva in `localStorage` come JSON e si ridisegna nella pagina.
cerca: localStorage json persistenza salvare elenco lista spesa parse stringify
livello: base
vedi: dom.storage-json

### 1. Leggere in modo sicuro
cosa: `getItem` dà `null` se la chiave manca; `JSON.parse` può lanciare un errore se il testo è rovinato.

```js
function leggi() {
  try {
    return JSON.parse(localStorage.getItem(chiave)) ?? []
  } catch {
    return []
  }
}
```

### 2. Salvare e ridisegnare
cosa: Salva l’elenco intero a ogni modifica: è semplice e va bene per pochi dati.

```js
localStorage.setItem(chiave, JSON.stringify(elementi))
```

### Completo

```html prepara
<ul id="lista"></ul>
```

```js
const chiave = 'spesa'
const lista = document.querySelector('#lista')
localStorage.removeItem(chiave)

function leggi() {
  try {
    return JSON.parse(localStorage.getItem(chiave)) ?? []
  } catch {
    return []
  }
}

function salva(elementi) {
  localStorage.setItem(chiave, JSON.stringify(elementi))
  lista.replaceChildren(...elementi.map((testo) => {
    const riga = document.createElement('li')
    riga.textContent = testo
    return riga
  }))
}

salva([...leggi(), 'Pane'])
salva([...leggi(), 'Latte'])
console.log(localStorage.getItem(chiave), lista.children.length)
```

```uscita
["Pane","Latte"] 2
```

## Aspettare che finisca di scrivere {#ricetta-debounce}
tipo: ricetta
cosa: Esegue una ricerca solo quando l’utente smette di scrivere, annullando il timer a ogni tasto.
cerca: debounce ritardo ricerca timer clearTimeout input attesa autocomplete
livello: medio
vedi: dom.timeout-cancella, dom.evento-input

### 1. La funzione che ritarda
cosa: Restituisce una versione della funzione che riparte da zero a ogni chiamata.

```js
function ritarda(funzione, attesaMs) {
  let timer
  return (...argomenti) => {
    clearTimeout(timer)
    timer = setTimeout(() => funzione(...argomenti), attesaMs)
  }
}
```

### 2. Usarla sul campo
cosa: Collega la versione ritardata all’evento `input`.

```js
campo.addEventListener('input', () => cerca(campo.value))
```

### Completo

```html prepara
<input id="campo">
```

```js
function ritarda(funzione, attesaMs) {
  let timer
  return (...argomenti) => {
    clearTimeout(timer)
    timer = setTimeout(() => funzione(...argomenti), attesaMs)
  }
}

const cerca = ritarda((testo) => console.log(`Cerco: ${testo}`), 30)
const campo = document.querySelector('#campo')
campo.addEventListener('input', () => cerca(campo.value))

for (const testo of ['a', 'an', 'ann']) {
  campo.value = testo
  campo.dispatchEvent(new Event('input'))
}
await new Promise((risolvi) => setTimeout(risolvi, 80))
```

```uscita
Cerco: ann
```

## Ordinare una tabella dall’intestazione {#ricetta-ordina-tabella}
tipo: ricetta
cosa: Un click su un’intestazione riordina le righe del corpo della tabella per quella colonna.
cerca: sort tabella colonna ordinare th righe localeCompare
livello: medio
vedi: dom.delegazione-eventi

### 1. Ordinare le righe
cosa: `corpo.rows` è una collezione viva: copiala in un array, ordina e rimetti le righe con `append`.

```js
const righe = [...corpo.rows]
righe.sort((a, b) => a.cells[colonna].textContent.localeCompare(b.cells[colonna].textContent, 'it'))
corpo.append(...righe)
```

### 2. Collegare le intestazioni
cosa: Un solo ascoltatore sulla `<thead>` legge la colonna da `data-colonna`.

```js
thead.addEventListener('click', (evento) => {
  const th = evento.target.closest('th')
  if (th) ordina(Number(th.dataset.colonna))
})
```

### Completo

```html prepara
<table id="tabella">
  <thead>
    <tr><th data-colonna="0">Nome</th><th data-colonna="1">Città</th></tr>
  </thead>
  <tbody>
    <tr><td>Marco</td><td>Milano</td></tr>
    <tr><td>Anna</td><td>Roma</td></tr>
    <tr><td>Davide</td><td>Roma</td></tr>
  </tbody>
</table>
```

```js
const corpo = document.querySelector('#tabella tbody')

function ordina(colonna) {
  const righe = [...corpo.rows]
  righe.sort((a, b) => a.cells[colonna].textContent.localeCompare(b.cells[colonna].textContent, 'it'))
  corpo.append(...righe)
}

document.querySelector('thead').addEventListener('click', (evento) => {
  const intestazione = evento.target.closest('th')
  if (intestazione) ordina(Number(intestazione.dataset.colonna))
})

document.querySelector('th[data-colonna="0"]').click()
console.log([...corpo.rows].map((riga) => riga.cells[0].textContent).join(', '))
```

```uscita
Anna, Davide, Marco
```

## Disegnare un grafico a barre su canvas {#ricetta-grafico-barre}
tipo: ricetta
cosa: Disegna un grafico a barre con `fillRect`, scalando i valori sull’altezza del canvas.
cerca: grafico chart barre canvas fillRect istogramma dati
livello: medio
vedi: dom.canvas-rettangolo

### 1. Contesto di disegno
cosa: `getContext('2d')` dà l’oggetto con cui disegnare sul canvas.

```js
const ctx = canvas.getContext('2d')
```

### 2. Scalare e disegnare
cosa: L’altezza di ogni barra è il valore diviso il massimo, per l’altezza del canvas; l’asse y parte dall’alto.

```js
const altezza = (minuti / massimo) * canvas.height
ctx.fillRect(10 + i * 40, canvas.height - altezza, 30, altezza)
```

### Completo

```html prepara
<canvas id="grafico" width="120" height="60"></canvas>
```

```js
const canvas = document.querySelector('#grafico')
const ctx = canvas.getContext('2d')
const chiamate = [12, 4, 7]
const massimo = Math.max(...chiamate)

chiamate.forEach((minuti, i) => {
  const altezza = (minuti / massimo) * canvas.height
  ctx.fillStyle = '#2563eb'
  ctx.fillRect(10 + i * 40, canvas.height - altezza, 30, altezza)
})

const [r, g, b, a] = ctx.getImageData(25, 55, 1, 1).data
console.log(r, g, b, a)
```

```uscita
37 99 235 255
```
