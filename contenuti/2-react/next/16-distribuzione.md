---
argomento: distribuzione
titolo: Build e distribuzione
intro: Standalone, Docker, export statico, percorso base, header di produzione e Vercel.
---

## Controllare tutto prima del deploy {#prima-del-deploy}
sintassi: tsc --noEmit && eslint . && next build
cosa: Dalla 16 `next build` non esegue più il lint: in CI lancia in sequenza controllo dei tipi, ESLint e build.
cerca: ci pipeline controlli deploy build lint tipi github actions verifica
livello: base
prova: fermo

```bash
npx tsc --noEmit && npx eslint . && npm run build
```

## Creare una build con solo il necessario {#output-standalone}
sintassi: output: 'standalone'
cosa: Crea in `.next/standalone` una cartella con il server minimo e le sole dipendenze usate: si copia su un server senza installare `node_modules`.
cerca: standalone output deploy server minimo docker immagine piccola tracing
concetto: web.pacchetto-app
livello: medio

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
}

export default nextConfig
```

## Avviare la build standalone {#standalone-avvio}
sintassi: node .next/standalone/server.js
cosa: Il server minimo parte con `node`; non copia da solo `public` e `.next/static`, che vanno aggiunti a mano (o serviti da una CDN).
cerca: standalone server.js node avvio porta hostname copia public static
livello: medio
prova: fermo

Porta e indirizzo si scelgono con le variabili `PORT` e `HOSTNAME`.

```bash
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
PORT=8080 node .next/standalone/server.js
```

## Creare l’immagine Docker dell’app {#dockerfile}
sintassi: build in due fasi con output standalone
cosa: La prima fase compila il progetto; la seconda copia solo la cartella standalone, i file statici e `public`, per un’immagine leggera.
cerca: docker dockerfile container immagine multi-stage node alpine produzione
concetto: container.costruisci
livello: medio
prova: doc

Richiede `output: 'standalone'` in `next.config.ts`.

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

## Esportare un sito statico {#export-statico}
sintassi: output: 'export'
cosa: `next build` crea nella cartella `out` solo file HTML, CSS e JavaScript: si pubblicano su qualunque hosting statico, senza server Node.
cerca: export statico output export out html hosting github pages netlify cdn
livello: medio

Ogni rotta dinamica deve avere `generateStaticParams`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
}

export default nextConfig
```

## Sapere che cosa non funziona nell’export statico {#export-limiti}
cosa: Senza un server mancano proxy, redirect e rewrite, Server Action, `cookies()`, `headers()`, rivalidazione e l’ottimizzatore di immagini predefinito.
cerca: export statico limiti non supportato server action proxy cookies immagini ssr
livello: medio
prova: fermo

Un route handler `GET` che non legge la richiesta funziona: viene eseguito alla build.

```text
Non disponibili con output: 'export'
- proxy.ts, redirects(), rewrites(), headers()
- Server Action e route handler che leggono la richiesta
- cookies(), headers(), draftMode()
- ISR e revalidate
- next/image senza images.unoptimized o un loader
```

## Aggiungere lo slash finale agli indirizzi {#trailing-slash}
sintassi: trailingSlash: true
cosa: Con `true` l’indirizzo `/contatti` viene reindirizzato a `/contatti/`; nell’export statico crea `contatti/index.html` invece di `contatti.html`.
cerca: trailingSlash slash finale url index.html cartella hosting statico redirect
livello: avanzato

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  trailingSlash: true,
}

export default nextConfig
```

## Servire l’app sotto un sottopercorso {#base-path}
sintassi: basePath: '/prefisso'
cosa: Fa vivere l’app sotto un prefisso, per esempio `/rubrica`: `Link` e router lo aggiungono da soli, un semplice tag `a` o `img` no.
cerca: basePath prefisso sottocartella sottodominio reverse proxy percorso base
livello: medio

Il valore si fissa alla build: cambiarlo richiede una nuova build.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: '/rubrica',
}

export default nextConfig
```

## Impostare header HTTP da configurazione {#config-headers}
sintassi: async headers() { return [{ source, headers }] }
cosa: Aggiunge header di sicurezza o di cache a gruppi di indirizzi senza scrivere codice nelle pagine.
cerca: headers next.config sicurezza cache-control csp x-frame-options percorsi
concetto: rete.intestazioni
livello: medio

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: '/:path*', headers: [{ key: 'X-Frame-Options', value: 'DENY' }] },
      { source: '/font/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ]
  },
}

export default nextConfig
```

## Cambiare la cartella della build {#dist-dir}
sintassi: distDir: 'nome'
cosa: Sposta l’output di `next build` da `.next` a un’altra cartella: utile quando il sistema di deploy si aspetta un nome preciso.
cerca: distDir cartella build output .next rinominare percorso
livello: avanzato

La cartella deve stare dentro il progetto.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  distDir: 'build',
}

export default nextConfig
```

## Avviare la produzione su un’altra porta {#start-porta}
sintassi: next start -p porta
cosa: `next start` serve la build su `3000`; con `-p` o con la variabile `PORT` scegli un’altra porta.
cerca: next start porta port produzione server avvio hostname variabile PORT
livello: base
prova: fermo

```bash
npx next start -p 8080
# oppure
PORT=8080 npm run start
```

## Vedere che cosa pesa nel bundle {#analisi-bundle}
sintassi: next analyze
cosa: Apre un’analisi interattiva del codice inviato al browser, per scoprire quali librerie rendono pesante una pagina.
cerca: bundle analyzer peso dimensione javascript librerie turbopack ottimizzare
livello: avanzato
prova: fermo

Funziona con Turbopack e non produce una build: serve solo a guardare.

