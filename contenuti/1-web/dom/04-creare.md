---
argomento: creare
titolo: Creare e rimuovere elementi
intro: Costruire nuovi elementi, inserirli nella pagina, copiarli e toglierli.
---

## Creare un elemento {#crea-elemento}
sintassi: document.createElement(tag)
cosa: Crea un elemento nuovo, vuoto e non ancora nella pagina: va poi inserito con `append` o simili.
cerca: createElement nuovo elemento tag creare dom nodo
concetto: web.crea-elemento
livello: base
vedi: dom.append, dom.crea-testo
ex: pl:javascript/js-cap9-10-bom-dom#13

Finché non lo inserisci, `isConnected` vale `false` e l’utente non lo vede.

```js
const riga = document.createElement('li')
riga.textContent = 'Anna'
riga.className = 'preferito'
console.log(riga.outerHTML)
console.log(riga.isConnected)
```

```uscita
<li class="preferito">Anna</li>
false
```

## Aggiungere in fondo a un elemento {#append}
sintassi: contenitore.append(nodo, …)
cosa: Inserisce uno o più nodi, anche semplici testi, dopo l’ultimo figlio del contenitore.
cerca: append appendChild aggiungere figlio inserire fondo nodo
livello: base
vedi: dom.prepend, dom.before-after

`appendChild` accetta un solo nodo e lo restituisce; `append` ne accetta più d’uno.

```html prepara
<ul id="rubrica"><li>Anna</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
const marco = document.createElement('li')
marco.textContent = 'Marco'
const giulia = document.createElement('li')
giulia.textContent = 'Giulia'
lista.append(marco, giulia)
console.log(lista.textContent)
```

```uscita
AnnaMarcoGiulia
```

## Aggiungere all’inizio di un elemento {#prepend}
sintassi: contenitore.prepend(nodo, …)
cosa: Inserisce uno o più nodi prima del primo figlio del contenitore.
cerca: prepend inserire inizio primo figlio testa nodo
livello: base
vedi: dom.append

```html prepara
<ul id="rubrica"><li>Marco</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
const anna = document.createElement('li')
anna.textContent = 'Anna'
lista.prepend(anna)
console.log(lista.firstElementChild.textContent)
```

```uscita
Anna
```

## Inserire prima o dopo un elemento {#before-after}
sintassi: elemento.before(nodo) / elemento.after(nodo)
cosa: Mette nuovi nodi subito prima o subito dopo un elemento, allo stesso livello.
cerca: before after inserire accanto fratello prima dopo posizione
livello: base
vedi: dom.append, dom.insert-adjacent

```html prepara
<ul id="rubrica"><li id="marco">Marco</li></ul>
```

```js
const marco = document.querySelector('#marco')
const anna = document.createElement('li')
anna.textContent = 'Anna'
const giulia = document.createElement('li')
giulia.textContent = 'Giulia'
marco.before(anna)
marco.after(giulia)
const nomi = [...document.querySelectorAll('#rubrica li')].map((riga) => riga.textContent)
console.log(nomi.join(', '))
```

```uscita
Anna, Marco, Giulia
```

## Inserire HTML in una posizione precisa {#insert-adjacent}
sintassi: elemento.insertAdjacentHTML(posizione, html)
cosa: Aggiunge codice HTML senza toccare i nodi esistenti; la posizione è `beforebegin`, `afterbegin`, `beforeend` o `afterend`.
cerca: insertAdjacentHTML insertAdjacentElement beforeend afterbegin html aggiungere
livello: medio
vedi: dom.inner-html, dom.append

A differenza di `innerHTML`, non ricrea i figli già presenti. Per testi dell’utente non usarlo.

```html prepara
<ul id="rubrica"><li>Anna</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
lista.insertAdjacentHTML('beforeend', '<li>Marco</li>')
lista.insertAdjacentHTML('afterbegin', '<li>Giulia</li>')
console.log(lista.textContent)
```

```uscita
GiuliaAnnaMarco
```

## Costruire elementi da un template {#template}
sintassi: template.content.cloneNode(true)
cosa: Un `<template>` contiene markup inerte: ne clone il `content` per ogni riga e riempi i campi con `textContent`.
cerca: template html content modello clone riga ripetere inerte
livello: medio
vedi: dom.clone-node

