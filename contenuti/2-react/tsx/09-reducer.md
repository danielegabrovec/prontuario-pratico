---
argomento: reducer
titolo: Tipi di useReducer
intro: Tipizzare azioni e stato di useReducer, passare dispatch ai figli e controllare che tutte le azioni siano gestite.
---

## Azioni tipizzate con un’unione {#reducer-azioni}
sintassi: type Azione = { tipo: 'aggiungi'; n: number } | { tipo: 'azzera' }
cosa: Descrivi ogni azione come un oggetto con un campo `tipo` fisso: dentro lo `switch` TypeScript sa quali altri campi esistono. `useReducer` deduce stato e azione dal reducer.
cerca: useReducer azioni unione discriminata tipo switch azione reducer tipi payload
concetto: web.reducer
livello: base
prova: esegui
vedi: react.reducer-base

Se scrivi `invia({ tipo: 'aggiungi' })` senza `n`, l’editor segnala l’errore.

```tsx
import { useReducer } from 'react'

type Azione = { tipo: 'aggiungi'; n: number } | { tipo: 'azzera' }

function riduci(totale: number, azione: Azione): number {
  switch (azione.tipo) {
    case 'aggiungi': return totale + azione.n
    case 'azzera': return 0
  }
}

export default function Conto() {
  const [totale, invia] = useReducer(riduci, 0)
  return <button onClick={() => invia({ tipo: 'aggiungi', n: 5 })}>{totale}</button>
}
```

## Uno stato con più campi {#reducer-stato}
sintassi: function riduci(stato: Stato, azione: Azione): Stato
cosa: Dai un nome al tipo dello stato e fallo restituire dal reducer: TypeScript controlla che ogni ramo produca un oggetto completo.
cerca: reducer stato oggetto tipo Stato iniziale riduci campi più valori useReducer
livello: base
prova: esegui

Annotare il valore di ritorno fa segnalare un campo dimenticato nel punto in cui lo dimentichi.

```tsx
import { useReducer } from 'react'

type Stato = { voci: string[]; ultima: string | null }
type Azione = { tipo: 'aggiungi'; voce: string } | { tipo: 'svuota' }
const iniziale: Stato = { voci: [], ultima: null }

function riduci(stato: Stato, azione: Azione): Stato {
  if (azione.tipo === 'svuota') return iniziale
  return { voci: [...stato.voci, azione.voce], ultima: azione.voce }
}

export default function Spesa() {
  const [stato, invia] = useReducer(riduci, iniziale)
  return <button onClick={() => invia({ tipo: 'aggiungi', voce: 'Pane' })}>{stato.voci.length} voci</button>
}
```

## Passare dispatch a un componente figlio {#reducer-dispatch}
sintassi: invia: Dispatch<Azione>
cosa: Il tipo della funzione `invia` è `Dispatch<Azione>`: il figlio la riceve come prop e può mandare solo azioni valide.
cerca: Dispatch prop invia figlio azione tipo dispatch passare useReducer componente
livello: medio
prova: esegui
vedi: react.reducer-contesto

Per più livelli di componenti è meglio metterla in un contesto.

```tsx
import { useReducer, type Dispatch } from 'react'

type Azione = { tipo: 'piu' } | { tipo: 'azzera' }

function Pulsante({ invia }: { invia: Dispatch<Azione> }) {
  return <button onClick={() => invia({ tipo: 'piu' })}>+1</button>
}

export default function App() {
  const [n, invia] = useReducer((n: number, a: Azione) => (a.tipo === 'piu' ? n + 1 : 0), 0)
  return <><p>{n}</p><Pulsante invia={invia} /></>
}
```

## Controllare che tutte le azioni siano gestite {#reducer-esaustivo}
sintassi: default: { const nonGestita: never = azione }
cosa: Nel ramo `default` l’azione deve avere tipo `never`: se aggiungi un’azione all’unione e dimentichi il `case`, TypeScript segnala l’errore proprio lì.
cerca: never esaustivo exhaustive switch controllo azioni dimenticate default assertNever reducer
livello: avanzato
prova: compila

Il messaggio dice che il nuovo tipo non è assegnabile a `never`.

```tsx
type Azione = { tipo: 'aggiungi'; n: number } | { tipo: 'azzera' }

export function riduci(totale: number, azione: Azione): number {
  switch (azione.tipo) {
    case 'aggiungi':
      return totale + azione.n
    case 'azzera':
      return 0
    default: {
      const nonGestita: never = azione
      return nonGestita
    }
  }
}
```

## Stato e invia in due contesti tipizzati {#reducer-contesto}
sintassi: createContext<Dispatch<Azione>>(() => {})
cosa: Un contesto per il valore e uno per `invia`: i componenti che solo mandano azioni non si ridisegnano quando il valore cambia. Il contesto di `invia` ha come predefinito una funzione vuota.
cerca: reducer contesto Dispatch createContext provider separare stato azioni tipizzato due contesti
livello: avanzato
prova: compila
vedi: react.reducer-contesto

Il valore predefinito `() => {}` evita il `null` e il controllo nei consumatori.

```tsx
import { createContext, useReducer, type Dispatch, type ReactNode } from 'react'

type Azione = { tipo: 'piu' } | { tipo: 'meno' }
const Totale = createContext(0)
const Invia = createContext<Dispatch<Azione>>(() => {})

function riduci(n: number, a: Azione) {
  return a.tipo === 'piu' ? n + 1 : n - 1
}

export function ContoProvider({ children }: { children: ReactNode }) {
  const [n, invia] = useReducer(riduci, 0)
  return <Totale value={n}><Invia value={invia}>{children}</Invia></Totale>
}
```

## Dare un tipo al reducer con Reducer {#reducer-tipo-reducer}
sintassi: const riduci: Reducer<Stato, Azione> = (stato, azione) => …
cosa: `Reducer<S, A>` descrive una funzione che riceve stato e azione e restituisce il nuovo stato: annotando la costante, i parametri sono dedotti e il risultato è controllato.
cerca: Reducer tipo useReducer generico stato azione annotare funzione riduci freccia
livello: medio
prova: compila
vedi: tsx.reducer-azioni, tsx.reducer-stato

Con una funzione dichiarata (`function riduci(stato: Stato, azione: Azione): Stato`) il risultato è identico: scegli la forma che preferisci.

```tsx
import { useReducer, type Reducer } from 'react'

type Stato = { n: number }
type Azione = { tipo: 'su' } | { tipo: 'giu' }

const riduci: Reducer<Stato, Azione> = (stato, azione) =>
  azione.tipo === 'su' ? { n: stato.n + 1 } : { n: stato.n - 1 }

export default function Contatore() {
  const [stato, invia] = useReducer(riduci, { n: 0 })
  return <button onClick={() => invia({ tipo: 'su' })}>{stato.n}</button>
}
```
