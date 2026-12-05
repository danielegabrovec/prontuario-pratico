---
argomento: errori-caricamento
titolo: Caricamento ed errori
intro: loading.tsx, Suspense, error.tsx, not-found.tsx e i confini d’errore.
---

## Mostrare lo stato di caricamento di una rotta {#loading}
sintassi: app/percorso/loading.tsx
cosa: Un file `loading.tsx` viene mostrato subito, mentre la pagina nella stessa cartella attende i suoi dati; poi viene sostituito dal contenuto.
cerca: loading.tsx caricamento spinner attesa streaming skeleton istantaneo
concetto: web.caricamento
livello: base

Next.js lo avvolge automaticamente in un `Suspense` attorno alla pagina e ai layout figli.

```tsx
// app/contatti/loading.tsx
export default function Loading() {
  return <p>Carico i contatti…</p>
}
```

## Usare uno scheletro al posto dello spinner {#loading-scheletro}
sintassi: loading.tsx con segnaposto della forma finale
cosa: Uno scheletro ripete la forma della pagina con blocchi grigi: l’utente capisce dove arriveranno i dati e il layout non salta.
cerca: skeleton scheletro placeholder shimmer layout shift caricamento ui
livello: base

```tsx
// app/contatti/loading.tsx
export default function Loading() {
  const righe = [1, 2, 3]
  return (
    <ul aria-busy='true'>
      {righe.map((n) => (
        <li key={n} style={{ height: 24, margin: 8, background: '#e5e5e5' }} />
      ))}
    </ul>
  )
}
```

## Caricare una sola parte della pagina {#suspense-parte}
sintassi: <Suspense fallback={…}><Componente /></Suspense>
cosa: Avvolgi in `Suspense` il componente lento: il resto della pagina arriva subito e quella parte compare quando i dati sono pronti.
cerca: suspense fallback streaming componente lento parziale async attesa
concetto: web.caricamento
livello: base

```tsx
// app/dashboard/page.tsx
import { Suspense } from 'react'

async function Statistiche() {
  await new Promise((fine) => setTimeout(fine, 1000))
  return <p>Chiamate della settimana: 12</p>
}
export default function Dashboard() {
  return (
    <>
      <h1>Cruscotto</h1>
      <Suspense fallback={<p>Calcolo…</p>}><Statistiche /></Suspense>
    </>
  )
}
```

## Mostrare una pagina di errore per un segmento {#error-tsx}
sintassi: app/percorso/error.tsx ('use client')
cosa: Un `error.tsx` mostra un’interfaccia di riserva se qualcosa lancia un errore durante il rendering; deve essere un Client Component.
cerca: error.tsx error boundary errore pagina fallback reset riprova catch
concetto: web.errore-protetto
livello: base
vedi: react.errori-boundary-classe

Il pulsante `reset` cancella l’errore e disegna di nuovo il contenuto, senza rileggere i dati: per rileggerli dalla 16.3 c’è `retry`.

```tsx
// app/contatti/error.tsx
'use client'

export default function Errore({ reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <h2>Qualcosa è andato storto</h2>
      <button onClick={() => reset()}>Riprova</button>
    </div>
  )
}
```

## Riprovare ricaricando i dati con retry {#error-retry}
sintassi: function Errore({ error, retry })
cosa: Dalla 16.3 il componente riceve anche `retry`: rilegge i dati del segmento e ridisegna, invece di limitarsi a togliere l’errore come `reset`.
cerca: retry reset errore riprova rilettura dati error.tsx unstable_retry recupero
livello: medio

Nella 16.2 si chiamava `unstable_retry`. Per il solo azzeramento dello stato, senza nuova lettura, esiste ancora `reset`.

```tsx
// app/contatti/error.tsx
'use client'

type Props = { error: unknown; retry: () => void }

export default function Errore({ error, retry }: Props) {
  const messaggio = error instanceof Error ? error.message : 'Errore sconosciuto'
  return <button onClick={() => retry()}>{messaggio}: riprova</button>
}
```

