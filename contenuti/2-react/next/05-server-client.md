---
argomento: server-client
titolo: Componenti server e client
intro: Dove gira il codice: Server Component, Client Component, direttive e confini.
---

## Server Component {#server-component}
sintassi: export default async function Pagina() { … }
cosa: In App Router ogni componente è un Server Component se non dichiari altro: gira solo sul server, può essere `async` e leggere dati direttamente.
cerca: rsc server component predefinito async dati database sicuro bundle
concetto: web.componente
livello: base

Non può usare `useState`, `useEffect` né gestori di eventi come `onClick`: per quelli serve un Client Component.

```tsx
// app/contatti/page.tsx
async function leggiContatti() {
  return [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]
}

export default async function Contatti() {
  const contatti = await leggiContatti()
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Client Component interattivo {#client-component}
sintassi: 'use client'
cosa: La direttiva in cima al file rende il componente interattivo: può usare stato, effetti ed eventi, e viene inviato anche al browser.
cerca: use client direttiva stato useState evento click interattivo hook
concetto: web.stato
livello: base

La direttiva va prima di ogni `import` e vale per l’intero file e per tutto quello che importa.

```tsx
// app/Contatore.tsx
'use client'

import { useState } from 'react'

export default function Contatore() {
  const [totale, setTotale] = useState(0)
  return <button onClick={() => setTotale(totale + 1)}>Chiamate: {totale}</button>
}
```

## Server Component dentro un Client Component {#children-server}
sintassi: { children }: { children: ReactNode }
cosa: Un Client Component che riceve `children` può mostrare Server Component: il server li disegna prima e il client li inserisce nel suo guscio.
cerca: children composizione annidare server dentro client accordion modale
livello: base

Importare un Server Component dentro un file `'use client'` lo trasformerebbe in client: passalo invece come `children`.

```tsx
// app/Riquadro.tsx
'use client'

import { useState, type ReactNode } from 'react'

export default function Riquadro({ children }: { children: ReactNode }) {
  const [aperto, setAperto] = useState(false)
  return (
    <div>
      <button onClick={() => setAperto(!aperto)}>{aperto ? 'Chiudi' : 'Apri'}</button>
      {aperto && children}
    </div>
  )
}
```

## Che cosa passare come proprietà {#props-serializzabili}
cosa: Dal server al client passano solo valori serializzabili: stringhe, numeri, booleani, `null`, `Date`, array, oggetti semplici, `Map`, `Set` e Promise.
cerca: serializzabili props funzioni classi errore serialize boundary passare dati
livello: base

Funzioni normali, istanze di classe e simboli non passano; fa eccezione una Server Action.

```ts
// app/tipi.ts
export type SchedaProps = {
  nome: string
  citta: string | null
  preferito: boolean
  nato: Date
  gruppi: string[]
  note: Map<string, string>
}
```

## Passare una Server Action a un Client Component {#azione-come-prop}
sintassi: salva: (formData: FormData) => Promise<void>
cosa: Una Server Action può viaggiare come proprietà: il Client Component la usa in `action` senza sapere che gira sul server.
cerca: server action prop client form passare funzione use server
livello: medio
vedi: next.azione-form

```tsx
// app/NuovoNome.tsx
'use client'

type Props = { salva: (formData: FormData) => Promise<void> }

export default function NuovoNome({ salva }: Props) {
  return (
    <form action={salva}>
      <input name='nome' />
      <button type='submit'>Salva</button>
    </form>
  )
}
```

## File di Server Action con use server {#use-server-file}
sintassi: 'use server'
cosa: In cima a un file, la direttiva rende `async` tutte le funzioni esportate chiamabili dal client come richieste al server.
cerca: use server direttiva server function azioni file esporta endpoint
livello: base

Ogni funzione esportata diventa un endpoint pubblico: controlla sempre i permessi dentro la funzione.

```ts
// app/azioni.ts
'use server'

