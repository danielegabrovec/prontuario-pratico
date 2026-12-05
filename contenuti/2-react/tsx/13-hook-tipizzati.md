---
argomento: hook-tipizzati
titolo: Hook: i tipi
intro: Come si tipizzano useMemo, useCallback, useEffect e gli altri hook, e come si scrivono hook personali con generici e opzioni.
---

## Tipizzare useMemo {#hook-usememo}
sintassi: useMemo(() => calcolo, [dipendenze])
cosa: `useMemo` deduce il tipo dal valore che restituisce la funzione: di solito non scrivi niente. Il generico `useMemo<Tipo>` serve solo se il calcolo restituisce un’unione ampia.
cerca: useMemo tipo generico valore calcolato memo filtrare lista dipendenze inferenza
concetto: web.memorizza-valore
livello: base
prova: esegui
vedi: react.usememo-calcolo

Aggiungi `useMemo` solo per calcoli lenti, non per ogni valore.

```tsx
import { useMemo } from 'react'

type Contatto = { id: number; nome: string; citta: string }
const contatti: Contatto[] = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', citta: 'Milano' },
]

export default function Romani() {
  const romani = useMemo(() => contatti.filter((c) => c.citta === 'Roma'), [])
  return <ul>{romani.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Tipizzare useCallback {#hook-usecallback}
sintassi: useCallback((id: number) => { … }, [dipendenze])
cosa: I parametri di una funzione passata a `useCallback` non hanno un contesto da cui dedurre il tipo: annotali, altrimenti con `strict` diventano `any` implicito ed è un errore.
cerca: useCallback tipo parametri implicit any funzione memoizzata annotare callback strict
concetto: web.memorizza-funzione
livello: base
prova: esegui
vedi: react.usecallback-memo

Il tipo di ritorno si deduce dal corpo.

```tsx
import { useCallback, useState } from 'react'

export default function Selezione() {
  const [scelti, setScelti] = useState<number[]>([])
  const alterna = useCallback((id: number) => {
    setScelti((prima) => (prima.includes(id) ? prima.filter((x) => x !== id) : [...prima, id]))
  }, [])
  return <button onClick={() => alterna(3)}>Scelti: {scelti.length}</button>
}
```

## Errore: l’effetto non può essere async {#hook-effetto-async-errore}
sintassi: useEffect(() => { async function carica() {…}; carica() }, [])
cosa: Una funzione `async` restituisce una promessa, ma `useEffect` vuole `undefined` o una funzione di pulizia. Dichiara una funzione async dentro l’effetto e chiamala.
cerca: useEffect async errore EffectCallback promise Promise<void> not assignable destructor tipo
livello: base
prova: compila
atteso: errore
vedi: react.effetto-async

Messaggio: `Argument of type '() => Promise<void>' is not assignable to parameter of type 'EffectCallback'`.

```tsx
import { useEffect } from 'react'

export default function Carica() {
  useEffect(async () => {
    await fetch('/api/contatti')
  }, [])
  return <p>Caricamento</p>
}
```

## Tipizzare una richiesta dati in useEffect {#hook-effetto-fetch}
sintassi: useEffect(() => { const c = new AbortController(); …; return () => c.abort() }, [])
cosa: Dichiari il tipo dei dati nello stato (`useState<Contatto[]>([])`) e converti la risposta con `as Contatto[]` o con un controllo. L’effetto restituisce la pulizia che annulla la richiesta.
cerca: useEffect fetch tipizzato AbortController json Contatto lista stato caricamento effetto pulizia
livello: base
prova: esegui
vedi: react.effetto-abort

`fetch` non controlla la forma della risposta: per dati esterni valida con una libreria come zod.

```tsx
import { useEffect, useState } from 'react'

type Contatto = { id: number; nome: string }