Il contenuto di un `<template>` non viene mostrato e le immagini al suo interno non si caricano.

```html prepara
<template id="modello">
  <li><strong class="nome"></strong> <span class="citta"></span></li>
</template>
<ul id="rubrica"></ul>
```

```js
const modello = document.querySelector('#modello')
const rubrica = document.querySelector('#rubrica')
const contatti = [{ nome: 'Anna', citta: 'Roma' }, { nome: 'Marco', citta: 'Milano' }]
for (const contatto of contatti) {
  const copia = modello.content.cloneNode(true)
  copia.querySelector('.nome').textContent = contatto.nome
  copia.querySelector('.citta').textContent = contatto.citta
  rubrica.append(copia)
}
console.log(rubrica.children.length, rubrica.firstElementChild.textContent)
```

```uscita
2 Anna Roma
```

## Copiare un elemento {#clone-node}
sintassi: elemento.cloneNode(profondo)
cosa: Duplica un nodo; con `true` copia anche tutti i discendenti, con `false` solo l’elemento.
cerca: cloneNode copia duplicare clonare nodo profonda
livello: base
vedi: dom.template

La copia non porta gli ascoltatori di eventi e mantiene l’`id`: toglilo prima di inserirla.

```html prepara
<ul><li id="anna" data-id="1">Anna <b>Bianchi</b></li></ul>
```

```js
const originale = document.querySelector('#anna')
const copia = originale.cloneNode(true)
copia.removeAttribute('id')
console.log(copia.outerHTML)
console.log(originale.cloneNode(false).outerHTML)
```

```uscita
<li data-id="1">Anna <b>Bianchi</b></li>
<li id="anna" data-id="1"></li>
```

## Rimuovere un elemento {#remove}
sintassi: elemento.remove()
cosa: Toglie l’elemento dalla pagina; l’oggetto resta in memoria e si può reinserire.
cerca: remove eliminare cancellare togliere rimuovere nodo removeChild
concetto: web.rimuovi-elemento
livello: base
vedi: dom.replace-with

```html prepara
<ul><li>Anna</li><li id="marco">Marco</li></ul>
```

```js
const riga = document.querySelector('#marco')
riga.remove()
console.log(document.querySelectorAll('li').length, riga.isConnected)
```

```uscita
1 false
```

## Sostituire un elemento con un altro {#replace-with}
sintassi: elemento.replaceWith(nodo, …)
cosa: Toglie l’elemento e mette al suo posto uno o più nodi.
cerca: replaceWith sostituire rimpiazzare cambiare nodo replaceChild
livello: medio
vedi: dom.remove, dom.replace-children

```html prepara
<div id="contenitore"><p id="vecchio">Vecchio</p></div>
```

```js
const vecchio = document.querySelector('#vecchio')
const nuovo = document.createElement('p')
nuovo.textContent = 'Nuovo'
vecchio.replaceWith(nuovo)
console.log(document.querySelector('#contenitore').innerHTML)
```

```uscita
<p>Nuovo</p>
```

## Svuotare e riempire un elemento {#replace-children}
sintassi: contenitore.replaceChildren(nodo, …)
cosa: Sostituisce tutti i figli con i nodi indicati; senza argomenti svuota il contenitore.
cerca: replaceChildren svuotare vuotare ridisegnare pulire figli lista
livello: base
vedi: dom.inner-html, dom.append

È il modo più chiaro per ridisegnare una lista: niente `innerHTML = ''`.

```html prepara
<ul id="rubrica"><li>Giulia</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
lista.replaceChildren()
console.log(lista.children.length)
const righe = ['Anna', 'Marco'].map((nome) => {
  const riga = document.createElement('li')
  riga.textContent = nome
  return riga
})
lista.replaceChildren(...righe)
console.log(lista.textContent)
```

```uscita
0
AnnaMarco
```

## Costruire molti elementi in una volta {#document-fragment}
sintassi: document.createDocumentFragment()
cosa: Un frammento è un contenitore leggero fuori dalla pagina: lo riempi e poi lo inserisci con una sola operazione.
cerca: DocumentFragment frammento prestazioni batch molti elementi inserimento
livello: avanzato
vedi: dom.append

Quando inserisci il frammento i suoi figli passano nella pagina e il frammento resta vuoto.

