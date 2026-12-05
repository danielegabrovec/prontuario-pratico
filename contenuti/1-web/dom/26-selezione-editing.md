---
argomento: selezione-editing
titolo: Selezione, Range e testo modificabile
intro: Leggere e impostare la selezione, lavorare con i Range, i campi di testo, contenteditable e l’evidenziazione dei testi trovati.
---

## Leggere il testo selezionato dall’utente {#selezione-leggi}
sintassi: window.getSelection().toString()
cosa: `getSelection()` restituisce la selezione della pagina; `toString()` dà il testo, `rangeCount` quanti intervalli contiene.
cerca: getSelection selezione testo selezionato evidenziato toString rangeCount isCollapsed Selection
livello: base
vedi: dom.selezione-imposta, dom.selectionchange

Una selezione «collassata» è solo il cursore: `isCollapsed` vale `true` e il testo è vuoto.

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```js
const testo = document.querySelector('#testo')
getSelection().selectAllChildren(testo)
console.log(getSelection().toString())
console.log(getSelection().rangeCount, getSelection().isCollapsed)
```

```uscita
Anna Bianchi vive a Milano.
1 false
```

## Selezionare un testo da codice {#selezione-imposta}
sintassi: selezione.setBaseAndExtent(nodo, inizio, nodo, fine)
cosa: Imposta la selezione tra due posizioni (nodo e indice del carattere); `selectAllChildren` prende un intero elemento e `removeAllRanges` toglie tutto.
cerca: setBaseAndExtent selectAllChildren removeAllRanges selezionare codice programmaticamente evidenziare
livello: base
vedi: dom.selezione-leggi, dom.range-crea

Gli indici sono nel nodo di testo, non nell’elemento: prendi `elemento.firstChild`.

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```js
const nodo = document.querySelector('#testo').firstChild
const selezione = getSelection()
selezione.setBaseAndExtent(nodo, 0, nodo, 4)
console.log(selezione.toString())
selezione.removeAllRanges()
console.log(selezione.rangeCount)
```

```uscita
Anna
0
```

## Creare un Range {#range-crea}
sintassi: range.setStart(nodo, inizio); range.setEnd(nodo, fine)
cosa: Un `Range` descrive un tratto del documento tra due posizioni; `toString()` dà il testo e `collapsed` dice se è vuoto.
cerca: createRange Range setStart setEnd toString collapsed intervallo documento posizione
livello: base
vedi: dom.range-circonda, dom.range-estrai

La fine è esclusa, come in `slice`.

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```js
const nodo = document.querySelector('#testo').firstChild
const range = document.createRange()
range.setStart(nodo, 5)
range.setEnd(nodo, 12)
console.log(range.toString(), range.collapsed)
```

```uscita
Bianchi false
```

## Racchiudere un tratto di testo in un elemento {#range-circonda}
sintassi: range.surroundContents(elemento)
cosa: Avvolge il contenuto del Range in un nuovo elemento, per esempio un `mark`: il testo resta dov’è e prende un involucro.
cerca: surroundContents mark evidenziare avvolgere testo Range elemento wrap sottolineare
livello: medio
vedi: dom.range-crea, dom.evidenzia-testo

Fallisce se il Range taglia a metà un elemento: in quel caso usa `extractContents` e `insertNode`.

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```js
const testo = document.querySelector('#testo')
const range = document.createRange()
range.setStart(testo.firstChild, 5)
range.setEnd(testo.firstChild, 12)
range.surroundContents(document.createElement('mark'))
console.log(testo.innerHTML)
```

```uscita
Anna <mark>Bianchi</mark> vive a Milano.
```

## Estrarre o cancellare un tratto di documento {#range-estrai}
sintassi: range.extractContents() / range.deleteContents() / range.cloneContents()
cosa: `cloneContents` copia, `extractContents` taglia e restituisce un frammento, `deleteContents` cancella senza restituire niente.
cerca: extractContents deleteContents cloneContents Range taglia copia cancella frammento DocumentFragment
livello: base
vedi: dom.range-crea

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```js
const testo = document.querySelector('#testo')
const range = document.createRange()
range.setStart(testo.firstChild, 0)
range.setEnd(testo.firstChild, 5)
const estratto = range.extractContents()
console.log(JSON.stringify(estratto.textContent))
console.log(JSON.stringify(testo.textContent))
```

