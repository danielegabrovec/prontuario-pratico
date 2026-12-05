---
argomento: dom
titolo: DOM ed eventi tipizzati
intro: I tipi del browser: elementi, selettori, eventi e moduli, con i controlli per non assumere ciò che la pagina non garantisce.
---

## Attivare i tipi del DOM {#lib-dom}
sintassi: "lib": ["es2024", "dom", "dom.iterable"]
cosa: Con `dom` nella lista `lib` TypeScript conosce `document`, `HTMLElement`, gli eventi e le altre API del browser.
cerca: lib dom document window HTMLElement browser tipi tsconfig dom.iterable opzione
livello: base
prova: sintassi
ex: pl:typescript/ts-rif-moduli-e-compilazione#3
vedi: ts.tsconfig-minimo, ts.lib

Se non scrivi `lib`, la lista dipende dal `target` e il DOM c’è già. Per un progetto Node senza browser lascialo fuori, così `document` risulta un errore.

```json
{
  "compilerOptions": {
    "lib": ["es2024", "dom", "dom.iterable"]
  }
}
```

## Trovare un elemento per id {#getelementbyid}
sintassi: document.getElementById('id')
cosa: Restituisce `HTMLElement | null`: se l’elemento può mancare, controlla il valore prima di usarlo.
cerca: getElementById id elemento null HTMLElement trovare nodo controllare document
livello: base
prova: compila
vedi: ts.queryselector-tag, ts.instanceof-elemento, dom.get-element-by-id

Il tipo è generico `HTMLElement`: per `value` o `checked` serve un tipo più preciso.

```ts
const titolo = document.getElementById('titolo')
if (titolo) {
  titolo.textContent = 'Rubrica'
}
console.log(titolo?.id)
```

## Selezionare un elemento per tag {#queryselector-tag}
sintassi: document.querySelector('input')
cosa: Con il nome di un tag HTML puro, `querySelector` restituisce già il tipo giusto: `input` dà `HTMLInputElement | null`.
cerca: querySelector tag nome input button form tipo elemento automatico selettore HTMLInputElement
concetto: web.seleziona-elemento
livello: base
prova: compila
vedi: ts.queryselector-generico, ts.getelementbyid, dom.query-selector

Con un selettore più complesso, come `#nome` o `.campo`, il tipo è solo `Element | null`.

```ts
const campo = document.querySelector('input')
const lista = document.querySelector('ul')
campo?.focus()
console.log(campo?.value, lista?.children.length)
```

## Indicare il tipo con il generico di querySelector {#queryselector-generico}
sintassi: document.querySelector<HTMLInputElement>('#nome')
cosa: Il parametro di tipo dice cosa ti aspetti, ma il compilatore non lo verifica: e il risultato può sempre essere `null`.
cerca: querySelector generico HTMLInputElement id classe selettore tipo T null controllare
ex: pl:typescript/ts-rif-dom-input-e-dati#2
livello: base
prova: compila
vedi: ts.asserzione-html, ts.instanceof-elemento

Se `#nome` fosse un `<div>`, il codice compilerebbe e `value` sarebbe `undefined` a runtime.

```ts
const campo = document.querySelector<HTMLInputElement>('#nome')
if (campo !== null) {
  campo.value = 'Anna'
}
```

## Convertire con as HTMLInputElement {#asserzione-html}
sintassi: elemento as HTMLInputElement
cosa: L’asserzione toglie `null` e sceglie il tipo senza controlli: se l’elemento manca o non è un input, l’errore arriva a runtime.
cerca: as HTMLInputElement cast asserzione tipo dom rischio null value errore runtime
livello: base
prova: compila
vedi: ts.instanceof-elemento, ts.asserzione-as

Usala solo se sei certo del markup. Altrimenti preferisci `instanceof`.

```ts
const campo = document.getElementById('nome') as HTMLInputElement
campo.value = 'Anna'
console.log(campo.value)
```