```html prepara
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
const frammento = document.createDocumentFragment()
for (const nome of ['Anna', 'Marco', 'Giulia']) {
  const riga = document.createElement('li')
  riga.textContent = nome
  frammento.append(riga)
}
console.log(frammento.children.length, lista.children.length)
lista.append(frammento)
console.log(frammento.children.length, lista.children.length)
```

```uscita
3 0
0 3
```

## Creare un nodo di testo {#crea-testo}
sintassi: document.createTextNode(testo)
cosa: Crea un nodo che contiene solo testo, mai interpretato come HTML; si inserisce con `append`.
cerca: createTextNode testo nodo childNodes mescolare testo elementi
livello: medio
vedi: dom.crea-elemento, dom.text-content

```js
const frase = document.createElement('p')
const grassetto = document.createElement('b')
grassetto.textContent = 'Anna'
frase.append(document.createTextNode('Ciao '), grassetto)
console.log(frase.outerHTML)
console.log(frase.childNodes.length)
```

```uscita
<p>Ciao <b>Anna</b></p>
2
```

## Creare un elemento con le sue proprietà {#crea-con-proprieta}
sintassi: Object.assign(document.createElement(tag), proprietà)
cosa: `Object.assign` copia sull’elemento appena creato più proprietà in una volta: testo, classe, `href`, `type`.
cerca: Object.assign createElement proprietà multiple creare link bottone una riga inizializzare
livello: base
vedi: dom.crea-elemento

Vanno bene le proprietà dell’elemento (`className`, `textContent`), non le chiavi di `dataset` o di `style`.

```js
const link = Object.assign(document.createElement('a'), {
  href: '/contatti',
  textContent: 'Contatti',
  className: 'menu-voce',
})
console.log(link.outerHTML)
```

```uscita
<a href="/contatti" class="menu-voce">Contatti</a>
```

## Inserire un elemento già pronto in una posizione {#insert-adjacent-element}
sintassi: elemento.insertAdjacentElement(posizione, nuovo)
cosa: Inserisce un elemento creato da te in una delle quattro posizioni e lo restituisce; `insertAdjacentText` fa lo stesso con un testo.
cerca: insertAdjacentElement insertAdjacentText beforebegin afterend posizione elemento testo
livello: medio
vedi: dom.insert-adjacent, dom.before-after

Le posizioni sono le stesse di `insertAdjacentHTML`: `beforebegin`, `afterbegin`, `beforeend`, `afterend`.

```html prepara
<div id="pagina"><p id="frase">Ciao</p></div>
```

```js
const frase = document.querySelector('#frase')
const titolo = document.createElement('h2')
titolo.textContent = 'Saluti'
frase.insertAdjacentElement('beforebegin', titolo)
frase.insertAdjacentText('beforeend', ' Anna')
console.log(document.querySelector('#pagina').innerHTML)
```

```uscita
<h2>Saluti</h2><p id="frase">Ciao Anna</p>
```

## Inserire prima di un elemento di riferimento {#insert-before}
sintassi: genitore.insertBefore(nuovo, riferimento)
cosa: È il metodo classico: inserisce `nuovo` prima di `riferimento`; con `null` come riferimento aggiunge in fondo.
cerca: insertBefore appendChild genitore riferimento metodo classico vecchio
livello: medio
vedi: dom.before-after

Il riferimento deve essere un figlio diretto del genitore, altrimenti scatta un errore.

```html prepara
<ul id="rubrica"><li>Anna</li><li id="giulia">Giulia</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
const marco = document.createElement('li')
marco.textContent = 'Marco'
lista.insertBefore(marco, document.querySelector('#giulia'))
lista.insertBefore(document.createElement('li'), null).textContent = 'Luca'
console.log(lista.textContent)
```

```uscita
AnnaMarcoGiuliaLuca
```

## Togliere un figlio dal genitore {#remove-child}
sintassi: genitore.removeChild(figlio)
cosa: Toglie un figlio e lo restituisce; lancia `NotFoundError` se il nodo non è figlio di quel genitore.
cerca: removeChild remove genitore figlio NotFoundError vecchio metodo classico
livello: medio
vedi: dom.remove

Oggi si preferisce `elemento.remove()`: non serve il genitore.

