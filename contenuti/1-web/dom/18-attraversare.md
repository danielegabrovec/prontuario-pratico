---
argomento: attraversare
titolo: Attraversare l’albero del DOM
intro: Padri, figli, fratelli, nodi di testo, posizioni relative e visite complete dell’albero.
---

## Distinguere children e childNodes {#child-nodes}
sintassi: elemento.childNodes / elemento.children
cosa: `children` elenca solo gli elementi; `childNodes` elenca tutti i nodi, compresi i testi e i commenti.
cerca: childNodes children nodi testo commenti differenza figli text node
livello: base
vedi: dom.padre-figli, dom.node-type

Gli spazi e gli a capo tra i tag del markup sono nodi di testo anche loro.

```html prepara
<p id="frase">Ciao <b>Anna</b>!</p>
```

```js
const frase = document.querySelector('#frase')
console.log(frase.children.length, frase.childNodes.length)
console.log([...frase.childNodes].map((nodo) => nodo.nodeName).join(' '))
```

```uscita
1 3
#text B #text
```

## Capire che tipo di nodo è {#node-type}
sintassi: nodo.nodeType / nodo.nodeName
cosa: `nodeType` è un numero (1 elemento, 3 testo, 8 commento, 9 documento, 11 frammento); `nodeName` è il nome leggibile.
cerca: nodeType nodeName ELEMENT_NODE TEXT_NODE tipo di nodo costanti Node
livello: base
vedi: dom.child-nodes

Le costanti `Node.ELEMENT_NODE`, `Node.TEXT_NODE` e simili rendono il confronto più leggibile dei numeri.

```js
const frase = document.createElement('p')
frase.append('testo', document.createComment('nota'))
console.log(frase.nodeName, frase.firstChild.nodeName, frase.lastChild.nodeName, document.nodeName)
console.log(frase.nodeType, frase.firstChild.nodeType, frase.lastChild.nodeType, document.nodeType)
console.log(frase.firstChild.nodeType === Node.TEXT_NODE)
```

```uscita
P #text #comment #document
1 3 8 9
true
```

## Prendere primo e ultimo nodo, spazi compresi {#first-child-nodi}
sintassi: nodo.firstChild / lastChild / nextSibling / previousSibling
cosa: Le versioni senza `Element` contano anche i nodi di testo: spesso il primo figlio è uno spazio, non l’elemento.
cerca: firstChild lastChild nextSibling previousSibling spazi bianchi testo whitespace
livello: base
vedi: dom.fratelli, dom.padre-figli

È la causa classica di «il primo figlio non è quello che mi aspetto»: per gli elementi usa `firstElementChild`.

```html prepara
<ul id="rubrica">
  <li>Anna</li>
</ul>
```

```js
const lista = document.querySelector('#rubrica')
console.log(lista.firstChild.nodeName, lista.firstElementChild.nodeName)
console.log(JSON.stringify(lista.firstChild.textContent))
```

```uscita
#text LI
"\n  "
```

## Distinguere parentNode e parentElement {#parent-node}
sintassi: nodo.parentNode / nodo.parentElement
cosa: `parentNode` può restituire anche il documento o un frammento; `parentElement` restituisce solo elementi, altrimenti `null`.
cerca: parentNode parentElement padre genitore documento null differenza
livello: base
vedi: dom.padre-figli

Per `<html>` il padre è il documento: `parentElement` vale `null`, `parentNode` no.

```js
const radice = document.documentElement
console.log(radice.parentNode.nodeName)
console.log(radice.parentElement)
console.log(document.body.parentElement.tagName)
```

```uscita
#document
null
HTML
```

## Elencare tutti gli antenati {#antenati-elenco}
sintassi: for (let nodo = el; nodo; nodo = nodo.parentElement) { … }
cosa: Un ciclo che sale con `parentElement` fino a fermarsi su `null` percorre tutti gli antenati, dal più vicino alla radice.
cerca: antenati parents ancestors risalire percorso albero breadcrumb ciclo genitore
livello: base
vedi: dom.closest

```html prepara
<main><section><ul><li id="anna">Anna</li></ul></section></main>
```

```js
const percorso = []
for (let nodo = document.querySelector('#anna'); nodo; nodo = nodo.parentElement) {
  percorso.push(nodo.tagName.toLowerCase())
}
console.log(percorso.join(' < '))
```

```uscita
li < ul < section < main < body < html
```

