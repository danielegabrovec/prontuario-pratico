---
argomento: stato-contesto-extra
titolo: Stato e contesto: altri casi tipizzati
intro: Stato inizializzato con una funzione, campi numerici, moduli generici, liste di oggetti, contesti con factory e provider con children.
---

## Stato iniziale calcolato con una funzione {#stato-iniziale-funzione}
sintassi: useState<Contatto[]>(() => leggiContatti())
cosa: Passando una funzione a `useState` il calcolo iniziale avviene una sola volta, al primo disegno. Il tipo dello stato è quello restituito dalla funzione.
cerca: useState funzione iniziale lazy initializer calcolo una volta localStorage stato pigro
livello: medio
prova: esegui
vedi: react.stato-iniziale-pigro

Senza la funzione il calcolo si ripeterebbe a ogni disegno, anche se il risultato non serve.

```tsx
import { useState } from 'react'

type Contatto = { id: number; nome: string }

function leggiContatti(): Contatto[] {
  return [{ id: 1, nome: 'Anna Bianchi' }]
}

export default function Rubrica() {
  const [contatti] = useState<Contatto[]>(() => leggiContatti())
  return <p>{contatti.length} contatti</p>
}
```

## Un campo numerico che può essere vuoto {#stato-numero-vuoto}
sintassi: useState<number | ''>('')
cosa: Un `input` numerico controllato ha un problema: il campo vuoto non è un numero. Dichiara lo stato come `number | ''` e converti solo quando il campo è pieno.
cerca: stato numero vuoto input number stringa vuota unione campo numerico NaN
livello: base
prova: esegui
vedi: react.form-numero

Un campo che passa da `5` a vuoto non deve diventare `0`: l’utente sta ancora scrivendo.

```tsx
import { useState } from 'react'

export default function Eta() {
  const [eta, setEta] = useState<number | ''>('')
  return (
    <input
      type="number"
      value={eta}
      onChange={(e) => setEta(e.target.value === '' ? '' : e.target.valueAsNumber)}
    />
  )
}
```

## Aggiornare un elemento di una lista di oggetti {#stato-array-oggetti}
sintassi: setContatti(prima => prima.map(c => c.id === id ? { ...c, preferito: true } : c))
cosa: Per cambiare un oggetto dentro un array usa `map` e crea una copia solo di quello cercato. Il tipo dell’array non cambia e lo stato originale non viene toccato.
cerca: stato array oggetti map aggiornare elemento spread immutabile lista preferito
livello: base
prova: esegui
vedi: react.stato-array-modifica

Mai `contatti[0].preferito = true`: React non vede la modifica.

```tsx
import { useState } from 'react'

type Contatto = { id: number; nome: string; preferito: boolean }

export default function Rubrica() {
  const [contatti, setContatti] = useState<Contatto[]>([{ id: 1, nome: 'Anna Bianchi', preferito: false }])
  const alterna = (id: number) =>
    setContatti((prima) => prima.map((c) => (c.id === id ? { ...c, preferito: !c.preferito } : c)))
  return <button onClick={() => alterna(1)}>{contatti[0]?.preferito ? '★' : '☆'}</button>
}
```

## Una selezione con Record e il tipo dell’id {#stato-record}
sintassi: useState<Record<number, boolean>>({})
cosa: Per ricordare quali elementi sono scelti un oggetto `Record<number, boolean>` è più comodo di un array: leggi e scrivi per id, senza cercare.
cerca: record selezione id booleano oggetto mappa scelti checkbox stato dizionario chiave numero
livello: medio
prova: esegui
vedi: react.stato-set-map

Per contare i valori veri usa `Object.values(scelti).filter(Boolean).length`.

```tsx
import { useState } from 'react'

export default function Scelta() {
  const [scelti, setScelti] = useState<Record<number, boolean>>({})
  const alterna = (id: number) => setScelti((prima) => ({ ...prima, [id]: !prima[id] }))
  return (
    <>
      <input type="checkbox" checked={scelti[1] ?? false} onChange={() => alterna(1)} />
      <p>{Object.values(scelti).filter(Boolean).length} scelti</p>
    </>
  )
}
```

