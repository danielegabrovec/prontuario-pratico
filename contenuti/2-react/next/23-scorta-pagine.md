---
argomento: scorta-pagine
titolo: Magazzino · Pagine e azioni server
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Impostare il layout dell’app {#scorta-layout}
sintassi: layout.tsx
cosa: Carica lo stile comune una sola volta.
cerca: next nextjs magazzino layout layout tsx pagine
livello: medio
prova: compila

Il componente radice fornisce la lingua e il corpo HTML a tutte le pagine.

```tsx
import type {Metadata} from 'next'
import type {ReactNode} from 'react'
import '../viste/stile.css'

export const metadata:Metadata = {title:'Magazzino · Next.js',robots:{index:false}}
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="it"><body>{children}</body></html>
}
```

## Leggere i prodotti sul server {#scorta-pagina}
sintassi: Server Component
cosa: Attendi i dati nel componente della pagina.
cerca: next nextjs magazzino pagina Server Component pagine
livello: medio
prova: compila

Il browser riceve i prodotti iniziali e la funzione per aggiornarli.

```tsx
import Inventario from '../viste/Inventario'
import {aggiorna} from './azioni'

export const dynamic = 'force-dynamic'

export default async function Pagina() {
  const dati = await aggiorna()
  return <Inventario nome="Next.js" dati={dati} aggiornaAction={aggiorna} pagina />
}
```

## Usare una Server Action per aggiornare {#scorta-azione}
sintassi: use server
cosa: Mantieni sul server la scelta della porta.
cerca: next nextjs magazzino azione use server pagine
livello: medio
prova: compila

Il chiamante riceve solo dati convalidati oppure un risultato negativo.

```ts
'use server'

import {leggiPorta} from '../server/esterno.mjs'

// Il client non può cambiare la destinazione né inviare credenziali.
export async function aggiorna() {
  try {
    const righe = await leggiPorta(process.env.LETTURA_PORTA ?? '5190')
    return {ok:true as const,righe}
  } catch {
    return {ok:false as const}
  }
}
```

## Dichiarare la parte interattiva {#scorta-client}
sintassi: use client
cosa: Definisci il confine del componente che usa gli hook.
cerca: next nextjs magazzino client use client pagine
livello: medio
prova: compila

Il codice della pagina Next e lo script React condividono la stessa vista.

```tsx
'use client'

import {useMemo,useRef,useState} from 'react'
import {controlla,euro,iniziale,riepilogo,seleziona,valore} from '../dominio/inventario.mjs'

export type Prodotto = ReturnType<typeof controlla>[number]
type Filtri = typeof iniziale
type Risposta = {ok:true; righe:Prodotto[]} | {ok:false}
type Proprietà = {
  dati: Risposta
  nome: string
  aggiornaAction: () => Promise<Risposta>
  pagina?: boolean
}
```

## Leggere da un servizio locale {#scorta-porta}
sintassi: cache no-store
cosa: Valida il numero della porta configurata.
cerca: next nextjs magazzino porta cache no store pagine
livello: medio
prova: compila

Disabilita i reindirizzamenti automatici e imposta un timeout.

```js
export async function leggiPorta(porta) {
  const n = Number(porta)
  if (!Number.isInteger(n) || n < 1 || n > 65535) throw new RangeError('Porta non valida')
  const risposta = await fetch(`http://127.0.0.1:${n}/prodotti`,{
    redirect:'error', signal:AbortSignal.timeout(5000), cache:'no-store'
  })
  if (!risposta.ok || !risposta.body) throw new Error('Servizio non disponibile')
```

## Controllare la dimensione della risposta {#scorta-limite}
sintassi: for await
cosa: Conta i byte durante la lettura del flusso.
cerca: next nextjs magazzino limite for await pagine
livello: medio
prova: compila

Il controllo finale accetta solo una lista di prodotti valida.

```js
  const parti = []
  let byte = 0
  for await (const parte of risposta.body) {
    byte += parte.length
    if (byte > 1024 * 1024) throw new Error('Elenco troppo grande')
    parti.push(parte)
  }
  return controlla(JSON.parse(Buffer.concat(parti).toString('utf8')))
}
```

## Leggere il parametro della pagina {#scorta-parametri}
sintassi: params
cosa: Attendi il parametro dinamico prima di validarlo.
cerca: next nextjs magazzino parametri params pagine
livello: medio
prova: compila

Il percorso deve contenere un intero positivo.

```tsx
type Parametri = {params:Promise<{id:string}>}

export default async function Scheda({params}:Parametri) {
  const {id} = await params
  if (!/^[1-9]\d*$/.test(id)) notFound()
```

## Distinguere errore e prodotto assente {#scorta-assente}
sintassi: notFound
cosa: Un servizio irraggiungibile mostra un avviso.
cerca: next nextjs magazzino assente notFound pagine
livello: medio
prova: compila

Il prodotto inesistente porta alla pagina di risorsa assente.

```tsx
const elenco = await aggiorna()
if (!elenco.ok) return <main><p role="alert">Servizio non disponibile.</p><Link href="/">Torna all’elenco</Link></main>
const p = elenco.righe.find(r => String(r.id) === id)
if (!p) notFound()
```

## Creare la scheda del prodotto {#scorta-scheda}
sintassi: Link
cosa: Mostra il prezzo e il totale dell’articolo.
cerca: next nextjs magazzino scheda Link pagine
livello: medio
prova: compila

Il collegamento riporta alla pagina principale.

```tsx
  return <main>
    <p className="sopra">Magazzino / Articolo {p.id}</p>
    <h1>{p.nome}</h1>
    <p>{p.pezzi} pezzi × {euro(p.centesimi)}</p>
    <p>Valore · {euro(valore(p))}</p>
    <Link href="/">Torna all’elenco</Link>
  </main>
}
```

## Personalizzare la pagina di errore {#scorta-ritorno}
sintassi: not-found.tsx
cosa: Comunica l’assenza del prodotto con un titolo.
cerca: next nextjs magazzino ritorno not found tsx pagine
livello: medio
prova: compila

Offri il ritorno diretto all’elenco.

```tsx
import Link from 'next/link'
export default function Assente() {
  return <main><h1>Prodotto assente</h1><Link href="/">Torna all’elenco</Link></main>
}
```
