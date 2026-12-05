---
argomento: eventi-altri
titolo: Altri tipi di evento
intro: Trascinamento, puntatore, tocco, rotella, scorrimento, immagini, moduli e la differenza tra eventi di React ed eventi nativi.
---

## Tipo dell’evento di trascinamento: DragEvent {#evento-drag}
sintassi: (e: DragEvent<HTMLDivElement>) => void
cosa: Per le zone di rilascio i gestori `onDragOver` e `onDrop` ricevono un `DragEvent`: `e.dataTransfer.files` contiene i file lasciati sull’elemento.
cerca: DragEvent drag drop dataTransfer files trascinare rilasciare onDrop onDragOver zona file
livello: medio
prova: esegui
vedi: jsx.trascina

Chiama `e.preventDefault()` in `onDragOver`, altrimenti il rilascio non è consentito.

```tsx
import type { DragEvent } from 'react'

export default function ZonaFile() {
  const rilascia = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    console.log([...e.dataTransfer.files].map((f) => f.name))
  }
  return <div onDragOver={(e) => e.preventDefault()} onDrop={rilascia}>Trascina qui</div>
}
```

## Tipo dell’evento del puntatore: PointerEvent {#evento-pointer}
sintassi: (e: PointerEvent<HTMLDivElement>) => void
cosa: `onPointerDown`, `onPointerMove` e `onPointerUp` valgono per mouse, penna e dito con un unico tipo: `e.clientX`, `e.clientY` e `e.pointerType` dicono dove e con che cosa.
cerca: PointerEvent pointerdown pointermove mouse touch penna coordinate clientX tipo evento
livello: base
prova: esegui

Con `e.currentTarget.setPointerCapture(e.pointerId)` ricevi gli eventi anche fuori dall’elemento.

```tsx
import type { PointerEvent } from 'react'

export default function Lavagna() {
  const muovi = (e: PointerEvent<HTMLDivElement>) => {
    console.log(e.pointerType, e.clientX, e.clientY)
  }
  return <div onPointerMove={muovi} style={{ height: 120, background: 'whitesmoke' }} />
}
```

## Tipo dell’evento di tocco: TouchEvent {#evento-touch}
sintassi: (e: TouchEvent<HTMLDivElement>) => void
cosa: `onTouchStart` e `onTouchMove` ricevono un `TouchEvent`: `e.touches` è l’elenco delle dita sullo schermo, e `e.touches[0]` ha le coordinate del primo.
cerca: TouchEvent touchstart touchmove touches dita schermo gesto swipe tocco tipo evento
livello: medio
prova: esegui

Per i casi nuovi i `PointerEvent` sono più semplici: coprono anche il tocco.

```tsx
import type { TouchEvent } from 'react'

export default function Scorri() {
  const inizia = (e: TouchEvent<HTMLDivElement>) => {
    const dito = e.touches[0]
    if (dito) console.log(dito.clientX, dito.clientY)
  }
  return <div onTouchStart={inizia}>Sfiora qui</div>
}
```

## Tipo dell’evento della rotella: WheelEvent {#evento-wheel}
sintassi: (e: WheelEvent<HTMLDivElement>) => void
cosa: `onWheel` riceve un `WheelEvent`: `e.deltaY` è positivo scorrendo verso il basso e negativo verso l’alto. Con `ctrlKey` attivo di solito indica uno zoom.
cerca: WheelEvent onWheel rotella mouse deltaY zoom scorrimento ctrlKey tipo evento
livello: medio
prova: esegui

React registra `onWheel` come passivo: `preventDefault()` non ferma lo scorrimento della pagina.

```tsx
import type { WheelEvent } from 'react'

export default function Zoom() {
  const ruota = (e: WheelEvent<HTMLDivElement>) => {
    console.log(e.deltaY > 0 ? 'giù' : 'su')
  }
  return <div onWheel={ruota}>Usa la rotella</div>
}
```

