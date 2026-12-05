---
argomento: contesto
titolo: Tipi del contesto
intro: Tipizzare createContext e useContext: valore nullo, hook con controllo, valore predefinito e provider con stato.
---

## Un contesto che può mancare: tipo e null {#contesto-null}
sintassi: createContext<Dati | null>(null)
cosa: Se non c’è un valore ragionevole di partenza, dichiara il tipo come unione con `null` e passa `null`: chi legge il contesto è costretto a gestire il caso «fuori dal provider».
cerca: createContext null generico useContext provider mancante tipo unione valore iniziale
concetto: web.contesto
livello: base
prova: esegui
vedi: react.contesto-crea

In React 19 il contesto stesso si usa come provider: `<Contatti value={…}>`.

```tsx
import { createContext, useContext } from 'react'

type Dati = { nomi: string[] }
const Contatti = createContext<Dati | null>(null)

function Quanti() {
  const dati = useContext(Contatti)
  return <p>Contatti: {dati ? dati.nomi.length : 0}</p>
}

export default function App() {
  return <Contatti value={{ nomi: ['Anna', 'Marco'] }}><Quanti /></Contatti>
}
```

## Un hook che controlla il contesto {#contesto-hook}
sintassi: if (!dati) throw new Error('…')
cosa: Un piccolo hook legge il contesto, lancia un errore chiaro se manca il provider e restituisce il tipo senza `null`: chi lo usa non deve ricontrollare.
cerca: hook personale useContext throw errore provider mancante narrowing null tipo restituito
livello: medio
prova: esegui
vedi: react.contesto-hook

Il restringimento funziona perché dopo il `throw` TypeScript sa che `dati` non è `null`.

```tsx
import { createContext, useContext } from 'react'

const Contatti = createContext<{ nomi: string[] } | null>(null)

function useContatti() {
  const dati = useContext(Contatti)
  if (!dati) throw new Error('useContatti va usato dentro <Contatti>')
  return dati
}

const Quanti = () => <p>Contatti: {useContatti().nomi.length}</p>

export default function App() {
  return <Contatti value={{ nomi: ['Anna', 'Marco'] }}><Quanti /></Contatti>
}
```

## Un contesto con un valore predefinito {#contesto-predefinito}
sintassi: createContext<Tema>('chiaro')
cosa: Se esiste un valore sensato anche senza provider, passalo come predefinito: il tipo non include `null` e nessuno deve controllare.
cerca: createContext valore predefinito default senza provider tema tipo stringa letterale unione
livello: base
prova: esegui
vedi: react.contesto-predefinito

Il valore predefinito si usa solo quando non c’è nessun provider sopra.

```tsx
import { createContext, useContext } from 'react'

type Tema = 'chiaro' | 'scuro'
const TemaContesto = createContext<Tema>('chiaro')

function Etichetta() {
  return <p>Tema {useContext(TemaContesto)}</p>
}

export default function App() {
  return <TemaContesto value="scuro"><Etichetta /></TemaContesto>
}
```

## Un provider con stato e funzione {#contesto-provider}
sintassi: function TemaProvider({ children }: { children: ReactNode })
cosa: Il provider è un componente che tiene lo stato e lo mette nel contesto insieme alla funzione per cambiarlo; il tipo del valore descrive entrambi.
cerca: provider componente stato contesto tema children ReactNode cambia funzione valore tipo
livello: medio
prova: esegui
vedi: react.contesto-stato

Per non ridisegnare tutti i lettori a ogni cambio, stabilizza `value` con `useMemo`.

```tsx
import { createContext, useContext, useState, type ReactNode } from 'react'

type Tema = { nome: string; cambia: () => void }
const TemaContesto = createContext<Tema | null>(null)

function TemaProvider({ children }: { children: ReactNode }) {
  const [nome, setNome] = useState('chiaro')
  const cambia = () => setNome(nome === 'chiaro' ? 'scuro' : 'chiaro')
  return <TemaContesto value={{ nome, cambia }}>{children}</TemaContesto>
}

export default function Pulsante() {
  const tema = useContext(TemaContesto)
  return <button onClick={tema?.cambia}>{tema?.nome}</button>
}
```

## Errore: il valore del provider è incompleto {#contesto-valore-errore}
sintassi: <Contesto value={{ nome }}>   (manca cambia)
cosa: Il tipo del contesto vale anche per `value`: se manca un campo o ne passi uno di tipo sbagliato, TypeScript segnala l’errore sul provider.
cerca: errore value provider contesto proprietà mancante TS2741 tipo non rispettato createContext
livello: base
prova: compila
atteso: errore

Messaggio: `Property 'cambia' is missing in type '{ nome: string; }' but required in type 'Tema'`.

```tsx
import { createContext, type ReactNode } from 'react'

type Tema = { nome: string; cambia: () => void }
const TemaContesto = createContext<Tema | null>(null)

export function TemaProvider({ children }: { children: ReactNode }) {
  return <TemaContesto value={{ nome: 'chiaro' }}>{children}</TemaContesto>
}
```
