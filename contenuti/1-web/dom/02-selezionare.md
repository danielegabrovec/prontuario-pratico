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

## Distinguere collezioni vive e statiche {#collezione-viva}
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

## Trovare per attributo {#seleziona-attributo}
sintassi: document.querySelectorAll('[attributo="valore"]')
cosa: Le parentesi quadre scelgono gli elementi per attributo: presenza, valore esatto, inizio (`^=`), fine (`$=`) o parte (`*=`).
cerca: attribute selector data-id href fine inizio contiene trovare per attributo css
livello: base
vedi: dom.dataset-leggi

Il valore tra virgolette è confrontato come testo, anche per i numeri.

```html prepara
<ul>
  <li data-gruppo="Famiglia">Anna</li>
  <li data-gruppo="Lavoro">Marco</li>
  <li data-gruppo="Famiglia">Paolo</li>
</ul>
<a href="https://example.com/rubrica.pdf">PDF</a>
<a href="/contatti">Contatti</a>
```

```js
const famiglia = document.querySelectorAll('[data-gruppo="Famiglia"]')
console.log(famiglia.length)
console.log(document.querySelector('a[href$=".pdf"]').textContent)
console.log(document.querySelectorAll('[data-gruppo]').length)
```

```uscita
2
PDF
3
```

## Cercare solo tra i figli diretti {#seleziona-scope}
sintassi: elemento.querySelectorAll(':scope > selettore')
cosa: `:scope` indica l’elemento da cui parte la ricerca: con `>` trova solo i figli diretti e salta i discendenti più in basso.
cerca: scope figli diretti child combinator sottolista annidato livello
livello: medio
vedi: dom.query-in-elemento

Un selettore che comincia con `>` senza `:scope` lancia un `SyntaxError`.

```html prepara
<ul id="menu">
  <li>Contatti
    <ul><li>Famiglia</li><li>Amici</li></ul>
  </li>
  <li>Chiamate</li>
</ul>
```

```js
const menu = document.querySelector('#menu')
console.log(menu.querySelectorAll('li').length)
console.log(menu.querySelectorAll(':scope > li').length)
```

```uscita
4
2
```

## Unire più selettori {#seleziona-piu-selettori}
sintassi: document.querySelectorAll('selettore1, selettore2')
cosa: La virgola unisce più selettori: il risultato contiene gli elementi di tutti, senza doppioni, nell’ordine della pagina.
cerca: virgola gruppo selettori unire h1 h2 titoli ordine documento lista
livello: base

L’ordine è quello del documento, non quello in cui scrivi i selettori.

```html prepara
<h1>Rubrica</h1>
<p>Testo</p>
<h2>Famiglia</h2>
<h2>Amici</h2>
```

```js
const titoli = document.querySelectorAll('h2, h1')
console.log([...titoli].map((titolo) => titolo.tagName).join(' '))
```

```uscita
H1 H2 H2
```

## Selezionare per stato {#seleziona-stato}
sintassi: document.querySelectorAll('input:checked')
cosa: Le pseudo-classi `:checked`, `:disabled`, `:required` e `:invalid` scelgono i campi dal loro stato di adesso, non dal markup iniziale.
cerca: pseudo-classe checked disabled required invalid stato campi form selezionati spuntati
livello: medio
vedi: dom.form-checkbox-radio, dom.form-validity

```html prepara
<input type="checkbox" value="Famiglia" checked>
<input type="checkbox" value="Amici">
<input type="checkbox" value="Lavoro" disabled>
<input type="email" required value="non-valida">
```

```js
console.log(document.querySelectorAll('input:checked').length)
document.querySelectorAll('input[type=checkbox]')[1].checked = true
console.log(document.querySelectorAll('input:checked').length)
console.log(document.querySelectorAll('input:disabled, input:invalid').length)
```

```uscita
1
2
2
```

## Selezionare per posizione {#seleziona-posizione}
sintassi: document.querySelector('li:nth-child(2)')
cosa: `:first-child`, `:last-child` e `:nth-child(n)` scelgono gli elementi in base alla posizione tra i fratelli; il conteggio parte da 1.
cerca: nth-child first-child last-child pari dispari even odd posizione indice nth-of-type
livello: base