## Tipo dell’evento di scorrimento: UIEvent {#evento-scroll}
sintassi: (e: UIEvent<HTMLDivElement>) => void
cosa: `onScroll` riceve un `UIEvent`: la posizione sta in `e.currentTarget.scrollTop`, non nell’evento. Con `currentTarget` TypeScript conosce il tipo dell’elemento.
cerca: UIEvent onScroll scrollTop scrollHeight clientHeight fine lista scorrimento tipo evento
livello: base
prova: esegui
vedi: react.evento-scroll

Per sapere se sei in fondo confronta `scrollTop + clientHeight` con `scrollHeight`.

```tsx
import type { UIEvent } from 'react'

export default function Lista() {
  const scorri = (e: UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget
    console.log('in fondo:', scrollTop + clientHeight >= scrollHeight)
  }
  return <div onScroll={scorri} style={{ height: 80, overflow: 'auto' }}><p>Anna</p></div>
}
```

## Tipo dell’evento di un’immagine: SyntheticEvent {#evento-immagine}
sintassi: (e: SyntheticEvent<HTMLImageElement>) => void
cosa: `onLoad` e `onError` non hanno un tipo dedicato: ricevono un `SyntheticEvent` generico, di cui indichi l’elemento. Con `e.currentTarget` puoi cambiare `src`.
cerca: SyntheticEvent onLoad onError immagine img non carica fallback tipo evento generico
livello: medio
prova: esegui
vedi: jsx.immagine-errore

`SyntheticEvent` è anche la base di tutti gli altri eventi di React.

```tsx
import type { SyntheticEvent } from 'react'

export default function Avatar() {
  const sostituisci = (e: SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/segnaposto.png'
  }
  return <img src="/anna.jpg" alt="Anna Bianchi" onError={sostituisci} />
}
```

## Tipo dell’evento di fine animazione {#evento-animazione}
sintassi: (e: AnimationEvent<HTMLDivElement>) => void
cosa: `onAnimationEnd` riceve un `AnimationEvent` e `onTransitionEnd` un `TransitionEvent`: `e.animationName` e `e.propertyName` dicono quale effetto è finito.
cerca: AnimationEvent TransitionEvent onAnimationEnd onTransitionEnd fine animazione css nome tipo
livello: medio
prova: esegui

Utile per togliere un elemento dalla pagina solo dopo la dissolvenza.

```tsx
import type { AnimationEvent, TransitionEvent } from 'react'

export default function Avviso() {
  const finita = (e: AnimationEvent<HTMLDivElement>) => console.log(e.animationName)
  const passata = (e: TransitionEvent<HTMLDivElement>) => console.log(e.propertyName)
  return <div onAnimationEnd={finita} onTransitionEnd={passata}>Salvato</div>
}
```

## I tipi dei gestori: MouseEventHandler e gli altri {#evento-tipi-handler}
sintassi: MouseEventHandler<T>  KeyboardEventHandler<T>  FormEventHandler<T>
cosa: Ogni evento ha il suo alias di gestore: `MouseEventHandler`, `KeyboardEventHandler`, `FormEventHandler`, `FocusEventHandler`. Dichiari il tipo della variabile e i parametri si deducono.
cerca: MouseEventHandler KeyboardEventHandler FocusEventHandler alias gestore tipo funzione evento
livello: medio
prova: esegui
vedi: tsx.evento-handler-tipo

Più breve che annotare ogni parametro `e`.

```tsx
import type { KeyboardEventHandler, MouseEventHandler } from 'react'

export default function Controlli() {
  const clic: MouseEventHandler<HTMLButtonElement> = (e) => console.log(e.button)
  const tasto: KeyboardEventHandler<HTMLInputElement> = (e) => console.log(e.key)
  return <><button onClick={clic}>Clic</button><input onKeyDown={tasto} /></>
}
```

## Evento di React ed evento nativo {#evento-nativo-react}
sintassi: import type { MouseEvent as ReactMouseEvent } from 'react'
cosa: `MouseEvent` senza import è quello del browser (usato con `addEventListener`); quello di React va importato. Se servono entrambi, rinomina uno dei due con `as`.
cerca: MouseEvent nativo react conflitto nome import globale addEventListener differenza tipo
livello: medio
prova: esegui

Con `addEventListener` il tipo si deduce dal nome dell’evento.

