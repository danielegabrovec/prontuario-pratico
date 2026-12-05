---
argomento: stato
titolo: Tipi dello stato
intro: Tipizzare useState: tipo dedotto, valori che mancano, array, unioni, oggetti e passare il setter a un figlio.
---

## Lasciare dedurre il tipo di useState {#stato-inferito}
sintassi: const [n, setN] = useState(0)
cosa: Con un valore iniziale semplice TypeScript deduce il tipo: `useState(0)` è un `number`, `useState('Anna')` una `string`. Non serve scriverlo.
cerca: useState inferito tipo dedotto number string valore iniziale generico automatico
concetto: web.stato
livello: base
prova: esegui
vedi: react.stato-crea

Il tipo si fissa alla prima riga: `setN('uno')` sarebbe un errore.

```tsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  const [nome] = useState('Anna')
  return <button onClick={() => setN(n + 1)}>{nome}: {n}</button>
}
```

## Stato che all’inizio non c’è: tipo e null {#stato-null}
sintassi: useState<Contatto | null>(null)
cosa: Se il dato arriva dopo, dichiara il tipo come unione con `null`: TypeScript ti obbliga a controllare `null` prima di leggere i campi.
cerca: useState null unione generico dato che arriva dopo oggetto assente non caricato
livello: base
prova: esegui

Senza il generico il tipo sarebbe solo `null` e nessun oggetto sarebbe accettato.

```tsx
import { useState } from 'react'

type Contatto = { id: number; nome: string }

export default function Scheda() {
  const [contatto, setContatto] = useState<Contatto | null>(null)
  if (!contatto) return <button onClick={() => setContatto({ id: 1, nome: 'Anna' })}>Carica</button>
  return <p>{contatto.nome}</p>
}
```

## Stato con un array: il tipo degli elementi {#stato-array-vuoto}
sintassi: useState<string[]>([])
cosa: Un array vuoto non dice che cosa conterrà: scrivi il tipo degli elementi nel generico, altrimenti non potrai aggiungere niente.
cerca: useState array vuoto never string[] generico elenco tipo elementi errore push
livello: base
prova: esegui
vedi: react.stato-array-aggiungi

Senza il generico l’array è `never[]` e `[...nomi, 'Anna']` dà errore.

```tsx
import { useState } from 'react'

export default function Nomi() {
  const [nomi, setNomi] = useState<string[]>([])
  return (
    <button onClick={() => setNomi([...nomi, 'Anna'])}>
      {nomi.length} nomi
    </button>
  )
}
```

## Stato con un insieme di valori ammessi {#stato-unione}
sintassi: useState<Tema>('chiaro')
cosa: Con un’unione di testi letterali lo stato accetta solo quei valori: `setTema('rosso')` è un errore. Dai un nome all’unione con `type`.
cerca: useState unione stringhe letterali tema stato valori ammessi union type alias enum
livello: base
prova: esegui

Senza il generico `useState('chiaro')` avrebbe tipo `string`, più largo del dovuto.

```tsx
import { useState } from 'react'

type Tema = 'chiaro' | 'scuro'

export default function Preferenze() {
  const [tema, setTema] = useState<Tema>('chiaro')
  return <button onClick={() => setTema(tema === 'chiaro' ? 'scuro' : 'chiaro')}>{tema}</button>
}
```

## Stato senza valore iniziale {#stato-undefined}
sintassi: useState<string>()
cosa: Senza argomento il valore iniziale è `undefined` e il tipo diventa `string | undefined`: utile per una scelta ancora da fare.
cerca: useState undefined senza valore iniziale optional generico scelta non fatta tipo unione
livello: base
prova: esegui

Con `?? 'Nessuno'` dai un testo di riserva al disegno.

```tsx
import { useState } from 'react'

export default function Scelta() {
  const [scelto, setScelto] = useState<string>()
  return (
    <>
      <button onClick={() => setScelto('Anna')}>Scegli Anna</button>
      <p>{scelto ?? 'Nessuno'}</p>
    </>
  )
}
```

## Aggiornare dal valore precedente {#stato-funzione}
sintassi: setN((prima) => prima + 1)
cosa: Il parametro della funzione di aggiornamento ha già il tipo dello stato: non devi annotarlo. Il risultato deve avere lo stesso tipo.
cerca: setState funzione aggiornamento prima precedente updater tipo SetStateAction callback
livello: base
prova: esegui
vedi: react.stato-funzionale

La funzione deve restituire un valore: con le graffe serve un `return`.

```tsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return (
    <>
      <button onClick={() => setN((prima) => prima + 1)}>+1</button>
      <p>{n}</p>
    </>
  )
}
```