export async function aggiungiContatto(formData: FormData) {
  const nome = String(formData.get('nome') ?? '')
  console.log('Nuovo contatto:', nome)
}
```

## Codice riservato al server con server-only {#server-only}
sintassi: import 'server-only'
cosa: Se un file con questa riga viene importato da un Client Component, la build fallisce: protegge chiavi segrete e accesso al database.
cerca: server-only protezione segreti import client errore build database
livello: medio

Serve il pacchetto `server-only` (`npm install server-only`). Il suo gemello `client-only` fa l’opposto.

```ts
// app/lib/segreti.ts
import 'server-only'

export function chiaveApi(): string {
  return process.env.CHIAVE_API ?? ''
}
```

## Condividere dati con un provider di contesto {#provider-contesto}
sintassi: createContext + Provider in un file 'use client'
cosa: I contesti di React richiedono un Client Component: crei il provider in un file client e lo usi nel layout, che resta un Server Component.
cerca: context provider tema condividere stato layout createContext
concetto: web.contesto
livello: medio

```tsx
// app/TemaProvider.tsx
'use client'

import { createContext, useState, type ReactNode } from 'react'

export const TemaContesto = createContext<'chiaro' | 'scuro'>('chiaro')

export default function TemaProvider({ children }: { children: ReactNode }) {
  const [tema] = useState<'chiaro' | 'scuro'>('chiaro')
  return <TemaContesto value={tema}>{children}</TemaContesto>
}
```

## Usare le API del browser {#solo-browser}
sintassi: useEffect(() => { window… }, [])
cosa: `window`, `document` e `localStorage` non esistono sul server: leggili dentro `useEffect`, che gira solo nel browser.
cerca: window is not defined localStorage browser ssr idratazione hydration mismatch useEffect
concetto: web.salva-locale
livello: medio

Leggere `window` durante il rendering causa un errore o una differenza tra HTML del server e del client.

```tsx
// app/Tema.tsx
'use client'

import { useEffect, useState } from 'react'

export default function Tema() {
  const [tema, setTema] = useState('chiaro')
  useEffect(() => setTema(localStorage.getItem('tema') ?? 'chiaro'), [])
  return <p>Tema: {tema}</p>
}
```

## Caricare un componente solo nel browser {#dynamic-no-ssr}
sintassi: dynamic(() => import('./Componente'), { ssr: false })
cosa: `next/dynamic` rimanda il caricamento di un componente pesante e, con `ssr: false`, lo esclude dal rendering sul server.
cerca: dynamic import lazy ssr false mappa grafico caricamento rinviato
concetto: web.carica-pigro
livello: avanzato
vedi: react.lazy-componente

L’opzione `ssr: false` è ammessa solo in un Client Component. Qui il componente è definito in linea per tenere l’esempio in un solo file.

```tsx
// app/Posizione.tsx
'use client'

import dynamic from 'next/dynamic'

const Mappa = dynamic(async () => function Mappa() { return <p>Mappa</p> }, {
  ssr: false,
  loading: () => <p>Carico la mappa…</p>,
})

export default function Posizione() {
  return <Mappa />
}
```

## Mandare una Promise al client con use {#use-promise}
sintassi: use(promessa)
cosa: Il server avvia la richiesta senza attenderla e passa la Promise al client, che la legge con `use` dentro un `Suspense`.
cerca: use hook promise streaming prop suspense dati client
livello: avanzato

Nella pagina scrivi `<Contatti nomi={leggiNomi()} />` senza `await`: la Promise viaggia come proprietà.

```tsx
// app/Contatti.tsx
'use client'

import { Suspense, use } from 'react'

function Elenco({ nomi }: { nomi: Promise<string[]> }) {
  return <ul>{use(nomi).map((n) => <li key={n}>{n}</li>)}</ul>
}

export default function Contatti({ nomi }: { nomi: Promise<string[]> }) {
  return <Suspense fallback={<p>Carico…</p>}><Elenco nomi={nomi} /></Suspense>
}
```