```uscita
"Anna "
"Bianchi vive a Milano."
```

## Misurare dove si trova un testo {#range-rettangolo}
sintassi: range.getBoundingClientRect() / range.getClientRects()
cosa: Dà il rettangolo del testo nella finestra: serve per mostrare un menu accanto alla selezione; `getClientRects` ha un rettangolo per riga.
cerca: getBoundingClientRect getClientRects Range posizione selezione menu flottante coordinate testo
livello: medio
vedi: dom.range-crea

Le coordinate sono relative alla finestra: aggiungi `scrollY` per averle rispetto alla pagina.

```html prepara
<p id="testo" style="width: 300px">Anna Bianchi vive a Milano.</p>
```

```js
const nodo = document.querySelector('#testo').firstChild
const range = document.createRange()
range.setStart(nodo, 5)
range.setEnd(nodo, 12)
const rettangolo = range.getBoundingClientRect()
console.log(rettangolo.width > 0, range.getClientRects().length)
```

```uscita
true 1
```

## Accorgersi quando cambia la selezione {#selectionchange}
sintassi: document.addEventListener('selectionchange', funzione)
cosa: L’evento scatta sul documento a ogni cambio della selezione o del cursore, anche con le frecce; leggi `getSelection()` nell’ascoltatore.
cerca: selectionchange selezione cambia cursore evento document getSelection barra strumenti
livello: base
vedi: dom.selezione-leggi

Scatta spesso: leggi la selezione e aggiorna l’interfaccia senza lavori pesanti.

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```js
document.addEventListener('selectionchange', () => {
  console.log('selezione:', getSelection().toString())
})
getSelection().selectAllChildren(document.querySelector('#testo'))
await new Promise((risolvi) => setTimeout(risolvi, 50))
```

```uscita
selezione: Anna Bianchi vive a Milano.
```

## Leggere e cambiare la selezione in un campo {#input-selezione}
sintassi: campo.selectionStart / campo.setSelectionRange(inizio, fine) / campo.select()
cosa: Nei campi di testo la selezione è nelle proprietà `selectionStart` e `selectionEnd`; `select()` seleziona tutto e `setSelectionRange` un tratto.
cerca: selectionStart selectionEnd setSelectionRange select input textarea cursore selezione campo
livello: base
vedi: dom.input-setrangetext

`getSelection()` non vede il testo dentro `input` e `textarea`.

```html prepara
<input id="campo" value="anna@example.com">
```

```js
const campo = document.querySelector('#campo')
campo.setSelectionRange(0, 4)
const { selectionStart: inizio, selectionEnd: fine } = campo
console.log(inizio, fine, campo.value.slice(inizio, fine))
campo.select()
console.log(campo.selectionStart, campo.selectionEnd)
```

```uscita
0 4 anna
0 16
```

## Inserire un testo nel punto del cursore {#input-setrangetext}
sintassi: campo.setRangeText(testo, inizio, fine, 'end')
cosa: Sostituisce il tratto indicato; con `'end'` il cursore va dopo il testo inserito. Con un cursore senza selezione inserisce soltanto.
cerca: setRangeText inserire testo cursore textarea emoji segnaposto sostituire selezione campo
livello: medio
vedi: dom.input-selezione

```html prepara
<textarea id="nota">Ciao !</textarea>
```

```js
const nota = document.querySelector('#nota')
nota.setSelectionRange(5, 5)
nota.setRangeText('Anna', nota.selectionStart, nota.selectionEnd, 'end')
console.log(nota.value, nota.selectionStart)
```

```uscita
Ciao Anna! 9
```

## Rendere un elemento modificabile {#contenteditable}
sintassi: elemento.contentEditable = 'true'
cosa: Con `contenteditable` qualsiasi elemento diventa un editor; `plaintext-only` accetta solo testo semplice e `isContentEditable` dice se l’elemento lo è.
cerca: contenteditable isContentEditable plaintext-only editor testo modificabile rich text
livello: base
vedi: dom.contenteditable-input

