---
argomento: dom-tipizzato
titolo: DOM e browser tipizzati
intro: Mappe dei tag e degli eventi, elementi dei moduli, componenti web, osservatori e storage con i loro tipi.
---

## Creare un elemento dal tag con il tipo giusto {#tagnamemap-crea}
sintassi: function crea<K extends keyof HTMLElementTagNameMap>(tag: K): HTMLElementTagNameMap[K]
cosa: `HTMLElementTagNameMap` associa ogni tag al suo tipo: con un generico la funzione restituisce `HTMLButtonElement` per `'button'`, `HTMLInputElement` per `'input'`.
cerca: HTMLElementTagNameMap createElement generico keyof tag tipo elemento mappa nomi funzione crea
concetto: web.crea-elemento
livello: medio
prova: esegui
vedi: ts.crea-elemento, ts.chiave-generica, dom.crea-elemento

```ts
function crea<K extends keyof HTMLElementTagNameMap>(tag: K, testo: string): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(tag)
  elemento.textContent = testo
  return elemento
}
const pulsante = crea('button', 'Salva')
pulsante.disabled = true
console.log(pulsante.outerHTML)
```

```uscita
<button disabled="">Salva</button>
```

## Selezionare tutti gli elementi di un tipo {#qsa-generico}
sintassi: document.querySelectorAll<HTMLInputElement>('selettore')
cosa: Con il parametro di tipo `querySelectorAll` restituisce una `NodeListOf` del tipo scelto: dentro il ciclo hai `checked`, `value` e le altre proprietà.
cerca: querySelectorAll generico NodeListOf HTMLInputElement checkbox checked Array.from filter selettore
livello: base
prova: esegui
vedi: ts.queryselectorall, ts.queryselector-generico, dom.query-selector-all

Come per `querySelector<T>`, il compilatore non verifica che il selettore trovi davvero quel tipo.

```html prepara
<input type="checkbox" checked><input type="checkbox"><input type="checkbox" checked>
```

```ts
const caselle = document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
const selezionate = Array.from(caselle).filter((casella) => casella.checked)
console.log(caselle.length, selezionate.length)
```

```uscita
3 2
```

## Trovare la riga cliccata con closest {#closest-tipizzato}
sintassi: evento.target.closest<HTMLElement>('selettore')
cosa: Con la delega degli eventi `target` è un `EventTarget`: dopo `instanceof Element`, `closest` risale alla riga e il parametro di tipo ne indica il tipo.
cerca: closest delegazione eventi target EventTarget Element instanceof riga lista dataset delegation
livello: medio
prova: esegui
vedi: ts.dataset, ts.instanceof-elemento, dom.closest, dom.delegazione-eventi

```html prepara
<ul id="elenco"><li data-id="7"><button>Elimina</button></li></ul>
```

```ts
const elenco = document.querySelector('#elenco')
elenco?.addEventListener('click', (evento) => {
  if (!(evento.target instanceof Element)) return
  const riga = evento.target.closest<HTMLElement>('li[data-id]')
  console.log(riga?.dataset.id)
})
document.querySelector('button')?.click()
```

```uscita
7
```

## Ascoltare gli eventi con una funzione generica {#ascolta-generico}
sintassi: function ascolta<K extends keyof HTMLElementEventMap>(…)
cosa: `HTMLElementEventMap` associa il nome dell’evento al suo tipo: una funzione generica passa all’ascoltatore `MouseEvent`, `KeyboardEvent` e gli altri.
cerca: HTMLElementEventMap addEventListener generico keyof evento tipo mappa eventi funzione helper
livello: avanzato
prova: esegui
vedi: ts.evento-click, ts.keyboard-event, ts.helper-elemento, dom.add-event-listener

```ts
function ascolta<K extends keyof HTMLElementEventMap>(
  elemento: HTMLElement,
  tipo: K,
  azione: (evento: HTMLElementEventMap[K]) => void,
): void {
  elemento.addEventListener(tipo, azione)
}
ascolta(document.body, 'click', (e) => console.log(e.clientX))
ascolta(document.body, 'keydown', (e) => console.log(e.key))
document.body.dispatchEvent(new MouseEvent('click', { clientX: 5 }))
document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Invio' }))
```

```uscita
5
Invio
```

