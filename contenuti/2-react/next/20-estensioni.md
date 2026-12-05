---
argomento: estensioni
titolo: Script, instrumentation e misure
intro: Script di terze parti, codice dopo la risposta, monitoraggio degli errori e delle prestazioni.
---

## Caricare uno script esterno con Script {#script-strategia}
sintassi: <Script src='…' strategy='lazyOnload' />
cosa: `Script` carica uno script una sola volta e sceglie quando: `afterInteractive` (predefinita) dopo l’idratazione, `lazyOnload` quando il browser è libero, `beforeInteractive` prima di tutto.
cerca: next/script strategy afterInteractive lazyOnload beforeInteractive worker script esterno analytics chat
concetto: web.script-esterno
livello: base

`beforeInteractive` si usa solo nel layout radice. Per widget e chat scegli `lazyOnload`.

```tsx
// app/layout.tsx
import Script from 'next/script'
import type { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='it'>
      <body>
        {children}
        <Script src='https://example.com/chat.js' strategy='lazyOnload' />
      </body>
    </html>
  )
}
```

## Scrivere uno script direttamente nella pagina {#script-inline}
sintassi: <Script id='nome'>{`codice`}</Script>
cosa: Il codice sta nel contenuto del componente, come stringa; l’attributo `id` è obbligatorio, perché Next.js riconosce lo script e non lo esegue due volte.
cerca: script inline codice id configurazione window dataLayer gtag snippet incorporato
concetto: web.script-esterno
livello: base

Per i dati in formato JSON-LD usa invece un normale `<script type='application/ld+json'>`.

```tsx
// app/layout.tsx
import Script from 'next/script'

export default function Configura() {
  return (
    <Script id='configura-chat' strategy='afterInteractive'>
      {`window.chatConfig = { lingua: 'it' }`}
    </Script>
  )
}
```

## Reagire al caricamento di uno script {#script-on-load}
sintassi: <Script onReady={…} onError={…} />
cosa: `onLoad` scatta quando lo script è caricato, `onReady` anche a ogni nuovo montaggio del componente e `onError` se il caricamento fallisce; servono a un Client Component.
cerca: script onLoad onReady onError callback libreria caricata mappa widget client component
livello: medio

Con `onReady` il codice parte anche se lo script era già in pagina: è la scelta più sicura per inizializzare librerie.

```tsx
// app/Mappa.tsx
'use client'

import Script from 'next/script'

export default function Mappa() {
  return (
    <Script
      src='https://example.com/mappa.js'
      onReady={() => console.log('Libreria pronta')}
      onError={() => console.error('Libreria non caricata')}
    />
  )
}
```

## Eseguire codice dopo la risposta con after {#after-base}
sintassi: after(() => { … })
cosa: `after` accoda un lavoro che parte quando la risposta è già partita: log, statistiche e notifiche non rallentano la pagina né la risposta dell’API.
cerca: after next/server dopo risposta log analytics background coda lavoro waitUntil post risposta
concetto: rete.dopo-risposta
livello: medio
vedi: next.proxy-wait-until

È best-effort: non viene ritentato e si ferma se il server si ferma. Per lavori che non devono perdersi usa una coda vera.

```ts
// app/api/ordini/route.ts
import { after } from 'next/server'

export async function POST(richiesta: Request) {
  const ordine = (await richiesta.json()) as { id: number }
  after(() => console.log('Ordine registrato', ordine.id))
  return Response.json({ ricevuto: true }, { status: 201 })
}
```

## Eseguire codice all’avvio del server {#instrumentation-register}
sintassi: export function register() in instrumentation.ts
cosa: `register` viene chiamata una sola volta quando parte il server e deve finire prima delle richieste: serve a collegare monitoraggio, tracciamento o altri strumenti.
cerca: instrumentation.ts register avvio server opentelemetry sentry inizializzare NEXT_RUNTIME monitoraggio
livello: medio

Il file sta nella radice del progetto (o in `src/`). `NEXT_RUNTIME` dice se il codice gira in Node o altrove.

```ts
// instrumentation.ts
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    console.log('Server avviato: collego il monitoraggio')
  }
}
```

## Registrare tutti gli errori del server {#on-request-error}
sintassi: export const onRequestError: Instrumentation.onRequestError
cosa: Una funzione in `instrumentation.ts` riceve ogni errore catturato dal server, con la richiesta e il contesto: la porta d’ingresso per Sentry o per un registro tuo.
cerca: onRequestError instrumentation errori server log sentry monitoraggio digest contesto richiesta
livello: avanzato
vedi: next.error-digest