## Stato con un oggetto e aggiornamenti parziali {#stato-oggetto-tipo}
sintassi: Partial<Contatto>   setContatto({ ...contatto, ...modifiche })
cosa: Descrivi l’oggetto con un `type`; per aggiornarne solo alcuni campi accetta `Partial<Contatto>` e uniscilo all’oggetto corrente con lo spread.
cerca: Partial oggetto stato spread aggiornare campi parziali modifiche tipo contatto immutabile
livello: medio
prova: esegui
vedi: react.stato-oggetto

`Partial` rende facoltativi tutti i campi: nell’esempio si può passare anche `{}`.

```tsx
import { useState } from 'react'

type Contatto = { nome: string; citta: string }

export default function Scheda() {
  const [contatto, setContatto] = useState<Contatto>({ nome: 'Anna', citta: 'Roma' })
  const aggiorna = (modifiche: Partial<Contatto>) => setContatto({ ...contatto, ...modifiche })
  return (
    <button onClick={() => aggiorna({ citta: 'Milano' })}>
      {contatto.nome}, {contatto.citta}
    </button>
  )
}
```

## Stato come unione di casi {#stato-discriminato}
sintassi: { stato: 'attesa' } | { stato: 'errore'; messaggio: string } | …
cosa: Descrivi i casi (attesa, errore, pronta) come unione con un campo `stato` che li distingue: dopo il controllo TypeScript sa quali campi esistono.
cerca: unione discriminata stato richiesta attesa errore pronta discriminated union caricamento narrowing
livello: medio
prova: esegui
vedi: tsx.hook-dati

È più sicuro di tre variabili separate (`caricamento`, `errore`, `dati`), che possono contraddirsi.

```tsx
import { useState } from 'react'

type Richiesta =
  | { stato: 'attesa' }
  | { stato: 'errore'; messaggio: string }
  | { stato: 'pronta'; dati: string[] }

export default function Elenco() {
  const [r] = useState<Richiesta>({ stato: 'attesa' })
  if (r.stato === 'attesa') return <p>Carico…</p>
  if (r.stato === 'errore') return <p>{r.messaggio}</p>
  return <ul>{r.dati.map((d) => <li key={d}>{d}</li>)}</ul>
}
```

## Tenere un Set o una Map nello stato {#stato-lazy}
sintassi: useState<Set<number>>(() => new Set())
cosa: Per un valore costruito con `new`, passa una funzione: viene eseguita una volta sola. Con `Set` e `Map` copia sempre prima di cambiare, come per gli array.
cerca: useState Set Map insieme funzione iniziale pigra lazy initializer copia immutabile selezione
concetto: insieme.crea
livello: avanzato
prova: esegui
vedi: react.stato-set-map

`Set.add` modifica l’insieme esistente: React non se ne accorgerebbe.

```tsx
import { useState } from 'react'

export default function Selezione() {
  const [scelti, setScelti] = useState<Set<number>>(() => new Set())
  function alterna(id: number) {
    const dopo = new Set(scelti)
    if (dopo.has(id)) dopo.delete(id)
    else dopo.add(id)
    setScelti(dopo)
  }
  return <button onClick={() => alterna(1)}>Scelti: {scelti.size}</button>
}
```

## Passare il setter a un componente figlio {#stato-setter-prop}
sintassi: Dispatch<SetStateAction<string>>
cosa: Il tipo del setter di `useState<string>` è `Dispatch<SetStateAction<string>>`. Per un figlio che deve solo scrivere un valore è più semplice `(valore: string) => void`.
cerca: Dispatch SetStateAction setter prop figlio tipo funzione stato passare setNome
livello: medio
prova: esegui
vedi: react.stato-solleva

Il tipo semplice accetta anche il setter, e non obbliga il figlio a conoscere la forma della funzione di aggiornamento.

```tsx
import { useState, type Dispatch, type SetStateAction } from 'react'

type Props = { valore: string; cambia: Dispatch<SetStateAction<string>> }

function Campo({ valore, cambia }: Props) {
  return <input value={valore} onChange={(e) => cambia(e.target.value)} />
}

export default function App() {
  const [nome, setNome] = useState('Anna')
  return <Campo valore={nome} cambia={setNome} />
}
```

## Errore: valore di tipo sbagliato nello stato {#stato-errore-tipo}
sintassi: setEta('31')   con   useState(30)
cosa: Lo stato ha il tipo del valore iniziale: scrivere un testo dove c’era un numero è un errore di compilazione, non un bug trovato a runtime.
cerca: errore setState argument string not assignable SetStateAction number tipo stato sbagliato
livello: base
prova: compila
atteso: errore

Messaggio: `Argument of type 'string' is not assignable to parameter of type 'SetStateAction<number>'`.

```tsx
import { useState } from 'react'

export default function Eta() {
  const [eta, setEta] = useState(30)
  return <button onClick={() => setEta('31')}>{eta}</button>
}
```
