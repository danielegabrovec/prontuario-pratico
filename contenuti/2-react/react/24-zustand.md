---
argomento: zustand
titolo: Stato globale con Zustand
intro: Store, selettori, azioni, persistenza, immer e uso fuori da React con Zustand 5.
---

## Creare uno store con Zustand {#zustand-crea}
sintassi: const useStore = create((set, get) => ({ … }))
cosa: `create` restituisce un hook: lo store contiene dati e azioni, `set` li aggiorna e ogni componente che li legge si ridisegna da solo. Niente provider.
cerca: zustand create store stato globale hook set get alternativa redux context
livello: base
prova: esegui
concetto: web.stato-globale

Installa con `npm install zustand`.

```jsx
import { create } from 'zustand'

const useConteggio = create((set) => ({
  n: 0,
  incrementa: () => set((stato) => ({ n: stato.n + 1 })),
}))

export default function Contatore() {
  const n = useConteggio((stato) => stato.n)
  const incrementa = useConteggio((stato) => stato.incrementa)
  return <button onClick={incrementa}>Clic: {n}</button>
}
```

## Leggere solo una parte dello store {#zustand-selettore}
sintassi: useStore((stato) => stato.campo)
cosa: Il selettore sceglie il pezzo che ti serve: il componente si ridisegna solo quando quel pezzo cambia, non a ogni modifica dello store.
cerca: zustand selettore selector useStore ridisegno ottimizzazione campo singolo performance
livello: base
prova: esegui
vedi: react.zustand-shallow

Chiamare `useStore()` senza selettore legge tutto lo store e ridisegna a ogni modifica.

```jsx
import { create } from 'zustand'

const useRubrica = create(() => ({ nome: 'Anna Bianchi', gruppo: 'Famiglia', preferiti: 3 }))

export default function Titolo() {
  const nome = useRubrica((stato) => stato.nome)
  return <h1>{nome}</h1>
}
```

## Selezionare più valori con useShallow {#zustand-shallow}
sintassi: useStore(useShallow((stato) => ({ a: stato.a, b: stato.b })))
cosa: Un selettore che crea un oggetto nuovo a ogni chiamata fa ridisegnare sempre. `useShallow` confronta i campi uno a uno e ridisegna solo se uno cambia.
cerca: useShallow shallow selettore oggetto array più campi zustand react/shallow confronto superficiale
livello: base
prova: esegui

```jsx
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

const useProfilo = create(() => ({ nome: 'Anna', eta: 30, citta: 'Roma' }))

export default function Scheda() {
  const { nome, eta } = useProfilo(useShallow((s) => ({ nome: s.nome, eta: s.eta })))
  return <p>{nome}, {eta} anni</p>
}
```

## Ricavare un elenco filtrato dallo store {#zustand-derivati}
sintassi: useStore(useShallow((stato) => stato.elenco.filter(…)))
cosa: In Zustand 5 un selettore che restituisce un array nuovo a ogni lettura provoca un ciclo infinito di disegni; avvolgilo con `useShallow` oppure filtra nel componente.
cerca: zustand 5 ciclo infinito maximum update depth selettore array filter getSnapshot
livello: medio
prova: esegui

```jsx
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

const useRubrica = create(() => ({
  contatti: [{ id: 1, nome: 'Anna', preferito: true }, { id: 2, nome: 'Marco', preferito: false }],
}))

export default function Preferiti() {
  const preferiti = useRubrica(useShallow((s) => s.contatti.filter((c) => c.preferito)))
  return <ul>{preferiti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Usare lo store fuori da React {#zustand-fuori-react}
sintassi: useStore.getState()  ·  useStore.setState(…)
cosa: Lo store è un oggetto normale: `getState` legge, `setState` scrive, `subscribe` ascolta. Puoi usarlo in funzioni, timer e test senza componenti.
cerca: zustand getState setState fuori react funzione utility test store vanilla
livello: base
prova: esegui

```js
import { create } from 'zustand'

const useConteggio = create((set) => ({
  n: 0,
  incrementa: () => set((s) => ({ n: s.n + 1 })),
}))