## Registrare l’errore con digest {#error-digest}
sintassi: error.digest
cosa: In produzione i messaggi degli errori del server sono nascosti al browser: `digest` è un codice che ritrovi nei log del server.
cerca: digest log errore produzione monitoraggio sentry segnalazione identificativo
livello: medio

```tsx
// app/contatti/error.tsx
'use client'

import { useEffect } from 'react'

export default function Errore({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error('Errore', error.digest, error.message)
  }, [error])
  return <p>Si è verificato un errore (codice {error.digest ?? 'n.d.'}).</p>
}
```

## Gestire l’errore del layout radice {#global-error}
sintassi: app/global-error.tsx
cosa: `error.tsx` non intercetta gli errori del layout radice; `global-error.tsx` li gestisce e sostituisce l’intero documento, quindi contiene `html` e `body`.
cerca: global-error layout radice errore fatale html body fallback root
livello: medio

```tsx
// app/global-error.tsx
'use client'

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang='it'>
      <body>
        <h2>Errore grave dell’applicazione</h2>
        <button onClick={() => reset()}>Riprova</button>
      </body>
    </html>
  )
}
```

## Sapere dove si ferma error.tsx {#error-limiti}
cosa: Un `error.tsx` protegge la `page.tsx` e i layout sotto di sé nella stessa cartella, ma non il `layout.tsx` accanto a lui: per quello serve il file del livello superiore.
cerca: error boundary gerarchia layout livello superiore propagazione errori cartelle
livello: medio
prova: fermo

L’errore sale alla prima cartella superiore con un `error.tsx`; in cima c’è `global-error.tsx`.

```text
app/
├─ error.tsx            protegge tutta l’app, tranne app/layout.tsx
├─ layout.tsx           errori qui: global-error.tsx
└─ contatti/
   ├─ error.tsx         protegge contatti/page.tsx
   ├─ layout.tsx        errori qui: app/error.tsx
   └─ page.tsx
```

## Personalizzare la pagina 404 {#not-found-tsx}
sintassi: app/not-found.tsx
cosa: Il file mostra la pagina che l’utente vede per un indirizzo inesistente o quando una pagina chiama `notFound()`.
cerca: not-found.tsx 404 pagina non trovata personalizzata errore indirizzo
concetto: web.pagina-non-trovata
livello: base
vedi: next.not-found-fn

Per le rotte che non esistono la pagina è quella di `app/not-found.tsx`; per `notFound()` conta il file del segmento più vicino.

```tsx
// app/not-found.tsx
import Link from 'next/link'

export default function NonTrovata() {
  return (
    <main>
      <h1>Pagina non trovata</h1>
      <Link href='/'>Torna alla home</Link>
    </main>
  )
}
```

## Usare una 404 diversa per una sezione {#not-found-segmento}
sintassi: app/contatti/not-found.tsx
cosa: Un `not-found.tsx` dentro una cartella viene usato quando una pagina di quella sezione chiama `notFound()`: messaggio e collegamento adatti al contesto.
cerca: not-found segmento sezione contatto inesistente notFound messaggio locale
livello: medio

```tsx
// app/contatti/not-found.tsx
import Link from 'next/link'

export default function ContattoNonTrovato() {
  return (
    <div>
      <p>Questo contatto non esiste più.</p>
      <Link href='/contatti'>Vedi tutti i contatti</Link>
    </div>
  )
}
```

## Contenere l’errore di un solo componente {#catch-error}
sintassi: catchError(componenteDiRiserva)
cosa: Crea un confine d’errore riusabile che avvolge una parte della pagina; un guasto lì non butta giù tutta la rotta e `retry` riprova.
cerca: catchError error boundary componente riserva retry confine errore parziale
livello: avanzato

Si usa come un componente che avvolge i figli: `<Riquadro titolo='Dati'>…</Riquadro>`.

```tsx
// app/Riquadro.tsx
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function Riserva(props: { titolo: string }, { error, retry }: ErrorInfo) {
  const messaggio = error instanceof Error ? error.message : String(error)
  return <div><h2>{props.titolo}</h2><p>{messaggio}</p><button onClick={() => retry()}>Riprova</button></div>
}

export default catchError(Riserva)
```