In CSS si conta da 1, negli array di JavaScript da 0.

```html prepara
<ul>
  <li>Anna</li>
  <li>Marco</li>
  <li>Giulia</li>
  <li>Luca</li>
</ul>
```

```js
console.log(document.querySelector('li:nth-child(2)').textContent)
console.log(document.querySelector('li:last-child').textContent)
const pari = document.querySelectorAll('li:nth-child(even)')
console.log([...pari].map((riga) => riga.textContent).join(', '))
```

```uscita
Marco
Luca
Marco, Luca
```

## Selezionare in base a ciò che contiene {#seleziona-has}
sintassi: document.querySelectorAll('selettore:has(selettore)')
cosa: `:has()` sceglie un elemento in base ai suoi discendenti: è il «selettore del genitore» che in CSS mancava.
cerca: has genitore parent selector relazionale contiene figlio not is
livello: medio
vedi: dom.closest

`:not()` esclude e `:is()` raggruppa: si combinano con `:has()` nello stesso selettore.

```html prepara
<ul>
  <li>Anna <span class="preferito">sì</span></li>
  <li>Marco</li>
  <li>Giulia <span class="preferito">sì</span></li>
</ul>
```

```js
const conPreferito = document.querySelectorAll('li:has(.preferito)')
console.log(conPreferito.length)
console.log(document.querySelector('li:not(:has(.preferito))').textContent)
```

```uscita
2
Marco
```

## Usare un testo dentro un selettore {#css-escape}
sintassi: CSS.escape(testo)
cosa: Rende sicuro un testo da mettere in un selettore: id con punti, due punti o cifra iniziale altrimenti fanno lanciare un errore a `querySelector`.
cerca: CSS.escape selettore caratteri speciali id numerico syntaxerror escape non valido
livello: medio

Serve ogni volta che l’id o la classe arrivano dai dati e non li hai scritti tu.

```html prepara
<div id="1.contatto"></div>
```

```js
const id = '1.contatto'
try {
  document.querySelector('#' + id)
} catch (errore) {
  console.log(errore.name)
}
console.log(CSS.escape(id))
console.log(document.querySelector('#' + CSS.escape(id)).id)
```

```uscita
SyntaxError
\31 \.contatto
1.contatto
```

## Trovare un gruppo di campi dal nome {#get-elements-by-name}
sintassi: document.getElementsByName(nome)
cosa: Restituisce una `NodeList` con tutti gli elementi che hanno quell’attributo `name`: comodo per un gruppo di radio.
cerca: getElementsByName name radio gruppo attributo name campi omonimi
livello: medio
vedi: dom.form-checkbox-radio

```html prepara
<input type="radio" name="gruppo" value="Famiglia">
<input type="radio" name="gruppo" value="Amici" checked>
<input type="radio" name="gruppo" value="Lavoro">
```

```js
const scelte = document.getElementsByName('gruppo')
console.log(scelte.length)
console.log([...scelte].find((radio) => radio.checked).value)
```

```uscita
3
Amici
```

## Trovare per nome del tag {#get-by-tag-name}
sintassi: elemento.getElementsByTagName(tag)
cosa: Restituisce una collezione viva degli elementi con quel tag; con `'*'` prende tutti i discendenti.
cerca: getElementsByTagName tag nome elementi tutti asterisco htmlcollection
livello: medio
vedi: dom.collezione-viva

```html prepara
<div id="scheda"><b>Anna</b><i>Roma</i><b>Bianchi</b></div>
```

```js
const scheda = document.querySelector('#scheda')
console.log(scheda.getElementsByTagName('b').length)
console.log(scheda.getElementsByTagName('*').length)
```

```uscita
2
3
```

## Raggiungere html, head e body {#document-radici}
sintassi: document.documentElement / document.head / document.body
cosa: `documentElement` è `<html>`, `head` e `body` sono le due parti principali; `document.title` legge e scrive il titolo.
cerca: documentElement body head title radice html document.title lang
livello: base

