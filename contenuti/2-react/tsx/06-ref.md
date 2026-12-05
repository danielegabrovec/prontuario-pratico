---
argomento: ref
titolo: Tipi dei ref
intro: Tipizzare useRef per elementi e per valori, passare un ref a un figlio e esporre metodi con useImperativeHandle.
---

## Un ref per un elemento della pagina {#ref-dom}
sintassi: useRef<HTMLInputElement>(null)
cosa: Per un elemento indica il tipo dell’elemento nel generico e `null` come valore iniziale. Dopo il disegno `current` contiene l’elemento, prima vale `null`.
cerca: useRef HTMLInputElement null elemento dom ref tipo focus current generico
concetto: web.ref-elemento
livello: base
prova: esegui
vedi: react.ref-dom

Il punto interrogativo in `current?.focus()` gestisce il caso `null`.

```tsx
import { useRef } from 'react'

export default function Ricerca() {
  const casella = useRef<HTMLInputElement>(null)
  return (
    <>
      <input ref={casella} />
      <button onClick={() => casella.current?.focus()}>Scrivi</button>
    </>
  )
}
```

## Errore: current può essere null {#ref-null-errore}
sintassi: casella.current?.focus()   non   casella.current.focus()
cosa: Con `strict` TypeScript sa che `current` può essere `null` e rifiuta l’accesso diretto: usa `?.` o un `if`.
cerca: errore TS18047 possibly null current ref focus accesso opzionale strictNullChecks
livello: base
prova: compila
atteso: errore

Messaggio: `'casella.current' is possibly 'null'`.

```tsx
import { useRef } from 'react'

export default function Ricerca() {
  const casella = useRef<HTMLInputElement>(null)
  return (
    <>
      <input ref={casella} />
      <button onClick={() => casella.current.focus()}>Scrivi</button>
    </>
  )
}
```

## Un ref per un valore qualsiasi {#ref-valore}
sintassi: useRef<number | undefined>(undefined)
cosa: Per conservare un valore che non deve ridisegnare (l’id di un timer, il valore precedente) dichiara il tipo con `| undefined` e passa `undefined` come iniziale.
cerca: useRef valore mutabile timer id undefined setInterval tipo number conservare
livello: base
prova: esegui
vedi: react.ref-valore

Il tipo del timer è `number` nel browser: usa `window.setInterval`, che lo restituisce.

```tsx
import { useRef } from 'react'

export default function Cronometro() {
  const timer = useRef<number | undefined>(undefined)
  const avvia = () => { timer.current = window.setInterval(() => console.log('tic'), 1000) }
  return (
    <>
      <button onClick={avvia}>Avvia</button>
      <button onClick={() => clearInterval(timer.current)}>Ferma</button>
    </>
  )
}
```

## Errore: useRef vuole sempre un valore iniziale {#ref-argomento-obbligatorio}
sintassi: useRef<number>(0)   non   useRef<number>()
cosa: Con i tipi di React 19 `useRef` richiede un argomento: anche se il ref comincia vuoto scrivi `undefined` o `null` in modo esplicito.
cerca: errore Expected 1 arguments useRef senza argomento React 19 migrazione undefined iniziale
livello: medio
prova: compila
atteso: errore
da: React 19

Messaggio: `Expected 1 arguments, but got 0`.

```tsx
import { useRef } from 'react'

export default function Totale() {
  const n = useRef<number>()
  return <p>{n.current}</p>
}
```

## Tipo della prop ref di un componente {#ref-come-prop}
sintassi: function Casella({ ref }: { ref?: Ref<HTMLInputElement> })
cosa: In React 19 `ref` è una prop normale per i componenti funzione: la dichiari con il tipo `Ref<Elemento>` e la giri al tag. `forwardRef` non serve più.
cerca: ref prop Ref forwardRef React 19 passare ref figlio componente input tipo
livello: base
prova: esegui
vedi: react.ref-come-prop
da: React 19

Il genitore crea il ref con `useRef<HTMLInputElement>(null)` e lo passa come prop.

```tsx
import { useRef, type Ref } from 'react'

function Casella({ ref }: { ref?: Ref<HTMLInputElement> }) {
  return <input ref={ref} />
}

export default function App() {
  const casella = useRef<HTMLInputElement>(null)
  return (
    <>
      <Casella ref={casella} />
      <button onClick={() => casella.current?.focus()}>Scrivi</button>
    </>
  )
}
```

## Ref e altre props del tag con ComponentProps {#ref-componentprops}
sintassi: function Casella({ ref, ...resto }: ComponentProps<'input'>)
cosa: `ComponentProps<'input'>` include già `ref`, quindi il componente accetta ref e tutte le altre props del tag senza dichiararle una per una.
cerca: ComponentProps input ref resto spread wrapper tutte le props casella inoltrare tipo
livello: medio
prova: esegui

Con `ComponentPropsWithoutRef` escludi il ref, se non vuoi esporlo.

```tsx
import { useRef, type ComponentProps } from 'react'

function Casella({ ref, ...resto }: ComponentProps<'input'>) {
  return <input ref={ref} {...resto} />
}

export default function App() {
  const casella = useRef<HTMLInputElement>(null)
  return <Casella ref={casella} placeholder="Nome" maxLength={20} />
}
```

