---
argomento: configurazione
titolo: Opzioni di next.config.ts
intro: Le opzioni del file di configurazione più usate: pacchetti, sviluppo, redirect, riscritture e cache.
---

## Capire la modalità strict di React {#cfg-react-strict}
sintassi: reactStrictMode: true
cosa: In sviluppo React monta due volte i componenti ed esegue due volte gli effetti, per far emergere pulizie mancanti e funzioni impure. In produzione non ha effetto.
cerca: reactStrictMode strict mode doppio render effetto due volte useEffect console log doppio
livello: base

Nell’App Router è già attiva. Se vedi ogni `console.log` doppio in sviluppo è questo, non un errore.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
}

export default nextConfig
```

## Vedere l’indirizzo completo delle fetch {#cfg-logging}
sintassi: logging: { fetches: { fullUrl: true } }
cosa: In sviluppo il terminale scrive ogni `fetch` fatta dai Server Component, con esito e tempi; `fullUrl` mostra l’indirizzo intero con i parametri.
cerca: logging fetches fullUrl log richieste terminale debug cache hit miss sviluppo
livello: base

Il log è solo in `next dev`. Con `serverFunctions: false` spegni anche quello delle Server Action.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  logging: { fetches: { fullUrl: true } },
}

export default nextConfig
```

## Nascondere l’intestazione X-Powered-By {#cfg-powered-by}
sintassi: poweredByHeader: false
cosa: Next.js aggiunge l’intestazione `X-Powered-By: Next.js` a ogni risposta; con `false` non la manda, così non dichiari quale framework usi.
cerca: poweredByHeader x-powered-by intestazione nascondere sicurezza fingerprint compress gzip
livello: base

Se un proxy come Nginx comprime già le risposte, spegni anche `compress: false` per non farlo due volte.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
}

export default nextConfig
```

## Pubblicare le source map del browser {#cfg-source-maps}
sintassi: productionBrowserSourceMaps: true
cosa: Pubblica le source map del JavaScript di produzione: gli errori nel browser mostrano il codice originale. Chiunque può leggerle, quindi il tuo codice diventa visibile.
cerca: source maps produzione productionBrowserSourceMaps debug sentry stack trace minificato map
livello: medio

Per Sentry e simili è meglio caricare le mappe sul servizio e non pubblicarle.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: true,
}

export default nextConfig
```

## Escludere pacchetti dal bundle del server {#cfg-server-external}
sintassi: serverExternalPackages: ['nome']
cosa: Un pacchetto con parti native o che fa letture di file strane va caricato da `node_modules` a runtime invece di essere incluso nel bundle: elencalo qui se la build dà errori su di lui.
cerca: serverExternalPackages pacchetto nativo sharp pdfkit bundle errore modulo non risolto
livello: medio

Molti pacchetti comuni (come `sharp`, `pg`, `prisma` e `better-sqlite3`) sono già nell’elenco predefinito: aggiungi solo quelli che mancano.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdfkit', 'winston'],
}

export default nextConfig
```

## Importare solo ciò che serve da una libreria {#cfg-optimize-imports}
sintassi: experimental: { optimizePackageImports: ['pacchetto'] }
cosa: Per librerie con migliaia di esportazioni (icone, utilità) Next.js carica solo i moduli usati, così `import { Home } from 'libreria'` non porta tutta la libreria nel bundle.
cerca: optimizePackageImports barrel file icone bundle ridurre peso import libreria tree shaking
livello: medio

Molte librerie diffuse (`lucide-react`, `date-fns`, `@mui/material`, `recharts`…) sono già ottimizzate di serie: aggiungi le tue solo se il bundle resta pesante.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ['@fortawesome/free-solid-svg-icons', 'react-aria-components'] },
}

export default nextConfig
```

## Aprire il server di sviluppo da un altro indirizzo {#cfg-dev-origins}
sintassi: allowedDevOrigins: ['host']
cosa: In sviluppo Next.js rifiuta le richieste ai suoi file da host diversi da `localhost`: per provare dal telefono o da un tunnel aggiungi l’host a `allowedDevOrigins`.
cerca: allowedDevOrigins cross origin blocked dev tunnel ngrok telefono rete locale hmr
livello: medio

Si confronta solo il nome dell’host, senza porta. Il modello `*.tunnel.example.com` copre i sottodomini.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.20', '*.tunnel.example.com'],
}

export default nextConfig
```

## Alzare il limite delle Server Action {#cfg-server-actions}
sintassi: experimental: { serverActions: { bodySizeLimit, allowedOrigins } }
cosa: `bodySizeLimit` alza il limite di 1 MB del corpo (utile per upload); `allowedOrigins` aggiunge host fidati quando un proxy cambia l’intestazione `Host` e le azioni vengono rifiutate.
cerca: serverActions bodySizeLimit allowedOrigins upload limite 1mb origin mismatch proxy x-forwarded-host
livello: medio
vedi: next.azione-upload

Le due opzioni sono ancora dentro `experimental`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: '5mb', allowedOrigins: ['rubrica.example.com'] },
  },
}

export default nextConfig
```