## Leggere l’elemento nel gestore con this {#gestore-this}
sintassi: elemento.addEventListener('input', function () { this.value })
cosa: Dentro un gestore scritto con `function`, `this` ha il tipo dell’elemento a cui lo hai collegato; `evento.currentTarget` è invece `EventTarget | null`.
cerca: this gestore listener currentTarget HTMLInputElement function freccia contesto evento tipo elemento
livello: base
prova: esegui
vedi: ts.evento-input, ts.this-tipo, dom.target-current-target

Con una freccia `this` non è l’elemento: usa la variabile dell’elemento.

```ts
const campo = document.createElement('input')
campo.value = 'Anna'
campo.addEventListener('input', function () {
  console.log(this.value)
})
campo.dispatchEvent(new Event('input'))
```

```uscita
Anna
```

## Reagire agli eventi del puntatore {#evento-pointer}
sintassi: elemento.addEventListener('pointerdown', (evento) => …)
cosa: `PointerEvent` unisce mouse, tocco e penna: `pointerType` dice quale, `isPrimary` il puntatore principale, e restano `clientX` e `clientY`.
cerca: PointerEvent pointerdown pointermove pointerType isPrimary mouse touch penna coordinate evento tipo
livello: base
prova: esegui
vedi: ts.evento-click, ts.ascolta-generico, dom.pointer-eventi

```ts
const area = document.createElement('div')
area.addEventListener('pointerdown', (evento) => {
  console.log(evento.pointerType, evento.clientX, evento.isPrimary)
})
area.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', clientX: 12, isPrimary: true }))
```

```uscita
mouse 12 true
```

## Leggere un file trascinato {#evento-drop-file}
sintassi: evento.dataTransfer?.files[0]
cosa: In un evento `drop` `dataTransfer` può essere `null`: con `?.` leggi l’elenco dei file trascinati, senza assumere che esista.
cerca: drop DragEvent dataTransfer files trascinare file drag and drop FileList null tipo
livello: medio
prova: esegui
vedi: ts.accesso-opzionale, ts.input-file, dom.file-trascina

```ts
const zona = document.createElement('div')
zona.addEventListener('drop', (evento: DragEvent) => {
  evento.preventDefault()
  const file = evento.dataTransfer?.files[0]
  console.log(file?.name ?? 'nessun file')
})
const trasferimento = new DataTransfer()
trasferimento.items.add(new File(['ciao'], 'nota.txt'))
zona.dispatchEvent(new DragEvent('drop', { dataTransfer: trasferimento }))
```

```uscita
nota.txt
```

## Tipizzare gli eventi di un EventTarget proprio {#eventtarget-tipizzato}
sintassi: class Bersaglio extends EventTarget { addEventListener<K extends keyof Eventi>(…) }
cosa: Con overload su `addEventListener` una sottoclasse di `EventTarget` associa i nomi dei suoi eventi ai tipi di `CustomEvent`, senza asserzioni nel gestore.
cerca: EventTarget sottoclasse tipizzato CustomEvent detail overload addEventListener mappa eventi propria classe
livello: avanzato
prova: esegui
vedi: ts.evento-personalizzato, ts.overload, dom.custom-event

```ts
interface Eventi {
  nuovo: CustomEvent<{ id: number }>
}
class Bersaglio extends EventTarget {
  addEventListener<K extends keyof Eventi>(tipo: K, ascoltatore: (evento: Eventi[K]) => void): void
  addEventListener(tipo: string, ascoltatore: EventListenerOrEventListenerObject | null): void
  addEventListener(tipo: string, ascoltatore: any): void {
    super.addEventListener(tipo, ascoltatore)
  }
}
const bersaglio = new Bersaglio()
bersaglio.addEventListener('nuovo', (e) => console.log(e.detail.id))
bersaglio.dispatchEvent(new CustomEvent('nuovo', { detail: { id: 7 } }))
```

```uscita
7
```

## Leggere un campo dagli elementi di un modulo {#form-elements}
sintassi: modulo.elements.namedItem('nome')
cosa: `namedItem` restituisce `Element | RadioNodeList | null`: con `instanceof HTMLInputElement` scegli il tipo e leggi `value` in sicurezza.
cerca: form elements namedItem HTMLFormControlsCollection RadioNodeList campo nome modulo tipo input
livello: base
prova: esegui
vedi: ts.instanceof-elemento, ts.formdata-get, dom.form-elements

