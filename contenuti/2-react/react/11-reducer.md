---
argomento: reducer
titolo: Reducer
intro: useReducer per raccogliere tutte le modifiche dello stato in una funzione sola, pura e facile da provare.
---

## Gestire lo stato con useReducer {#reducer-base}
sintassi: const [stato, invia] = useReducer(riduci, iniziale)
cosa: `useReducer` restituisce lo stato e `invia`: chiami `invia(azione)` e React calcola lo stato nuovo con la funzione `riduci`.
cerca: useReducer dispatch azione reducer stato contatore hook
concetto: web.reducer
livello: base
prova: esegui
vedi: react.reducer-funzione, react.reducer-quando

Il nome `dispatch` che trovi in molti testi è soltanto il nome tradizionale di `invia`.

```jsx
import { useReducer } from 'react'

const riduci = (conto, azione) => (azione.tipo === 'piu' ? conto + 1 : conto - 1)

export default function Contatore() {
  const [conto, invia] = useReducer(riduci, 0)
  return (
    <p>
      <button onClick={() => invia({ tipo: 'meno' })}>-</button> {conto}{' '}
      <button onClick={() => invia({ tipo: 'piu' })}>+</button>
    </p>
  )
}
```

## Scrivere un reducer come funzione pura {#reducer-funzione}
sintassi: function riduci(stato, azione) { return nuovoStato }
cosa: Un reducer riceve lo stato attuale e un’azione e restituisce lo stato nuovo, senza altri effetti: con gli stessi argomenti dà sempre lo stesso risultato.
cerca: reducer funzione pura pure function stato azione riduci
livello: base
prova: esegui
vedi: react.reducer-immutabile

Puoi provarlo anche fuori da React, come una funzione qualsiasi.

```jsx
function riduci(conto, azione) {
  if (azione.tipo === 'aggiungi') return conto + azione.quanto
  if (azione.tipo === 'azzera') return 0
  return conto
}

console.log(riduci(5, { tipo: 'aggiungi', quanto: 3 }))
console.log(riduci(8, { tipo: 'azzera' }))
console.log(riduci(8, { tipo: 'altro' }))
```

```uscita
8
0
8
```

## Distinguere le azioni con uno switch {#reducer-switch}
sintassi: switch (azione.tipo) { case 'a': … default: throw … }
cosa: Con più azioni conviene uno `switch` sul campo `tipo`; il ramo `default` lancia un errore, così un tipo scritto male non passa inosservato.
cerca: switch case default azione sconosciuta throw errore tipo
livello: base
prova: esegui

```jsx
function riduci(stato, azione) {
  switch (azione.tipo) {
    case 'aggiungi':
      return [...stato, azione.nome]
    case 'svuota':
      return []
    default:
      throw new Error(`Azione sconosciuta: ${azione.tipo}`)
  }
}

console.log(riduci(['Anna'], { tipo: 'aggiungi', nome: 'Marco' }))
try { riduci([], { tipo: 'boh' }) } catch (e) { console.log(e.message) }
```

```uscita
[ 'Anna', 'Marco' ]
Azione sconosciuta: boh
```

## Passare dati dentro l’azione {#reducer-payload}
sintassi: invia({ tipo: 'aggiungi', nome })
cosa: L’azione è un oggetto: oltre a `tipo` porta i dati che servono al reducer per calcolare lo stato nuovo.
cerca: payload dati azione oggetto invia argomenti parametri
livello: base
prova: esegui

L’azione descrive che cosa è successo («aggiungi Anna»), non come cambiare lo stato.

```jsx
import { useReducer, useState } from 'react'

const riduci = (nomi, azione) => (azione.tipo === 'aggiungi' ? [...nomi, azione.nome] : nomi)

export default function Elenco() {
  const [nomi, invia] = useReducer(riduci, ['Anna Bianchi'])
  const [testo, setTesto] = useState('')
  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} />
      <button onClick={() => invia({ tipo: 'aggiungi', nome: testo })}>Aggiungi</button>
      <ul>{nomi.map((n) => <li key={n}>{n}</li>)}</ul>
    </>
  )
}
```

## Non modificare lo stato nel reducer {#reducer-immutabile}
sintassi: return [...stato, nuovo]  ·  return { ...stato, campo: valore }
cosa: Il reducer deve restituire una copia nuova: se modifichi l’oggetto o l’array che ricevi, React non si accorge del cambiamento.
cerca: immutabilità mutazione push copia spread oggetto array stato
livello: base
prova: esegui
vedi: react.stato-mutazione-no

In sviluppo `StrictMode` chiama il reducer due volte: una mutazione produce risultati sbagliati subito.

