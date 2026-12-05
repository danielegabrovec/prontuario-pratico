---
argomento: avvio
titolo: Avvio e struttura del progetto
intro: Creare un progetto, capire le cartelle, avviare lo sviluppo e preparare la produzione.
---

## Creare un progetto Next.js {#crea-progetto}
sintassi: npx create-next-app@latest nome-progetto
cosa: Crea una cartella con un progetto Next.js già configurato (TypeScript, App Router) e installa le dipendenze.
cerca: create-next-app nuovo progetto scaffold init installare npx
concetto: build.crea-progetto
livello: base
prova: fermo

Il programma fa alcune domande: per partire in fretta scegli le impostazioni consigliate. Serve Node 20.9 o superiore.

```bash
npx create-next-app@latest rubrica
cd rubrica
```

## Creare un progetto senza domande {#crea-opzioni}
sintassi: npx create-next-app@latest nome --ts --app --eslint --use-npm
cosa: Passa le scelte con le opzioni, così il comando non si ferma a chiederle: utile negli script.
cerca: opzioni flag tailwind src-dir alias non interattivo ci
livello: base
prova: fermo

Con `--no-tailwind` o `--src-dir` cambi le singole scelte; `--yes` riusa le preferenze precedenti.

```bash
npx create-next-app@latest rubrica --ts --app --eslint --no-tailwind --use-npm --import-alias "@/*"
```

## Capire le cartelle di un progetto Next.js {#struttura-cartelle}
cosa: Le cartelle principali di un progetto App Router: `app` per le rotte, `public` per i file statici, `next.config.ts` per la configurazione.
cerca: albero file cartelle layout page public package.json tsconfig
livello: base
prova: fermo

Le rotte vivono solo dentro `app/`: ogni cartella con un `page.tsx` diventa un indirizzo.

```text
rubrica/
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx
│  └─ globals.css
├─ public/
├─ next.config.ts
├─ package.json
└─ tsconfig.json
```

## Usare la cartella src {#cartella-src}
cosa: Puoi spostare `app` dentro `src/` per separare il codice dai file di configurazione; Next.js la riconosce da solo.
cerca: src directory organizzare progetto cartella sorgenti
livello: base
prova: fermo

Se esistono sia `app` sia `src/app`, vince quella nella radice del progetto. Anche `proxy.ts` va dentro `src` in quel caso.

```text
rubrica/
├─ src/
│  └─ app/
│     ├─ layout.tsx
│     └─ page.tsx
├─ public/
└─ next.config.ts
```

## Creare il layout radice {#layout-radice}
sintassi: app/layout.tsx
cosa: Il file obbligatorio che avvolge tutte le pagine: contiene i tag `html` e `body` e mostra `children`.
cerca: root layout html body children shell struttura comune
livello: base

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'

export default function LayoutRadice({ children }: { children: ReactNode }) {
  return (
    <html lang='it'>
      <body>{children}</body>
    </html>
  )
}
```

## Scrivere la home page {#prima-pagina}
sintassi: app/page.tsx
cosa: Il file `page.tsx` di una cartella è la pagina di quell’indirizzo; quello in `app/` è la home `/`.
cerca: home index pagina iniziale export default componente
concetto: web.routing
livello: base

```tsx
// app/page.tsx
export default function Home() {
  return <h1>Rubrica</h1>
}
```

## Avviare il server di sviluppo {#dev}
sintassi: next dev
cosa: Avvia Next.js in sviluppo su `http://localhost:3000`, con ricarica automatica a ogni salvataggio.
cerca: npm run dev hot reload localhost 3000 server sviluppo start
concetto: web.server-sviluppo
livello: base
prova: fermo

Dalla versione 16 `next dev` usa Turbopack senza opzioni aggiuntive.

```bash
npm run dev
# oppure
npx next dev
```