```js
console.log(document.documentElement.tagName, document.head.tagName, document.body.tagName)
document.title = 'Rubrica'
console.log(document.title)
console.log(document.documentElement.lang)
```

```uscita
HTML HEAD BODY
Rubrica
it
```

## Sapere quale elemento ha il focus {#active-element}
sintassi: document.activeElement
cosa: Restituisce l’elemento che ha il focus; se nessuno lo ha, è `body`.
cerca: activeElement focus corrente elemento attivo tastiera focussato
livello: medio
vedi: dom.form-focus

```html prepara
<input id="nome">
<input id="cognome">
```

```js
console.log(document.activeElement.tagName)
document.querySelector('#cognome').focus()
console.log(document.activeElement.id)
```

```uscita
BODY
cognome
```

## Trovare l’elemento sotto un punto {#element-from-point}
sintassi: document.elementFromPoint(x, y)
cosa: Restituisce l’elemento più in alto alle coordinate della finestra; `elementsFromPoint` li dà tutti, dal più alto al più basso.
cerca: elementFromPoint elementsFromPoint coordinate punto hit test sotto mouse pila
livello: avanzato
vedi: dom.bounding-rect

Fuori dalla finestra restituisce `null`.

```html prepara
<style>
  body { margin: 0; height: 100vh; }
  #riquadro { position: fixed; left: 10px; top: 10px; width: 100px; height: 50px; background: gold; }
</style>
<div id="riquadro"></div>
```

```js
console.log(document.elementFromPoint(50, 30).id)
console.log(document.elementsFromPoint(50, 30).map((el) => el.tagName).join(' > '))
console.log(document.elementFromPoint(-5, -5))
```

```uscita
riquadro
DIV > BODY > HTML
null
```

## Trovare un elemento dal testo {#seleziona-per-testo}
sintassi: [...document.querySelectorAll(selettore)].find(funzione)
cosa: I selettori CSS non guardano il testo: per trovare un elemento da ciò che scrive, filtra l’elenco con `find` o `filter`.
cerca: contains testo text trovare per testo filter find xpath pulsante etichetta
livello: base

```html prepara
<button>Salva</button>
<button>Annulla</button>
<button>Chiudi</button>
```

```js
const pulsanti = [...document.querySelectorAll('button')]
const annulla = pulsanti.find((pulsante) => pulsante.textContent.trim() === 'Annulla')
console.log(annulla.outerHTML)
```

```uscita
<button>Annulla</button>
```

## Evitare errori se l’elemento manca {#seleziona-assente}
sintassi: document.querySelector(selettore)?.proprietà
cosa: L’operatore `?.` evita l’errore quando `querySelector` restituisce `null`; con `??` dai un valore predefinito.
cerca: null undefined optional chaining cannot read properties errore elemento assente typeerror
livello: base
vedi: dom.query-selector

Il messaggio tipico dell’errore è «Cannot read properties of null».

```js
try {
  document.querySelector('#non-esiste').textContent
} catch (errore) {
  console.log(errore.name)
}
const titolo = document.querySelector('#non-esiste')?.textContent ?? 'senza titolo'
console.log(titolo)
```

```uscita
TypeError
senza titolo
```

## Usare le collezioni già pronte del documento {#document-collezioni}
sintassi: document.forms / document.images / document.links
cosa: Il documento ha elenchi pronti: `forms`, `images`, `links` (solo `a` e `area` con `href`), `scripts` e `all`.
cerca: document.forms images links scripts all anchors collezioni pronte form per nome
livello: medio
vedi: dom.form-elements

I form e i campi con `name` si raggiungono anche per nome: `document.forms.rubrica.elements.nome`.

```html prepara
<form name="rubrica"><input name="nome"></form>
<img src="a.png" alt="A"><img src="b.png" alt="B">
<a href="/uno">Uno</a><a name="ancora">Senza href</a>
```

```js
console.log(document.forms.rubrica.elements.nome.name)
console.log(document.images.length, document.links.length)
```

```uscita
nome
2 1
```