## Definire profili di cacheLife personalizzati {#cfg-cache-life}
sintassi: cacheLife: { nome: { stale, revalidate, expire } }
cosa: Con Cache Components definisci profili con un nome tuo, per esempio `blog`, e li usi con `cacheLife('blog')` in tutto il progetto: la politica di durata sta in un solo posto.
cerca: cacheLife profili personalizzati custom profile blog stale revalidate expire configurazione cache
livello: medio
da: Next.js 16
vedi: next.cache-life

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  cacheLife: {
    blog: { stale: 3600, revalidate: 900, expire: 86400 },
  },
}

export default nextConfig
```

## Reindirizzare solo se manca un cookie {#cfg-redirects-has}
sintassi: { source, has | missing, destination, permanent }
cosa: Con `has` o `missing` il redirect scatta solo se la richiesta contiene (o non contiene) un cookie, un header o un parametro: qui chi non ha il cookie di sessione va al login.
cerca: redirects has missing cookie header query condizione redirect condizionale login config
livello: medio
vedi: next.redirect-config

Per controlli più complessi è meglio il proxy; questa forma è dichiarativa e non esegue codice.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/area/:path*', missing: [{ type: 'cookie', key: 'sessione' }], destination: '/login', permanent: false },
    ]
  },
}

export default nextConfig
```

## Capire le tre fasi dei rewrite {#cfg-rewrites-fasi}
sintassi: rewrites() { return { beforeFiles, afterFiles, fallback } }
cosa: `beforeFiles` vale prima di pagine e file statici, `afterFiles` dopo di loro e prima delle rotte dinamiche, `fallback` solo se nessuna rotta corrisponde: l’ordine decide chi vince.
cerca: rewrites beforeFiles afterFiles fallback ordine proxy esterno migrazione graduale pagina vecchia
livello: avanzato
vedi: next.rewrite-config

`fallback` è comodo per inoltrare a un sito vecchio le pagine che non sono state ancora migrate.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: '/blog/:slug', destination: '/articoli/:slug' }],
      afterFiles: [{ source: '/vecchio/:path*', destination: '/nuovo/:path*' }],
      fallback: [{ source: '/:path*', destination: 'https://example.com/:path*' }],
    }
  },
}

export default nextConfig
```

## Sostituire un modulo con Turbopack {#cfg-turbopack-alias}
sintassi: turbopack: { resolveAlias: { modulo: percorso } }
cosa: `resolveAlias` fa risolvere un nome di modulo a un altro file; con `browser` sostituisci un modulo Node (come `fs`) solo nel pacchetto del browser, dove non esiste.
cerca: turbopack resolveAlias alias modulo fs browser empty errore resolve fallback
livello: avanzato
da: Next.js 16

Meglio sistemare gli import: il client non dovrebbe mai importare moduli che usano `fs`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: { fs: { browser: './vuoto.ts' } },
  },
}

export default nextConfig
```

## Compilare pacchetti con transpilePackages {#cfg-transpile-packages}
sintassi: transpilePackages: ['@scope/pacchetto']
cosa: Elenca i pacchetti che Next.js deve compilare insieme all’app: serve quando una dipendenza in `node_modules` distribuisce TypeScript, JSX o sintassi moderna non compilata.
cerca: transpilePackages monorepo workspace libreria typescript non compilata Unexpected token
livello: medio
vedi: next.cfg-server-external

Con Turbopack i pacchetti di un monorepo (workspace) sono già compilati da soli. Un pacchetto non può stare anche in `serverExternalPackages`: la build si ferma.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@rubrica/componenti'],
}

export default nextConfig
```

## Reindirizzare www al dominio senza www {#cfg-redirect-www}
sintassi: { source: '/:path*', has: [{ type: 'host', value }], destination, permanent: true }
cosa: Con `has` di tipo `host` il redirect scatta solo per un dominio preciso: l’indirizzo con `www` porta a quello senza, così i motori di ricerca vedono un solo sito.
cerca: www non-www redirect dominio host canonico apex duplicati seo 308
livello: medio
vedi: next.cfg-redirects-has, next.canonical

Molte piattaforme lo fanno dalle impostazioni del dominio: controlla prima lì. Per il contrario (da senza `www` a con `www`) scambia i due domini. Il codice va in `next.config.ts`.

```ts
import type { NextConfig } from 'next'

export default {
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.example.com' }],
        destination: 'https://example.com/:path*',
        permanent: true,
      },
    ]
  },
} satisfies NextConfig
```
