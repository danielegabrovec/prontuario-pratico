---
argomento: selezionare
titolo: Selezionare gli elementi
intro: Trovare gli elementi della pagina e muoversi nell’albero del DOM.
---

## Trovare il primo elemento {#query-selector}
sintassi: document.querySelector(selettore)
cosa: Restituisce il primo elemento che corrisponde a un selettore CSS, oppure `null` se non c’è.
cerca: selettore css trovare elemento id classe cercare null getElement
concetto: web.seleziona-elemento
livello: base
vedi: dom.query-selector-all, dom.get-element-by-id
ex: pl:javascript/js-cap9-10-bom-dom#4

Controlla il risultato prima di usarlo: su `null` ogni proprietà lancia un errore.

```html prepara
<ul id="rubrica">
  <li class="preferito">Anna</li>
  <li>Marco</li>
  <li class="preferito">Giulia</li>
</ul>
```

```js
const primo = document.querySelector('#rubrica .preferito')
console.log(primo.textContent)
console.log(document.querySelector('.non-esiste'))
```

```uscita
Anna
null
```

## Trovare tutti gli elementi {#query-selector-all}
sintassi: document.querySelectorAll(selettore)
cosa: Restituisce una `NodeList` con tutti gli elementi che corrispondono; è vuota se non ne trova.
cerca: selettore css tutti nodelist foreach cercare lista elementi
livello: base
vedi: dom.nodelist-array, dom.collezione-viva
ex: pl:javascript/js-cap9-10-bom-dom#5

La `NodeList` ha `forEach`, ma non `map` né `filter`: convertila in array se servono.

```html prepara
<ul id="rubrica">
  <li class="preferito">Anna</li>
  <li>Marco</li>
  <li class="preferito">Giulia</li>
</ul>
```

```js
const preferiti = document.querySelectorAll('#rubrica .preferito')
console.log(preferiti.length)
preferiti.forEach((riga) => console.log(riga.textContent))
```

```uscita
2
Anna
Giulia
```

## Trovare un elemento dal suo id {#get-element-by-id}
sintassi: document.getElementById(id)
cosa: Restituisce l’elemento con quell’attributo `id`, oppure `null`; l’id si scrive senza `#`.
cerca: id getElementById elemento unico trovare
livello: base
vedi: dom.query-selector
ex: pl:javascript/js-cap9-10-bom-dom#3

```html prepara
<h1 id="titolo">Rubrica</h1>
```

```js
const titolo = document.getElementById('titolo')
console.log(titolo.textContent)
console.log(document.getElementById('#titolo'))
```

```uscita
Rubrica
null
```

## Risalire al contenitore più vicino {#closest}
sintassi: elemento.closest(selettore)
cosa: Parte dall’elemento stesso e sale verso l’alto fino al primo antenato che corrisponde al selettore.
cerca: antenato genitore parent risalire contenitore selettore delegazione
livello: base
vedi: dom.matches, dom.delegazione-eventi

Restituisce `null` se nessun antenato corrisponde. È la base della delegazione degli eventi.

```html prepara
<ul id="rubrica">
  <li data-id="1"><button>Chiama</button></li>
</ul>
```

```js
const pulsante = document.querySelector('button')
const riga = pulsante.closest('li')
console.log(riga.dataset.id)
console.log(pulsante.closest('table'))
```

```uscita
1
null
```

## Verificare se un elemento corrisponde {#matches}
sintassi: elemento.matches(selettore)
cosa: Restituisce `true` se l’elemento corrisponde al selettore CSS, senza cercare altrove.
cerca: selettore confronto verifica classe tag controllo booleano
livello: base
vedi: dom.closest

```html prepara
<ul>
  <li class="preferito">Anna</li>
</ul>
```

```js
const riga = document.querySelector('li')
console.log(riga.matches('.preferito'))
console.log(riga.matches('ul > li'))
console.log(riga.matches('#altro'))
```

```uscita
true
true
false
```

## Leggere un attributo data- {#dataset-leggi}
sintassi: elemento.dataset.nome
cosa: Legge gli attributi `data-*` come proprietà; il trattino diventa maiuscola (`data-gruppo-nome` → `gruppoNome`).
cerca: data attribute dataset custom camelCase attributi personalizzati
livello: base
vedi: dom.dataset-scrivi

Il valore è sempre un testo: converti tu in numero con `Number()`.

```html prepara
<li id="anna" data-id="7" data-gruppo-nome="Famiglia">Anna</li>
```

```js
const riga = document.querySelector('#anna')
console.log(riga.dataset.id, typeof riga.dataset.id)
console.log(riga.dataset.gruppoNome)
console.log(riga.dataset.assente)
```

