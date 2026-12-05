---
argomento: bersagli-swap
titolo: Bersagli e modi di inserire l’HTML
intro: hx-target sceglie dove va la risposta, hx-swap come viene inserita, hx-select quale parte tenere.
---

## Scegliere il bersaglio con un id {#hx-target}
sintassi: hx-target="#id"
cosa: Indica l’elemento della pagina che riceve l’HTML della risposta; si scrive come un selettore CSS.
cerca: target bersaglio destinazione selettore css id dove inserire risposta
concetto: web.seleziona-elemento
livello: base
vedi: htmx.target-closest, htmx.swap-innerhtml

Il link ha anche un `href`: senza JavaScript funziona come un collegamento normale, con htmx aggiorna solo il pannello.

```html prepara
file: /gruppi/1
<li>Anna Bianchi</li>
<li>Paolo Galli</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#membri').children.length))
document.querySelector('a').click()
```

```html
<a href="/gruppi/1" hx-get="/gruppi/1" hx-target="#membri">Famiglia</a>
<ul id="membri" aria-live="polite"></ul>
```

```uscita
2
```

## Usare il genitore come bersaglio: this {#target-this}
sintassi: hx-target="this"
cosa: Il bersaglio è l’elemento che ha l’attributo. Messo su un contenitore vale per tutti i figli, che sostituiscono il contenuto del contenitore.
cerca: this stesso elemento genitore contenitore ereditato attributo ereditarietà
livello: medio
vedi: htmx.hx-target, htmx.target-closest

Gli attributi `hx-*` si ereditano dai genitori: così scrivi il bersaglio una volta sola invece che su ogni pulsante.

```html prepara
file: /gruppi/2
<p>Amici: Giulia Amato, Sara Bruni</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#pannello').innerHTML))
document.querySelector('button').click()
```

```html
<div id="pannello" hx-target="this">
  <button hx-get="/gruppi/2">Mostra gli amici</button>
</div>
```

```uscita
<p>Amici: Giulia Amato, Sara Bruni</p>
```

## Sostituire la riga più vicina: closest {#target-closest}
sintassi: hx-target="closest tr"
cosa: Parte dall’elemento e sale tra i genitori fino al primo che corrisponde al selettore: perfetto per i pulsanti dentro righe di tabella o schede.
cerca: closest riga tr genitore piu vicino selettore tabella scheda risalire
livello: base
vedi: htmx.swap-outerhtml, htmx.ricetta-modifica-in-linea

Se la risposta è una riga `<tr>`, usa `hx-swap="outerHTML"` così la nuova riga prende il posto della vecchia.

```html prepara
file: /contatti/1/modifica
<tr><td><input name="nome" value="Anna Bianchi" aria-label="Nome"></td><td><button>Salva</button></td></tr>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('tbody').innerHTML.trim()))
document.querySelector('button').click()
```

```html
<table>
  <tbody>
    <tr><td>Anna Bianchi</td>
      <td><button hx-get="/contatti/1/modifica" hx-target="closest tr" hx-swap="outerHTML">Modifica</button></td></tr>
  </tbody>
</table>
```

```uscita
<tr><td><input name="nome" value="Anna Bianchi" aria-label="Nome"></td><td><button>Salva</button></td></tr>
```

## Cercare dentro l’elemento: find {#target-find}
sintassi: hx-target="find .classe"
cosa: Il bersaglio è il primo discendente dell’elemento che fa la richiesta e corrisponde al selettore: utile per più moduli uguali, senza dare un id a ognuno.
cerca: find discendente figlio interno selettore moduli ripetuti classe cercare dentro
livello: medio
vedi: htmx.target-next, htmx.target-closest

Il `find` guarda solo dentro l’elemento che invia la richiesta, qui il form: ogni modulo aggiorna il proprio messaggio e non quello degli altri.

```html prepara
file: POST /contatti/7/nota
Nota salvata
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelectorAll('.esito')[1].textContent))
document.querySelectorAll('button')[1].click()
```

```html
<form hx-post="/contatti/7/nota" hx-target="find .esito">
  <label>Nota su Elena <input name="nota" value="Studia"></label>
  <button>Salva</button> <span class="esito" aria-live="polite"></span>
</form>
<form hx-post="/contatti/7/nota" hx-target="find .esito">
  <label>Nota su Davide <input name="nota" value="Viaggia"></label>
  <button>Salva</button> <span class="esito" aria-live="polite"></span>
</form>
```

