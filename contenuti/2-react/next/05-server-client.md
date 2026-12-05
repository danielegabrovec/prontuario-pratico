---
argomento: server-client
titolo: Componenti server e client
intro: Dove gira il codice: Server Component, Client Component, direttive e confini.
---

## Scrivere un Server Component {#server-component}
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

## Rendere interattivo un componente con use client {#client-component}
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

## Usare un Server Component dentro un client {#children-server}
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

## Sapere quali proprietà passare al client {#props-serializzabili}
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

## Dichiarare azioni in un file use server {#use-server-file}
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

## Proteggere il codice del server con server-only {#server-only}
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

## Errore: serve use client {#errore-use-client}
sintassi: 'use client' in cima al file
cosa: Un Server Component non può usare `useState`, `useEffect` né gestori come `onClick`: aggiungi `'use client'` al file oppure sposta la parte interattiva in un componente client.
cerca: useState only works in client component hooks onClick event handlers errore
livello: base
vedi: next.client-component

Il messaggio dice «You’re importing a component that needs useState. It only works in a Client Component». La direttiva va alla prima riga, prima degli `import`.

```tsx
// app/Contatore.tsx
'use client'

import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>Click: {n}</button>
}
```

## Tenere use client il più in basso possibile {#client-in-basso}
sintassi: pagina server + piccolo componente client
cosa: La direttiva rende client tutto ciò che il file importa: isola solo il pulsante interattivo e lascia la pagina sul server, così nel browser arriva meno JavaScript.
cerca: use client boundary confine bundle piccolo javascript isolare componente interattivo prestazioni
livello: base

Se `'use client'` stesse nella pagina, anche i dati e le librerie usate dalla pagina finirebbero nel pacchetto del browser.

```tsx prepara
// file: Preferito.tsx
'use client'

import { useState } from 'react'

export default function Preferito() {
  const [attivo, setAttivo] = useState(false)
  return <button onClick={() => setAttivo(!attivo)}>{attivo ? '★' : '☆'}</button>
}
```

```tsx
// app/contatti/page.tsx
import Preferito from './Preferito'

export default async function Contatti() {
  const nomi = ['Anna Bianchi', 'Marco Conti']
  return <ul>{nomi.map((n) => <li key={n}>{n} <Preferito /></li>)}</ul>
}
```

## Passare un Server Component come proprietà {#server-come-prop}
sintassi: <Client titolo={<ServerComp />} contenuto={…} />
cosa: Un Client Component può ricevere più parti già disegnate dal server come proprietà `ReactNode`: il contenuto resta sul server e il client decide solo quando mostrarlo.
cerca: slot props jsx reactnode accordion composizione server dentro client children più parti
livello: medio
vedi: next.children-server

Funziona perché il server disegna `contenuto` prima di passarlo: il client riceve il risultato, non il codice.

```tsx
// app/Pannello.tsx
'use client'

import { useState, type ReactNode } from 'react'

export default function Pannello({ titolo, contenuto }: { titolo: ReactNode; contenuto: ReactNode }) {
  const [aperto, setAperto] = useState(false)
  return (
    <section>
      <button onClick={() => setAperto(!aperto)}>{titolo}</button>
      {aperto && contenuto}
    </section>
  )
}
```

## Scrivere un componente per server e client {#componente-condiviso}
cosa: Senza `'use client'` un componente si comporta da Server Component se lo importa un server, e da client se lo importa un Client Component: un solo file per entrambi i casi.
cerca: componente condiviso shared isomorfo senza direttiva importato client server presentazionale
livello: base

Finché non usa hook, stato o API del browser va bene ovunque. Appena ne serve uno, aggiungi la direttiva.

```tsx
// app/Etichetta.tsx
export default function Etichetta({ testo }: { testo: string }) {
  return <span className='etichetta'>{testo}</span>
}
```

## Usare una libreria che richiede il client {#wrapper-terze-parti}
sintassi: file 'use client' che riesporta il componente
cosa: Una libreria con hook o stato che non dichiara `'use client'` non funziona nei Server Component: avvolgila in un tuo file client e usa quello.
cerca: libreria terze parti third party wrapper createContext only works client component
livello: medio
vedi: react.errori-libreria

Una sola riga di wrapper evita di marcare come client i file che la usano.

```tsx
// app/Protezione.tsx
'use client'

import type { ReactNode } from 'react'
import { ErrorBoundary } from 'react-error-boundary'

export default function Protezione({ children }: { children: ReactNode }) {
  return <ErrorBoundary fallback={<p>Qualcosa non ha funzionato.</p>}>{children}</ErrorBoundary>
}
```

## Importare codice solo per il browser {#client-only}
sintassi: import 'client-only'
cosa: L’import fa fallire la build se il modulo viene importato da un Server Component: protegge il codice che usa `window` o `localStorage`.
cerca: client-only pacchetto protezione modulo browser window localStorage errore build
livello: medio
vedi: next.server-only

È il gemello di `server-only`: serve il pacchetto `client-only`, installato con npm.

```ts
// app/lib/tema.ts
import 'client-only'

export function leggiTema(): string {
  return localStorage.getItem('tema') ?? 'chiaro'
}
```

## Leggere dati nel client con SWR {#swr-client}
sintassi: const { data, error, isLoading } = useSWR(chiave, funzione)
cosa: Per dati che cambiano nel browser (polling, rivalidazione al ritorno sulla scheda) un Client Component può usare SWR invece di `fetch` nel server.
cerca: swr useSWR fetch client polling rivalidazione cache dati browser tanstack
livello: medio
vedi: react.dati-swr

Per il primo caricamento preferisci il server: nel browser i dati arrivano dopo l’idratazione.

```tsx
// app/Contatti.tsx
'use client'

import useSWR from 'swr'

const leggi = (url: string) => fetch(url).then((r) => r.json() as Promise<{ nome: string }[]>)

export default function Contatti() {
  const { data, error, isLoading } = useSWR('/api/contatti', leggi)
  if (error) return <p>Errore nel caricamento</p>
  if (isLoading || !data) return <p>Carico…</p>
  return <ul>{data.map((c) => <li key={c.nome}>{c.nome}</li>)}</ul>
}
```

## Evitare gli errori di idratazione {#hydration-mismatch}
sintassi: useEffect per i valori solo del browser
cosa: Se il primo disegno nel browser differisce dall’HTML del server compare «Hydration failed»: orari, numeri casuali e `window` vanno letti in un effetto.
cerca: hydration failed mismatch idratazione text content did not match date random
livello: base
vedi: next.solo-browser

Anche HTML non valido, come un `<div>` dentro un `<p>`, causa lo stesso errore.

```tsx
// app/Ora.tsx
'use client'

import { useEffect, useState } from 'react'

export default function Ora() {
  const [ora, setOra] = useState('')
  useEffect(() => setOra(new Date().toLocaleTimeString('it-IT')), [])
  return <p>Ora: {ora || '--:--:--'}</p>
}
```

## Ignorare una differenza voluta {#suppress-hydration}
sintassi: <html suppressHydrationWarning>
cosa: L’attributo spegne l’avviso di idratazione per quell’elemento, solo un livello: serve quando uno script cambia `class` o `data-tema` prima che React parta.
cerca: suppressHydrationWarning tema scuro class html script avviso differenza attributi
livello: medio
vedi: next.hydration-mismatch

Usalo per differenze volute, mai per nascondere un errore vero.

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang='it' suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
```