useConteggio.getState().incrementa()
useConteggio.setState({ n: 10 })
console.log(useConteggio.getState().n)
```

```uscita
10
```

## Reagire ai cambiamenti con subscribe {#zustand-subscribe}
sintassi: const annulla = useStore.subscribe((stato, prima) => …)
cosa: `subscribe` chiama la tua funzione a ogni modifica con il nuovo stato e il precedente, e restituisce la funzione per smettere di ascoltare.
cerca: zustand subscribe ascoltare cambiamenti listener annulla unsubscribe stato precedente
livello: medio
prova: esegui

```js
import { create } from 'zustand'

const useConteggio = create((set) => ({ n: 0, su: () => set((s) => ({ n: s.n + 1 })) }))

const annulla = useConteggio.subscribe((stato, prima) => console.log(`${prima.n} → ${stato.n}`))
useConteggio.getState().su()
annulla()
useConteggio.getState().su()
```

```uscita
0 → 1
```

## Ascoltare un solo campo con subscribeWithSelector {#zustand-sub-selettore}
sintassi: create(subscribeWithSelector(…))  ·  subscribe(selettore, ascoltatore)
cosa: Il middleware `subscribeWithSelector` permette di passare a `subscribe` un selettore: l’ascoltatore parte solo quando quel valore cambia.
cerca: subscribeWithSelector middleware subscribe selettore campo ascoltare zustand middleware
livello: avanzato
prova: esegui

```js
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

const usa = create(subscribeWithSelector((set) => ({
  nome: 'Anna', eta: 30, cresci: () => set((s) => ({ eta: s.eta + 1 })),
})))

usa.subscribe((s) => s.nome, (nome) => console.log('nome:', nome))
usa.getState().cresci()
usa.setState({ nome: 'Marco' })
```

```uscita
nome: Marco
```

## Leggere lo stato dentro un’azione con get {#zustand-get}
sintassi: create((set, get) => ({ azione: () => get().campo }))
cosa: Il secondo argomento, `get`, restituisce lo stato corrente: serve quando un’azione deve decidere in base ai dati senza usare la forma funzionale di `set`.
cerca: zustand get stato corrente azione condizione leggere store dentro funzione
livello: base
prova: esegui

```js
import { create } from 'zustand'

const useCarrello = create((set, get) => ({
  articoli: [],
  aggiungi: (nome) => {
    if (get().articoli.includes(nome)) return
    set({ articoli: [...get().articoli, nome] })
  },
}))

useCarrello.getState().aggiungi('penna')
useCarrello.getState().aggiungi('penna')
console.log(useCarrello.getState().articoli)
```

```uscita
[ 'penna' ]
```

## Azioni asincrone nello store {#zustand-async}
sintassi: carica: async () => { const dati = await …; set({ dati }) }
cosa: Un’azione può essere `async`: aspetta il dato e poi chiama `set`. Non servono thunk o middleware speciali.
cerca: zustand async azione asincrona fetch carica dati await set loading store
livello: base
prova: esegui

```js
import { create } from 'zustand'

const useRubrica = create((set) => ({
  contatti: [],
  carica: async () => {
    const dati = await Promise.resolve(['Anna Bianchi', 'Marco Conti'])
    set({ contatti: dati })
  },
}))

await useRubrica.getState().carica()
console.log(useRubrica.getState().contatti)
```

```uscita
[ 'Anna Bianchi', 'Marco Conti' ]
```

## Dividere lo store in slice {#zustand-slice}
sintassi: create((...a) => ({ ...creaA(...a), ...creaB(...a) }))
cosa: Ogni argomento dello store ha una funzione che crea una sua parte, o slice: le unisci con lo spread passando gli stessi argomenti `set`, `get` e `api`.
cerca: zustand slice slices dividere store grande moduli combinare spread organizzazione
livello: medio
prova: esegui

```js
import { create } from 'zustand'

const creaGruppi = (set) => ({
  gruppi: ['Famiglia'],
  aggiungiGruppo: (nome) => set((s) => ({ gruppi: [...s.gruppi, nome] })),
})
const creaTema = (set) => ({ tema: 'chiaro', scuro: () => set({ tema: 'scuro' }) })