```jsx
function riduci(stato, azione) {
  // Sbagliato: stato.push(azione.nome) cambia la lista di prima
  return [...stato, azione.nome]
}

const prima = ['Anna']
const dopo = riduci(prima, { nome: 'Marco' })
console.log(prima, dopo, prima === dopo)
```

```uscita
[ 'Anna' ] [ 'Anna', 'Marco' ] false
```

## Aggiornare un campo di un oggetto {#reducer-oggetto}
sintassi: return { ...stato, [azione.campo]: azione.valore }
cosa: Per un modulo con più campi serve un’azione sola: copia lo stato e sostituisci il campo indicato dal nome.
cerca: oggetto campo computed property nome dinamico modulo form spread
livello: medio
prova: esegui
vedi: react.form-un-solo-stato

```jsx
import { useReducer } from 'react'

const riduci = (stato, { campo, valore }) => ({ ...stato, [campo]: valore })

export default function Scheda() {
  const [dati, cambia] = useReducer(riduci, { nome: 'Anna', email: 'anna@example.com' })
  const alCambio = (e) => cambia({ campo: e.target.name, valore: e.target.value })
  return (
    <form>
      <input name="nome" value={dati.nome} onChange={alCambio} />
      <input name="email" value={dati.email} onChange={alCambio} />
    </form>
  )
}
```

## Calcolare lo stato iniziale di useReducer {#reducer-iniziale-pigro}
sintassi: useReducer(riduci, argomento, funzioneIniziale)
cosa: Con il terzo argomento React chiama `funzioneIniziale(argomento)` solo al primo disegno: utile se lo stato di partenza costa calcolarlo.
cerca: lazy init inizializzazione pigra init funzione stato iniziale terzo argomento
livello: medio
prova: esegui
vedi: react.stato-iniziale-pigro

```jsx
import { useReducer } from 'react'

function crea(quanti) {
  return Array.from({ length: quanti }, (_, i) => `Contatto ${i + 1}`)
}
const riduci = (lista, azione) => (azione.tipo === 'svuota' ? [] : lista)

export default function Lista() {
  const [lista, invia] = useReducer(riduci, 3, crea)
  return <button onClick={() => invia({ tipo: 'svuota' })}>{lista.length} contatti</button>
}
```

## Tornare allo stato iniziale {#reducer-reset}
sintassi: if (azione.tipo === 'azzera') return iniziale
cosa: Un’azione `azzera` che restituisce lo stato di partenza riporta il modulo o la scheda a com’era all’inizio, in un solo punto.
cerca: reset azzera ripristina stato iniziale pulire modulo svuota
livello: medio
prova: esegui

```jsx
const iniziale = { nome: '', gruppo: 'Amici' }

function riduci(stato, azione) {
  if (azione.tipo === 'azzera') return iniziale
  return { ...stato, [azione.campo]: azione.valore }
}

const modificato = riduci(iniziale, { campo: 'nome', valore: 'Anna' })
console.log(modificato)
console.log(riduci(modificato, { tipo: 'azzera' }))
```

```uscita
{ nome: 'Anna', gruppo: 'Amici' }
{ nome: '', gruppo: 'Amici' }
```

## Creare le azioni con funzioni dedicate {#reducer-creatori}
sintassi: const aggiungi = (nome) => ({ tipo: 'aggiungi', nome })
cosa: Una piccola funzione per ogni azione evita errori di battitura nel `tipo` e dà un solo posto dove cambiare la forma dell’azione.
cerca: action creator creatore azioni costanti tipo azione funzione
livello: medio
prova: esegui

```jsx
const TIPI = { aggiungi: 'aggiungi', elimina: 'elimina' }

const aggiungi = (nome) => ({ tipo: TIPI.aggiungi, nome })
const elimina = (id) => ({ tipo: TIPI.elimina, id })

console.log(aggiungi('Anna'))
console.log(elimina(3))
```

```uscita
{ tipo: 'aggiungi', nome: 'Anna' }
{ tipo: 'elimina', id: 3 }
```

## Condividere stato e invia con il contesto {#reducer-contesto}
sintassi: <StatoContesto value={stato}><InviaContesto value={invia}>
cosa: Metti stato e `invia` in due contesti separati dentro un componente provider: chi legge solo `invia` non si ridisegna quando lo stato cambia.
cerca: context provider useReducer dispatch contesto globale stato condiviso
livello: medio
vedi: react.reducer-contesto-usa, react.contesto-separato

Il provider riceve `children` e si mette in alto nell’albero, vicino a `App`.

