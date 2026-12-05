---
argomento: middleware
titolo: Proxy (ex middleware)
intro: Dalla 16 il file middleware.ts si chiama proxy.ts: codice che gira prima di ogni richiesta.
---

## Creare il file proxy.ts {#proxy-base}
sintassi: export function proxy(request: NextRequest)
cosa: Un solo file `proxy.ts` nella radice del progetto (accanto ad `app`) viene eseguito prima che la richiesta arrivi alle rotte.
cerca: proxy.ts middleware.ts rinominato prima della richiesta nextrequest nextresponse
concetto: rete.middleware
livello: base
vedi: next.middleware-in-proxy

Il nome della funzione esportata è `proxy` (oppure l’export predefinito). Con `src/` il file va in `src/proxy.ts`.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  console.log('Richiesta a', richiesta.nextUrl.pathname)
  return NextResponse.next()
}
```

## Passare da middleware a proxy {#middleware-in-proxy}
sintassi: npx @next/codemod@latest middleware-to-proxy .
cosa: Nella 16 `middleware.ts` è deprecato e rinominato `proxy.ts`: il codemod cambia il nome del file e della funzione esportata.
cerca: migrazione middleware proxy rinomina codemod deprecato 16 aggiornare
livello: base
prova: fermo

Il runtime di `proxy` è sempre Node.js: l’opzione `runtime` non esiste. Chi usa ancora l’edge runtime deve tenere `middleware.ts`.

```bash
npx @next/codemod@latest middleware-to-proxy .
# oppure a mano
git mv middleware.ts proxy.ts
```

## Limitare il proxy ad alcune rotte {#proxy-matcher}
sintassi: export const config = { matcher: [percorsi] }
cosa: Senza `matcher` il proxy gira su ogni richiesta, anche su file statici e immagini; con `matcher` indichi solo i percorsi che gli interessano.
cerca: matcher percorsi config path pattern :path* limitare rotte filtro
concetto: rete.middleware
livello: base

I valori di `matcher` devono essere costanti scritte nel file: variabili e calcoli sono ignorati.

```ts
// proxy.ts
import { NextResponse } from 'next/server'

export function proxy() {
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/account'],
}
```

## Escludere file statici e API {#proxy-matcher-negativo}
sintassi: matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
cosa: Un’espressione con lookahead negativo fa girare il proxy su tutte le pagine tranne quelle elencate: tipico quando serve su quasi tutto il sito.
cerca: matcher regex esclusione negative lookahead static api favicon immagini
livello: base

```ts
// proxy.ts
import { NextResponse } from 'next/server'

export function proxy() {
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

## Filtrare il proxy per header e cookie {#proxy-matcher-has}
sintassi: matcher: [{ source, has, missing }]
cosa: Con `has` il proxy gira solo se la richiesta contiene un certo header, cookie o parametro; con `missing` solo se manca.
cerca: matcher has missing cookie header condizione source type
livello: avanzato

```ts
// proxy.ts
import { NextResponse } from 'next/server'

export function proxy() {
  return NextResponse.next()
}

export const config = {
  matcher: [{ source: '/area/:path*', missing: [{ type: 'cookie', key: 'sessione' }] }],
}
```

## Reindirizzare dal proxy {#proxy-redirect}
sintassi: NextResponse.redirect(new URL('/nuova', request.url))
cosa: Restituisce un redirect prima che la pagina sia cercata: l’indirizzo di destinazione va costruito come URL assoluto dalla richiesta.
cerca: redirect proxy reindirizzare url assoluto vecchio indirizzo 307
concetto: web.reindirizza
livello: base
vedi: next.redirect-config

Per elenchi lunghi di redirect statici è più semplice `redirects()` in `next.config.ts`.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (richiesta.nextUrl.pathname === '/rubrica-vecchia') {
    return NextResponse.redirect(new URL('/rubrica', richiesta.url))
  }
}

export const config = { matcher: '/rubrica-vecchia' }
```

## Riscrivere un indirizzo {#proxy-rewrite}
sintassi: NextResponse.rewrite(new URL('/altra', request.url))
cosa: Mostra il contenuto di un’altra rotta mantenendo nel browser l’indirizzo originale: utile per varianti di pagina o test A/B.
cerca: rewrite riscrittura ab test variante url invariato proxy alias
livello: medio

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (richiesta.cookies.get('variante')?.value === 'b') {
    return NextResponse.rewrite(new URL('/home-b', richiesta.url))
  }
}

export const config = { matcher: '/' }
```

