---
argomento: eventi
titolo: Tipi degli eventi
intro: I tipi degli eventi di React: quando bastano quelli dedotti e quando scrivere ChangeEvent, MouseEvent e gli altri.
---

## Lasciare dedurre il tipo dell’evento {#evento-inferito}
sintassi: onChange={(e) => setTesto(e.target.value)}
cosa: Con una funzione scritta dentro il JSX il tipo di `e` è già noto: `ChangeEvent<HTMLInputElement>` per un `input`. Non annotarlo.
cerca: e inferito contextual typing onChange inline evento dedotto tipo automatico setTesto
concetto: web.evento-input
livello: base
prova: esegui
vedi: react.evento-change

L’annotazione serve solo quando la funzione sta fuori dal JSX.

```tsx
import { useState } from 'react'

export default function Casella() {
  const [testo, setTesto] = useState('')
  return <input value={testo} onChange={(e) => setTesto(e.target.value)} />
}
```

## Tipo dell’evento di un campo: ChangeEvent {#evento-change}
sintassi: function cambia(e: ChangeEvent<HTMLInputElement>) {}
cosa: Una funzione dichiarata a parte non conosce l’elemento: indica `ChangeEvent` e l’elemento (`HTMLInputElement`, `HTMLSelectElement`, `HTMLTextAreaElement`).
cerca: ChangeEvent HTMLInputElement onChange funzione esterna annotare e target value tipo evento
livello: base
prova: esegui

Il tipo dell’elemento decide che cosa trovi in `e.target`: `value`, `checked`, `files`.

```tsx
import { useState, type ChangeEvent } from 'react'

export default function Casella() {
  const [testo, setTesto] = useState('')
  function cambia(e: ChangeEvent<HTMLInputElement>) {
    setTesto(e.target.value)
  }
  return <input value={testo} onChange={cambia} />
}
```

## Tipo dell’evento di un clic: MouseEvent {#evento-click}
sintassi: function premi(e: MouseEvent<HTMLButtonElement>) {}
cosa: `MouseEvent<HTMLButtonElement>` dà accesso a `clientX`, `shiftKey` e a `currentTarget` tipizzato come pulsante.
cerca: MouseEvent HTMLButtonElement onClick clic funzione esterna currentTarget clientX tipo
concetto: web.evento-click
livello: base
prova: esegui

Importa `MouseEvent` da `react`: quello globale del DOM è un tipo diverso.

```tsx
import type { MouseEvent } from 'react'

function premi(e: MouseEvent<HTMLButtonElement>) {
  console.log(e.currentTarget.textContent, e.clientX)
}

export default function App() {
  return <button onClick={premi}>Premi</button>
}
```

## Tipo dell’evento di un modulo: FormEvent {#evento-submit}
sintassi: function invia(e: FormEvent<HTMLFormElement>) {}
cosa: `FormEvent<HTMLFormElement>` tipizza `onSubmit`: `e.currentTarget` è il modulo, e puoi chiamare `preventDefault()`.
cerca: FormEvent HTMLFormElement onSubmit invia modulo preventDefault currentTarget tipo
concetto: web.invio-form
livello: base
prova: esegui
vedi: react.evento-submit

Usa `currentTarget` e non `target`: il secondo può essere un elemento interno.

```tsx
import { useState, type FormEvent } from 'react'

export default function Modulo() {
  const [nome, setNome] = useState('Anna')
  function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    console.log('Invio', nome, e.currentTarget.elements.length)
  }
  return <form onSubmit={invia}><input value={nome} onChange={(e) => setNome(e.target.value)} /></form>
}
```

## Leggere un campo di FormData {#evento-formdata}
sintassi: typeof dato === 'string'
cosa: `FormData.get` restituisce `FormDataEntryValue | null`: un testo, un file oppure niente. Controlla con `typeof` prima di usarlo come testo.
cerca: FormData get null string file typeof restringere tipo campo modulo non controllato
livello: medio
prova: esegui
vedi: react.form-formdata

Un cast `as string` toglie l’errore ma non il rischio: meglio il controllo.

```tsx
import type { FormEvent } from 'react'

function invia(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  const nome = new FormData(e.currentTarget).get('nome')
  if (typeof nome === 'string') console.log(nome.trim())
}

export default function Modulo() {
  return <form onSubmit={invia}><input name="nome" defaultValue="Anna" /></form>
}
```

## Tipo dell’evento della tastiera {#evento-tastiera}
sintassi: function tasto(e: KeyboardEvent<HTMLInputElement>) {}
cosa: `KeyboardEvent<HTMLInputElement>` fornisce `key`, `code`, `ctrlKey` e gli altri modificatori già tipizzati.
cerca: KeyboardEvent key code tasto Enter Escape onKeyDown tipo tastiera shortcut
concetto: web.evento-tastiera
livello: base
prova: esegui

`e.key` è un `string`: confrontalo con testi come `'Enter'` e `'Escape'`.

```tsx
import type { KeyboardEvent } from 'react'

function tasto(e: KeyboardEvent<HTMLInputElement>) {
  if (e.key === 'Enter') console.log('Invio', e.currentTarget.value)
}

export default function App() {
  return <input onKeyDown={tasto} placeholder="Scrivi" />
}
```

## Dare il tipo a un gestore con ChangeEventHandler {#evento-handler-tipo}
sintassi: const cambia: ChangeEventHandler<HTMLInputElement> = (e) => …
cosa: Invece di annotare il parametro, annota l’intera costante con il tipo del gestore (`ChangeEventHandler`, `MouseEventHandler`…): `e` viene dedotto.
cerca: EventHandler ChangeEventHandler MouseEventHandler tipo gestore costante freccia annotare funzione
livello: medio
prova: esegui