L’errore può non essere l’istanza originale: usa `digest` per ritrovarlo. Attendi le chiamate asincrone con `await`.

```ts
// instrumentation.ts
import type { Instrumentation } from 'next'

export const onRequestError: Instrumentation.onRequestError = async (errore, richiesta, contesto) => {
  const messaggio = errore instanceof Error ? errore.message : String(errore)
  const dati = { messaggio, percorso: richiesta.path, rotta: contesto.routePath }
  await fetch('https://example.com/errori', { method: 'POST', body: JSON.stringify(dati) })
}
```

## Eseguire codice prima dell’idratazione {#instrumentation-client}
sintassi: instrumentation-client.ts
cosa: Il file `instrumentation-client.ts` nella radice gira nel browser prima che l’app diventi interattiva: monitoraggio, analytics e `onRouterTransitionStart` per seguire le navigazioni.
cerca: instrumentation-client analytics browser onRouterTransitionStart monitoraggio client prima idratazione
livello: avanzato
da: Next.js 15.3

Non servono esportazioni obbligatorie: il codice del file viene eseguito così com’è. Metti i `try/catch` attorno agli strumenti di terzi.

```ts
// instrumentation-client.ts
performance.mark('app-avviata')

export function onRouterTransitionStart(url: string, tipo: 'push' | 'replace' | 'traverse') {
  console.log('Navigazione verso', url, tipo)
}
```

## Misurare le Web Vitals {#web-vitals}
sintassi: useReportWebVitals(funzione)
cosa: L’hook chiama la funzione per ogni metrica (LCP, CLS, INP…) con nome e valore: li mandi al tuo servizio di analisi per misurare l’esperienza reale degli utenti.
cerca: web vitals LCP CLS INP FCP TTFB metriche prestazioni useReportWebVitals analytics misura
livello: medio

Va in un Client Component senza interfaccia, inserito una sola volta nel layout.

```tsx
// app/Metriche.tsx
'use client'

import { useReportWebVitals } from 'next/web-vitals'

export default function Metriche() {
  useReportWebVitals((metrica) => console.log(metrica.name, metrica.value))
  return null
}
```

## Caricare una libreria solo quando serve {#import-su-richiesta}
sintassi: const modulo = await import('./modulo')
cosa: Un `import()` dentro un gestore di evento scarica il codice al primo uso: il pacchetto iniziale resta leggero, e il peso arriva solo a chi clicca.
cerca: import dinamico lazy loading code splitting libreria pesante click pdf grafico bundle
livello: medio
vedi: next.dynamic-no-ssr

```ts prepara
// file: pdf.ts
export function creaPdf(nome: string) {
  console.log('Creo', nome)
}
```

```tsx
// app/Esporta.tsx
'use client'

export default function Esporta() {
  async function alClic() {
    const { creaPdf } = await import('./pdf')
    creaPdf('rubrica')
  }
  return <button onClick={alClic}>Esporta in PDF</button>
}
```

## Scrivere pagine in Markdown con MDX {#mdx-config}
sintassi: createMDX({}) · pageExtensions: ['md', 'mdx', 'ts', 'tsx']
cosa: Con `@next/mdx` un file `page.mdx` diventa una pagina: scrivi Markdown e, dentro, anche componenti React. La configurazione sta in `next.config.mjs`.
cerca: mdx markdown blog contenuti pagine @next/mdx pageExtensions page.mdx
livello: medio
vedi: next.mdx-componenti
prova: doc

Si installano `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react` e `@types/mdx`. Per compilare anche i file `.md` passa l’opzione `extension` a `createMDX`.

```js
// next.config.mjs
import createMDX from '@next/mdx'

const nextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
```

## Dare uno stile ai componenti MDX {#mdx-componenti}
sintassi: export function useMDXComponents(): MDXComponents
cosa: Il file `mdx-components.tsx` nella radice è obbligatorio con l’App Router: restituisce i componenti che sostituiscono i tag del Markdown (`h1`, `a`, `img`…).
cerca: mdx-components useMDXComponents MDXComponents stile markdown tag personalizzati h1
livello: medio
vedi: next.mdx-config
prova: doc

Sta accanto alla cartella `app` (o dentro `src`). Senza questo file `@next/mdx` non funziona con l’App Router.

```tsx
// mdx-components.tsx
import type { MDXComponents } from 'mdx/types'

const componenti: MDXComponents = {
  h1: ({ children }) => <h1 style={{ color: 'teal' }}>{children}</h1>,
}

export function useMDXComponents(): MDXComponents {
  return componenti
}
```