## Contare i figli senza creare la collezione {#child-element-count}
sintassi: elemento.childElementCount / elemento.hasChildNodes()
cosa: `childElementCount` dà il numero dei figli elemento; `hasChildNodes()` dice se c’è almeno un nodo, anche di testo.
cerca: childElementCount hasChildNodes vuoto contare figli elemento vuoto controllo
livello: base
vedi: dom.padre-figli

```html prepara
<ul id="rubrica"><li>Anna</li><li>Marco</li></ul>
<ul id="vuota"></ul>
```

```js
const rubrica = document.querySelector('#rubrica')
const vuota = document.querySelector('#vuota')
console.log(rubrica.childElementCount, rubrica.hasChildNodes())
console.log(vuota.childElementCount, vuota.hasChildNodes())
```

```uscita
2 true
0 false
```

## Trovare la posizione di un elemento tra i fratelli {#indice-elemento}
sintassi: [...elemento.parentElement.children].indexOf(elemento)
cosa: Non esiste una proprietà «indice»: si converte `children` in array e si cerca l’elemento; il primo ha indice 0.
cerca: indice posizione index figlio numero elemento tra fratelli indexOf riga
livello: base
vedi: dom.tutti-fratelli

Utile in un ascoltatore delegato, per sapere quale riga è stata cliccata.

```html prepara
<ul id="rubrica">
  <li>Anna</li>
  <li id="marco">Marco</li>
  <li>Giulia</li>
</ul>
```

```js
const marco = document.querySelector('#marco')
const indice = [...marco.parentElement.children].indexOf(marco)
console.log(indice)
```

```uscita
1
```

## Prendere tutti i fratelli di un elemento {#tutti-fratelli}
sintassi: [...elemento.parentElement.children].filter((el) => el !== elemento)
cosa: I fratelli sono i figli del padre tranne l’elemento stesso; per quelli seguenti si usa un ciclo su `nextElementSibling`.
cerca: fratelli siblings altri elementi stesso livello seguenti precedenti nextElementSibling
livello: base
vedi: dom.fratelli, dom.indice-elemento

```html prepara
<ul>
  <li>Anna</li>
  <li id="marco">Marco</li>
  <li>Giulia</li>
  <li>Luca</li>
</ul>
```

```js
const marco = document.querySelector('#marco')
const altri = [...marco.parentElement.children].filter((el) => el !== marco)
console.log(altri.map((el) => el.textContent).join(', '))
for (let el = marco.nextElementSibling; el; el = el.nextElementSibling) {
  console.log('dopo:', el.textContent)
}
```

```uscita
Anna, Giulia, Luca
dopo: Giulia
dopo: Luca
```

## Capire dov’è un elemento rispetto a un altro {#compare-position}
sintassi: a.compareDocumentPosition(b)
cosa: Restituisce una maschera di bit: `4` se b viene dopo a, `2` se viene prima, `16` se b è dentro a, `8` se a è dentro b.
cerca: compareDocumentPosition posizione prima dopo precede segue contiene bitmask ordine documento
livello: avanzato
vedi: dom.contiene

I valori si combinano: un discendente restituisce `16 + 4` (dentro e dopo); controllali con l’operatore `&`.

```html prepara
<ul id="rubrica">
  <li id="anna">Anna</li>
  <li id="marco">Marco</li>
</ul>
```

```js
const anna = document.querySelector('#anna')
const marco = document.querySelector('#marco')
const lista = document.querySelector('#rubrica')
console.log(anna.compareDocumentPosition(marco))
console.log(marco.compareDocumentPosition(anna))
console.log(lista.compareDocumentPosition(anna) & Node.DOCUMENT_POSITION_CONTAINED_BY)
```

```uscita
4
2
16
```

## Sapere se un elemento è nella pagina {#is-connected}
sintassi: nodo.isConnected
cosa: Vale `true` se il nodo è collegato a un documento, `false` se è stato creato e non inserito o se è stato rimosso.
cerca: isConnected collegato nella pagina rimosso staccato detached controllo montato
livello: base
vedi: dom.crea-elemento, dom.remove

Utile in un callback asincrono, per non lavorare su un elemento che nel frattempo è sparito.

```html prepara
<ul id="rubrica"></ul>
```

```js
const riga = document.createElement('li')
console.log(riga.isConnected)
document.querySelector('#rubrica').append(riga)
console.log(riga.isConnected)
riga.remove()
console.log(riga.isConnected)
```

```uscita
false
true
false
```