## Controllare il tipo dell’elemento con instanceof {#instanceof-elemento}
sintassi: if (nodo instanceof HTMLInputElement) { … }
cosa: È l’alternativa sicura all’asserzione: scarta `null` e altri tipi di elemento e dentro l’`if` il tipo è preciso.
cerca: instanceof HTMLInputElement controllo sicuro narrowing dom null elemento restringere
ex: pl:typescript/ts-rif-dom-input-e-dati#1
livello: base
prova: compila
vedi: ts.restringi-instanceof, ts.asserzione-html, ts.helper-elemento

```ts
const nodo = document.getElementById('nome')
if (nodo instanceof HTMLInputElement) {
  console.log(nodo.value.trim())
} else {
  console.log('campo non trovato')
}
```

## Reagire a un clic {#evento-click}
sintassi: elemento.addEventListener('click', (evento) => { … })
cosa: Dal nome dell’evento TypeScript ricava il tipo del parametro: per `click` è un `MouseEvent`, con le coordinate e i tasti.
cerca: addEventListener click MouseEvent evento mouse clientX listener callback pulsante
concetto: web.evento-click
livello: base
prova: compila
vedi: ts.evento-input, ts.keyboard-event, dom.evento-click

```ts
const pulsante = document.querySelector('button')
pulsante?.addEventListener('click', (evento) => {
  console.log(evento.clientX, evento.clientY)
})
```

## Leggere il valore durante la digitazione {#evento-input}
sintassi: evento.target instanceof HTMLInputElement
cosa: `evento.target` è `EventTarget | null` e non ha `value`: controllane il tipo prima di leggerlo.
cerca: input evento target value EventTarget digitazione InputEvent change currentTarget
concetto: web.evento-input
ex: pl:typescript/ts-rif-dom-input-e-dati#3
livello: base
prova: compila
vedi: ts.instanceof-elemento, ts.evento-submit, dom.evento-input

In alternativa leggi `value` direttamente dalla variabile dell’elemento, già tipata.

```ts
const campo = document.querySelector('input')
campo?.addEventListener('input', (evento) => {
  if (evento.target instanceof HTMLInputElement) {
    console.log(evento.target.value)
  }
})
```

## Gestire l’invio di un modulo {#evento-submit}
sintassi: modulo.addEventListener('submit', (evento) => { … })
cosa: L’evento `submit` è un `SubmitEvent`: blocchi l’invio con `preventDefault` e leggi i campi con `FormData`.
cerca: submit form SubmitEvent preventDefault FormData modulo invio evento
concetto: web.invio-form
ex: pl:typescript/ts-rif-dom-input-e-dati#4
livello: base
prova: compila
vedi: ts.formdata-get, ts.evento-input, dom.form-submit

```ts
const modulo = document.querySelector('form')
modulo?.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const dati = new FormData(modulo)
  console.log(dati.get('nome'))
})
```

## Leggere un campo di FormData {#formdata-get}
sintassi: dati.get('campo')
cosa: `get` restituisce `FormDataEntryValue | null`, cioè `string`, `File` oppure `null`: verifica con `typeof` prima di trattarlo come testo.
cerca: FormData get FormDataEntryValue string File null campo form leggere typeof
ex: pl:typescript/ts-rif-dom-input-e-dati#5
livello: medio
prova: compila
vedi: ts.evento-submit, ts.restringi-typeof, dom.form-form-data

```ts
const modulo = document.querySelector('form')
if (modulo) {
  const nome = new FormData(modulo).get('nome')
  if (typeof nome === 'string') {
    console.log(nome.trim())
  }
}
```

## Reagire alla tastiera {#keyboard-event}
sintassi: addEventListener('keydown', (evento) => evento.key)
cosa: Per gli eventi della tastiera il parametro è un `KeyboardEvent`: `key` dà il carattere o il nome del tasto, come `Escape`.
cerca: keydown keyup KeyboardEvent key tasto tastiera evento Escape Enter code scorciatoia
concetto: web.evento-tastiera
livello: base
prova: compila
vedi: ts.evento-click, dom.tastiera-keydown

```ts
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    console.log('chiudi')
  }
})
```

## Creare un elemento con il tipo giusto {#crea-elemento}
sintassi: document.createElement('button')
cosa: Con un nome di tag noto restituisce il tipo specifico, come `HTMLButtonElement`: le sue proprietà sono già disponibili.
cerca: createElement creare elemento nodo button tag HTMLButtonElement append aggiungere dom
concetto: web.crea-elemento
livello: base
prova: compila
vedi: ts.queryselector-tag, dom.crea-elemento

