---
argomento: ricette
titolo: Ricette pronte
intro: Componenti tipizzati completi: pulsante, elenco generico, tema con contesto, lista con reducer e modulo.
---

## Pulsante riusabile con varianti tipizzate {#ricetta-pulsante-tipi}
tipo: ricetta
cosa: Un pulsante che accetta tutte le props di `<button>`, più una variante limitata a tre valori e un formato grande.
cerca: bottone button componente varianti ComponentProps props tipi riusabile classi
livello: medio
prova: esegui
vedi: tsx.props-componentprops, tsx.props-unione, jsx.classi-unire

### 1. Partire dalle props del tag
cosa: `ComponentProps<'button'>` porta `type`, `disabled`, `onClick`, `children`; le tue props si aggiungono con `&`.

```tsx
type Props = ComponentProps<'button'> & {
  variante?: 'pieno' | 'leggero' | 'pericolo'
  grande?: boolean
}
```

### 2. Separare le props tue dal resto
cosa: Destruttura le props che usi, con i valori predefiniti, e raccogli il resto con `...resto`.

```tsx
function Pulsante({ variante = 'pieno', grande = false, className, ...resto }: Props) {
```

### 3. Costruire la classe e girare il resto al tag
cosa: Una lista di classi con `filter(Boolean)` scarta i valori falsi; `{...resto}` porta al tag tutto il resto, compreso `children`.

```tsx
const classi = ['pulsante', variante, grande && 'grande', className].filter(Boolean).join(' ')
return <button className={classi} {...resto} />
```

### Completo

```tsx
import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & {
  variante?: 'pieno' | 'leggero' | 'pericolo'
  grande?: boolean
}

function Pulsante({ variante = 'pieno', grande = false, className, ...resto }: Props) {
  const classi = ['pulsante', variante, grande && 'grande', className].filter(Boolean).join(' ')
  return <button className={classi} {...resto} />
}

export default function App() {
  return (
    <>
      <Pulsante>Salva</Pulsante>
      <Pulsante variante="pericolo" grande onClick={() => console.log('Elimino')}>
        Elimina
      </Pulsante>
      <Pulsante disabled type="submit">Invia</Pulsante>
    </>
  )
}
```

## Elenco generico con ricerca {#ricetta-elenco-generico}
tipo: ricetta
cosa: Un componente che mostra e filtra un elenco di qualsiasi tipo di dato: il tipo delle righe arriva dalle props e le funzioni lo ricevono già tipizzato.
cerca: elenco generico lista ricerca filtro generics T chiave mostra riusabile
livello: avanzato
prova: esegui
vedi: tsx.generico-elenco, tsx.generico-esplicito, react.ricetta-ricerca

### 1. Dichiarare le props con un parametro di tipo
cosa: `T` è il tipo di una riga; `chiave`, `testo` e `mostra` ricevono una riga e quindi ne conoscono i campi.

```tsx
type Props<T> = {
  righe: T[]
  chiave: (riga: T) => Key
  testo: (riga: T) => string
  mostra?: (riga: T) => ReactNode
}
```

### 2. Filtrare con la funzione testo
cosa: Il testo di ogni riga viene confrontato con la ricerca, senza badare alle maiuscole.

```tsx
const trovate = righe.filter((r) => testo(r).toLowerCase().includes(cerca.toLowerCase()))
```

### 3. Usare il componente senza indicare T
cosa: TypeScript deduce `T` da `righe`: in `chiave` e `testo` il parametro ha già i campi del contatto.

```tsx
<ElencoCercabile righe={contatti} chiave={(c) => c.id} testo={(c) => c.nome} />
```

### Completo

```tsx
import { useState, type Key, type ReactNode } from 'react'

type Props<T> = {
  righe: T[]
  chiave: (riga: T) => Key
  testo: (riga: T) => string
  mostra?: (riga: T) => ReactNode
}

function ElencoCercabile<T>({ righe, chiave, testo, mostra = testo }: Props<T>) {
  const [cerca, setCerca] = useState('')
  const trovate = righe.filter((r) => testo(r).toLowerCase().includes(cerca.toLowerCase()))
  return (
    <>
      <input value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="Cerca" />
      <ul>{trovate.map((r) => <li key={chiave(r)}>{mostra(r)}</li>)}</ul>
      {trovate.length === 0 && <p>Nessun risultato.</p>}
    </>
  )
}

type Contatto = { id: number; nome: string; citta: string }

const contatti: Contatto[] = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', citta: 'Milano' },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino' },
]

export default function App() {
  return (
    <ElencoCercabile
      righe={contatti}
      chiave={(c) => c.id}
      testo={(c) => c.nome}
      mostra={(c) => `${c.nome} (${c.citta})`}
    />
  )
}
```