```jsx
import { createContext, useReducer } from 'react'

export const StatoContesto = createContext([])
export const InviaContesto = createContext(null)
const riduci = (lista, azione) => (azione.tipo === 'aggiungi' ? [...lista, azione.nome] : lista)

export function RubricaProvider({ children }) {
  const [lista, invia] = useReducer(riduci, [])
  return (
    <StatoContesto value={lista}>
      <InviaContesto value={invia}>{children}</InviaContesto>
    </StatoContesto>
  )
}
```

## Usare stato e invia dai componenti figli {#reducer-contesto-usa}
sintassi: const invia = use(InviaContesto)
cosa: I figli leggono lo stato o `invia` con `use` (o `useContext`) senza che nessuna prop attraversi i livelli intermedi.
cerca: use useContext leggere invia stato figlio prop drilling provider
livello: medio
prova: esegui
vedi: react.reducer-contesto

```jsx prepara
import { createContext, useReducer } from 'react'

const StatoContesto = createContext([])
const InviaContesto = createContext(null)
const riduci = (lista, azione) => (azione.tipo === 'aggiungi' ? [...lista, azione.nome] : lista)

function RubricaProvider({ children }) {
  const [lista, invia] = useReducer(riduci, [])
  return (
    <StatoContesto value={lista}>
      <InviaContesto value={invia}>{children}</InviaContesto>
    </StatoContesto>
  )
}
```

```jsx
import { use } from 'react'

function Conteggio() {
  const lista = use(StatoContesto)
  return <p>{lista.length} contatti</p>
}
function Nuovo() {
  const invia = use(InviaContesto)
  return <button onClick={() => invia({ tipo: 'aggiungi', nome: 'Anna' })}>Aggiungi</button>
}

export default function App() {
  return <RubricaProvider><Conteggio /><Nuovo /></RubricaProvider>
}
```

## Usare invia fra le dipendenze di un effetto {#reducer-invia-stabile}
sintassi: useEffect(() => { … }, [invia])
cosa: La funzione `invia` ha sempre la stessa identità: puoi metterla fra le dipendenze di un effetto senza farlo ripartire a ogni disegno.
cerca: dispatch stabile identità dipendenze effetto useEffect exhaustive-deps timer
livello: avanzato
prova: esegui

```jsx
import { useEffect, useReducer } from 'react'

const riduci = (n) => n + 1

export default function Tic() {
  const [n, invia] = useReducer(riduci, 0)
  useEffect(() => {
    const id = setInterval(invia, 1000)
    return () => clearInterval(id)
  }, [invia])
  return <p>Tic {n}</p>
}
```

## Quando scegliere useReducer invece di useState {#reducer-quando}
sintassi: useReducer(riduci, iniziale)
cosa: Scegli `useReducer` quando più valori cambiano insieme (caricamento, dati, errore) e vuoi tutte le transizioni in un solo punto.
cerca: useState o useReducer scelta stato complesso transizioni macchina a stati caricamento
livello: medio
prova: esegui
vedi: react.reducer-base

Per un valore semplice, un booleano o un testo, `useState` resta più leggero.

```jsx
function riduci(stato, azione) {
  switch (azione.tipo) {
    case 'inizio': return { caricamento: true, dati: null, errore: null }
    case 'fine': return { caricamento: false, dati: azione.dati, errore: null }
    case 'errore': return { caricamento: false, dati: null, errore: azione.errore }
    default: return stato
  }
}

let stato = { caricamento: false, dati: null, errore: null }
stato = riduci(stato, { tipo: 'inizio' })
console.log(stato.caricamento)
stato = riduci(stato, { tipo: 'fine', dati: ['Anna'] })
console.log(stato)
```

```uscita
true
{ caricamento: false, dati: [ 'Anna' ], errore: null }
```

## Scrivere i reducer con immer {#reducer-immer}
sintassi: const [stato, invia] = useImmerReducer(riduci, iniziale)
cosa: Con la libreria `use-immer` il reducer può «modificare» una bozza dello stato; immer produce la copia nuova al posto tuo.
cerca: immer use-immer useImmerReducer bozza draft mutare annidato libreria
livello: avanzato

Serve solo con stati molto annidati: senza la libreria il codice resta uguale, ma con le copie scritte a mano. Installa con `npm install immer use-immer`.

```jsx
import { useImmerReducer } from 'use-immer'

function riduci(bozza, azione) {
  if (azione.tipo === 'saluta') bozza.contatti[azione.indice].salutato = true
}

export default function Rubrica() {
  const [stato, invia] = useImmerReducer(riduci, { contatti: [{ nome: 'Anna', salutato: false }] })
  return <button onClick={() => invia({ tipo: 'saluta', indice: 0 })}>{String(stato.contatti[0].salutato)}</button>
}
```