È comodo con le funzioni freccia, dove annotare il parametro appesantisce la riga.

```tsx
import type { ChangeEventHandler } from 'react'

const cambia: ChangeEventHandler<HTMLInputElement> = (e) => {
  console.log(e.target.value)
}

export default function App() {
  return <input onChange={cambia} />
}
```

## Un gestore per input, select e textarea {#evento-piu-campi}
sintassi: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
cosa: Per condividere un solo gestore tra campi di tipo diverso, usa l’unione dei tre elementi: `name` e `value` esistono in tutti.
cerca: unione elementi input select textarea un solo gestore name value tipo
livello: medio
prova: esegui
vedi: react.form-un-solo-stato

`checked` esiste solo sull’input: per le caselle serve un controllo in più.

```tsx
import type { ChangeEvent } from 'react'

type Casella = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
const cambia = ({ target }: ChangeEvent<Casella>) => console.log(target.name, target.value)

export default function Modulo() {
  return (
    <form>
      <input name="nome" onChange={cambia} />
      <select name="gruppo" onChange={cambia}><option>Amici</option></select>
    </form>
  )
}
```

## Restringere e.target a un elemento {#evento-target-tipo}
sintassi: if (!(e.target instanceof HTMLElement)) return
cosa: `e.target` è un `EventTarget` generico: con `instanceof HTMLElement` TypeScript lo restringe e puoi usare `closest` e `dataset` senza cast.
cerca: target EventTarget instanceof HTMLElement cast closest dataset delegazione eventi restringere
livello: medio
prova: esegui

`e.currentTarget`, invece, ha già il tipo dell’elemento a cui hai attaccato il gestore.

```tsx
import type { MouseEvent } from 'react'

function scegli(e: MouseEvent<HTMLUListElement>) {
  if (!(e.target instanceof HTMLElement)) return
  console.log(e.target.closest('li')?.dataset.id)
}

export default function Elenco() {
  return <ul onClick={scegli}><li data-id="1">Anna</li><li data-id="2">Marco</li></ul>
}
```

## Tipo dell’evento focus e blur {#evento-focus}
sintassi: function controlla(e: FocusEvent<HTMLInputElement>) {}
cosa: `FocusEvent<HTMLInputElement>` tipizza `onFocus` e `onBlur`: `e.target` è il campo e `e.relatedTarget` è l’elemento che prende o perde il fuoco.
cerca: FocusEvent onBlur onFocus relatedTarget campo validazione tipo evento fuoco
livello: base
prova: esegui

`relatedTarget` può essere `null`: controllalo prima di usarlo.

```tsx
import type { FocusEvent } from 'react'

function controlla(e: FocusEvent<HTMLInputElement>) {
  if (e.target.value === '') console.log('Campo vuoto')
}

export default function App() {
  return <input onBlur={controlla} placeholder="Nome" />
}
```

## Tipo dell’evento incolla {#evento-incolla}
sintassi: function incolla(e: ClipboardEvent<HTMLInputElement>) {}
cosa: `ClipboardEvent` per `onPaste`, `onCopy` e `onCut`: gli appunti sono in `e.clipboardData`, tipizzato come `DataTransfer`.
cerca: ClipboardEvent onPaste clipboardData getData appunti incolla copia tipo DataTransfer
livello: medio
prova: esegui

Importa anche questo tipo da `react`, come gli altri eventi.

```tsx
import type { ClipboardEvent } from 'react'

function incolla(e: ClipboardEvent<HTMLInputElement>) {
  e.preventDefault()
  e.currentTarget.value = e.clipboardData.getData('text').replace(/\D/g, '')
}

export default function Telefono() {
  return <input onPaste={incolla} placeholder="Solo cifre" />
}
```

## Passare un gestore come prop {#evento-prop-gestore}
sintassi: onClick: MouseEventHandler<HTMLButtonElement>
cosa: Per una prop che inoltra il gestore al tag usa `MouseEventHandler<…>`: chi la passa riceve l’evento già tipizzato. Se l’evento non ti serve, `() => void` è più semplice.
cerca: MouseEventHandler prop gestore inoltrare onClick tipo funzione evento componente pulsante
livello: medio
prova: esegui
vedi: react.props-funzione

Con `ComponentProps<'button'>` ottieni lo stesso risultato per tutti i gestori insieme.

```tsx
import type { MouseEventHandler } from 'react'

type Props = { etichetta: string; onClick: MouseEventHandler<HTMLButtonElement> }

function Pulsante({ etichetta, onClick }: Props) {
  return <button onClick={onClick}>{etichetta}</button>
}

export default function App() {
  return <Pulsante etichetta="Salva" onClick={(e) => console.log(e.currentTarget.value)} />
}
```

## Prendere il tipo di un gestore da un tag {#evento-da-componentprops}
sintassi: ComponentProps<'form'>['onSubmit']
cosa: Per non ricordare il nome esatto del tipo evento, prendilo dal tag: `ComponentProps<'form'>['onSubmit']` dà il tipo del gestore e il parametro è dedotto.
cerca: ComponentProps indexed access onSubmit tipo gestore tag senza ricordare nome evento
livello: avanzato
prova: esegui

Funziona con ogni gestore: `ComponentProps<'input'>['onChange']`.

```tsx
import type { ComponentProps } from 'react'

const invia: ComponentProps<'form'>['onSubmit'] = (e) => {
  e.preventDefault()
  console.log(new FormData(e.currentTarget).get('nome'))
}

export default function Modulo() {
  return <form onSubmit={invia}><input name="nome" defaultValue="Anna" /></form>
}
```