```html prepara
<div id="editor" contenteditable="true">Scrivi qui</div>
```

```js
const editor = document.querySelector('#editor')
console.log(editor.isContentEditable, editor.contentEditable)
editor.contentEditable = 'plaintext-only'
console.log(editor.contentEditable)
editor.contentEditable = 'false'
console.log(editor.isContentEditable)
```

```uscita
true true
plaintext-only
false
```

## Leggere il testo mentre si scrive in un editor {#contenteditable-input}
sintassi: editor.addEventListener('input', funzione)
cosa: Un elemento `contenteditable` lancia `input` a ogni modifica; leggi `innerText` per il testo con gli a capo.
cerca: contenteditable input innerText textContent salvare modifiche editor evento scrittura
livello: base
vedi: dom.contenteditable, dom.evento-input

Non c’è un `value`: prendi sempre il contenuto da `innerText` o `innerHTML`.

```html prepara
<div id="editor" contenteditable="true">Scrivi qui</div>
```

```js
const editor = document.querySelector('#editor')
editor.addEventListener('input', () => console.log('testo:', editor.innerText))
editor.textContent = 'Nuova nota'
editor.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }))
```

```uscita
testo: Nuova nota
```

## Applicare grassetto e corsivo con execCommand {#exec-command}
sintassi: document.execCommand('bold')
cosa: Applica un formato al testo selezionato in un `contenteditable`: `bold`, `italic`, `underline`, `insertUnorderedList`, `createLink`.
cerca: execCommand bold italic grassetto corsivo formattazione editor rich text wysiwyg contenteditable
livello: medio
vedi: dom.contenteditable

`execCommand` è dichiarato obsoleto ma funziona in tutti i browser e non ha un sostituto standard; per un editor serio guarda Lexical, ProseMirror o Tiptap.

```html prepara
<div id="editor" contenteditable="true">Anna</div>
```

```js
const editor = document.querySelector('#editor')
editor.focus()
getSelection().selectAllChildren(editor)
document.execCommand('bold')
console.log(editor.innerHTML)
```

```uscita
<b>Anna</b>
```

## Incollare solo testo semplice {#editor-incolla-testo}
sintassi: evento.clipboardData.getData('text/plain')
cosa: Intercetta `paste`, blocca l’incolla normale e inserisci solo il testo: nell’editor non entrano stili e HTML copiati da altre pagine.
cerca: paste incolla testo semplice plain text clipboardData editor contenteditable pulire formattazione
livello: medio
vedi: dom.appunti-evento-copy, dom.exec-command

```html prepara
<div id="editor" contenteditable="true"></div>
```

```js
const editor = document.querySelector('#editor')
editor.addEventListener('paste', (evento) => {
  evento.preventDefault()
  document.execCommand('insertText', false, evento.clipboardData.getData('text/plain'))
})
const dati = new DataTransfer()
dati.setData('text/html', '<b style="color: red">Grassetto</b>')
dati.setData('text/plain', 'Grassetto')
editor.focus()
editor.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dati, cancelable: true }))
console.log(editor.innerHTML)
```

```uscita
Grassetto
```

## Leggere la posizione del cursore {#cursore-posizione}
sintassi: selezione.anchorNode / selezione.anchorOffset
cosa: Con la selezione collassata, `anchorNode` è il nodo dove sta il cursore e `anchorOffset` il numero di caratteri che lo precedono.
cerca: cursore caret posizione anchorOffset anchorNode collapse contenteditable offset testo
livello: base
vedi: dom.selezione-imposta

```html prepara
<div id="editor" contenteditable="true">Ciao Anna</div>
```

```js
const nodo = document.querySelector('#editor').firstChild
getSelection().collapse(nodo, 4)
const selezione = getSelection()
console.log(selezione.anchorOffset, selezione.isCollapsed, selezione.anchorNode === nodo)
```

```uscita
4 true true
```

## Portare il cursore alla fine di un editor {#cursore-fine}
sintassi: range.selectNodeContents(elemento); range.collapse(false)
cosa: Seleziona il contenuto, collassa il Range sulla fine e imposta la selezione: il cursore va in fondo al testo.
cerca: cursore fine collapse selectNodeContents addRange focus in fondo editor contenteditable caret
livello: medio
vedi: dom.cursore-posizione