```html prepara
<ul id="rubrica"><li>Anna</li><li>Marco</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
const tolto = lista.removeChild(lista.firstElementChild)
console.log(tolto.textContent, lista.children.length)
try {
  lista.removeChild(tolto)
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
Anna 1
NotFoundError
```

## Spostare un elemento invece di copiarlo {#sposta-elemento}
sintassi: nuovoGenitore.append(elemento)
cosa: Un nodo può stare in un solo posto: inserirlo altrove lo sposta e lo toglie da dove era.
cerca: spostare muovere nodo appendChild stesso elemento riordinare duplicare passare
livello: base
vedi: dom.clone-node

Per averne due copie usa `cloneNode`.

```html prepara
<ul id="da-fare"><li id="spesa">Spesa</li></ul>
<ul id="fatto"></ul>
```

```js
const spesa = document.querySelector('#spesa')
document.querySelector('#fatto').append(spesa)
console.log(document.querySelectorAll('#da-fare li').length, document.querySelectorAll('#fatto li').length)
console.log(spesa.parentElement.id)
```

```uscita
0 1
fatto
```

## Portare un nodo da un altro documento {#import-node}
sintassi: document.importNode(nodo, profondo)
cosa: Copia un nodo preso da un altro documento (un `<template>`, un `iframe`, un testo analizzato) e lo rende proprio di questa pagina.
cerca: importNode adoptNode documento altro template content cross document copia ownerDocument
livello: avanzato
vedi: dom.template, dom.dom-parser

`append` adotta i nodi da solo: `importNode` serve quando vuoi lavorarci prima di inserirli.

```html prepara
<template id="modello"><li class="riga">Modello</li></template>
<ul id="rubrica"></ul>
```

```js
const modello = document.querySelector('#modello')
const copia = document.importNode(modello.content, true)
console.log(copia.firstElementChild.ownerDocument === document)
console.log(modello.content.firstElementChild.ownerDocument === document)
document.querySelector('#rubrica').append(copia)
console.log(document.querySelector('#rubrica').innerHTML)
```

```uscita
true
false
<li class="riga">Modello</li>
```

## Trasformare un testo HTML in un documento {#dom-parser}
sintassi: new DOMParser().parseFromString(html, 'text/html')
cosa: Trasforma un testo HTML in un documento separato che puoi interrogare senza metterlo nella pagina; gli script non partono.
cerca: DOMParser parseFromString html stringa parse documento analizzare risposta fetch
livello: medio
vedi: dom.import-node

Con `'application/xml'` analizza un XML; gli errori compaiono come elemento `parsererror`.

```js
const html = '<h1>Rubrica</h1><p>Anna</p><p>Marco</p>'
const pagina = new DOMParser().parseFromString(html, 'text/html')
console.log(pagina.querySelector('h1').textContent)
console.log(pagina.querySelectorAll('p').length)
console.log(pagina.body.children.length)
```

```uscita
Rubrica
2
3
```

## Creare HTML che esegue anche gli script {#contextual-fragment}
sintassi: document.createRange().createContextualFragment(html)
cosa: Crea un frammento da un testo HTML; quando lo inserisci, i suoi `<script>` vengono eseguiti, a differenza di `innerHTML`.
cerca: createContextualFragment range html frammento script eseguire stringa
livello: avanzato
vedi: dom.inner-html

Un rischio di sicurezza: usalo solo con HTML scritto da te, mai con testi dell’utente.

```html prepara
<div id="zona"></div>
```

```js
const html = '<p>Ciao</p><script>window.eseguito = true</' + 'script>'
const frammento = document.createRange().createContextualFragment(html)
console.log(window.eseguito)
document.querySelector('#zona').append(frammento)
console.log(window.eseguito)
```

```uscita
undefined
true
```

## Costruire una tabella con insertRow {#tabella-insert-row}
sintassi: tabella.insertRow(posizione) / riga.insertCell(posizione)
cosa: Le tabelle hanno metodi propri: `insertRow` aggiunge una riga, `insertCell` una cella; senza argomenti inseriscono in fondo.
cerca: insertRow insertCell deleteRow table tbody righe celle tabella creare rows cells
livello: medio
vedi: dom.render-tabella

```html prepara
<table id="rubrica"><tbody></tbody></table>
```