## Cambiare la porta di sviluppo {#porta-dev}
sintassi: next dev --port numero --hostname indirizzo
cosa: Avvia il server su un’altra porta; con `--hostname` scegli anche l’indirizzo su cui ascolta, per esempio `127.0.0.1` per il solo tuo computer.
cerca: port porta hostname 0.0.0.0 rete lan occupata eaddrinuse
livello: base
prova: fermo

Se la 3000 è occupata e non indichi la porta, Next.js prova da solo la successiva. La porta si può dare anche con la variabile `PORT`.

```bash
npx next dev --port 4000 --hostname 127.0.0.1
```

## Creare la build e avviare la produzione {#build-start}
sintassi: next build && next start
cosa: `next build` prepara l’app ottimizzata nella cartella `.next`; `next start` la serve come in produzione.
cerca: produzione compilare ottimizzare deploy server node
concetto: web.pacchetto-app
livello: base
prova: fermo

`next start` richiede una build già fatta, altrimenti si ferma con un errore.

```bash
npm run build
npm run start
```

## Usare gli script di package.json {#script-package}
cosa: I quattro script di un progetto Next.js: sviluppo, build, produzione e controllo del codice con ESLint.
cerca: scripts npm run dev build start lint eslint
concetto: build.script
livello: base
prova: sintassi

Dalla 16 `next lint` non esiste più e `next build` non esegue più il lint: lancia `eslint` direttamente.

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
}
```

## Controllare tipi e codice {#tipi-lint}
sintassi: tsc --noEmit
cosa: Controlla i tipi di TypeScript e lo stile del codice senza creare la build, come due verifiche separate.
cerca: typecheck eslint noEmit errori tipi verifica ci
concetto: build.lint
livello: base
prova: fermo

`next build` fallisce se trova errori di tipo, ma non esegue il lint.

```bash
npx tsc --noEmit
npx eslint .
```

## Scegliere Turbopack o Webpack {#turbopack-webpack}
sintassi: next dev --webpack
cosa: Dalla 16 il bundler predefinito è Turbopack; con `--webpack` torni a Webpack se il progetto ha una configurazione che lo richiede.
cerca: bundler turbopack webpack opt-out compatibilità plugin
livello: avanzato
prova: fermo

Se hai una sezione `webpack` in `next.config`, `next build` con Turbopack si ferma: aggiungi `--webpack` oppure `--turbopack`.

```bash
npx next dev --webpack
npx next build --webpack
```

## Configurare Next.js con next.config.ts {#config-ts}
sintassi: export default nextConfig
cosa: La configurazione del progetto in TypeScript: il tipo `NextConfig` suggerisce tutte le opzioni disponibili.
cerca: configurazione opzioni nextconfig reactStrictMode impostazioni
concetto: build.configurazione
livello: base

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
}

export default nextConfig
```

## Controllare i link con le rotte tipizzate {#rotte-tipizzate}
sintassi: typedRoutes: true
cosa: Con `typedRoutes` il compilatore controlla gli indirizzi di `Link` e `router.push`: un percorso inesistente diventa un errore di tipo.
cerca: typed routes link type-safe percorsi errori href
livello: avanzato

L’opzione è stabile: si scrive al livello principale, non dentro `experimental`. I tipi vengono generati da `next dev`, `next build` o `next typegen`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typedRoutes: true,
}

export default nextConfig
```

## Attivare React Compiler {#react-compiler}
sintassi: reactCompiler: true
cosa: Abilita il compilatore di React, che memorizza i calcoli dei componenti al posto tuo, senza `useMemo` e `useCallback` scritti a mano.
cerca: compiler memo ottimizzazione prestazioni babel useMemo
livello: avanzato

Serve il pacchetto `babel-plugin-react-compiler`; la compilazione diventa un po’ più lenta.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: true,
}

export default nextConfig
```