## Tema chiaro e scuro con un contesto tipizzato {#ricetta-tema-tipi}
tipo: ricetta
cosa: Un contesto per il tema, con provider, hook che controlla la presenza del provider e un componente che lo legge.
cerca: tema contesto createContext useContext provider hook tipi chiaro scuro null
livello: medio
prova: esegui
vedi: tsx.contesto-null, tsx.contesto-hook, tsx.contesto-provider, react.ricetta-tema-contesto

### 1. Descrivere il valore del contesto
cosa: Il contesto porta il tema corrente e una funzione per alternarlo; l’iniziale è `null`, perché fuori dal provider non c’è un valore sensato.

```tsx
type NomeTema = 'chiaro' | 'scuro'
type ContestoTema = { tema: NomeTema; alterna: () => void }
const Tema = createContext<ContestoTema | null>(null)
```

### 2. Scrivere un hook che controlla il provider
cosa: Se il contesto è `null` l’hook lancia un errore chiaro; altrimenti restituisce il valore senza `null`.

```tsx
function useTema() {
  const valore = useContext(Tema)
  if (!valore) throw new Error('useTema va usato dentro <TemaProvider>')
  return valore
}
```

### 3. Scrivere il provider con lo stato
cosa: Il provider tiene lo stato e lo mette nel contesto; in React 19 il contesto stesso fa da provider.

```tsx
return <Tema value={{ tema, alterna }}>{children}</Tema>
```

### Completo

```tsx
import { createContext, useContext, useState, type ReactNode } from 'react'

type NomeTema = 'chiaro' | 'scuro'
type ContestoTema = { tema: NomeTema; alterna: () => void }

const Tema = createContext<ContestoTema | null>(null)

function useTema() {
  const valore = useContext(Tema)
  if (!valore) throw new Error('useTema va usato dentro <TemaProvider>')
  return valore
}

function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<NomeTema>('chiaro')
  const alterna = () => setTema((t) => (t === 'chiaro' ? 'scuro' : 'chiaro'))
  return <Tema value={{ tema, alterna }}>{children}</Tema>
}

function Interruttore() {
  const { tema, alterna } = useTema()
  return <button onClick={alterna}>Tema {tema}: cambia</button>
}

export default function App() {
  return (
    <TemaProvider>
      <Interruttore />
    </TemaProvider>
  )
}
```

## Lista di cose da fare con useReducer {#ricetta-cose-reducer}
tipo: ricetta
cosa: Una lista in cui aggiungi, spunti ed elimini voci: lo stato è gestito da un reducer con azioni tipizzate.
cerca: todo lista cose da fare reducer useReducer azioni aggiungi elimina spunta
livello: avanzato
prova: esegui
vedi: tsx.reducer-azioni, tsx.reducer-esaustivo, react.ricetta-elenco-crud

### 1. Descrivere dati e azioni
cosa: Il tipo `Azione` elenca ogni cosa che può accadere, con i dati che servono a ciascuna.

```tsx
type Cosa = { id: number; testo: string; fatta: boolean }
type Azione =
  | { tipo: 'aggiungi'; testo: string }
  | { tipo: 'alterna'; id: number }
  | { tipo: 'elimina'; id: number }
```

### 2. Scrivere il reducer
cosa: Una funzione pura: riceve lo stato e l’azione e restituisce un nuovo elenco, senza modificare quello vecchio.

```tsx
case 'alterna':
  return cose.map((c) => (c.id === azione.id ? { ...c, fatta: !c.fatta } : c))
```

### 3. Mandare le azioni dal componente
cosa: `invia` accetta solo azioni valide: un tipo scritto male o un campo mancante sono errori.

```tsx
<button onClick={() => invia({ tipo: 'elimina', id: c.id })}>Elimina</button>
```

### Completo