```ts
const modulo = document.createElement('form')
modulo.innerHTML = '<input name="nome" value="Anna">'
const campo = modulo.elements.namedItem('nome')
if (campo instanceof HTMLInputElement) {
  console.log(campo.value)
}
```

```uscita
Anna
```

## Leggere il file scelto in un input {#input-file}
sintassi: campo.files?.[0]
cosa: `files` è `FileList | null`: con `?.[0]` ottieni il primo `File` oppure `undefined`, da gestire prima di leggerne nome e contenuto.
cerca: input file files FileList File scelto upload null undefined leggere nome
livello: base
prova: esegui
vedi: ts.accesso-opzionale, ts.evento-drop-file, dom.file-input

```ts
const campo = document.createElement('input')
campo.type = 'file'
const file: File | undefined = campo.files?.[0]
console.log(file?.name ?? 'nessun file scelto')
```

```uscita
nessun file scelto
```

## Scrivere un componente web tipizzato {#componente-web-tipi}
sintassi: class Nome extends HTMLElement { static observedAttributes = ['attributo'] }
cosa: Una classe che estende `HTMLElement` con `attributeChangedCallback` tipizzato: i valori degli attributi arrivano come `string | null`.
cerca: custom element componente web HTMLElement customElements.define observedAttributes attributeChangedCallback tipi classe
livello: medio
prova: esegui
vedi: ts.classe-base, ts.componente-tag-mappa, dom.componente-definisci, dom.componente-attributi-osservati

```html prepara
<mio-saluto nome="Anna"></mio-saluto>
```

```ts
class MioSaluto extends HTMLElement {
  static observedAttributes = ['nome']
  attributeChangedCallback(_nome: string, _vecchio: string | null, nuovo: string | null): void {
    this.textContent = `Ciao ${nuovo ?? 'ospite'}`
  }
}
customElements.define('mio-saluto', MioSaluto)
console.log(document.querySelector('mio-saluto')?.textContent)
```

```uscita
Ciao Anna
```

## Registrare un componente nella mappa dei tag {#componente-tag-mappa}
sintassi: interface HTMLElementTagNameMap { 'mio-saluto': MioSaluto }
cosa: Aggiungendo il tag alla mappa globale, `createElement` e `querySelector` restituiscono il tipo del componente e non un generico `HTMLElement`.
cerca: HTMLElementTagNameMap declare global custom element createElement querySelector tipo componente registrare tag
livello: medio
prova: compila
vedi: ts.declare-global, ts.componente-web-tipi, dom.componente-crea

```ts
class MioSaluto extends HTMLElement {
  saluta(): string {
    return 'ciao'
  }
}
customElements.define('mio-saluto', MioSaluto)
declare global {
  interface HTMLElementTagNameMap {
    'mio-saluto': MioSaluto
  }
}
const componente = document.createElement('mio-saluto')
console.log(componente.saluta())
export {}
```

## Clonare un template con il tipo giusto {#template-clona}
sintassi: document.importNode(modello.content, true)
cosa: `importNode` restituisce lo stesso tipo che gli passi, qui un `DocumentFragment`: lo riempi con i dati e lo aggiungi al DOM in un solo passaggio.
cerca: template HTMLTemplateElement content importNode cloneNode DocumentFragment clonare modello riga lista
livello: medio
prova: esegui
vedi: ts.queryselector-generico, ts.crea-elemento, dom.template

```html prepara
<template id="riga"><li></li></template><ul id="elenco"></ul>
```

```ts
const modello = document.querySelector<HTMLTemplateElement>('#riga')
const elenco = document.querySelector('#elenco')
if (modello && elenco) {
  for (const nome of ['Anna', 'Marco']) {
    const copia = document.importNode(modello.content, true)
    const voce = copia.querySelector('li')
    if (voce) voce.textContent = nome
    elenco.append(copia)
  }
  console.log(elenco.children.length)
}
```

```uscita
2
```