## Tipizzare i metodi di useImperativeHandle {#ref-handle}
sintassi: useImperativeHandle(ref, () => ({ metodo }))
cosa: Descrivi i comandi con un `type` e usalo come tipo del ref: il genitore vede solo quei metodi, non l’intero elemento.
cerca: useImperativeHandle ref metodi esposti comandi interfaccia tipo genitore figlio api
livello: avanzato
prova: esegui
vedi: react.ref-handle

Usalo con parsimonia: spesso una prop è più chiara di un comando.

```tsx
import { useImperativeHandle, useRef, type Ref } from 'react'

type Comandi = { fuoco: () => void }

function Campo({ ref }: { ref: Ref<Comandi> }) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => ({ fuoco: () => input.current?.focus() }))
  return <input ref={input} />
}

export default function App() {
  const campo = useRef<Comandi>(null)
  return <><Campo ref={campo} /><button onClick={() => campo.current?.fuoco()}>Fuoco</button></>
}
```

## Tipizzare i ref di un elenco con una Map {#ref-lista}
sintassi: useRef(new Map<number, HTMLLIElement>())
cosa: Tieni in una `Map` un elemento per ogni id e riempila con un ref callback: poi leggi `righe.current.get(id)` per scorrere o dare il focus a una riga.
cerca: ref lista map elementi callback scrollIntoView riga per id tipo Map
livello: avanzato
prova: esegui
vedi: react.ref-lista

La funzione riceve `null` quando l’elemento sparisce: lì si toglie dalla `Map`.

```tsx
import { useRef } from 'react'

export default function Elenco() {
  const righe = useRef(new Map<number, HTMLLIElement>())
  const registra = (id: number) => (el: HTMLLIElement | null) => {
    if (el) righe.current.set(id, el)
    else righe.current.delete(id)
  }
  return (
    <ul>
      {[1, 2, 3].map((id) => <li key={id} ref={registra(id)}>Riga {id}</li>)}
    </ul>
  )
}
```

## Il tipo giusto per ogni elemento {#ref-tipi-elemento}
sintassi: HTMLInputElement  HTMLDivElement  HTMLFormElement  SVGSVGElement
cosa: Ogni tag ha il suo tipo `HTML…Element`: `input`, `textarea`, `button`, `div`, `form`, `canvas`, `ul`. Per gli SVG si usa `SVGSVGElement`, `SVGPathElement`…
cerca: HTMLElement tipi elementi dom input textarea button div canvas svg quale tipo
livello: base
prova: esegui

Se il tipo è sbagliato, TypeScript segnala il ref sul tag, non nel punto in cui lo usi.

```tsx
import { useRef } from 'react'

export default function Tipi() {
  const campo = useRef<HTMLInputElement>(null)
  const riquadro = useRef<HTMLDivElement>(null)
  const modulo = useRef<HTMLFormElement>(null)
  const disegno = useRef<HTMLCanvasElement>(null)
  const icona = useRef<SVGSVGElement>(null)
  return (
    <form ref={modulo}>
      <div ref={riquadro}><input ref={campo} /></div>
      <canvas ref={disegno} /><svg ref={icona} />
    </form>
  )
}
```

## Un ref con una funzione {#ref-callback}
sintassi: ref={(el) => el?.focus()}
cosa: Il ref può essere una funzione che riceve l’elemento (o `null`): il parametro è tipizzato dal tag e non va annotato.
cerca: ref callback funzione elemento focus montaggio autofocus callback ref tipo parametro
livello: base
prova: esegui
vedi: react.ref-callback

In React 19 la funzione può restituire un’altra funzione di pulizia, chiamata quando l’elemento viene tolto.

```tsx
export default function Campo() {
  return <input ref={(el) => el?.focus()} placeholder="Cerca contatto" />
}
```

## Ref, RefObject e RefCallback: quale tipo scegliere {#tipi-ref-quale}
sintassi: Ref<T> = RefCallback<T> | RefObject<T | null> | null
cosa: `Ref<T>` è l’unione di tutto ciò che si può passare a `ref`: un oggetto di `useRef`, una funzione o `null`. Una prop `ref` di un tuo componente si tipizza con `Ref<Elemento>`.
cerca: Ref RefObject RefCallback ForwardedRef tipo ref unione differenza useRef funzione oggetto
livello: medio
prova: compila
vedi: tsx.ref-come-prop, tsx.ref-callback

`RefObject<T>` è solo l’oggetto con `current`; `RefCallback<T>` solo la funzione. Per una prop usa `Ref<T>`, così il genitore sceglie.

```tsx
import { useRef, type Ref, type RefCallback } from 'react'

function Campo({ ref }: { ref?: Ref<HTMLInputElement> }) {
  return <input ref={ref} aria-label="Nome" />
}

export default function Pagina() {
  const oggetto = useRef<HTMLInputElement>(null)
  const funzione: RefCallback<HTMLInputElement> = (el) => el?.focus()
  return <><Campo ref={oggetto} /><Campo ref={funzione} /></>
}
```