```js
const tabella = document.querySelector('#rubrica')
for (const [nome, citta] of [['Anna', 'Roma'], ['Marco', 'Milano']]) {
  const riga = tabella.tBodies[0].insertRow()
  riga.insertCell().textContent = nome
  riga.insertCell().textContent = citta
}
console.log(tabella.rows.length, tabella.rows[1].cells[1].textContent)
tabella.deleteRow(0)
console.log(tabella.rows.length)
```

```uscita
2 Milano
1
```

## Aggiungere opzioni a una select {#new-option}
sintassi: new Option(testo, valore, predefinita, selezionata)
cosa: Crea una `<option>` in una riga sola; si aggiunge con `select.add` o `append`, e `select.length = 0` le toglie tutte.
cerca: Option select option aggiungere opzioni menu tendina creare options.add
livello: base
vedi: dom.form-select

```html prepara
<select id="citta"></select>
```

```js
const citta = document.querySelector('#citta')
for (const nome of ['Roma', 'Milano', 'Torino']) {
  citta.add(new Option(nome, nome.toLowerCase()))
}
citta.value = 'milano'
console.log(citta.options.length, citta.selectedIndex)
citta.length = 0
console.log(citta.options.length)
```

```uscita
3 1
0
```

## Creare un’immagine senza markup {#new-image}
sintassi: new Image(larghezza, altezza)
cosa: Crea un `<img>` da codice: assegni `src` e aspetti `decode()` o `onload`; utile per precaricare o per disegnare su un canvas.
cerca: new Image precaricare immagine preload onload src canvas drawImage HTMLImageElement
livello: medio
vedi: dom.canvas-immagine, dom.immagine-src

```js
const immagine = new Image(32, 32)
immagine.src = 'anna.png'
await immagine.decode()
console.log(immagine.width, immagine.naturalWidth, immagine.complete)
```

```uscita
32 1 true
```

## Creare un commento HTML {#crea-commento}
sintassi: document.createComment(testo)
cosa: Crea un commento `<!-- … -->`: segna un punto nella pagina senza mostrare niente, ed è un nodo che `children` non conta.
cerca: createComment commento html segnaposto marcatore nodo nodeType childNodes
livello: avanzato
vedi: dom.child-nodes

```js
const lista = document.createElement('ul')
const segno = document.createComment('rubrica')
lista.append(segno, document.createElement('li'))
console.log(lista.innerHTML)
console.log(lista.childNodes.length, lista.children.length)
```

```uscita
<!--rubrica--><li></li>
2 1
```

## Aggiungere testo e nodi nella stessa chiamata {#append-stringhe}
sintassi: contenitore.append('testo', elemento)
cosa: `append`, `prepend`, `before`, `after` e `replaceWith` accettano anche stringhe: diventano nodi di testo, mai HTML.
cerca: append stringa testo mescolare nodo string html non interpretato misto
livello: base
vedi: dom.append, dom.crea-testo

```js
const frase = document.createElement('p')
const nome = document.createElement('b')
nome.append('Anna')
frase.append('Ciao ', nome, ' <3')
console.log(frase.innerHTML)
```

```uscita
Ciao <b>Anna</b> &lt;3
```

## Caricare uno script o uno stile dal codice {#script-dinamico}
sintassi: document.head.append(Object.assign(document.createElement('script'), { src }))
cosa: Crei un `<script>` o un `<link rel="stylesheet">` e lo aggiungi a `head`: il file parte a scaricarsi subito e `onload` dice quando è pronto, `onerror` quando non si carica.
cerca: caricare script dinamicamente createElement script src onload link stylesheet css libreria esterna
concetto: web.script-esterno
livello: medio
vedi: dom.crea-style, dom.app-import-dinamico

Per i moduli ES è più semplice `await import(indirizzo)`: lo script aggiunto così è un file classico.

```js
function carica(tag, attributi) {
  return new Promise((risolvi, rifiuta) => {
    const el = Object.assign(document.createElement(tag), attributi)
    el.onload = risolvi
    el.onerror = () => rifiuta(new Error('Non si carica: ' + (attributi.src ?? attributi.href)))
    document.head.append(el)
  })
}
await carica('script', { src: '/extra.js' })
await carica('link', { rel: 'stylesheet', href: '/stile.css' })
console.log(document.querySelectorAll('script[src="/extra.js"], link[href="/stile.css"]').length)
```

```uscita
2
```