## Osservare quando un elemento diventa visibile {#intersection-observer-tipi}
sintassi: new IntersectionObserver((voci: IntersectionObserverEntry[]) => …)
cosa: Il callback riceve un array di `IntersectionObserverEntry`: `target` è un `Element`, quindi per `classList` e `style` serve prima `instanceof HTMLElement`.
cerca: IntersectionObserver IntersectionObserverEntry isIntersecting target visibile scroll lazy tipi osservatore
livello: medio
prova: compila
vedi: ts.instanceof-elemento, ts.element-html-svg, dom.intersection-observer

```ts
const osservatore = new IntersectionObserver((voci: IntersectionObserverEntry[]) => {
  for (const voce of voci) {
    if (voce.isIntersecting && voce.target instanceof HTMLElement) {
      voce.target.classList.add('visibile')
    }
  }
}, { threshold: 0.5 })
document.querySelectorAll('.scheda').forEach((scheda) => osservatore.observe(scheda))
```

## Disegnare su un canvas con getContext {#canvas-contesto}
sintassi: canvas.getContext('2d')
cosa: `getContext('2d')` restituisce `CanvasRenderingContext2D | null`: il `null` va escluso prima di disegnare; il tipo dipende dal testo passato.
cerca: canvas getContext 2d CanvasRenderingContext2D null fillRect disegnare contesto tipo webgl
livello: base
prova: esegui
vedi: ts.accesso-opzionale, ts.restringi-verita, dom.canvas-contesto

```ts
const tela = document.createElement('canvas')
const contesto = tela.getContext('2d')
if (contesto) {
  contesto.fillStyle = 'tomato'
  contesto.fillRect(0, 0, 10, 10)
  console.log(contesto.canvas.width, contesto.fillStyle)
}
```

```uscita
300 #ff6347
```

## Leggere dal localStorage con un tipo {#localstorage-tipizzato}
sintassi: JSON.parse(localStorage.getItem(chiave)) as T
cosa: `getItem` restituisce `string | null`: una funzione generica ricostruisce il valore e usa una riserva quando la chiave non c’è.
cerca: localStorage getItem JSON.parse null generico valore riserva salvare preferenze tema tipizzato
concetto: web.salva-locale
livello: base
prova: esegui
vedi: ts.generico-funzione, ts.guardia-json-parse, dom.storage-json

L’asserzione `as T` non verifica il contenuto: se i dati sono vecchi o modificati, possono avere una forma diversa.

```ts
function leggi<T>(chiave: string, riserva: T): T {
  const testo = localStorage.getItem(chiave)
  return testo === null ? riserva : (JSON.parse(testo) as T)
}
localStorage.setItem('tema', JSON.stringify('scuro'))
console.log(leggi('tema', 'chiaro'), leggi('lingua', 'it'))
```

```uscita
scuro it
```

## Ricevere un messaggio con postMessage {#postmessage-tipi}
sintassi: window.addEventListener('message', (evento: MessageEvent<T>) => …)
cosa: `MessageEvent<T>` descrive il tipo di `data`; il controllo di `origin` resta obbligatorio, perché il compilatore non può garantire chi ha inviato il messaggio.
cerca: postMessage MessageEvent data origin iframe finestra messaggio tipizzato sicurezza evento message
livello: medio
prova: compila
vedi: ts.evento-personalizzato, ts.guardia-unknown-oggetto

```ts
interface Messaggio {
  tipo: 'saluto'
  testo: string
}
window.addEventListener('message', (evento: MessageEvent<Messaggio>) => {
  if (evento.origin !== location.origin) return
  console.log(evento.data.tipo, evento.data.testo)
})
window.postMessage({ tipo: 'saluto', testo: 'ciao' }, location.origin)
```

## Distinguere Element, HTMLElement e SVGElement {#element-html-svg}
sintassi: if (nodo instanceof HTMLElement) { nodo.style … }
cosa: `Element` ha attributi e classi, ma non `style`, `hidden` o `dataset`: queste proprietà sono di `HTMLElement` (e `SVGElement`), che si raggiunge con `instanceof`.
cerca: Element HTMLElement SVGElement style hidden dataset differenza tipo nodo instanceof querySelector
livello: base
prova: esegui
vedi: ts.instanceof-elemento, ts.queryselector-tag

```html prepara
<p id="p">Ciao</p>
```

```ts
const p = document.querySelector('#p')
if (p instanceof HTMLElement) {
  p.hidden = true
  console.log(p.hidden)
}
```

```uscita
true
```
