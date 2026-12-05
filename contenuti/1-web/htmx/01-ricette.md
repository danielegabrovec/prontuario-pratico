---
argomento: ricette
titolo: Ricette pronte
intro: Le interfacce più richieste fatte con htmx: ricerca, paginazione, modifica in linea, eliminazione, scroll infinito, moduli, schede e aggiornamenti.
---

## Ricerca attiva mentre scrivi {#ricetta-ricerca-attiva}
tipo: ricetta
cosa: Un campo di ricerca che interroga il server a ogni pausa di digitazione e mostra i risultati in una tabella, con un indicatore di attesa.
cerca: ricerca live autocomplete filtro scrivere search as you type tabella debounce
livello: base
vedi: htmx.trigger-keyup-delay, htmx.hx-indicator, htmx.hx-sync

### 1. Il campo che parte da solo
cosa: `input changed delay:300ms` aspetta la fine della digitazione; `search` copre anche il pulsante per svuotare il campo.

```html
<input type="search" name="q" hx-get="/cerca" hx-target="#risultati"
  hx-trigger="input changed delay:300ms, search">
```

### 2. La risposta del server
cosa: Il server risponde solo con le righe `<tr>` che corrispondono: nessuna pagina intera, nessun JSON.

```html
<tr><td>Anna Bianchi</td><td>333 000 0101</td></tr>
```

### 3. Indicatore e annuncio
cosa: `hx-indicator` mostra «Cerco…» durante la richiesta; `aria-live="polite"` fa leggere ai lettori di schermo il nuovo elenco.

```html
<span id="attesa" class="htmx-indicator" role="status">Cerco…</span>
<tbody id="risultati" aria-live="polite"></tbody>
```

### Completo

```html prepara
file: /cerca
<tr><td>Anna Bianchi</td><td>333 000 0101</td></tr>
<tr><td>Giulia Amato</td><td>333 000 0103</td></tr>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => {
  console.log(document.querySelectorAll('#risultati tr').length, 'risultati')
})
const campo = document.querySelector('input')
campo.value = 'a'
campo.dispatchEvent(new Event('input', { bubbles: true }))
```

```html
<label for="q">Cerca un contatto</label>
<input id="q" type="search" name="q" autocomplete="off"
  hx-get="/cerca" hx-trigger="input changed delay:300ms, search"
  hx-target="#risultati" hx-indicator="#attesa" aria-controls="risultati">
<span id="attesa" class="htmx-indicator" role="status">Cerco…</span>
<table>
  <thead><tr><th>Nome</th><th>Telefono</th></tr></thead>
  <tbody id="risultati" aria-live="polite"></tbody>
</table>
```

```uscita
2 risultati
```

## Mostrare altri risultati {#ricetta-mostra-altri}
tipo: ricetta
cosa: Un pulsante «Mostra altri» in fondo all’elenco: al click il server manda le righe successive e il pulsante sparisce quando non ce ne sono più.
cerca: paginazione carica altro load more pulsante mostra altri pagina successiva elenco
livello: base
vedi: htmx.swap-outerhtml, htmx.ricetta-scroll-infinito

### 1. Il pulsante dentro l’elenco
cosa: Il pulsante sta in un `<li>` finale e sostituisce quel `<li>` con la risposta (`outerHTML`).

```html
<li id="altri">
  <button hx-get="/contatti/pagina/2" hx-target="#altri" hx-swap="outerHTML">Mostra altri</button>
</li>
```

### 2. La risposta
cosa: Contiene le righe nuove; se c’è un’altra pagina termina con un nuovo `<li>` col pulsante per la successiva, altrimenti niente.

```html
<li>Luca Ferri</li>
<li>Sara Bruni</li>
```

### Completo

```html prepara
file: /contatti/pagina/2
<li>Luca Ferri</li>
<li>Sara Bruni</li>
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log([...document.querySelectorAll('li')].map((li) => li.textContent.trim()).join(', ')), 300)
```

```html
<ul aria-label="Contatti">
  <li>Anna Bianchi</li>
  <li>Marco Conti</li>
  <li id="altri">
    <button hx-get="/contatti/pagina/2" hx-target="#altri" hx-swap="outerHTML">Mostra altri</button>
  </li>
</ul>
```