```uscita
Nota salvata
```

## Il successivo o il precedente: next e previous {#target-next}
sintassi: hx-target="next .classe" / hx-target="previous .classe"
cosa: `next` cerca avanti nella pagina il primo elemento che corrisponde, `previous` indietro: comodo quando il pannello sta accanto al pulsante.
cerca: next previous successivo precedente fratello sibling vicino pannello accanto htmx:targetError
livello: medio
vedi: htmx.target-find, htmx.target-closest

Se non c’è nessuna corrispondenza htmx non fa niente e segnala l’errore in console con l’evento `htmx:targetError`.

```html prepara
file: /contatti/3/note
Vive a Torino
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('.note').textContent))
document.querySelector('button').click()
```

```html
<li>
  Giulia Amato
  <button hx-get="/contatti/3/note" hx-target="next .note">Note</button>
  <span class="note"></span>
</li>
```

```uscita
Vive a Torino
```

## Sostituire il contenuto: innerHTML {#swap-innerhtml}
sintassi: hx-swap="innerHTML"
cosa: È il valore predefinito: l’HTML ricevuto prende il posto dei figli del bersaglio, che resta al suo posto con id e attributi.
cerca: innerHTML swap predefinito contenuto figli sostituire default inserire
livello: base
vedi: htmx.swap-outerhtml, htmx.swap-beforeend

Non serve scriverlo: `hx-swap="innerHTML"` è come non mettere niente.

```html prepara
file: /contatti/8
Davide Marini · Roma
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#scheda').outerHTML))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/8" hx-target="#scheda" hx-swap="innerHTML">Apri</button>
<section id="scheda" class="vuota">Nessun contatto</section>
```

```uscita
<section id="scheda" class="vuota">Davide Marini · Roma</section>
```

## Sostituire l’elemento stesso: outerHTML {#swap-outerhtml}
sintassi: hx-swap="outerHTML"
cosa: Il bersaglio sparisce e al suo posto va l’HTML ricevuto, compreso il suo tag: serve per sostituire un pulsante, una riga o una scheda.
cerca: outerHTML sostituire elemento intero tag riga pulsante rimpiazzare swap
livello: base
vedi: htmx.swap-innerhtml, htmx.target-closest

La risposta deve contenere un elemento completo: se è solo testo, il tag originale sparisce e resta il testo.

```html prepara
file: POST /contatti/2/invito
<p role="status">Invito inviato a Marco</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#blocco').innerHTML.trim()))
document.querySelector('button').click()
```

```html
<div id="blocco">
  <button hx-post="/contatti/2/invito" hx-swap="outerHTML">Invita Marco</button>
</div>
```

```uscita
<p role="status">Invito inviato a Marco</p>
```

## Aggiungere in fondo o in cima: beforeend {#swap-beforeend}
sintassi: hx-swap="beforeend" / hx-swap="afterbegin"
cosa: `beforeend` aggiunge la risposta dopo l’ultimo figlio del bersaglio, `afterbegin` prima del primo: la lista cresce senza perdere le righe già presenti.
cerca: beforeend afterbegin beforebegin afterend aggiungere append prepend accodare lista
concetto: web.crea-elemento
livello: base
vedi: htmx.swap-innerhtml, htmx.ricetta-mostra-altri

Gli altri due valori, `beforebegin` e `afterend`, inseriscono prima e dopo il bersaglio, come fratelli.

```html prepara
file: /contatti/prossimo
<li>Elena Costa</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log([...document.querySelectorAll('li')].map((li) => li.textContent).join(', ')))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/prossimo" hx-target="#elenco" hx-swap="beforeend">Aggiungi</button>
<ul id="elenco">
  <li>Anna Bianchi</li>
</ul>
```

```uscita
Anna Bianchi, Elena Costa
```

## Togliere il bersaglio dalla pagina: delete {#swap-delete}
sintassi: hx-swap="delete"
cosa: Rimuove il bersaglio qualunque cosa risponda il server: non serve una risposta vuota. Con `hx-target="closest li"` sparisce la riga del pulsante.
cerca: delete rimuovere togliere elemento cancellare dom swap bersaglio sparisce
concetto: web.rimuovi-elemento
livello: medio
vedi: htmx.hx-delete, htmx.swap-none

Il codice di stato conta ancora: con un 4xx o 5xx htmx non scambia niente, quindi nemmeno cancella.

