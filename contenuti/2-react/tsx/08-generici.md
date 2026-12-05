---
argomento: generici
titolo: Componenti e hook generici
intro: Componenti e hook che funzionano con qualsiasi tipo di dato: parametri di tipo, vincoli, hook personali e tag polimorfici.
---

## Un elenco che funziona con qualsiasi dato {#generico-elenco}
sintassi: function Elenco<T>({ righe }: Props<T>)
cosa: Un parametro di tipo `T` lega il tipo delle righe a quello delle funzioni che le usano: dentro `mostra` e `chiave` il parametro ha il tipo giusto, dedotto dai dati.
cerca: generico componente generics T elenco lista riusabile inferenza tipo righe mostra chiave
concetto: interfaccia.generico-funzione
livello: avanzato
prova: esegui

Non devi scrivere `<Elenco<Persona> …>`: TypeScript deduce `T` da `righe`.

```tsx
import type { Key, ReactNode } from 'react'

type Props<T> = { righe: T[]; chiave: (r: T) => Key; mostra: (r: T) => ReactNode }

function Elenco<T>({ righe, chiave, mostra }: Props<T>) {
  return <ul>{righe.map((r) => <li key={chiave(r)}>{mostra(r)}</li>)}</ul>
}

export default function App() {
  const persone = [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]
  return <Elenco righe={persone} chiave={(p) => p.id} mostra={(p) => p.nome} />
}
```

## Limitare un generico con extends {#generico-vincolo}
sintassi: function Righe<T extends { id: number }>
cosa: Con `extends` il componente accetta solo dati che hanno certi campi (qui `id`), e può leggerli senza controlli; i campi in più restano disponibili al chiamante.
cerca: extends vincolo generico constraint id campo obbligatorio T extends oggetto minimo
concetto: interfaccia.vincolo
livello: avanzato
prova: esegui

Senza il vincolo `d.id` sarebbe un errore: `T` potrebbe essere qualsiasi cosa.

```tsx
type ConId = { id: number }

function Righe<T extends ConId>({ dati }: { dati: T[] }) {
  return <ul>{dati.map((d) => <li key={d.id}>{d.id}</li>)}</ul>
}

export default function App() {
  return <Righe dati={[{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]} />
}
```

## Un menu che vale per qualsiasi insieme di testi {#generico-select}
sintassi: function Scelta<T extends string>({ opzioni, valore, alCambio })
cosa: Con `T extends string` le opzioni definiscono il tipo: se passi `['chiaro', 'scuro']`, `alCambio` riceve `'chiaro' | 'scuro'` e non un `string` generico.
cerca: generico select scelta opzioni unione stringhe T extends string alCambio readonly
livello: avanzato
prova: esegui

`readonly T[]` permette di passare anche array dichiarati `as const`.

```tsx
import { useState } from 'react'

type Props<T extends string> = { opzioni: readonly T[]; valore: T; alCambio: (v: T) => void }

function Scelta<T extends string>({ opzioni, valore, alCambio }: Props<T>) {
  return <>{opzioni.map((o) => <button key={o} aria-pressed={o === valore} onClick={() => alCambio(o)}>{o}</button>)}</>
}

export default function App() {
  const [tema, setTema] = useState<'chiaro' | 'scuro'>('chiaro')
  return <><Scelta opzioni={['chiaro', 'scuro']} valore={tema} alCambio={setTema} /><p>{tema}</p></>
}
```

## Indicare il tipo generico nel JSX {#generico-esplicito}
sintassi: <Elenco<Contatto> righe={[]} />
cosa: Quando TypeScript non può dedurre `T` (un array vuoto, per esempio), scrivi il tipo tra le parentesi angolari dopo il nome del componente.
cerca: generico esplicito jsx type arguments Elenco<T> array vuoto inferenza non riesce deduzione
livello: avanzato
prova: esegui

La sintassi `<Componente<Tipo> />` funziona solo nei file `.tsx`.

```tsx
type Contatto = { nome: string }

function Elenco<T>({ righe, mostra }: { righe: T[]; mostra: (r: T) => string }) {
  return <ul>{righe.map((r, i) => <li key={i}>{mostra(r)}</li>)}</ul>
}

export default function App() {
  return <Elenco<Contatto> righe={[]} mostra={(c) => c.nome} />
}
```

## Funzione generica a freccia in un file tsx {#generico-virgola}
sintassi: const primo = <T,>(elenco: T[]) => elenco[0]
cosa: In un file `.tsx` `<T>(x) => …` viene letto come un tag JSX. Scrivi `<T,>` con la virgola, `<T extends unknown>`, oppure usa una funzione dichiarata con `function`.
cerca: arrow function generica tsx virgola JSX element no corresponding closing tag
livello: medio
prova: esegui