```uscita
7 string
Famiglia
undefined
```

## Muoversi tra padre e figli {#padre-figli}
sintassi: elemento.children / elemento.parentElement
cosa: `children` elenca i figli che sono elementi; `parentElement`, `firstElementChild` e `lastElementChild` portano a un solo elemento.
cerca: figli genitore parent child firstElementChild lastElementChild albero navigare
livello: base
vedi: dom.fratelli

`childNodes` include anche gli spazi e i commenti: per gli elementi usa `children`.

```html prepara
<ul id="rubrica">
  <li>Anna</li>
  <li>Marco</li>
  <li>Giulia</li>
</ul>
```

```js
const lista = document.querySelector('#rubrica')
console.log(lista.children.length, lista.firstElementChild.textContent)
console.log(lista.lastElementChild.parentElement.id)
```

```uscita
3 Anna
rubrica
```

## Passare al fratello precedente o seguente {#fratelli}
sintassi: elemento.previousElementSibling / nextElementSibling
cosa: Restituisce l’elemento vicino allo stesso livello, oppure `null` ai bordi della lista.
cerca: fratello sibling precedente successivo vicino adiacente next previous
livello: base
vedi: dom.padre-figli

```html prepara
<ul>
  <li>Anna</li>
  <li id="marco">Marco</li>
  <li>Giulia</li>
</ul>
```

```js
const marco = document.querySelector('#marco')
console.log(marco.previousElementSibling.textContent)
console.log(marco.nextElementSibling.textContent)
console.log(marco.nextElementSibling.nextElementSibling)
```

```uscita
Anna
Giulia
null
```

## Verificare se un elemento ne contiene un altro {#contiene}
sintassi: contenitore.contains(altro)
cosa: Restituisce `true` se `altro` è un discendente del contenitore o è il contenitore stesso.
cerca: contains discendente dentro fuori contenuto click esterno
livello: medio
vedi: dom.closest

Serve per capire se un click è avvenuto dentro o fuori da un menu.

```html prepara
<ul id="rubrica">
  <li>Anna</li>
</ul>
```

```js
const lista = document.querySelector('#rubrica')
const riga = document.querySelector('li')
console.log(lista.contains(riga), riga.contains(lista), lista.contains(lista))
```

```uscita
true false true
```

## Cercare solo dentro un elemento {#query-in-elemento}
sintassi: elemento.querySelectorAll(selettore)
cosa: Anche gli elementi hanno `querySelector` e `querySelectorAll`: cercano solo tra i propri discendenti.
cerca: scope ambito sottoalbero dentro sezione componente ricerca locale
livello: base
vedi: dom.query-selector-all

```html prepara
<section id="a"><button>Salva</button></section>
<section id="b"><button>Annulla</button><button>Chiudi</button></section>
```

```js
const sezione = document.querySelector('#b')
console.log(sezione.querySelectorAll('button').length)
console.log(document.querySelectorAll('button').length)
```

```uscita
2
3
```

## Collezione viva o statica {#collezione-viva}
sintassi: document.getElementsByClassName(classe)
cosa: `getElementsByClassName` e `children` danno una collezione viva che segue la pagina; `querySelectorAll` dà una copia fissa.
cerca: live htmlcollection nodelist statica aggiornamento getElementsByTagName
livello: medio
vedi: dom.nodelist-array

Se aggiungi o rimuovi elementi durante un ciclo su una collezione viva, gli indici si spostano.

```html prepara
<p class="nota">Uno</p>
```

```js
const viva = document.getElementsByClassName('nota')
const fissa = document.querySelectorAll('.nota')
document.body.insertAdjacentHTML('beforeend', '<p class="nota">Due</p>')
console.log(viva.length, fissa.length)
```

```uscita
2 1
```

## Convertire una NodeList in array {#nodelist-array}
sintassi: Array.from(nodeList, funzione)
cosa: Trasforma `NodeList` e `HTMLCollection` in un array vero, così puoi usare `map`, `filter` e `reduce`.
cerca: array from spread nodelist map filter convertire collezione
livello: base
vedi: dom.query-selector-all

```html prepara
<ul>
  <li class="preferito">Anna</li>
  <li>Marco</li>
  <li class="preferito">Giulia</li>
</ul>
```

```js
const righe = document.querySelectorAll('li')
const nomi = Array.from(righe, (riga) => riga.textContent)
console.log(nomi.join(', '))
console.log([...righe].filter((riga) => riga.matches('.preferito')).length)
```

```uscita
Anna, Marco, Giulia
2
```