```uscita
Anna Bianchi, Marco Conti, Luca Ferri, Sara Bruni
```

## Modificare un contatto in linea {#ricetta-modifica-in-linea}
tipo: ricetta
cosa: Una riga di tabella diventa un modulo al click su «Modifica»; «Salva» manda i dati e rimette la riga normale, «Annulla» la ripristina.
cerca: modifica inline edit riga tabella salva annulla contatto click to edit
livello: medio
vedi: htmx.target-closest, htmx.hx-put, htmx.hx-include

### 1. La riga e il pulsante Modifica
cosa: `closest tr` + `outerHTML` fanno sostituire l’intera riga dalla risposta.

```html
<button hx-get="/contatti/1/modifica" hx-target="closest tr" hx-swap="outerHTML">Modifica</button>
```

### 2. La riga in modifica
cosa: Salva manda i campi della riga con `hx-include="closest tr"`; Annulla ricarica la riga normale.

```html
<button hx-put="/contatti/1" hx-include="closest tr" hx-target="closest tr" hx-swap="outerHTML">Salva</button>
```

### Completo

```html prepara
file: /contatti/1/modifica
<tr>
  <td><input name="nome" value="Anna Bianchi" aria-label="Nome"></td>
  <td>
    <button hx-put="/contatti/1" hx-include="closest tr" hx-target="closest tr" hx-swap="outerHTML">Salva</button>
    <button hx-get="/contatti/1" hx-target="closest tr" hx-swap="outerHTML">Annulla</button>
  </td>
</tr>
```

```html prepara
file: PUT /contatti/1
<tr>
  <td>Anna Maria Bianchi</td>
  <td><button hx-get="/contatti/1/modifica" hx-target="closest tr" hx-swap="outerHTML">Modifica</button></td>
</tr>
```

```js prepara
let fase = 0
document.body.addEventListener('htmx:afterSettle', () => {
  if (fase++ === 0) {
    document.querySelector('input').value = 'Anna Maria Bianchi'
    document.querySelector('button').click()
  } else {
    console.log(document.querySelector('td').textContent)
  }
})
document.querySelector('button').click()
```

```html
<table>
  <tbody>
    <tr>
      <td>Anna Bianchi</td>
      <td><button hx-get="/contatti/1/modifica" hx-target="closest tr" hx-swap="outerHTML">Modifica</button></td>
    </tr>
  </tbody>
</table>
```

```uscita
Anna Maria Bianchi
```

## Eliminare una riga con conferma {#ricetta-elimina-riga}
tipo: ricetta
cosa: Un pulsante «Elimina» che chiede conferma, cancella sul server e fa svanire la riga con una dissolvenza.
cerca: elimina cancella riga conferma dissolvenza fade delete confirm tabella
livello: base
vedi: htmx.hx-delete, htmx.hx-confirm, htmx.swap-modificatori

### 1. Richiesta e conferma
cosa: `hx-confirm` mostra la domanda; `hx-delete` parte solo se confermi. Con `outerHTML` la risposta vuota fa sparire la riga.

```html
<button hx-delete="/contatti/6" hx-confirm="Eliminare Paolo Galli?"
        hx-target="closest tr" hx-swap="outerHTML">Elimina</button>
```

### 2. La dissolvenza
cosa: Mentre la riga sta per essere sostituita htmx le mette la classe `htmx-swapping`; `swap:300ms` aspetta la fine della transizione CSS.

```css
tr.htmx-swapping { opacity: 0; transition: opacity 300ms ease-out; }
```

### Completo

```html prepara
file: DELETE /contatti/6
```

```css prepara
tr.htmx-swapping { opacity: 0; transition: opacity 300ms ease-out; }
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log('righe:', document.querySelectorAll('tbody tr').length), 700)
```

```html
<table>
  <tbody>
    <tr><td>Elena Costa</td><td></td></tr>
    <tr>
      <td>Paolo Galli</td>
      <td>
        <button hx-delete="/contatti/6" hx-confirm="Eliminare Paolo Galli?"
                hx-target="closest tr" hx-swap="outerHTML swap:300ms">Elimina</button>
      </td>
    </tr>
  </tbody>
</table>
```