```html prepara
file: DELETE /contatti/5
Eliminato
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log(document.querySelectorAll('li').length), 200)
```

```html
<ul>
  <li>Sara Bruni <button hx-delete="/contatti/5" hx-target="closest li" hx-swap="delete">Elimina</button></li>
  <li>Paolo Galli</li>
</ul>
```

```uscita
1
```

## Non cambiare niente: none {#swap-none}
sintassi: hx-swap="none"
cosa: La richiesta parte ma la risposta non viene inserita: serve per azioni che non cambiano la vista (o che la cambiano con `hx-swap-oob`).
cerca: none nessuno ignora risposta senza swap solo azione fire and forget
livello: medio
vedi: htmx.hx-swap-oob, htmx.stato-204-286

Gli elementi con `hx-swap-oob` nella risposta vengono comunque inseriti, anche con `none`.

```html prepara
file: POST /contatti/3/chiama
<p>Questo testo non compare</p>
```

```js prepara
document.body.addEventListener('htmx:afterRequest', () => console.log(document.querySelector('#esito').children.length))
document.querySelector('button').click()
```

```html
<button hx-post="/contatti/3/chiama" hx-swap="none" hx-target="#esito">Chiama Giulia</button>
<div id="esito"></div>
```

```uscita
0
```

## Ritardare e rifinire lo scambio: swap e settle {#swap-modificatori}
sintassi: hx-swap="innerHTML swap:1s settle:200ms"
cosa: `swap:` aspetta prima di inserire l’HTML, `settle:` aspetta prima di togliere le classi di transizione (`htmx-added`, `htmx-settling`): servono per le animazioni CSS.
cerca: swap settle ritardo transizione animazione css htmx-added htmx-settling fade durata
livello: avanzato
vedi: htmx.swap-scroll

Le classi `htmx-swapping` (prima dell’inserimento) e `htmx-added` (sul nuovo contenuto) sono i tuoi appigli per un effetto di dissolvenza.

```html prepara
file: /contatti/1
Anna Bianchi
```

```js prepara
document.body.addEventListener('htmx:afterSwap', () => console.log('inserito:', document.querySelector('#scheda').textContent))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/1" hx-target="#scheda" hx-swap="innerHTML swap:100ms settle:50ms">Apri</button>
<div id="scheda"></div>
```

```uscita
inserito: Anna Bianchi
```

## Scorrere dopo lo scambio: scroll e show {#swap-scroll}
sintassi: hx-swap="beforeend scroll:bottom" / hx-swap="innerHTML show:top"
cosa: `scroll:` fa scorrere il bersaglio (`top` o `bottom`), `show:` porta il bersaglio o un elemento nella parte visibile della pagina.
cerca: scroll show top bottom scorrere fine lista chat log visibile focus-scroll
livello: avanzato
vedi: htmx.swap-beforeend, htmx.ricetta-scroll-infinito

`scroll:bottom` tiene in fondo una chat o un registro che si riempie. `show:window:top` riporta in cima alla pagina.

```html prepara
file: /messaggi
<li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li>
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log(document.querySelector('#chat').scrollTop > 0), 200)
```

```html
<button hx-get="/messaggi" hx-target="#chat" hx-swap="beforeend scroll:bottom">Nuovi messaggi</button>
<ul id="chat" style="height: 3em; overflow: auto"></ul>
```

```uscita
true
```

## Tenere solo una parte della risposta {#hx-select}
sintassi: hx-select="selettore"
cosa: Se il server risponde con una pagina intera, `hx-select` sceglie con un selettore CSS la parte da inserire e butta il resto.
cerca: select estrarre parte risposta pagina intera selettore filtrare progressive enhancement
livello: medio
vedi: htmx.risposta-parziale, htmx.hx-boost

Così la stessa rotta serve la pagina intera a chi non ha JavaScript e il solo frammento a htmx. `hx-select-oob` fa lo stesso per più parti.

```html prepara
file: /contatti
<!doctype html>
<html lang="it"><head><title>Rubrica</title></head>
<body><header>Menu</header><main><ul id="elenco"><li>Anna Bianchi</li></ul></main></body></html>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#contenuto').innerHTML))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-select="#elenco" hx-target="#contenuto">Carica</button>
<div id="contenuto"></div>
```

```uscita
<ul id="elenco"><li>Anna Bianchi</li></ul>
```