## Passare un header alla pagina {#proxy-header-richiesta}
sintassi: NextResponse.next({ request: { headers } })
cosa: Copia gli header della richiesta, aggiungine uno e passalo con `next`: i Server Component lo leggono con `headers()`.
cerca: header richiesta inoltrare x-custom headers() pagina pathname x-pathname percorso
concetto: rete.intestazioni
livello: medio

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const intestazioni = new Headers(richiesta.headers)
  intestazioni.set('x-percorso', richiesta.nextUrl.pathname)
  return NextResponse.next({ request: { headers: intestazioni } })
}
```

## Aggiungere header alla risposta {#proxy-header-risposta}
sintassi: risposta.headers.set(nome, valore)
cosa: Crea la risposta con `NextResponse.next()` e aggiungi gli header di sicurezza o di debug che devono comparire su tutte le pagine.
cerca: header risposta sicurezza x-frame-options csp nosniff sicurezza proxy
concetto: rete.intestazioni
livello: medio

```ts
// proxy.ts
import { NextResponse } from 'next/server'

export function proxy() {
  const risposta = NextResponse.next()
  risposta.headers.set('X-Content-Type-Options', 'nosniff')
  risposta.headers.set('X-Frame-Options', 'DENY')
  return risposta
}
```

## Leggere e scrivere i cookie nel proxy {#proxy-cookie}
sintassi: request.cookies.get(nome) · risposta.cookies.set(nome, valore)
cosa: `NextRequest` ha `cookies` per leggere quelli in arrivo; `NextResponse` per impostare quelli da mandare al browser.
cerca: cookies proxy leggere impostare cookie richiesta risposta visita
concetto: rete.cookie
livello: base

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const risposta = NextResponse.next()
  if (!richiesta.cookies.has('visitatore')) {
    risposta.cookies.set('visitatore', crypto.randomUUID(), { maxAge: 60 * 60 * 24 * 30 })
  }
  return risposta
}
```

## Proteggere un’area riservata {#proxy-protezione}
sintassi: if (!request.cookies.has('sessione')) redirect
cosa: Un controllo veloce sul cookie manda al login chi non ha una sessione; è una scorciatoia, non l’unica difesa.
cerca: login protezione area riservata auth sessione cookie redirect dashboard
livello: medio
vedi: next.ricetta-area-protetta

Il proxy non sostituisce il controllo dei permessi nei dati e nelle Server Action: verifica la sessione anche lì.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (!richiesta.cookies.has('sessione')) {
    return NextResponse.redirect(new URL('/login', richiesta.url))
  }
  return NextResponse.next()
}

export const config = { matcher: '/dashboard/:path*' }
```

## Rispondere direttamente dal proxy {#proxy-risposta-diretta}
sintassi: return Response.json(dati, { status })
cosa: Il proxy può restituire una risposta senza passare dalle rotte: per esempio un 401 in JSON a chi chiama le API senza token.
cerca: risposta diretta 401 403 api token blocco json proxy status
livello: medio

```ts
// proxy.ts
import type { NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (!richiesta.headers.get('authorization')) {
    return Response.json({ errore: 'Token mancante' }, { status: 401 })
  }
}

export const config = { matcher: '/api/privato/:path*' }
```

## Scegliere la lingua dall’intestazione del browser {#proxy-lingua}
sintassi: request.headers.get('accept-language')
cosa: Legge la lingua preferita dal browser e reindirizza la home al prefisso giusto, per esempio `/it` o `/en`.
cerca: lingua i18n accept-language locale prefisso redirect internazionalizzazione
livello: avanzato

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const lingua = richiesta.headers.get('accept-language')?.startsWith('it') ? 'it' : 'en'
  return NextResponse.redirect(new URL(`/${lingua}`, richiesta.url))
}

export const config = { matcher: '/' }
```

## Mettere lavoro in coda con waitUntil {#proxy-wait-until}
sintassi: proxy(request, event) · event.waitUntil(promessa)
cosa: Il secondo argomento tiene in vita il proxy finché una Promise non finisce: log e statistiche partono dopo la risposta, senza rallentarla.
cerca: waitUntil event nextfetchevent log analytics background dopo risposta
concetto: rete.dopo-risposta
livello: avanzato

```ts
// proxy.ts
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest, evento: NextFetchEvent) {
  evento.waitUntil(
    fetch('https://example.com/log', { method: 'POST', body: richiesta.nextUrl.pathname }),
  )
  return NextResponse.next()
}
```

## Impostare la Content Security Policy con nonce {#proxy-csp-nonce}
sintassi: Content-Security-Policy: script-src 'nonce-…' 'strict-dynamic'
cosa: Il proxy crea un nonce a ogni richiesta e lo mette nell’intestazione della CSP: Next.js lo applica ai suoi script e blocca quelli iniettati da un attaccante.
cerca: csp content security policy nonce strict-dynamic xss sicurezza script-src x-nonce
livello: avanzato

Il nonce cambia a ogni richiesta, quindi le pagine devono essere dinamiche. In sviluppo serve anche `'unsafe-eval'`.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; frame-ancestors 'none'`
  const intestazioni = new Headers(richiesta.headers)
  intestazioni.set('x-nonce', nonce)
  intestazioni.set('Content-Security-Policy', csp)
  const risposta = NextResponse.next({ request: { headers: intestazioni } })
  risposta.headers.set('Content-Security-Policy', csp)
  return risposta
}
```