```uscita
confirm: Eliminare Paolo Galli?
righe: 1
```

## Scroll infinito {#ricetta-scroll-infinito}
tipo: ricetta
cosa: L’ultima riga dell’elenco, quando compare sullo schermo, carica le righe successive e si rimpiazza con una nuova ultima riga.
cerca: infinite scroll scorrimento infinito revealed paginazione carica automatico lista lunga
livello: medio
vedi: htmx.trigger-revealed, htmx.ricetta-mostra-altri

### 1. La riga sentinella
cosa: `revealed` fa partire la richiesta quando la riga entra nella vista; `outerHTML` la sostituisce con la risposta.

```html
<tr hx-get="/contatti/pagina/2" hx-trigger="revealed" hx-swap="outerHTML">
  <td>Caricamento…</td>
</tr>
```

### 2. La risposta
cosa: Ogni pagina finisce con una nuova sentinella che punta alla successiva. L’ultima pagina non la mette e il ciclo si ferma.

```html
<tr><td>Luca Ferri</td></tr>
<tr hx-get="/contatti/pagina/3" hx-trigger="revealed" hx-swap="outerHTML"><td>Caricamento…</td></tr>
```

### Completo

```html prepara
file: /contatti/pagina/2
<tr><td>Luca Ferri</td></tr>
<tr hx-get="/contatti/pagina/3" hx-trigger="revealed" hx-swap="outerHTML"><td>Caricamento…</td></tr>
```

```html prepara
file: /contatti/pagina/3
<tr><td>Sara Bruni</td></tr>
<tr><td>Paolo Galli</td></tr>
```

```js prepara
setTimeout(() => console.log('righe:', document.querySelectorAll('tbody tr').length), 600)
```

```html
<table aria-label="Contatti">
  <tbody>
    <tr><td>Anna Bianchi</td></tr>
    <tr><td>Marco Conti</td></tr>
    <tr hx-get="/contatti/pagina/2" hx-trigger="revealed" hx-swap="outerHTML">
      <td>Caricamento…</td>
    </tr>
  </tbody>
</table>
```

```uscita
righe: 5
```

## Modulo con validazione lato server {#ricetta-modulo-validazione}
tipo: ricetta
cosa: Un form che il server controlla: se i dati non sono validi risponde 422 con il form rimpiazzato e i messaggi accanto ai campi.
cerca: validazione server form errori 422 messaggio campo aria-invalid modulo registrazione
livello: medio
atteso: errore
vedi: htmx.errore-422-swap, htmx.validazione-html5, htmx.hx-swap-oob

Il 422 dell’esempio è voluto: il browser lo scrive in console come errore anche se htmx lo inserisce nella pagina. In un’app vera è una normale risposta di validazione.

### 1. Il form che si sostituisce da solo
cosa: `hx-target="this"` e `hx-swap="outerHTML"`: la risposta, con o senza errori, prende il posto del form.

```html
<form hx-post="/iscrizione" hx-target="this" hx-swap="outerHTML">
```

### 2. Lasciare passare il 422
cosa: Di norma htmx ignora le risposte 4xx: per gli errori di validazione le accetti in `htmx:beforeSwap`.

```js
document.body.addEventListener('htmx:beforeSwap', (evento) => {
  if (evento.detail.xhr.status === 422) {
    evento.detail.shouldSwap = true
    evento.detail.isError = false
  }
})
```

### 3. Il messaggio collegato al campo
cosa: Il server rimanda il form con `aria-invalid` e `aria-describedby`: chi usa uno screen reader sente il motivo dell’errore.

```html
<input name="email" aria-invalid="true" aria-describedby="err-email">
<p id="err-email">Scrivi un indirizzo email valido</p>
```

### Completo