```tsx
import { useEffect } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'

export default function Coordinate() {
  useEffect(() => {
    const muovi = (e: MouseEvent) => console.log(e.clientX)
    window.addEventListener('mousemove', muovi)
    return () => window.removeEventListener('mousemove', muovi)
  }, [])
  return <button onClick={(e: ReactMouseEvent<HTMLButtonElement>) => console.log(e.button)}>Clic</button>
}
```

## Arrivare all’evento nativo con nativeEvent {#evento-native-event}
sintassi: e.nativeEvent
cosa: L’evento di React avvolge quello del browser: `e.nativeEvent` lo restituisce, con il tipo originale, per leggere campi che React non espone (come `isComposing` o `submitter`).
cerca: nativeEvent evento nativo browser react synthetic isComposing accesso originale campo
livello: medio
prova: esegui

Per le azioni normali usa le proprietà dell’evento di React.

```tsx
import type { KeyboardEvent } from 'react'

export default function Campo() {
  const tasto = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    console.log(e.key)
  }
  return <input onKeyDown={tasto} />
}
```

## Leggere i campi di un modulo da elements {#evento-form-elements}
sintassi: e.currentTarget.elements.namedItem('nome')
cosa: `elements` raccoglie i campi del modulo per nome. `namedItem` restituisce un tipo generico: con `instanceof HTMLInputElement` TypeScript ti fa leggere `.value`.
cerca: form elements namedItem campi modulo instanceof HTMLInputElement value tipo submit
livello: medio
prova: esegui
vedi: tsx.evento-formdata

`FormData` è più corto quando ti servono tutti i campi.

```tsx
import type { FormEvent } from 'react'

export default function Modulo() {
  const invia = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const campo = e.currentTarget.elements.namedItem('nome')
    if (campo instanceof HTMLInputElement) console.log(campo.value)
  }
  return <form onSubmit={invia}><input name="nome" /><button>Invia</button></form>
}
```

## Un valore di select come tipo ristretto {#evento-valore-unione}
sintassi: function eGruppo(v: string): v is Gruppo
cosa: `e.target.value` è sempre `string`. Per assegnarlo a un’unione come `'Famiglia' | 'Amici'` controlla il valore con una funzione di guardia invece di forzare il tipo con `as`.
cerca: select value unione string guardia type guard narrowing as cast gruppo
livello: medio
prova: esegui
vedi: tsx.stato-unione

Una guardia rifiuta i valori impossibili invece di nasconderli.

```tsx
import { useState } from 'react'

const GRUPPI = ['Famiglia', 'Amici', 'Lavoro'] as const
type Gruppo = (typeof GRUPPI)[number]
const eGruppo = (v: string): v is Gruppo => (GRUPPI as readonly string[]).includes(v)

export default function Scelta() {
  const [gruppo, setGruppo] = useState<Gruppo>('Amici')
  return (
    <select value={gruppo} onChange={(e) => eGruppo(e.target.value) && setGruppo(e.target.value)}>
      {GRUPPI.map((g) => <option key={g}>{g}</option>)}
    </select>
  )
}
```

## Leggere numero e casella: valueAsNumber e checked {#evento-checked-numero}
sintassi: e.target.valueAsNumber   e.target.checked
cosa: Per un campo `type="number"` usa `e.target.valueAsNumber` (un numero, `NaN` se vuoto); per una casella `e.target.checked` (booleano). Non leggere `value` e convertire a mano.
cerca: valueAsNumber checked input number checkbox booleano numero evento change tipo
livello: base
prova: esegui
vedi: react.form-numero

Con il campo vuoto `valueAsNumber` vale `NaN`: gestiscilo.

```tsx
import { useState } from 'react'

export default function Opzioni() {
  const [eta, setEta] = useState(0)
  const [attivo, setAttivo] = useState(false)
  return (
    <>
      <input type="number" value={eta} onChange={(e) => setEta(e.target.valueAsNumber || 0)} />
      <input type="checkbox" checked={attivo} onChange={(e) => setAttivo(e.target.checked)} />
    </>
  )
}
```