```tsx
import { useReducer, useState, type FormEvent } from 'react'

type Cosa = { id: number; testo: string; fatta: boolean }
type Azione =
  | { tipo: 'aggiungi'; testo: string }
  | { tipo: 'alterna'; id: number }
  | { tipo: 'elimina'; id: number }

function riduci(cose: Cosa[], azione: Azione): Cosa[] {
  switch (azione.tipo) {
    case 'aggiungi': {
      const id = cose.reduce((massimo, c) => Math.max(massimo, c.id), 0) + 1
      return [...cose, { id, testo: azione.testo, fatta: false }]
    }
    case 'alterna':
      return cose.map((c) => (c.id === azione.id ? { ...c, fatta: !c.fatta } : c))
    case 'elimina':
      return cose.filter((c) => c.id !== azione.id)
  }
}

export default function Cose() {
  const [cose, invia] = useReducer(riduci, [{ id: 1, testo: 'Chiamare Anna', fatta: false }])
  const [testo, setTesto] = useState('')

  function aggiungi(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (testo.trim()) invia({ tipo: 'aggiungi', testo: testo.trim() })
    setTesto('')
  }

  return (
    <>
      <form onSubmit={aggiungi}>
        <input value={testo} onChange={(e) => setTesto(e.target.value)} placeholder="Nuova cosa" />
        <button>Aggiungi</button>
      </form>
      <ul>
        {cose.map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={c.fatta} onChange={() => invia({ tipo: 'alterna', id: c.id })} />
              {c.fatta ? <s>{c.testo}</s> : c.testo}
            </label>
            <button onClick={() => invia({ tipo: 'elimina', id: c.id })}>Elimina</button>
          </li>
        ))}
      </ul>
    </>
  )
}
```

## Modulo contatto con stato tipizzato {#ricetta-modulo-tipi}
tipo: ricetta
cosa: Un modulo con testo, email, menu e casella: un solo oggetto di stato tipizzato, un solo gestore per tutti i campi e un invio con controllo.
cerca: modulo form controllato stato oggetto ChangeEvent select checkbox submit tipi campi
livello: medio
prova: esegui
vedi: tsx.evento-piu-campi, tsx.evento-submit, react.ricetta-form-contatto

### 1. Descrivere i campi
cosa: Il tipo dei campi dice quali chiavi esistono e quali valori ammettono; `gruppo` accetta solo tre testi.

```tsx
type Campi = {
  nome: string
  email: string
  gruppo: 'Famiglia' | 'Amici' | 'Lavoro'
  preferito: boolean
}
```

### 2. Un solo gestore per tutti i campi
cosa: `name` dice quale chiave cambiare; per la casella si legge `checked`, per gli altri `value`. `instanceof` restringe il tipo di `e.target`.

```tsx
const { name, value } = e.target
const nuovo = e.target instanceof HTMLInputElement && e.target.type === 'checkbox' ? e.target.checked : value
setCampi({ ...campi, [name]: nuovo })
```

### 3. Controllare e inviare
cosa: All’invio fermi il comportamento predefinito, controlli il nome e mostri un riepilogo.

```tsx
if (!campi.nome.trim()) return setErrore('Scrivi il nome.')
```

### Completo

```tsx
import { useState, type ChangeEvent, type FormEvent } from 'react'

type Campi = {
  nome: string
  email: string
  gruppo: 'Famiglia' | 'Amici' | 'Lavoro'
  preferito: boolean
}

const vuoto: Campi = { nome: '', email: '', gruppo: 'Amici', preferito: false }

export default function ModuloContatto() {
  const [campi, setCampi] = useState<Campi>(vuoto)
  const [errore, setErrore] = useState('')
  const [inviato, setInviato] = useState<Campi | null>(null)

  function cambia(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    const nuovo = e.target instanceof HTMLInputElement && e.target.type === 'checkbox' ? e.target.checked : value
    setCampi({ ...campi, [name]: nuovo })
  }

  function invia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!campi.nome.trim()) return setErrore('Scrivi il nome.')
    setErrore('')
    setInviato(campi)
    setCampi(vuoto)
  }

  return (
    <form onSubmit={invia}>
      <input name="nome" value={campi.nome} onChange={cambia} placeholder="Nome" />
      <input name="email" type="email" value={campi.email} onChange={cambia} placeholder="Email" />
      <select name="gruppo" value={campi.gruppo} onChange={cambia}>
        <option>Famiglia</option>
        <option>Amici</option>
        <option>Lavoro</option>
      </select>
      <label>
        <input name="preferito" type="checkbox" checked={campi.preferito} onChange={cambia} />
        Preferito
      </label>
      <button>Salva</button>
      {errore && <p role="alert">{errore}</p>}
      {inviato && <p role="status">Salvato: {inviato.nome} ({inviato.gruppo})</p>}
    </form>
  )
}
```