## Un solo gestore per tutti i campi, con i tipi {#stato-campo-generico}
sintassi: function cambia<K extends keyof Modulo>(campo: K, valore: Modulo[K])
cosa: Un generico `K extends keyof Modulo` lega il nome del campo al suo tipo: `cambia('eta', 'abc')` è un errore, `cambia('eta', 30)` va bene.
cerca: modulo campo generico keyof stato oggetto un gestore tutti i campi setter
livello: medio
prova: esegui
vedi: react.form-un-solo-stato

Funziona con campi di tipo diverso, senza conversioni.

```tsx
import { useState } from 'react'

type Modulo = { nome: string; eta: number }

export default function Scheda() {
  const [modulo, setModulo] = useState<Modulo>({ nome: '', eta: 0 })
  function cambia<K extends keyof Modulo>(campo: K, valore: Modulo[K]) {
    setModulo((prima) => ({ ...prima, [campo]: valore }))
  }
  return <input value={modulo.nome} onChange={(e) => cambia('nome', e.target.value)} />
}
```

## Una factory per creare contesto e hook insieme {#contesto-factory}
sintassi: function creaContesto<T>(): [Provider, () => T]
cosa: Una piccola funzione generica crea il contesto e il suo hook con il controllo del provider mancante: ottieni il tipo completo senza ripetere lo stesso codice per ogni contesto.
cerca: createContext factory generico hook controllo provider mancante undefined T riuso creaContesto
livello: avanzato
prova: esegui
vedi: tsx.contesto-hook

Se il valore può essere `undefined` per scelta, usa un altro segnaposto.

```tsx
import { createContext, useContext } from 'react'
function creaContesto<T>() {
  const contesto = createContext<T | undefined>(undefined)
  function usa() {
    const valore = useContext(contesto)
    if (valore === undefined) throw new Error('Provider mancante')
    return valore
  }
  return [contesto, usa] as const
}
const [UtenteContesto, useUtente] = creaContesto<{ nome: string }>()
const Saluto = () => <p>Ciao {useUtente().nome}</p>
export default function App() {
  return <UtenteContesto value={{ nome: 'Anna' }}><Saluto /></UtenteContesto>
}
```

## Stabilizzare il valore del provider con useMemo {#contesto-memo-tipo}
sintassi: const valore = useMemo(() => ({ tema, alterna }), [tema])
cosa: Un oggetto nuovo a ogni disegno fa ridisegnare tutti i consumatori. Con `useMemo` il valore cambia solo se cambia `tema`; il tipo si deduce dall’oggetto.
cerca: provider useMemo valore oggetto stabile ridisegni consumatori contesto prestazioni tipo
livello: medio
prova: esegui
vedi: react.contesto-memo

Le funzioni dentro il valore andrebbero avvolte in `useCallback`.

```tsx
import { createContext, useMemo, useState, type ReactNode } from 'react'

type Tema = 'chiaro' | 'scuro'
const TemaContesto = createContext<{ tema: Tema; alterna: () => void } | null>(null)

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>('chiaro')
  const valore = useMemo(() => ({ tema, alterna: () => setTema((t) => (t === 'chiaro' ? 'scuro' : 'chiaro')) }), [tema])
  return <TemaContesto value={valore}>{children}</TemaContesto>
}

export default function App() {
  return <TemaProvider><p>Pagina</p></TemaProvider>
}
```

## Un reducer con azioni che hanno payload diversi {#reducer-extract}
sintassi: Extract<Azione, { tipo: 'aggiungi' }>
cosa: `Extract` isola un’azione dell’unione per tipo: una funzione dedicata riceve solo `{ tipo: 'aggiungi'; nome: string }` e non deve controllare il resto.
cerca: reducer azioni unione Extract payload diverso tipo discriminato funzioni separate switch
livello: avanzato
prova: esegui
vedi: tsx.reducer-azioni

Utile quando il reducer cresce e si divide in funzioni.

```tsx
import { useReducer } from 'react'

type Azione = { tipo: 'aggiungi'; nome: string } | { tipo: 'svuota' }

const aggiungi = (stato: string[], a: Extract<Azione, { tipo: 'aggiungi' }>) => [...stato, a.nome]

function reducer(stato: string[], azione: Azione): string[] {
  return azione.tipo === 'aggiungi' ? aggiungi(stato, azione) : []
}

export default function Nomi() {
  const [nomi, invia] = useReducer(reducer, [])
  return <button onClick={() => invia({ tipo: 'aggiungi', nome: 'Anna' })}>{nomi.length}</button>
}
```