export default function Rubrica() {
  const [contatti, setContatti] = useState<Contatto[]>([])
  useEffect(() => {
    const annulla = new AbortController()
    fetch('/api/contatti', { signal: annulla.signal })
      .then((r) => r.json() as Promise<Contatto[]>)
      .then(setContatti)
    return () => annulla.abort()
  }, [])
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Misurare un elemento con useLayoutEffect {#hook-layout}
sintassi: useLayoutEffect(() => { ref.current?.getBoundingClientRect() }, [])
cosa: `useLayoutEffect` parte prima che il browser disegni: misuri l’elemento con un ref tipizzato e salvi la misura nello stato, senza lampeggi.
cerca: useLayoutEffect ref getBoundingClientRect misura elemento larghezza altezza tipo prima disegno
livello: medio
prova: esegui
vedi: react.effetto-layout

Usalo solo per misure: per tutto il resto usa `useEffect`.

```tsx
import { useLayoutEffect, useRef, useState } from 'react'

export default function Misura() {
  const riquadro = useRef<HTMLDivElement>(null)
  const [larghezza, setLarghezza] = useState(0)
  useLayoutEffect(() => {
    if (riquadro.current) setLarghezza(riquadro.current.getBoundingClientRect().width)
  }, [])
  return <div ref={riquadro}>Larghezza: {larghezza}px</div>
}
```

## Tipo del valore di useId {#hook-useid}
sintassi: const id: string = useId()
cosa: `useId` restituisce sempre una `string`: usala per collegare etichette e campi. Per più id derivati aggiungi un suffisso al valore.
cerca: useId id univoco stringa label htmlFor accessibilità tipo suffisso aria-describedby
livello: base
prova: esegui
vedi: react.hook-useid

L’id è un testo come `_r_0_` (nelle versioni vecchie conteneva i due punti): trattalo come valore opaco, non confrontarlo né costruirlo a mano.

```tsx
import { useId } from 'react'

export default function Campo() {
  const id = useId()
  return (
    <>
      <label htmlFor={id}>Nome</label>
      <input id={id} aria-describedby={`${id}-aiuto`} />
      <small id={`${id}-aiuto`}>Nome e cognome</small>
    </>
  )
}
```

## Tipizzare useTransition {#hook-transition}
sintassi: const [inAttesa, avvia] = useTransition()
cosa: `useTransition` restituisce un booleano e una funzione `avvia`: dentro vanno gli aggiornamenti di stato non urgenti. In React 19 la funzione può essere anche asincrona.
cerca: useTransition startTransition isPending inAttesa aggiornamento non urgente tipo tupla async
livello: medio
prova: esegui
vedi: react.transizione-lista

Il campo che l’utente sta scrivendo va aggiornato fuori dalla transizione.

```tsx
import { useState, useTransition } from 'react'

export default function Filtro() {
  const [testo, setTesto] = useState('')
  const [elenco, setElenco] = useState<string[]>([])
  const [inAttesa, avvia] = useTransition()
  const cambia = (valore: string) => {
    setTesto(valore)
    avvia(() => setElenco(valore ? [valore] : []))
  }
  return <input value={testo} onChange={(e) => cambia(e.target.value)} aria-busy={inAttesa} />
}
```

## Tipizzare useDeferredValue {#hook-deferred}
sintassi: const ritardato = useDeferredValue(valore)
cosa: `useDeferredValue<T>` restituisce lo stesso tipo `T` del valore che gli passi: un testo resta `string`, un elenco resta `Contatto[]`. Il valore ritardato segue quello vero con un po’ di ritardo.
cerca: useDeferredValue valore ritardato tipo T ricerca lista pesante differire rendering
livello: medio
prova: esegui
vedi: react.valore-differito

Confronta i due valori per mostrare un indicatore: `testo !== ritardato`.

```tsx
import { useDeferredValue, useState } from 'react'

export default function Ricerca() {
  const [testo, setTesto] = useState('')
  const ritardato = useDeferredValue(testo)
  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} />
      <p>{testo !== ritardato ? 'Cerco…' : `Risultati per ${ritardato}`}</p>
    </>
  )
}
```

## Leggere uno store esterno con i tipi {#hook-store-esterno}
sintassi: useSyncExternalStore(sottoscrivi, leggi, leggiServer)
cosa: Servono tre funzioni: `sottoscrivi` (restituisce la funzione per annullare), `leggi` (il valore corrente) e `leggiServer` (il valore per il disegno sul server). Il tipo si deduce da `leggi`.
cerca: useSyncExternalStore subscribe getSnapshot getServerSnapshot store esterno online navigator tipi
livello: avanzato
prova: esegui
vedi: react.hook-store-usa

`leggi` deve restituire lo stesso valore finché non cambia.

```tsx
import { useSyncExternalStore } from 'react'

const sottoscrivi = (cb: () => void) => {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}

export default function Rete() {
  const online = useSyncExternalStore(sottoscrivi, () => navigator.onLine, () => true)
  return <p>{online ? 'Online' : 'Offline'}</p>
}
```

## Un hook con un oggetto di opzioni {#hook-opzioni}
sintassi: function useContatore({ iniziale = 0, passo = 1 }: Opzioni = {})
cosa: Quando un hook ha più parametri facoltativi, passa un solo oggetto: i nomi rendono chiara la chiamata e puoi aggiungere opzioni senza rompere il codice esistente.
cerca: hook opzioni oggetto parametri facoltativi destrutturare default custom hook configurazione tipo
livello: base
prova: esegui
vedi: react.hook-estrai

Il valore predefinito `= {}` permette di chiamare l’hook senza argomenti.

```tsx
import { useState } from 'react'

type Opzioni = { iniziale?: number; passo?: number }

function useContatore({ iniziale = 0, passo = 1 }: Opzioni = {}) {
  const [n, setN] = useState(iniziale)
  return { n, avanza: () => setN((x) => x + passo) }
}

export default function Pagina() {
  const { n, avanza } = useContatore({ passo: 5 })
  return <button onClick={avanza}>{n}</button>
}
```

## Ricavare il tipo restituito da un hook {#hook-ritorno-tipo}
sintassi: type Contatore = ReturnType<typeof useContatore>
cosa: Per descrivere ciò che un hook restituisce senza riscrivere il tipo, usa `ReturnType<typeof hook>`. Serve per passare il risultato a un componente figlio.
cerca: ReturnType typeof hook tipo restituito props figlio risultato hook utility inferire
livello: medio
prova: esegui

Se il tipo è usato in più punti definiscilo con un’interfaccia dichiarata una volta sola.

```tsx
import { useState } from 'react'

function useContatore() {
  const [n, setN] = useState(0)
  return { n, avanza: () => setN(n + 1) }
}
type Contatore = ReturnType<typeof useContatore>

function Visore({ contatore }: { contatore: Contatore }) {
  return <button onClick={contatore.avanza}>{contatore.n}</button>
}

export default function App() {
  return <Visore contatore={useContatore()} />
}
```

## Un interruttore con tipo di ritorno esplicito {#hook-toggle}
sintassi: function useToggle(iniziale = false): [boolean, () => void]
cosa: Dichiarare il tipo di ritorno come tupla `[boolean, () => void]` evita che TypeScript deduca un array di union. Con `as const` ottieni lo stesso risultato.
cerca: useToggle tupla ritorno hook booleano interruttore alterna array as const
livello: base
prova: esegui
vedi: tsx.hook-coppia

Con la tupla puoi dare ai due valori i nomi che vuoi quando destrutturi.

```tsx
import { useState } from 'react'

function useToggle(iniziale = false): [boolean, () => void] {
  const [valore, setValore] = useState(iniziale)
  return [valore, () => setValore((v) => !v)]
}

export default function Dettagli() {
  const [aperto, alterna] = useToggle()
  return <button onClick={alterna}>{aperto ? 'Chiudi' : 'Apri'}</button>
}
```

## Ricordare il valore precedente: usePrevious {#hook-precedente-tipo}
sintassi: function usePrevious<T>(valore: T): T | undefined
cosa: Il valore precedente esiste solo dal secondo disegno: il tipo di ritorno è `T | undefined`. Un ref conserva il valore e un effetto lo aggiorna dopo il disegno.
cerca: usePrevious valore precedente generico ref undefined hook custom confronto tipo T
livello: medio
prova: esegui
vedi: react.hook-precedente

Il ref viene aggiornato dopo il disegno, per questo restituisce il valore di prima.

```tsx
import { useEffect, useRef, useState } from 'react'

function usePrevious<T>(valore: T): T | undefined {
  const ref = useRef<T | undefined>(undefined)
  useEffect(() => { ref.current = valore }, [valore])
  return ref.current
}

export default function Conta() {
  const [n, setN] = useState(0)
  const prima = usePrevious(n)
  return <button onClick={() => setN(n + 1)}>{prima ?? '-'} → {n}</button>
}
```

## Un valore ritardato con useDebounce {#hook-debounce-tipo}
sintassi: function useDebounce<T>(valore: T, ms: number): T
cosa: L’hook restituisce un valore dello stesso tipo che segue l’originale dopo una pausa. Il generico `T` fa funzionare lo stesso hook con testi, numeri e oggetti.
cerca: useDebounce generico T valore ritardato pausa digitazione ricerca timer hook custom tipo
livello: medio
prova: esegui
vedi: react.hook-debounce

Il timer viene azzerato a ogni cambio, con la funzione di pulizia dell’effetto.

```tsx
import { useEffect, useState } from 'react'

function useDebounce<T>(valore: T, ms: number): T {
  const [ritardato, setRitardato] = useState(valore)
  useEffect(() => {
    const timer = setTimeout(() => setRitardato(valore), ms)
    return () => clearTimeout(timer)
  }, [valore, ms])
  return ritardato
}
export default function Ricerca() {
  const [testo, setTesto] = useState('')
  const pronto = useDebounce(testo, 300)
  return <input value={testo} onChange={(e) => setTesto(e.target.value)} title={pronto} />
}
```

## Hook generico per eventi della finestra {#hook-event-listener}
sintassi: function useEvento<K extends keyof WindowEventMap>(nome: K, gestore: (e: WindowEventMap[K]) => void)
cosa: `WindowEventMap` collega ogni nome di evento al suo tipo: con un generico `K` l’hook deduce che `'keydown'` dà un `KeyboardEvent` e `'resize'` un `UIEvent`.
cerca: WindowEventMap keyof generico addEventListener hook useEventListener tipo evento finestra nome
livello: avanzato
prova: esegui
vedi: react.effetto-evento-finestra

Il gestore andrebbe tenuto in un ref per non riattaccare l’ascolto a ogni disegno.

```tsx
import { useEffect } from 'react'

function useEvento<K extends keyof WindowEventMap>(nome: K, gestore: (e: WindowEventMap[K]) => void) {
  useEffect(() => {
    window.addEventListener(nome, gestore)
    return () => window.removeEventListener(nome, gestore)
  }, [nome, gestore])
}

export default function Tasti() {
  useEvento('keydown', (e) => console.log(e.key))
  return <p>Premi un tasto</p>
}
```

## Un hook per una lista generica {#hook-lista-generica}
sintassi: function useLista<T>(iniziale: T[]) { … }
cosa: Un hook generico gestisce una lista di qualsiasi tipo: aggiunge, toglie e svuota senza modificare l’array, e il tipo `T` resta quello degli elementi iniziali.
cerca: useLista generico T hook array aggiungi rimuovi stato lista custom
livello: medio
prova: esegui
vedi: tsx.generico-hook

Passando `[]` TypeScript non deduce `T`: scrivi `useLista<Contatto>([])`.

```tsx
import { useState } from 'react'

function useLista<T>(iniziale: T[]) {
  const [voci, setVoci] = useState(iniziale)
  const aggiungi = (voce: T) => setVoci((v) => [...v, voce])
  const togli = (i: number) => setVoci((v) => v.filter((_, k) => k !== i))
  return { voci, aggiungi, togli }
}

export default function Nomi() {
  const { voci, aggiungi } = useLista<string>(['Anna'])
  return <button onClick={() => aggiungi('Marco')}>{voci.join(', ')}</button>
}
```
