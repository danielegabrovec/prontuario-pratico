---
argomento: ambiente
titolo: Variabili d’ambiente
intro: File .env, variabili pubbliche e private, tipi, controlli e uso fuori da Next.js.
---

## Usare il file .env.local {#env-local}
sintassi: NOME=valore
cosa: Un file `.env.local` nella radice del progetto contiene le variabili d’ambiente della tua macchina: Next.js le carica da solo all’avvio.
cerca: env dotenv .env.local variabili ambiente segreti chiavi configurazione file
concetto: processo.dotenv
livello: base
prova: doc

Un file `.env` non ha virgolette obbligatorie né spazi attorno al segno uguale. Dopo averlo modificato riavvia `next dev`.

```ini
DATABASE_URL=postgres://utente:password@localhost:5432/rubrica
CHIAVE_API=chiave-segreta-di-prova
NEXT_PUBLIC_NOME_APP=Rubrica
```

## Leggere una variabile nel server {#process-env}
sintassi: process.env.NOME
cosa: Nei Server Component, nei route handler e nelle Server Action `process.env` contiene tutte le variabili, anche quelle segrete.
cerca: process.env leggere variabile server segreto database url chiave
concetto: processo.variabile-ambiente
livello: base

Il valore è sempre `string | undefined`: controlla che esista prima di usarlo.

```tsx
// app/stato/page.tsx
export default function Stato() {
  const url = process.env.DATABASE_URL
  return <p>Database {url ? 'configurato' : 'mancante'}</p>
}
```

## Esporre variabili al browser con NEXT_PUBLIC_ {#next-public}
sintassi: NEXT_PUBLIC_NOME
cosa: Solo i nomi che iniziano con `NEXT_PUBLIC_` finiscono nel codice del browser; le altre variabili nei Client Component risultano `undefined`.
cerca: NEXT_PUBLIC browser client pubblico variabile esposta inline build
concetto: processo.variabile-ambiente
livello: base

Il valore viene copiato nel codice alla build: cambiarlo dopo richiede una nuova build. Scrivi il nome intero, senza `process.env[nome]`.

```tsx
// app/Intestazione.tsx
'use client'

export default function Intestazione() {
  return <h1>{process.env.NEXT_PUBLIC_NOME_APP}</h1>
}
```

## Capire l’ordine dei file .env {#env-ordine}
cosa: Next.js legge più file e usa il primo valore trovato: le variabili del sistema, poi `.env.<NODE_ENV>.local`, `.env.local`, `.env.<NODE_ENV>` e `.env`.
cerca: precedenza ordine env.development env.production env.local priorità sovrascrivere
livello: medio
prova: doc

`.env.local` non viene letto quando `NODE_ENV` è `test`, così i test sono uguali su ogni computer.

```text
1. variabili del sistema (process.env già impostato)
2. .env.development.local · .env.production.local
3. .env.local
4. .env.development · .env.production
5. .env
```

## Non pubblicare i file con i segreti {#env-gitignore}
sintassi: .env*.local nel .gitignore
cosa: I file `.env*.local` contengono segreti: vanno nel `.gitignore`. Il file `.env.example` con valori finti, invece, si pubblica come modello.
cerca: gitignore segreti git commit sicurezza chiavi repository env.example
livello: base
prova: doc

`create-next-app` aggiunge già questa riga al `.gitignore`.

```text
# file locali con i segreti
.env*.local
```

## Dare un tipo alle variabili d’ambiente {#env-tipi}
sintassi: declare global { namespace NodeJS { interface ProcessEnv { … } } }
cosa: Estendi `ProcessEnv` in un file `env.d.ts`: TypeScript suggerisce i nomi e tratta le variabili obbligatorie come `string`.
cerca: typescript env.d.ts processenv tipi variabili autocompletamento declare global
livello: medio

```ts
// env.d.ts
export {}

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DATABASE_URL: string
      NEXT_PUBLIC_NOME_APP: string
    }
  }
}
```

## Controllare le variabili obbligatorie {#env-valida}
sintassi: if (!valore) throw new Error(…)
cosa: Una funzione che lancia un errore chiaro se la variabile manca: l’app si ferma subito con un messaggio utile e non più tardi con un errore oscuro.
cerca: validazione variabili obbligatorie errore avvio mancante controllo config
livello: medio

```ts
// app/lib/ambiente.ts
export function leggiVariabile(nome: string): string {
  const valore = process.env[nome]
  if (!valore) throw new Error(`Manca la variabile d’ambiente ${nome}`)
  return valore
}

export const databaseUrl = leggiVariabile('DATABASE_URL')
```

## Espandere una variabile dentro un’altra {#env-riferimenti}
sintassi: ${NOME}
cosa: Nei file `.env` un valore può riusarne un altro con `${NOME}`: Next.js sostituisce il riferimento quando carica il file.
cerca: espansione riferimento variabile dentro variabile dotenv-expand interpolazione
livello: avanzato
prova: doc

Se il valore contiene un `$` letterale, scrivilo come `\$`.

```ini
UTENTE=rubrica
DATABASE_URL=postgres://${UTENTE}:segreto@localhost:5432/${UTENTE}
```