```html prepara
file: POST /iscrizione
Stato: 422

<form hx-post="/iscrizione" hx-target="this" hx-swap="outerHTML">
  <label>Email <input name="email" value="anna" aria-invalid="true" aria-describedby="err-email"></label>
  <p id="err-email" role="alert">Scrivi un indirizzo email valido</p>
  <button>Iscriviti</button>
</form>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => {
  console.log(document.querySelector('[role=alert]').textContent)
  console.log(document.querySelector('input').getAttribute('aria-invalid'))
})
document.querySelector('button').click()
```

```html
<form hx-post="/iscrizione" hx-target="this" hx-swap="outerHTML">
  <label>Email <input name="email" value="anna"></label>
  <button>Iscriviti</button>
</form>
<script>
  document.body.addEventListener('htmx:beforeSwap', (evento) => {
    if (evento.detail.xhr.status === 422) {
      evento.detail.shouldSwap = true
      evento.detail.isError = false
    }
  })
</script>
```

```uscita
Scrivi un indirizzo email valido
true
```

## Schede senza ricaricare la pagina {#ricetta-schede}
tipo: ricetta
cosa: Una barra di schede accessibile: ogni scheda carica dal server il proprio contenuto e il server marca come selezionata quella attiva.
cerca: tab schede tabs pannello tablist aria-selected navigazione contenuto scheda
livello: medio
vedi: htmx.trigger-load, htmx.target-this

### 1. Un contenitore che si riempie da solo
cosa: Con `hx-trigger="load"` la prima scheda viene caricata appena la pagina è pronta.

```html
<div id="schede" hx-get="/schede/profilo" hx-trigger="load"></div>
```

### 2. Il server manda tutto il blocco
cosa: Ogni risposta contiene la lista di schede con `aria-selected` giusto e il pannello: ogni scheda richiama il proprio indirizzo.

```html
<div role="tablist">
  <button role="tab" aria-selected="true" hx-get="/schede/profilo" hx-target="#schede">Profilo</button>
</div>
```

### Completo

```html prepara
file: /schede/profilo
<div role="tablist">
  <button role="tab" aria-selected="true" hx-get="/schede/profilo" hx-target="#schede">Profilo</button>
  <button role="tab" aria-selected="false" hx-get="/schede/chiamate" hx-target="#schede">Chiamate</button>
</div>
<div role="tabpanel"><p>Giulia Amato, Torino</p></div>
```

```html prepara
file: /schede/chiamate
<div role="tablist">
  <button role="tab" aria-selected="false" hx-get="/schede/profilo" hx-target="#schede">Profilo</button>
  <button role="tab" aria-selected="true" hx-get="/schede/chiamate" hx-target="#schede">Chiamate</button>
</div>
<div role="tabpanel"><p>25 minuti il 11 giugno</p></div>
```

```js prepara
let fase = 0
document.body.addEventListener('htmx:afterSettle', () => {
  if (fase++ === 0) document.querySelectorAll('[role=tab]')[1].click()
  else console.log(document.querySelector('[aria-selected=true]').textContent, '-', document.querySelector('[role=tabpanel]').textContent)
})
```

```html
<div id="schede" hx-get="/schede/profilo" hx-trigger="load">Caricamento…</div>
```

```uscita
Chiamate - 25 minuti il 11 giugno
```

## Aggiornamento periodico con barra di avanzamento {#ricetta-aggiornamento-periodico}
tipo: ricetta
cosa: Un’operazione lunga mostra una barra di avanzamento che si aggiorna da sola, chiedendo lo stato al server a intervalli, finché è finita.
cerca: progress bar avanzamento polling stato lavoro lungo ogni secondo aggiorna periodico
livello: medio
vedi: htmx.trigger-every, htmx.trigger-load

### 1. Avviare il lavoro
cosa: Il pulsante manda un POST; la risposta è la barra di avanzamento, che prende il posto del segnaposto `#avanzamento`.

```html
<button hx-post="/lavoro/avvia" hx-target="#avanzamento" hx-swap="outerHTML">Avvia importazione</button>
```

### 2. La barra che chiede il proprio stato
cosa: La barra ha `hx-trigger="load delay:300ms"`: appena compare aspetta un po’ e chiede lo stato; la risposta la rimpiazza. Quando il lavoro è finito il server manda una barra senza `hx-get` e il ciclo si ferma.