## Capire dove va il focus con relatedTarget {#evento-related-target}
sintassi: e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)
cosa: In `onBlur` il campo `relatedTarget` è l’elemento che prende il focus (o `null`). Con `contains` capisci se il focus resta dentro lo stesso gruppo o ne esce.
cerca: relatedTarget blur focus uscita gruppo contains Node chiudere menu focus fuori tipo
livello: medio
prova: esegui

Il tipo è `EventTarget | null`: confrontalo con `instanceof Node`.

```tsx
import type { FocusEvent } from 'react'

export default function Gruppo() {
  const esci = (e: FocusEvent<HTMLDivElement>) => {
    const resta = e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)
    if (!resta) console.log('focus uscito dal gruppo')
  }
  return <div onBlur={esci}><input aria-label="Nome" /><input aria-label="Cognome" /></div>
}
```

## Sapere quale pulsante ha inviato il modulo {#evento-submitter}
sintassi: (e.nativeEvent as SubmitEvent).submitter
cosa: Con due pulsanti di invio (Salva e Elimina) `submitter` dice quale è stato premuto. Si legge dall’evento nativo, convertito al tipo `SubmitEvent`.
cerca: submitter SubmitEvent nativeEvent due pulsanti invio form quale pulsante premuto name value
livello: medio
prova: esegui

Dai a ogni pulsante un `name` e un `value` per distinguerli.

```tsx
import type { FormEvent } from 'react'

export default function Azioni() {
  const invia = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const chi = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    console.log(chi?.value)
  }
  return <form onSubmit={invia}><button value="salva">Salva</button><button value="elimina">Elimina</button></form>
}
```

## Una scorciatoia da tastiera con i modificatori {#evento-scorciatoia}
sintassi: (e.ctrlKey || e.metaKey) && e.key === 's'
cosa: `e.ctrlKey`, `e.metaKey` (Comando su Mac), `e.shiftKey` e `e.altKey` sono booleani: unisci Ctrl e Comando per una scorciatoia valida ovunque, e ferma il comportamento del browser con `preventDefault`.
cerca: scorciatoia tastiera ctrlKey metaKey shiftKey key salva ctrl s KeyboardEvent modificatori
livello: base
prova: esegui
vedi: react.effetto-scorciatoia

Per scorciatoie su tutta la pagina usa un listener sulla finestra in un effetto.

```tsx
import type { KeyboardEvent } from 'react'

export default function Editor() {
  const tasto = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      console.log('salvato')
    }
  }
  return <textarea onKeyDown={tasto} aria-label="Appunto" />
}
```

## Usare un div come pulsante con la tastiera {#evento-div-pulsante}
sintassi: <div role="button" tabIndex={0} onClick={…} onKeyDown={…}>
cosa: Un `div` cliccabile non risponde da tastiera: servono `role="button"`, `tabIndex={0}` e un gestore per Invio e Spazio. Quasi sempre `button` è la scelta giusta.
cerca: div cliccabile role button tabIndex tastiera accessibilità invio spazio onKeyDown evento
livello: medio
prova: esegui

Se puoi, usa un vero `<button>`: gestisce tutto da solo.

```tsx
import type { KeyboardEvent } from 'react'

export default function Scheda() {
  const apri = () => console.log('aperta')
  const tasto = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') apri()
  }
  return <div role="button" tabIndex={0} onClick={apri} onKeyDown={tasto}>Anna Bianchi</div>
}
```

## Leggere un data- attributo dall’evento {#evento-dataset-tipo}
sintassi: e.currentTarget.dataset.id
cosa: `dataset` ha tipo `DOMStringMap`: ogni chiave è `string | undefined`. Convertila in numero e controlla `undefined` prima di usarla.
cerca: dataset data attributo currentTarget DOMStringMap string undefined numero Number evento
livello: medio
prova: esegui
vedi: react.evento-dataset

Per passare dati complessi è più semplice una funzione che chiude sul valore.

```tsx
import type { MouseEvent } from 'react'

export default function Elenco() {
  const scegli = (e: MouseEvent<HTMLButtonElement>) => {
    const id = Number(e.currentTarget.dataset.id)
    console.log(id)
  }
  return <button data-id="7" onClick={scegli}>Anna Bianchi</button>
}
```