Nei file `.ts` la virgola non serve.

```tsx
const primo = <T,>(elenco: T[]) => elenco[0]

function ultimo<T>(elenco: T[]) {
  return elenco[elenco.length - 1]
}

export default function App() {
  return <p>{primo(['Anna', 'Marco'])} e {ultimo(['Anna', 'Marco'])}</p>
}
```

## Un hook che salva qualsiasi tipo di dato {#generico-hook}
sintassi: function useStatoSalvato<T>(chiave: string, iniziale: T)
cosa: Un hook generico conserva lo stesso tipo da quando legge a quando scrive: il valore salvato nel browser è un `T`, anche se `JSON.parse` restituisce `any`.
cerca: hook generico localStorage useState salvato persistente tipo T JSON parse custom hook
concetto: web.salva-locale
livello: avanzato
prova: compila
vedi: react.ricetta-memoria-locale

Un `as T` non verifica il contenuto: se il formato cambia, convalida i dati letti.

```tsx
import { useEffect, useState } from 'react'

export function useStatoSalvato<T>(chiave: string, iniziale: T) {
  const [valore, setValore] = useState<T>(() => {
    const salvato = localStorage.getItem(chiave)
    return salvato === null ? iniziale : (JSON.parse(salvato) as T)
  })
  useEffect(() => {
    localStorage.setItem(chiave, JSON.stringify(valore))
  }, [chiave, valore])
  return [valore, setValore] as const
}
```

## Restituire una coppia con as const {#hook-coppia}
sintassi: return [acceso, cambia] as const
cosa: Senza `as const` TypeScript deduce un array di tipo misto e perde l’ordine. Con `as const` ottieni una tupla: il primo elemento è il valore e il secondo la funzione.
cerca: as const tupla array hook restituire coppia ordine tipi destrutturare useState simile
concetto: variabile.tupla
livello: medio
prova: esegui

Se i valori restituiti sono più di due, un oggetto con nomi è più chiaro.

```tsx
import { useState } from 'react'

function useInterruttore(iniziale = false) {
  const [acceso, setAcceso] = useState(iniziale)
  const cambia = () => setAcceso((a) => !a)
  return [acceso, cambia] as const
}

export default function App() {
  const [acceso, cambia] = useInterruttore()
  return <button onClick={cambia}>{acceso ? 'Acceso' : 'Spento'}</button>
}
```

## Un hook per caricare dati con stati chiari {#hook-dati}
sintassi: useDati<T>(indirizzo): Richiesta<T>
cosa: L’hook restituisce un’unione di casi (attesa, errore, pronta): chi lo usa, dopo il controllo di `stato`, trova `dati` del tipo `T` che ha indicato.
cerca: hook fetch dati generico unione discriminata richiesta attesa errore pronta useDati caricamento
concetto: web.richiesta-dati
livello: avanzato
prova: compila
vedi: react.effetto-abort

Manca l’annullamento della richiesta: aggiungi un `AbortController` come nella voce collegata.

```tsx
import { useEffect, useState } from 'react'

type Richiesta<T> = { stato: 'attesa' } | { stato: 'errore'; messaggio: string } | { stato: 'pronta'; dati: T }

export function useDati<T>(indirizzo: string) {
  const [r, setR] = useState<Richiesta<T>>({ stato: 'attesa' })
  useEffect(() => {
    fetch(indirizzo)
      .then((risposta) => risposta.json() as Promise<T>)
      .then((dati) => setR({ stato: 'pronta', dati }))
      .catch((e: Error) => setR({ stato: 'errore', messaggio: e.message }))
  }, [indirizzo])
  return r
}
```

## Un componente che può diventare un altro tag {#polimorfico}
sintassi: Props<E extends ElementType> = { come?: E } & ComponentProps<E>
cosa: Un generico su `ElementType` fa sì che le props cambino secondo il tag scelto: con `come="a"` l’editor accetta `href`, con il tag predefinito `p` no.
cerca: polimorfico as ElementType ComponentProps generico tag dinamico come componente flessibile
livello: avanzato
prova: esegui
vedi: jsx.prop-come

È uno dei tipi più delicati di React: prova a restare su casi semplici.

```tsx
import type { ComponentProps, ElementType } from 'react'

type Props<E extends ElementType> = { come?: E } & Omit<ComponentProps<E>, 'come'>

function Testo<E extends ElementType = 'p'>({ come, ...resto }: Props<E>) {
  const Tag: ElementType = come ?? 'p'
  return <Tag {...resto} />
}

export default function App() {
  return <><Testo>Paragrafo</Testo><Testo come="a" href="/contatti">Collegamento</Testo></>
}
```