```html
<div id="avanzamento" hx-get="/lavoro/stato" hx-trigger="load delay:300ms" hx-swap="outerHTML">
  <progress value="40" max="100" aria-label="Avanzamento"></progress>
</div>
```

### Completo

```html prepara
file: POST /lavoro/avvia
<div id="avanzamento" hx-get="/lavoro/stato" hx-trigger="load delay:300ms" hx-swap="outerHTML">
  <progress value="40" max="100" aria-label="Avanzamento"></progress> Importazione in corso…
</div>
```

```html prepara
file: /lavoro/stato
<div id="avanzamento" role="status">
  <progress value="100" max="100" aria-label="Avanzamento"></progress> Importazione terminata
</div>
```

```js prepara
const stato = () => document.querySelector('#avanzamento').textContent.trim()
document.body.addEventListener('htmx:afterSettle', () => console.log(stato()))
document.querySelector('button').click()
```

```html
<button hx-post="/lavoro/avvia" hx-target="#avanzamento" hx-swap="outerHTML">Avvia importazione</button>
<div id="avanzamento"></div>
```

```uscita
Importazione in corso…
Importazione terminata
```

## Aggiungere un contatto a una tabella {#ricetta-aggiungi-riga}
tipo: ricetta
cosa: Un form che invia un nuovo contatto, aggiunge in fondo la riga ricevuta dal server e svuota i campi.
cerca: aggiungi riga tabella nuovo contatto form reset beforeend crea inserimento
livello: base
vedi: htmx.form-hx-post, htmx.swap-beforeend

### 1. Il form che aggiunge in fondo
cosa: `hx-target="#contatti"` con `beforeend` accoda la riga alla tabella, senza ridisegnarla tutta.

```html
<form hx-post="/contatti" hx-target="#contatti" hx-swap="beforeend">
```

### 2. Svuotare il form a richiesta riuscita
cosa: `hx-on::after-request` gira a risposta arrivata: con `event.detail.successful` ripulisce i campi solo se è andata bene.

```html
<form … hx-on::after-request="if (event.detail.successful) this.reset()">
```

### Completo

```html prepara
file: POST /contatti
<tr><td>Davide Marini</td><td>333 000 0108</td></tr>
```

```js prepara
document.querySelector('input').value = 'Davide Marini'
document.querySelector('button').click()
setTimeout(() => {
  console.log(document.querySelectorAll('#contatti tr').length, 'righe')
  console.log('campo:', JSON.stringify(document.querySelector('input').value))
}, 300)
```

```html
<form hx-post="/contatti" hx-target="#contatti" hx-swap="beforeend"
      hx-on::after-request="if (event.detail.successful) this.reset()">
  <label>Nome <input name="nome" required></label>
  <button>Aggiungi</button>
</form>
<table>
  <tbody id="contatti">
    <tr><td>Anna Bianchi</td><td>333 000 0101</td></tr>
  </tbody>
</table>
```

```uscita
2 righe
campo: ""
```

## Menu a tendina collegati {#ricetta-selezione-a-cascata}
tipo: ricetta
cosa: Scegli un gruppo e il secondo menu si riempie con i contatti di quel gruppo, caricati dal server.
cerca: select dipendente cascata dropdown collegati opzioni gruppo contatti dependent
livello: medio
vedi: htmx.trigger-change, htmx.target-this

### 1. Il primo menu
cosa: Al cambio manda il suo valore (`gruppo`) e mette la risposta nel secondo menu.

```html
<select name="gruppo" hx-get="/contatti/opzioni" hx-target="#contatto">
```

### 2. La risposta
cosa: Solo gli elementi `<option>`: sostituiscono quelli del secondo `select`.

```html
<option value="2">Marco Conti</option>
```

### Completo

```html prepara
file: /contatti/opzioni
<option value="">Scegli un contatto</option>
<option value="3">Giulia Amato</option>
<option value="5">Sara Bruni</option>
<option value="7">Elena Costa</option>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelectorAll('#contatto option').length, 'opzioni'))
const gruppo = document.querySelector('[name=gruppo]')
gruppo.value = '2'
gruppo.dispatchEvent(new Event('change', { bubbles: true }))
```