## Proteggere un’anteprima con password {#proxy-auth-basic}
sintassi: WWW-Authenticate: Basic realm="…"
cosa: Il proxy risponde 401 con `WWW-Authenticate` finché il browser non manda utente e password: un accesso semplice per siti di prova o staging.
cerca: basic auth password staging anteprima 401 www-authenticate protezione sito accesso browser
livello: medio

È un controllo minimo: usalo con HTTPS e per ambienti non pubblici, non per proteggere dati veri.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const atteso = `Basic ${btoa(`${process.env.ANTEPRIMA_UTENTE}:${process.env.ANTEPRIMA_PASSWORD}`)}`
  if (richiesta.headers.get('authorization') === atteso) return NextResponse.next()
  return new Response('Accesso riservato', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Anteprima"' },
  })
}
```

## Forzare HTTPS dietro un proxy {#proxy-https}
sintassi: request.headers.get('x-forwarded-proto')
cosa: Quando un bilanciatore fa da terminatore TLS, l’app vede HTTP: l’intestazione `x-forwarded-proto` dice che cosa ha usato il visitatore, e il proxy lo reindirizza su HTTPS.
cerca: https redirect forzare ssl x-forwarded-proto http sicuro terminazione tls 308
livello: base

Molte piattaforme lo fanno da sole: verifica prima di aggiungere il codice.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (richiesta.headers.get('x-forwarded-proto') === 'http') {
    const indirizzo = richiesta.nextUrl.clone()
    indirizzo.protocol = 'https'
    return NextResponse.redirect(indirizzo, 308)
  }
}
```

## Bloccare i bot sulle API {#proxy-bot}
sintassi: userAgent(request).isBot
cosa: L’helper `userAgent` riconosce i crawler più noti: il proxy può rifiutarli su certi percorsi o servire loro una versione diversa.
cerca: bot crawler scraper user-agent isBot blocco 403 api robots proxy
livello: medio
vedi: next.route-user-agent

Chi vuole scavalcare il controllo cambia lo `User-Agent`: non è una difesa contro attacchi veri.

```ts
// proxy.ts
import { NextResponse, userAgent, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (userAgent(richiesta).isBot) {
    return new Response('Accesso negato ai bot', { status: 403 })
  }
  return NextResponse.next()
}

export const config = { matcher: '/api/:path*' }
```

## Servire un sottodominio per ogni cliente {#proxy-multi-tenant}
sintassi: NextResponse.rewrite(new URL(`/clienti/${cliente}…`, request.url))
cosa: Il proxy legge l’host (`anna.rubrica.example.com`) e riscrive verso la cartella del cliente: un solo progetto serve molti siti con indirizzi diversi.
cerca: multi tenant sottodominio host rewrite saas cliente dominio personalizzato tenant
livello: medio

Metti nel `matcher` l’esclusione di file statici e API, come nell’esempio dedicato.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const host = richiesta.headers.get('host') ?? ''
  const cliente = host.split('.')[0]
  if (host.endsWith('.rubrica.example.com') && cliente !== 'www') {
    return NextResponse.rewrite(new URL(`/clienti/${cliente}${richiesta.nextUrl.pathname}`, richiesta.url))
  }
}
```

## Mettere il sito in manutenzione con una variabile {#proxy-manutenzione}
sintassi: NextResponse.rewrite(new URL('/manutenzione', request.url), { status: 503 })
cosa: Con `MANUTENZIONE=1` ogni pagina mostra la rotta `/manutenzione` con codice 503: i motori di ricerca capiscono che l’interruzione è temporanea.
cerca: manutenzione maintenance mode 503 chiusura sito variabile ambiente rewrite temporaneo
livello: medio

La variabile si legge a ogni richiesta, ma si cambia nell’ambiente del server: di solito serve un riavvio.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  if (process.env.MANUTENZIONE === '1' && richiesta.nextUrl.pathname !== '/manutenzione') {
    return NextResponse.rewrite(new URL('/manutenzione', richiesta.url), { status: 503 })
  }
}
```

## Limitare le richieste per indirizzo IP {#proxy-limita-richieste}
sintassi: Map<ip, { conteggio, scade }> nel proxy
cosa: Un contatore in memoria blocca con 429 chi supera il limite in una finestra di tempo: protegge le API da abusi semplici.
cerca: rate limit limitare richieste 429 too many requests ip abuso brute force
concetto: rete.limita-richieste
livello: avanzato

Il contatore vive in una sola istanza: con più server o serverless serve un archivio condiviso, per esempio Redis.

```ts
// proxy.ts
const richieste = new Map<string, { conteggio: number; scade: number }>()

export function proxy(richiesta: Request) {
  const ip = richiesta.headers.get('x-forwarded-for')?.split(',')[0] ?? 'locale'
  const ora = Date.now()
  const voce = richieste.get(ip)
  if (!voce || voce.scade < ora) richieste.set(ip, { conteggio: 1, scade: ora + 60_000 })
  else if (++voce.conteggio > 30) return new Response('Troppe richieste', { status: 429 })
}

export const config = { matcher: '/api/:path*' }
```