## Importare con l’alias @/ {#alias-import}
sintassi: "paths": { "@/*": ["./*"] }
cosa: L’alias `@/` parte dalla radice del progetto: eviti i percorsi relativi lunghi come `../../../lib/db`.
cerca: alias paths tsconfig import percorso assoluto baseUrl
livello: base
prova: sintassi

Con la cartella `src/` l’alias punta a `./src/*`.

```json
{
  "compilerOptions": {
    "paths": { "@/*": ["./*"] }
  }
}
```

## Servire file statici dalla cartella public {#cartella-public}
cosa: Tutto quello che metti in `public/` è servito dalla radice del sito: `public/logo.svg` diventa `/logo.svg`.
cerca: static asset immagini favicon robots.txt file pubblici
livello: base

Non scrivere `public` nell’indirizzo: nell’URL il nome della cartella non compare.

```tsx
// app/logo/page.tsx
import Image from 'next/image'

export default function Logo() {
  return <Image src='/logo.svg' alt='Logo della rubrica' width={120} height={40} />
}
```

## Sviluppare con HTTPS in locale {#dev-https}
sintassi: next dev --experimental-https
cosa: Avvia il server di sviluppo su `https://localhost:3000` con un certificato autofirmato: serve per cookie `Secure`, webhook e API del browser che richiedono HTTPS.
cerca: https ssl certificato localhost secure cookie locale sviluppo tls
livello: medio
prova: fermo

Con `--experimental-https-key` e `--experimental-https-cert` usi un certificato tuo. La prima volta può chiedere di installare l’autorità locale.

```bash
npx next dev --experimental-https
```

## Lanciare la build con next dev acceso {#cartella-next-dev}
cosa: Dalla 16 `next dev` scrive in `.next/dev` e `next build` in `.next`: puoi avere il server di sviluppo acceso e lanciare la build senza che si disturbino.
cerca: .next dev build cartella concorrenti lock distDir output sviluppo produzione insieme
livello: medio
prova: fermo
da: Next.js 16

Aggiungi `.next` al `.gitignore`: la cartella non va mai nel repository.

```text
.next/
├─ dev/      <- next dev
└─ …         <- next build e next start
```

## Raccogliere i dati per una segnalazione {#next-info}
sintassi: next info
cosa: Stampa sistema operativo, versioni di Node, gestore dei pacchetti, Next.js, React e TypeScript: sono le informazioni che servono per aprire una segnalazione.
cerca: next info versione diagnostica bug report issue ambiente sistema
livello: base
prova: fermo

Con `--verbose` raccoglie più dettagli. Incolla l’uscita nella segnalazione su GitHub.

```bash
npx next info
```

## Disattivare la telemetria {#telemetria}
sintassi: next telemetry disable
cosa: Next.js raccoglie dati anonimi sull’uso; il comando li spegne per l’utente corrente. Per CI e server esiste anche la variabile `NEXT_TELEMETRY_DISABLED=1`.
cerca: telemetry telemetria privacy anonimo opt-out disabilitare NEXT_TELEMETRY_DISABLED
livello: base
prova: fermo

`next telemetry` senza argomenti mostra lo stato attuale e `enable` lo riaccende (esistono anche le opzioni `--enable` e `--disable`).

```bash
npx next telemetry disable
```

## Leggere la documentazione dentro node_modules {#docs-locali}
sintassi: node_modules/next/dist/docs/
cosa: Il pacchetto `next` include la documentazione della versione installata, in Markdown: funziona offline ed è sempre quella giusta per le API che stai usando.
cerca: documentazione offline docs locali agents.md versione guide api reference markdown
livello: medio
prova: fermo

Utile per gli assistenti di codice: il file `AGENTS.md` dei nuovi progetti li indirizza proprio a questa cartella.

```text
node_modules/next/dist/docs/
├─ app/api-reference/    <- funzioni, componenti, configurazione
├─ app/guides/           <- guide (autenticazione, i18n, test…)
└─ llms.txt
```