Con un nome di tag che non è nell’elenco di quelli noti, il tipo è un generico `HTMLElement`.

```ts
const pulsante = document.createElement('button')
pulsante.type = 'button'
pulsante.textContent = 'Salva'
document.body.append(pulsante)
```

## Scorrere più elementi con querySelectorAll {#queryselectorall}
sintassi: document.querySelectorAll('li')
cosa: Restituisce una `NodeListOf` tipizzata e mai `null`: convertila con `Array.from` per usare `map` e `filter`.
cerca: querySelectorAll NodeList elenco elementi Array.from map filter forEach selezionare tutti
livello: base
prova: compila
vedi: ts.queryselector-tag, dom.query-selector-all

```ts
const righe = document.querySelectorAll('li')
const testi = Array.from(righe, (riga) => riga.textContent ?? '')
console.log(testi)
```

## Leggere un attributo data- {#dataset}
sintassi: elemento.dataset.nome
cosa: `dataset` espone gli attributi `data-*`: ogni valore è `string | undefined`, anche se nell’HTML sembra un numero.
cerca: dataset data- attributo personalizzato data attribute DOMStringMap valore stringa numero
livello: medio
prova: compila
vedi: ts.ricetta-numero-sicuro, dom.dataset-leggi

Per ottenere un numero usa `Number(riga.dataset.id)` dopo aver controllato che il valore ci sia.

```ts
const riga = document.querySelector('li')
const id = riga?.dataset.id
console.log(id ?? 'nessun id')
```

## Leggere un numero da un campo {#value-as-number}
sintassi: campo.valueAsNumber
cosa: Per i campi `type="number"` dà direttamente un `number`, invece del testo di `value`; con il campo vuoto vale `NaN`.
cerca: valueAsNumber input number numero campo value conversione NaN valueAsDate
ex: pl:typescript/ts-rif-dom-input-e-dati#7
livello: medio
prova: compila
vedi: ts.ricetta-numero-sicuro, ts.queryselector-generico

```ts
const eta = document.querySelector<HTMLInputElement>('#eta')
if (eta && !Number.isNaN(eta.valueAsNumber)) {
  console.log(eta.valueAsNumber + 1)
}
```

## Tipizzare un evento personalizzato {#evento-personalizzato}
sintassi: interface DocumentEventMap { 'nome': CustomEvent<Dati> }
cosa: Aggiungendo l’evento alla mappa degli eventi, `addEventListener` conosce il tipo di `detail` senza asserzioni.
cerca: CustomEvent evento personalizzato detail DocumentEventMap dispatchEvent tipizzato declare global
livello: avanzato
prova: compila
vedi: ts.declare-global, ts.evento-click, dom.custom-event

```ts
interface Contatto {
  nome: string
}
declare global {
  interface DocumentEventMap {
    'contatto-aggiunto': CustomEvent<Contatto>
  }
}
document.addEventListener('contatto-aggiunto', (e) => console.log(e.detail.nome))
document.dispatchEvent(new CustomEvent('contatto-aggiunto', { detail: { nome: 'Anna' } }))
export {}
```

## Trovare un elemento e verificarne il tipo {#helper-elemento}
sintassi: function trova<T extends HTMLElement>(selettore: string, tipo: new () => T): T
cosa: Riunisce selezione, controllo `instanceof` ed errore chiaro in un solo punto: il resto del codice riceve un tipo preciso.
cerca: helper funzione selettore instanceof generico HTMLElement T utility dom sicuro errore
livello: avanzato
prova: compila
vedi: ts.instanceof-elemento, ts.costruttore-generico

```ts
function trova<T extends HTMLElement>(selettore: string, tipo: new () => T): T {
  const nodo = document.querySelector(selettore)
  if (!(nodo instanceof tipo)) {
    throw new Error(`Elemento non valido: ${selettore}`)
  }
  return nodo
}
const campo = trova('#nome', HTMLInputElement)
console.log(campo.value)
```