const useApp = create((...a) => ({ ...creaGruppi(...a), ...creaTema(...a) }))
useApp.getState().aggiungiGruppo('Amici')
useApp.getState().scuro()
console.log(useApp.getState().gruppi, useApp.getState().tema)
```

```uscita
[ 'Famiglia', 'Amici' ] scuro
```

## Aggiornare lo store con immer {#zustand-immer}
sintassi: create(immer((set) => ({ … })))
cosa: Il middleware `immer` permette di scrivere gli aggiornamenti come modifiche dirette dentro `set`: Immer produce lo stato nuovo senza toccare il vecchio.
cerca: zustand immer middleware mutare stato annidato produce draft aggiornamento oggetto annidato
livello: medio
prova: esegui
vedi: react.reducer-immer

```js
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

const useRubrica = create(immer((set) => ({
  contatti: [{ id: 1, nome: 'Anna', preferito: false }],
  preferito: (id) => set((stato) => {
    stato.contatti.find((c) => c.id === id).preferito = true
  }),
})))

useRubrica.getState().preferito(1)
console.log(useRubrica.getState().contatti)
```

```uscita
[ { id: 1, nome: 'Anna', preferito: true } ]
```

## Salvare lo store nel browser con persist {#zustand-persist}
sintassi: create(persist((set) => ({ … }), { name: 'chiave' }))
cosa: Il middleware `persist` salva lo stato in `localStorage` a ogni modifica e lo ricarica all’avvio: il tema scelto resta anche dopo aver chiuso la pagina.
cerca: zustand persist localStorage salvare stato browser middleware tema preferenze ricarica
livello: medio
prova: compila
concetto: web.salva-locale

Le funzioni non vengono salvate, solo i dati.

```jsx
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useTema = create(persist(
  (set) => ({
    tema: 'chiaro',
    cambia: () => set((s) => ({ tema: s.tema === 'chiaro' ? 'scuro' : 'chiaro' })),
  }),
  { name: 'tema-rubrica' },
))
```

## Scegliere dove salvare con createJSONStorage {#zustand-persist-storage}
sintassi: { name, storage: createJSONStorage(() => sessionStorage) }
cosa: `createJSONStorage` indica un archivio diverso da `localStorage`: `sessionStorage`, un archivio asincrono o, nei test, uno finto in memoria.
cerca: zustand persist storage createJSONStorage sessionStorage archivio memoria test asyncstorage
livello: avanzato
prova: esegui

```js
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const memoria = new Map()
const archivio = {
  getItem: (chiave) => memoria.get(chiave) ?? null,
  setItem: (chiave, valore) => memoria.set(chiave, valore),
  removeItem: (chiave) => memoria.delete(chiave),
}
const useTema = create(persist(
  (set) => ({ tema: 'chiaro', scuro: () => set({ tema: 'scuro' }) }),
  { name: 'tema', storage: createJSONStorage(() => archivio) },
))
useTema.getState().scuro()
console.log(memoria.get('tema'))
```

```uscita
{"state":{"tema":"scuro"},"version":0}
```

## Salvare solo alcuni campi con partialize {#zustand-partialize}
sintassi: persist(…, { partialize: (stato) => ({ campo: stato.campo }) })
cosa: `partialize` sceglie quali campi finiscono nell’archivio: i dati temporanei, come un testo di ricerca, restano fuori.
cerca: zustand persist partialize campi parziali escludere non salvare filtro whitelist
livello: medio
prova: esegui

```js
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const memoria = new Map()
const archivio = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v), removeItem: (k) => memoria.delete(k) }

const useVista = create(persist(
  () => ({ tema: 'chiaro', ricerca: '' }),
  { name: 'vista', storage: createJSONStorage(() => archivio), partialize: (s) => ({ tema: s.tema }) },
))
useVista.setState({ tema: 'scuro', ricerca: 'Anna' })
console.log(memoria.get('vista'))
```

```uscita
{"state":{"tema":"scuro"},"version":0}
```

## Aggiornare il formato dei dati salvati con migrate {#zustand-persist-migra}
sintassi: persist(…, { version: 1, migrate: (vecchio, versione) => nuovo })
cosa: Se cambi la forma dello stato, alza `version` e scrivi `migrate`: Zustand la chiama sui dati salvati con una versione più vecchia, così gli utenti non perdono nulla.
cerca: zustand persist version migrate migrazione dati salvati versione formato vecchio localStorage
livello: avanzato
prova: esegui

```js
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const memoria = new Map([['utente', '{"state":{"nome":"Anna Bianchi"},"version":0}']])
const archivio = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v), removeItem: () => {} }