```bash
npx next analyze
```

## Capire un errore durante la build {#build-debug}
sintassi: next build --debug-prerender
cosa: La build di produzione minimizza il codice: con `--debug-prerender` gli errori di prerender mostrano righe e file leggibili.
cerca: debug prerender errore build blocking suspense stack trace cache components
livello: avanzato
prova: fermo

```bash
npx next build --debug-prerender
```

## Pubblicare su Vercel {#vercel-deploy}
sintassi: vercel · vercel --prod
cosa: La CLI carica il progetto e lo distribuisce: senza opzioni crea un’anteprima, con `--prod` aggiorna il sito di produzione.
cerca: vercel deploy pubblicare hosting cli anteprima produzione preview prod
livello: base
prova: fermo

Serve un account Vercel. In alternativa collega il repository Git dalla dashboard: ogni `git push` diventa un deploy.

```bash
npx vercel
npx vercel --prod
```

## Includere i file letti con fs nella build {#tracing-includes}
sintassi: outputFileTracingIncludes: { '/rotta': ['./cartella/**/*'] }
cosa: La build copia solo i file che trova importati: quelli letti con `fs` a runtime (Markdown, JSON, modelli) vanno dichiarati qui per ogni rotta che li usa.
cerca: outputFileTracingIncludes file mancanti fs readFile standalone serverless ENOENT trace includere
livello: medio
vedi: next.output-standalone

Senza questa riga un `readFile` che funziona in sviluppo può fallire in produzione con `ENOENT`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/novita': ['./contenuti/**/*'] },
}

export default nextConfig
```

## Esporre un endpoint di controllo salute {#healthcheck}
sintassi: app/api/salute/route.ts
cosa: Una rotta che risponde sempre 200 con un JSON minimo: serve a bilanciatori, Docker e sistemi di monitoraggio per sapere se il processo è vivo.
cerca: healthcheck health check salute liveness readiness docker monitoraggio ping stato
concetto: rete.controllo-salute
livello: base

Tieni il controllo leggero: niente query al database, a meno che tu non voglia un controllo di prontezza.

```ts
// app/api/salute/route.ts
export function GET() {
  return Response.json({ stato: 'ok' })
}
```

## Mettere Nginx davanti a Next.js {#nginx-proxy}
sintassi: proxy_pass http://127.0.0.1:3000
cosa: Nginx riceve il traffico e lo inoltra a `next start`. Servono le intestazioni `Host` e `X-Forwarded-*` e `proxy_buffering off`, altrimenti lo streaming arriva tutto insieme.
cerca: nginx reverse proxy proxy_pass self hosting vps x-forwarded streaming buffering server
livello: medio
prova: fermo

Next.js può inviare l’intestazione `X-Accel-Buffering: no` per le risposte in streaming, ma è più sicuro disattivare il buffer nel `location`.

```text
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_buffering off;
}
```

## Servire gli asset da un CDN {#asset-prefix}
sintassi: assetPrefix: 'https://cdn.example.com'
cosa: JavaScript e CSS di `_next/static` vengono richiesti al dominio del CDN invece che al tuo server: la pagina resta sul sito, i file pesanti vengono dalla rete di distribuzione.
cerca: assetPrefix cdn cloudflare static asset dominio _next/static prestazioni distribuzione
livello: medio

I file di `public/` non vengono prefissati: caricali tu sul CDN. In sviluppo lascia l’opzione vuota.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  assetPrefix: process.env.NODE_ENV === 'production' ? 'https://cdn.example.com' : undefined,
}

export default nextConfig
```

## Identificare la versione con deploymentId {#deployment-id}
sintassi: deploymentId: stringa
cosa: Un identificativo per ogni distribuzione: il client lo manda al server, che riconosce le richieste di una versione vecchia (browser rimasti aperti) e può reagire.
cerca: deploymentId version skew deploy versione identificativo git sha browser vecchio azioni
livello: avanzato
vedi: next.azione-sconosciuta

Usa il codice del commit: cambia a ogni build ed è uguale su tutte le istanze.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  deploymentId: process.env.GIT_SHA,
}

export default nextConfig
```

## Tenere acceso Next.js con pm2 {#pm2}
sintassi: pm2 start npm --name nome -- start
cosa: Su un server tuo `pm2` avvia `next start`, lo riavvia se si ferma e lo rilancia all’avvio della macchina.
cerca: pm2 process manager vps server riavvio automatico self hosting daemon boot
livello: medio
prova: fermo

Dopo ogni nuova build esegui `pm2 reload rubrica` per cambiare versione senza fermare il servizio.

```bash
npm run build
pm2 start npm --name rubrica -- start
pm2 save
```

## Avviare Next.js da un proprio server {#custom-server}
sintassi: next({ dev }) · app.getRequestHandler() · app.prepare()
cosa: Un file `server.ts` crea il server HTTP e gli passa le richieste: serve solo se il router integrato non è sufficiente, per esempio per inserire Next.js in un server già esistente.
cerca: custom server server.ts createServer getRequestHandler prepare porta express
livello: avanzato
vedi: next.output-standalone

Con `output: 'standalone'` i file del server personalizzato non vengono inclusi nella build. Si avvia con `node` (o `tsx`), non con `next start`.

```ts
// server.ts
import { createServer } from 'node:http'
import next from 'next'

const porta = Number(process.env.PORT ?? 3000)
const app = next({ dev: process.env.NODE_ENV !== 'production' })
const gestisci = app.getRequestHandler()

app.prepare().then(() => {
  createServer((richiesta, risposta) => gestisci(richiesta, risposta)).listen(porta)
})
```
