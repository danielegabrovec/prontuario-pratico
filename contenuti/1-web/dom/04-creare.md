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