## Rispondere 403 e 401 con forbidden e unauthorized {#forbidden-unauthorized}
sintassi: forbidden() · unauthorized()
cosa: Interrompono il rendering con stato 403 o 401 e mostrano `forbidden.tsx` o `unauthorized.tsx`: sono funzioni sperimentali da attivare nella configurazione.
cerca: forbidden unauthorized 403 401 authInterrupts accesso negato permessi login
livello: avanzato

Servono `experimental: { authInterrupts: true }` in `next.config.ts` e un file `forbidden.tsx` o `unauthorized.tsx` in `app/`.

```tsx
// app/admin/page.tsx
import { forbidden, unauthorized } from 'next/navigation'

async function leggiSessione(): Promise<{ ruolo: string } | null> {
  return null
}

export default async function Admin() {
  const sessione = await leggiSessione()
  if (!sessione) unauthorized()
  if (sessione.ruolo !== 'admin') forbidden()
  return <h1>Pannello di amministrazione</h1>
}
```

## Non intercettare gli errori speciali di Next.js {#rethrow}
sintassi: unstable_rethrow(errore)
cosa: `redirect` e `notFound` funzionano lanciando eccezioni interne: dentro un `try/catch` rilanciale con `unstable_rethrow`, altrimenti non hanno effetto.
cerca: unstable_rethrow try catch redirect notFound eccezione rilanciare errore interno
livello: avanzato

```tsx
// app/contatti/[id]/page.tsx
import { notFound, unstable_rethrow } from 'next/navigation'

export default async function Contatto() {
  try {
    notFound()
  } catch (errore) {
    unstable_rethrow(errore)
    return <p>Errore gestito dal programma</p>
  }
}
```

## Disegnare la pagina di unauthorized() {#unauthorized-pagina}
sintassi: app/unauthorized.tsx
cosa: Il file `unauthorized.tsx` disegna la schermata per l’errore 401, di solito con un invito ad accedere; non riceve proprietà.
cerca: unauthorized.tsx 401 pagina login non autenticato schermata accesso richiesto authInterrupts
livello: medio
vedi: next.forbidden-unauthorized

Richiede `experimental.authInterrupts: true`. Il codice di stato è 401 solo se la risposta non ha già iniziato lo streaming.

```tsx
// app/unauthorized.tsx
import Link from 'next/link'

export default function NonAutorizzato() {
  return (
    <main>
      <h1>Accesso necessario</h1>
      <p>Entra per vedere questa pagina.</p>
      <Link href='/login'>Vai al login</Link>
    </main>
  )
}
```

## Disegnare la pagina di forbidden() {#forbidden-pagina}
sintassi: app/forbidden.tsx
cosa: Il file `forbidden.tsx` disegna la schermata per l’errore 403: l’utente è entrato ma non ha il permesso per quella risorsa.
cerca: forbidden.tsx 403 pagina permessi accesso negato ruolo schermata authInterrupts
livello: medio
vedi: next.forbidden-unauthorized

Come per `unauthorized.tsx`, serve attivare `experimental.authInterrupts` in `next.config.ts`.

```tsx
// app/forbidden.tsx
import Link from 'next/link'

export default function Vietato() {
  return (
    <main>
      <h1>Non hai il permesso</h1>
      <p>Chiedi l’accesso a un amministratore.</p>
      <Link href='/'>Torna alla home</Link>
    </main>
  )
}
```

## Mostrare una 404 unica con global-not-found {#global-not-found}
sintassi: app/global-not-found.tsx + experimental.globalNotFound
cosa: Disegna la 404 degli indirizzi che non corrispondono ad alcuna rotta, anche con più layout radice o con un segmento dinamico in cima: salta i layout e deve avere `html` e `body`.
cerca: global-not-found 404 globale più layout radice globalNotFound html body pagina non trovata
livello: avanzato
vedi: next.not-found-tsx

È sperimentale: va attivata con `experimental: { globalNotFound: true }`. Importa tu stili e font, perché i layout non vengono usati.

```tsx
// app/global-not-found.tsx
import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '404: pagina non trovata' }

export default function GlobalNotFound() {
  return (
    <html lang='it'>
      <body><h1>Pagina non trovata</h1></body>
    </html>
  )
}
```