## Definire variabili in next.config {#env-config}
sintassi: env: { NOME: 'valore' }
cosa: La chiave `env` di `next.config.ts` definisce valori che finiscono nel codice del client come se fossero `NEXT_PUBLIC_`: adatta a costanti di build.
cerca: next.config env chiave valori costanti build versione inline definire
livello: avanzato

Preferisci i file `.env`: i valori in `env` sono pubblici e fissati alla build.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  env: { VERSIONE_APP: '1.4.0' },
}

export default nextConfig
```

## Leggere un valore a ogni richiesta {#env-runtime}
sintassi: await connection()
cosa: Una pagina statica legge `process.env` una sola volta, alla build; per leggerla a ogni richiesta rendi la pagina dinamica con `connection()`.
cerca: runtime build statico variabile ogni richiesta connection docker immagine configurazione
livello: avanzato

Serve quando la stessa immagine Docker gira con configurazioni diverse. Con `cacheComponents` il componente va in un `Suspense`.

```tsx
// app/ambiente/page.tsx
import { connection } from 'next/server'

export default async function Ambiente() {
  await connection()
  return <p>Ambiente: {process.env.NOME_AMBIENTE ?? 'non definito'}</p>
}
```

## Distinguere sviluppo e produzione {#node-env}
sintassi: process.env.NODE_ENV
cosa: Next.js imposta `NODE_ENV` a `development` con `next dev`, a `production` con `next build` e `next start`, a `test` nei test.
cerca: NODE_ENV development production test modalità sviluppo produzione condizione
livello: base

Non impostare `NODE_ENV` a mano: Next.js lo decide in base al comando.

```ts
// app/lib/log.ts
export function debug(messaggio: string) {
  if (process.env.NODE_ENV !== 'production') {
    console.log('[debug]', messaggio)
  }
}
```

## Caricare i file .env fuori da Next.js {#env-load-config}
sintassi: loadEnvConfig(process.cwd())
cosa: Negli script (migrazioni, seed del database) `@next/env` carica i file `.env` con le stesse regole dell’app.
cerca: @next/env loadEnvConfig script seed migrazioni fuori next dotenv
concetto: processo.dotenv
livello: avanzato

```ts
// scripts/semina.ts
import { loadEnvConfig } from '@next/env'

loadEnvConfig(process.cwd())

console.log('Database:', process.env.DATABASE_URL ?? 'non definito')
```

## Scaricare le variabili da Vercel {#env-vercel-pull}
sintassi: vercel env pull .env.local
cosa: Il comando copia le variabili del progetto Vercel in un file locale, così sviluppi con gli stessi valori del team.
cerca: vercel env pull sincronizzare variabili progetto team scaricare cli
livello: medio
prova: fermo

Richiede la CLI `vercel` e un progetto già collegato con `vercel link`.

```bash
npx vercel env pull .env.local
```

## Perché process.env[chiave] nel browser è undefined {#env-dinamico-browser}
sintassi: process.env.NEXT_PUBLIC_NOME (nome scritto per intero)
cosa: Next.js sostituisce `process.env.NEXT_PUBLIC_X` con il valore alla build, solo se il nome è scritto per intero: con `process.env[nome]` o la destrutturazione il browser riceve `undefined`.
cerca: undefined NEXT_PUBLIC process.env dinamico destrutturazione inlining browser variabile non trovata
livello: base
vedi: next.next-public

Lo stesso codice nel server funziona, perché lì `process.env` esiste davvero: l’errore compare solo nei Client Component.

```tsx
// app/Versione.tsx
'use client'

export default function Versione() {
  const giusta = process.env.NEXT_PUBLIC_VERSIONE
  const nome = 'NEXT_PUBLIC_VERSIONE'
  const sbagliata = process.env[nome] // nel browser è undefined
  return <p>{giusta} {sbagliata}</p>
}
```

## Usare le variabili d’ambiente nei test {#env-test}
sintassi: .env.test
cosa: Con `NODE_ENV=test` Next.js carica `.env.test` e `.env`, ma non `.env.local`: i test danno gli stessi risultati su ogni computer.
cerca: .env.test test jest vitest playwright NODE_ENV=test variabili test .env.local ignorato
livello: medio
prova: fermo

Il file `.env.test` va nel repository, mentre `.env.test.local` va ignorato con gli altri `.env*.local`.

```text
.env              <- valori comuni (sempre)
.env.test         <- solo con NODE_ENV=test
.env.local        <- NON caricato nei test
.env.test.local   <- segreti locali dei test (non nel repository)
```

## Centralizzare i segreti in un modulo server-only {#env-server-only}
sintassi: import 'server-only' in lib/config.ts
cosa: Un modulo che legge tutti i segreti con `process.env` e importa `server-only` fa fallire la build se qualcuno lo importa da un Client Component.
cerca: config segreti server-only modulo env centralizzare database url chiavi sicurezza import
livello: base
vedi: next.server-only, next.env-valida

```ts
// lib/config.ts
import 'server-only'

export const config = {
  databaseUrl: process.env.DATABASE_URL ?? '',
  chiaveStripe: process.env.STRIPE_SECRET_KEY ?? '',
  webhookSegreto: process.env.WEBHOOK_SEGRETO ?? '',
}
```