## Trovare la radice di un nodo {#get-root-node}
sintassi: nodo.getRootNode(opzioni)
cosa: Risale fino alla radice: il documento per un elemento nella pagina, la radice d’ombra per un elemento in un componente, l’elemento stesso se è staccato.
cerca: getRootNode radice shadowRoot composed documento staccato componente
livello: medio
vedi: dom.attacca-ombra

Con `{ composed: true }` oltrepassa i confini dello shadow DOM e arriva al documento.

```html prepara
<div id="host"></div>
<ul><li id="anna">Anna</li></ul>
```

```js
const anna = document.querySelector('#anna')
const staccato = document.createElement('p')
const ombra = document.querySelector('#host').attachShadow({ mode: 'open' })
ombra.innerHTML = '<b id="dentro">x</b>'
const dentro = ombra.querySelector('#dentro')
console.log(anna.getRootNode() === document, staccato.getRootNode() === staccato)
console.log(dentro.getRootNode() === ombra, dentro.getRootNode({ composed: true }) === document)
```

```uscita
true true
true true
```

## Visitare gli elementi con un TreeWalker {#tree-walker}
sintassi: document.createTreeWalker(radice, NodeFilter.SHOW_ELEMENT)
cosa: Visita i nodi sotto una radice in ordine di documento, con un filtro sul tipo; `nextNode()` passa al successivo e `currentNode` è quello attuale.
cerca: TreeWalker createTreeWalker NodeFilter SHOW_ELEMENT visitare albero ordine documento nextNode
livello: medio
vedi: dom.nodi-di-testo, dom.visita-albero

La radice stessa non viene restituita dal primo `nextNode()`.

```html prepara
<section id="scheda"><h2>Anna</h2><p>Roma <b>centro</b></p></section>
```

```js
const radice = document.querySelector('#scheda')
const camminatore = document.createTreeWalker(radice, NodeFilter.SHOW_ELEMENT)
const tag = []
while (camminatore.nextNode()) {
  tag.push(camminatore.currentNode.tagName)
}
console.log(tag.join(' '))
```

```uscita
H2 P B
```

## Raccogliere tutti i nodi di testo {#nodi-di-testo}
sintassi: document.createTreeWalker(radice, NodeFilter.SHOW_TEXT)
cosa: Con `SHOW_TEXT` il TreeWalker restituisce solo i nodi di testo: è il modo per leggerli tutti, senza regex sull’HTML.
cerca: nodi di testo text nodes SHOW_TEXT tutti i testi estrarre walker textContent
livello: medio
vedi: dom.tree-walker

Il testo di ogni nodo è in `data` (o `nodeValue`).

```html prepara
<section id="scheda"><h2>Anna</h2><p>Roma <b>centro</b></p></section>
```

```js
const camminatore = document.createTreeWalker(document.querySelector('#scheda'), NodeFilter.SHOW_TEXT)
const testi = []
while (camminatore.nextNode()) {
  testi.push(camminatore.currentNode.data)
}
console.log(testi.join('|'))
```

```uscita
Anna|Roma |centro
```

## Sostituire un testo in tutta una sezione {#sostituisci-in-testi}
sintassi: nodoDiTesto.data = nuovoTesto
cosa: Per cambiare una parola ovunque senza toccare i tag, raccogli i nodi di testo con un TreeWalker e riscrivi `data`.
cerca: sostituire testo replace nodi di testo trova e sostituisci senza innerHTML replaceAll
livello: avanzato
vedi: dom.nodi-di-testo

Raccogli prima i nodi in un array e modificali dopo: cambiare l’albero mentre lo visiti confonde il camminatore.

```html prepara
<section id="scheda"><h2>Anna a Roma</h2><p>Roma <b>centro</b></p></section>
```

```js
const radice = document.querySelector('#scheda')
const camminatore = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT)
const nodi = []
while (camminatore.nextNode()) nodi.push(camminatore.currentNode)
for (const nodo of nodi) nodo.data = nodo.data.replaceAll('Roma', 'Milano')
console.log(radice.innerHTML)
```

```uscita
<h2>Anna a Milano</h2><p>Milano <b>centro</b></p>
```

## Visitare con un filtro: NodeIterator {#node-iterator}
sintassi: document.createNodeIterator(radice, tipi, funzioneFiltro)
cosa: Come il TreeWalker ma più semplice: scorre i nodi accettati dal filtro, con `nextNode()` e `previousNode()`.
cerca: NodeIterator createNodeIterator filtro acceptNode FILTER_ACCEPT FILTER_SKIP scorrere nodi
livello: avanzato
vedi: dom.tree-walker