```html
<label for="gruppo">Gruppo</label>
<select id="gruppo" name="gruppo" hx-get="/contatti/opzioni" hx-target="#contatto">
  <option value="1">Famiglia</option>
  <option value="2">Amici</option>
  <option value="3">Lavoro</option>
</select>
<label for="contatto">Contatto</label>
<select id="contatto" name="contatto" aria-live="polite">
  <option value="">Scegli prima un gruppo</option>
</select>
```

```uscita
4 opzioni
```

## Contatore dei preferiti sempre aggiornato {#ricetta-badge-oob}
tipo: ricetta
cosa: Un click sulla stella di un contatto aggiorna il pulsante e, con la stessa risposta, il numero dei preferiti nell’intestazione della pagina.
cerca: preferiti contatore badge stella oob aggiornare due punti intestazione conteggio toggle
livello: medio
vedi: htmx.hx-swap-oob, htmx.hx-post

### 1. Il pulsante
cosa: `outerHTML` sostituisce il pulsante con quello nuovo; `aria-pressed` ne dice lo stato.

```html
<button aria-pressed="false" hx-post="/contatti/4/preferito" hx-swap="outerHTML">Preferito</button>
```

### 2. La risposta con due parti
cosa: Il primo elemento prende il posto del pulsante; l’elemento con `hx-swap-oob` e lo stesso `id` aggiorna il contatore.

```html
<button aria-pressed="true" hx-delete="/contatti/4/preferito" hx-swap="outerHTML">Preferito</button>
<span id="preferiti" hx-swap-oob="true">3</span>
```

### Completo

```html prepara
file: POST /contatti/4/preferito
<button aria-pressed="true" hx-delete="/contatti/4/preferito" hx-swap="outerHTML">Luca Ferri: preferito</button>
<span id="preferiti" hx-swap-oob="true">3</span>
```

```js prepara
document.querySelector('button').click()
setTimeout(() => {
  console.log('preferiti:', document.querySelector('#preferiti').textContent)
  console.log('premuto:', document.querySelector('li button').getAttribute('aria-pressed'))
}, 300)
```

```html
<p>Preferiti: <span id="preferiti">2</span></p>
<ul>
  <li>
    <button aria-pressed="false" hx-post="/contatti/4/preferito" hx-swap="outerHTML">Luca Ferri: preferito</button>
  </li>
</ul>
```

```uscita
preferiti: 3
premuto: true
```

## Finestra di dialogo caricata dal server {#ricetta-modale}
tipo: ricetta
cosa: Un pulsante carica il contenuto di una finestra di dialogo dal server e la apre come modale con l’elemento `dialog`.
cerca: modale dialog showModal popup finestra conferma server contenuto accessibile overlay
livello: avanzato
vedi: htmx.hx-on, htmx.evento-after-swap

### 1. Un `dialog` vuoto come bersaglio
cosa: Il pulsante riempie il `dialog`; dopo lo scambio `hx-on::after-swap` lo apre con `showModal()`.

```html
<dialog id="finestra" hx-on::after-swap="this.showModal()"></dialog>
```

### 2. Il contenuto e la chiusura
cosa: Dentro un form con `method="dialog"` il pulsante di annullamento chiude la finestra senza codice. Il browser gestisce focus e tasto Esc.

```html
<form method="dialog"><button>Annulla</button></form>
```

### Completo

```html prepara
file: /contatti/6/elimina
<h2>Eliminare Paolo Galli?</h2>
<form method="dialog">
  <button>Annulla</button>
  <button hx-delete="/contatti/6" hx-target="closest li">Elimina</button>
</form>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => {
  console.log('aperta:', document.querySelector('#finestra').open)
  console.log(document.querySelector('#finestra h2').textContent)
})
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/6/elimina" hx-target="#finestra">Elimina…</button>
<dialog id="finestra" aria-label="Conferma" hx-on::after-swap="this.showModal()"></dialog>
```

```uscita
aperta: true
Eliminare Paolo Galli?
```