Dopo `selectNodeContents` il nodo è l’elemento e l’indice conta i figli, non i caratteri.

```html prepara
<div id="editor" contenteditable="true">Ciao Anna</div>
```

```js
function cursoreInFondo(elemento) {
  const range = document.createRange()
  range.selectNodeContents(elemento)
  range.collapse(false)
  const selezione = getSelection()
  selezione.removeAllRanges()
  selezione.addRange(range)
}
const editor = document.querySelector('#editor')
cursoreInFondo(editor)
console.log(getSelection().anchorNode === editor, getSelection().anchorOffset)
```

```uscita
true 1
```

## Evidenziare un testo senza toccare l’HTML {#highlight-api}
sintassi: CSS.highlights.set(nome, new Highlight(range))
cosa: La Custom Highlight API colora dei Range con la regola CSS `::highlight(nome)`, senza aggiungere elementi `mark` alla pagina.
cerca: Highlight CSS.highlights ::highlight evidenziare range senza modificare html ricerca testo colore
livello: medio
vedi: dom.evidenzia-testo, dom.range-circonda

Supporta solo pochi stili: colore, sfondo, sottolineatura e ombra del testo.

```html prepara
<p id="testo">Anna Bianchi vive a Milano.</p>
```

```css prepara
::highlight(trovato) { background: yellow; }
```

```js
const nodo = document.querySelector('#testo').firstChild
const range = new Range()
range.setStart(nodo, 5)
range.setEnd(nodo, 12)
CSS.highlights.set('trovato', new Highlight(range))
console.log(CSS.highlights.has('trovato'), CSS.highlights.get('trovato').size)
CSS.highlights.delete('trovato')
console.log(CSS.highlights.size)
```

```uscita
true 1
0
```

## Trovare ed evidenziare un testo nella pagina {#evidenzia-testo}
sintassi: TreeWalker + StaticRange + new Highlight(...intervalli)
cosa: Scorri i nodi di testo con un `TreeWalker`, crea un intervallo per ogni occorrenza e passali a un solo `Highlight`.
cerca: cercare testo pagina evidenziare occorrenze TreeWalker Highlight ricerca find ctrl f
concetto: web.evidenzia-testo
livello: avanzato
vedi: dom.highlight-api

La funzione restituisce quante volte il testo compare: usala per scrivere «3 risultati».

```html prepara
<main id="pagina">
  <p>Anna Bianchi</p>
  <p>Giovanna Amato</p>
</main>
```

```js
function evidenzia(contenitore, cercato) {
  const intervalli = []
  const percorso = document.createTreeWalker(contenitore, NodeFilter.SHOW_TEXT)
  for (let nodo = percorso.nextNode(); nodo; nodo = percorso.nextNode()) {
    const testo = nodo.textContent.toLowerCase()
    for (let i = testo.indexOf(cercato); i !== -1; i = testo.indexOf(cercato, i + cercato.length)) {
      intervalli.push(new StaticRange({ startContainer: nodo, startOffset: i, endContainer: nodo, endOffset: i + cercato.length }))
    }
  }
  CSS.highlights.set('trovato', new Highlight(...intervalli))
  return intervalli.length
}
console.log(evidenzia(document.querySelector('#pagina'), 'an'))
```

```uscita
3
```

## Impedire la selezione del testo {#selectstart}
sintassi: elemento.addEventListener('selectstart', (evento) => evento.preventDefault())
cosa: L’evento `selectstart` precede ogni selezione ed è annullabile; di solito è più semplice il CSS `user-select: none`.
cerca: selectstart user-select none impedire selezione testo copiare proteggere trascinamento
livello: base
vedi: dom.prevent-default

Non è una protezione: chi vuole copiare il testo lo fa comunque dal codice sorgente.

```js
document.addEventListener('selectstart', (evento) => {
  evento.preventDefault()
  console.log('selezione bloccata')
})
document.dispatchEvent(new Event('selectstart', { cancelable: true }))
```

```uscita
selezione bloccata
```