const useUtente = create(persist(() => ({ nome: '', cognome: '' }), {
  name: 'utente', version: 1, storage: createJSONStorage(() => archivio),
  migrate: (vecchio) => { const [nome, cognome] = vecchio.nome.split(' '); return { nome, cognome } },
}))
console.log(useUtente.getState())
```

```uscita
{ nome: 'Anna', cognome: 'Bianchi' }
```

## Sapere quando lo store salvato è stato caricato {#zustand-hydration}
sintassi: useStore.persist.hasHydrated()  ·  onFinishHydration(fn)
cosa: Con un archivio asincrono lo stato salvato arriva dopo il primo disegno. `hasHydrated` e `onFinishHydration` dicono quando i dati veri sono pronti, per evitare uno sfarfallio.
cerca: zustand persist hasHydrated onFinishHydration rehydrate idratazione asincrono flash caricamento
livello: avanzato
prova: esegui

```js
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const memoria = new Map([['tema', '{"state":{"tema":"scuro"},"version":0}']])
const archivio = { getItem: (k) => memoria.get(k) ?? null, setItem: () => {}, removeItem: () => {} }

const useTema = create(persist(() => ({ tema: 'chiaro' }), {
  name: 'tema', storage: createJSONStorage(() => archivio),
}))
console.log(useTema.persist.hasHydrated(), useTema.getState().tema)
```

```uscita
true scuro
```

## Riportare lo store allo stato iniziale {#zustand-reset}
sintassi: useStore.setState(useStore.getInitialState(), true)
cosa: `getInitialState` restituisce lo stato di partenza; con il secondo argomento `true` `setState` sostituisce tutto invece di unire: così fai un reset completo.
cerca: zustand reset getInitialState setState replace stato iniziale azzerare store logout
livello: medio
prova: esegui

```js
import { create } from 'zustand'

const useSessione = create(() => ({ utente: null, carrello: [] }))

useSessione.setState({ utente: 'anna', carrello: ['penna'] })
useSessione.setState(useSessione.getInitialState(), true)
console.log(useSessione.getState())
```

```uscita
{ utente: null, carrello: [] }
```

## Collegare lo store a Redux DevTools {#zustand-devtools}
sintassi: create(devtools((set) => ({ … }), { name: 'Rubrica' }))
cosa: Il middleware `devtools` invia ogni modifica all’estensione Redux DevTools del browser: vedi le azioni, lo stato e puoi tornare indietro nel tempo.
cerca: zustand devtools redux devtools estensione debug middleware time travel azioni nome
livello: medio
prova: compila

Dai un nome alle azioni passando un terzo argomento a `set`: `set(nuovo, false, 'aggiungi')`.

```jsx
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export const useRubrica = create(devtools((set) => ({
  contatti: [],
  aggiungi: (nome) => set((s) => ({ contatti: [...s.contatti, nome] }), false, 'aggiungi'),
}), { name: 'Rubrica' }))
```

## Uno store per ogni istanza con createStore {#zustand-contesto}
sintassi: createStore(…)  ·  useStore(store, selettore)
cosa: Con `createStore` crei uno store senza hook e lo passi con un contesto: ogni parte della pagina ha il suo, utile per test, SSR o più istanze dello stesso widget.
cerca: zustand createStore useStore contesto provider più istanze ssr vanilla store per componente
livello: avanzato
prova: esegui

```jsx
import { createContext, useContext, useState } from 'react'
import { createStore, useStore } from 'zustand'
const creaStore = () => createStore(() => ({ n: 0 }))
const Contesto = createContext(creaStore())

function Contatore() {
  const store = useContext(Contesto)
  const n = useStore(store, (s) => s.n)
  return <button onClick={() => store.setState({ n: n + 1 })}>{n}</button>
}
export default function App() {
  const [store] = useState(creaStore)
  return <Contesto value={store}><Contatore /></Contesto>
}
```