Il filtro restituisce `NodeFilter.FILTER_ACCEPT` o `FILTER_SKIP`.

```html prepara
<section id="scheda"><h2>Anna</h2><p>Roma <b>centro</b></p></section>
```

```js
const accetta = (el) => (el.matches('h2, b') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
const iteratore = document.createNodeIterator(document.querySelector('#scheda'), NodeFilter.SHOW_ELEMENT, accetta)
const trovati = []
let nodo
while ((nodo = iteratore.nextNode())) trovati.push(nodo.tagName)
console.log(trovati.join(' '))
```

```uscita
H2 B
```

## Confrontare due elementi {#is-equal-node}
sintassi: a.isEqualNode(b) / a.isSameNode(b)
cosa: `isEqualNode` confronta tag, attributi e contenuto; `===` (o `isSameNode`) chiede se è proprio lo stesso oggetto.
cerca: isEqualNode isSameNode confronto elementi uguali identici clone ===
livello: medio
vedi: dom.clone-node

```js
const a = document.createElement('li')
a.textContent = 'Anna'
const b = a.cloneNode(true)
console.log(a === b, a.isEqualNode(b))
b.className = 'preferito'
console.log(a.isEqualNode(b), a.isSameNode(a))
```

```uscita
false true
false true
```

## Visitare l’albero con una funzione ricorsiva {#visita-albero}
sintassi: function visita(nodo) { for (const figlio of nodo.children) visita(figlio) }
cosa: Una funzione che richiama se stessa su ogni figlio visita un sottoalbero di qualsiasi profondità: utile per menu annidati e alberi di cartelle.
cerca: ricorsione ricorsiva albero annidato profondità menu sottomenu visita ricorsivamente
livello: medio
vedi: dom.tree-walker

```html prepara
<ul id="menu">
  <li>Contatti
    <ul><li>Famiglia</li><li>Amici</li></ul>
  </li>
  <li>Chiamate</li>
</ul>
```

```js
function visita(nodo, livello = 0) {
  for (const figlio of nodo.children) {
    console.log('-'.repeat(livello) + figlio.tagName)
    visita(figlio, livello + 1)
  }
}
visita(document.querySelector('#menu'))
```

```uscita
LI
-UL
--LI
--LI
LI
```

## Unire i nodi di testo vicini {#normalize}
sintassi: elemento.normalize()
cosa: Unisce i nodi di testo adiacenti in uno solo e toglie quelli vuoti; serve dopo molti `append` di stringhe.
cerca: normalize unire nodi di testo adiacenti vuoti pulire frammentati
livello: medio
vedi: dom.split-text

```js
const frase = document.createElement('p')
frase.append('Ciao ', 'Anna')
console.log(frase.childNodes.length)
frase.normalize()
console.log(frase.childNodes.length, frase.textContent)
```

```uscita
2
1 Ciao Anna
```

## Spezzare un nodo di testo {#split-text}
sintassi: nodoDiTesto.splitText(posizione)
cosa: Divide un nodo di testo in due alla posizione data e restituisce la seconda parte: il primo passo per avvolgere una parola in un elemento.
cerca: splitText nodo testo dividere avvolgere parola evidenziare wholeText
livello: medio
vedi: dom.normalize, dom.nodi-di-testo

```js
const frase = document.createElement('p')
frase.textContent = 'Anna Bianchi'
const nome = frase.firstChild
const cognome = nome.splitText(5)
console.log(frase.childNodes.length, nome.data + '|' + cognome.data)
const grassetto = document.createElement('b')
grassetto.textContent = cognome.data
cognome.replaceWith(grassetto)
console.log(frase.innerHTML)
```

```uscita
2 Anna |Bianchi
Anna <b>Bianchi</b>
```

## Leggere una collezione per posizione o nome {#html-collection-metodi}
sintassi: collezione.item(indice) / collezione.namedItem(id)
cosa: Una `HTMLCollection` (come `children`) si legge con `[i]`, `item(i)` o `namedItem(id)`; fuori dai limiti `item` dà `null`, `[i]` dà `undefined`.
cerca: HTMLCollection item namedItem indice id children collezione htmlcollection metodi
livello: medio
vedi: dom.collezione-viva

```html prepara
<ul id="rubrica"><li id="anna">Anna</li><li id="marco">Marco</li></ul>
```

```js
const figli = document.querySelector('#rubrica').children
console.log(figli[0].id, figli.item(1).id, figli.namedItem('marco').textContent)
console.log(figli.item(5), figli[5])
```

```uscita
anna marco Marco
null undefined
```
