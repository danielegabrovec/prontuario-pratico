---
argomento: route-handler
titolo: Route handler e API
intro: Creare endpoint HTTP con route.ts: metodi, richieste, risposte, cookie e intestazioni.
---

## Rispondere con JSON a una GET {#route-get}
sintassi: export async function GET() { return Response.json(dati) }
cosa: Un file `route.ts` esporta una funzione per ogni metodo HTTP; la cartella dà l’indirizzo: `app/api/contatti/route.ts` risponde a `/api/contatti`.
cerca: api rest endpoint json route.ts get response.json handler
concetto: rete.risposta-json
livello: base

Una cartella non può contenere sia `page.tsx` sia `route.ts` per lo stesso indirizzo.

```ts
// app/api/contatti/route.ts
const contatti = [{ id: 1, nome: 'Anna Bianchi' }, { id: 2, nome: 'Marco Conti' }]

export async function GET() {
  return Response.json(contatti)
}
```

## Leggere il corpo JSON di una POST {#route-post}
sintassi: const dati = await request.json()
cosa: `request.json()` legge il corpo inviato dal client; rispondi con un codice 201 quando hai creato qualcosa.
cerca: post body json creare risorsa 201 request status corpo richiesta
concetto: rete.json-entrata
livello: base

Non fidarti della forma del corpo: controlla i campi prima di usarli.

```ts
// app/api/contatti/route.ts
export async function POST(request: Request) {
  const { nome } = (await request.json()) as { nome?: string }
  if (!nome) return Response.json({ errore: 'Nome mancante' }, { status: 400 })
  return Response.json({ id: 3, nome }, { status: 201 })
}
```

## Leggere un parametro in un route handler {#route-parametro}
sintassi: { params }: { params: Promise<{ id: string }> }
cosa: Con una cartella dinamica il secondo argomento del metodo contiene `params`, che dalla 16 è una Promise da attendere.
cerca: dynamic route parametro id context params api dettaglio risorsa
concetto: rete.rotta-parametro
livello: base

```ts
// app/api/contatti/[id]/route.ts
type Contesto = { params: Promise<{ id: string }> }

export async function GET(_richiesta: Request, { params }: Contesto) {
  const { id } = await params
  return Response.json({ id: Number(id), nome: 'Anna Bianchi' })
}
```

## Leggere i parametri di ricerca in un endpoint {#route-query}
sintassi: request.nextUrl.searchParams.get('nome')
cosa: Con `NextRequest` l’indirizzo è già analizzato: `nextUrl.searchParams` dà accesso alla query string.
cerca: query string searchParams nexturl filtro parametri get nextrequest
concetto: rete.query-richiesta
livello: base

```ts
// app/api/contatti/route.ts
import type { NextRequest } from 'next/server'

export async function GET(richiesta: NextRequest) {
  const citta = richiesta.nextUrl.searchParams.get('citta') ?? 'tutte'
  return Response.json({ filtro: citta })
}
```

## Aggiornare ed eliminare con PUT e DELETE {#route-put-delete}
sintassi: export async function PUT / PATCH / DELETE
cosa: Ogni metodo HTTP è una funzione esportata con quel nome: `DELETE` di solito risponde 204, cioè riuscito e senza corpo.
cerca: put patch delete metodi http aggiornare eliminare 204 rest
livello: base

Un metodo non esportato risponde da solo 405 (metodo non consentito).

```ts
// app/api/contatti/[id]/route.ts
type Contesto = { params: Promise<{ id: string }> }

export async function PUT(richiesta: Request, { params }: Contesto) {
  const { id } = await params
  return Response.json({ id, ...(await richiesta.json()) })
}

export async function DELETE(_richiesta: Request, { params }: Contesto) {
  await params
  return new Response(null, { status: 204 })
}
```

## Leggere le intestazioni della richiesta {#route-header-lettura}
sintassi: request.headers.get('nome')
cosa: `headers` della richiesta è un oggetto `Headers`: i nomi non distinguono maiuscole e minuscole.
cerca: headers intestazioni authorization bearer token user-agent leggere
concetto: rete.intestazioni
livello: base

```ts
// app/api/profilo/route.ts
export async function GET(richiesta: Request) {
  const autorizzazione = richiesta.headers.get('authorization')
  if (!autorizzazione?.startsWith('Bearer ')) {
    return Response.json({ errore: 'Token mancante' }, { status: 401 })
  }
  return Response.json({ nome: 'Anna Bianchi' })
}
```

## Leggere e scrivere i cookie {#route-cookie}
sintassi: (await cookies()).get(nome) · .set(nome, valore)
cosa: Con `cookies()` leggi quelli della richiesta e ne imposti di nuovi nella risposta, senza costruire l’intestazione `Set-Cookie`.
cerca: cookies set get cookie sessione visita contatore route handler
concetto: rete.cookie
livello: base

```ts
// app/api/visite/route.ts
import { cookies } from 'next/headers'

export async function GET() {
  const archivio = await cookies()
  const visite = Number(archivio.get('visite')?.value ?? '0') + 1
  archivio.set('visite', String(visite), { httpOnly: true, maxAge: 3600 })
  return Response.json({ visite })
}
```

## Usare NextResponse {#next-response}
sintassi: NextResponse.json(dati, { status })
cosa: `NextResponse` estende `Response`: aggiunge `cookies`, `redirect` e `rewrite`, comodi quando devi modificare la risposta prima di inviarla.
cerca: nextresponse json cookies redirect rewrite next/server risposta
livello: base

```ts
// app/api/accesso/route.ts
import { NextResponse } from 'next/server'

export async function POST() {
  const risposta = NextResponse.json({ ok: true })
  risposta.cookies.set('sessione', 'abc123', { httpOnly: true, path: '/' })
  return risposta
}
```

## Reindirizzare da un route handler {#route-redirect}
sintassi: NextResponse.redirect(new URL('/percorso', request.url))
cosa: Restituisce una risposta di redirect; l’indirizzo di destinazione deve essere assoluto, quindi costruiscilo con `URL` dalla richiesta.
cerca: redirect route handler login url assoluto 307 nextresponse
concetto: web.reindirizza
livello: medio

```ts
// app/api/esci/route.ts
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(richiesta: NextRequest) {
  const risposta = NextResponse.redirect(new URL('/', richiesta.url))
  risposta.cookies.delete('sessione')
  return risposta
}
```

## Offrire un file da scaricare {#route-download}
sintassi: 'Content-Disposition': 'attachment; filename="nome.txt"'
cosa: L’intestazione `Content-Disposition: attachment` fa salvare la risposta come file invece di mostrarla nel browser.
cerca: download scarica file attachment content-disposition esporta salvare
concetto: rete.scarica
livello: medio

```ts
// app/api/note/route.ts
export async function GET() {
  return new Response('Anna Bianchi: chiamare lunedì\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="note.txt"',
    },
  })
}
```

## Ricevere un file con FormData {#route-formdata}
sintassi: const dati = await request.formData()
cosa: Legge un invio `multipart/form-data`, anche con file: il campo `File` ha `name`, `size` e `arrayBuffer()`.
cerca: upload file formdata multipart caricare allegato foto request
livello: medio

```ts
// app/api/carica/route.ts
export async function POST(richiesta: Request) {
  const dati = await richiesta.formData()
  const file = dati.get('foto')
  if (!(file instanceof File)) {
    return Response.json({ errore: 'Nessun file' }, { status: 400 })
  }
  return Response.json({ nome: file.name, byte: file.size })
}
```

## Leggere il corpo grezzo {#route-corpo-grezzo}
sintassi: await request.text()
cosa: Il corpo si legge una volta sola: con `text()` ottieni la stringa esatta ricevuta, necessaria per verificare le firme dei webhook.
cerca: raw body text webhook firma hmac corpo grezzo stripe verifica
livello: avanzato
vedi: next.ricetta-webhook

```ts
// app/api/webhook/route.ts
export async function POST(richiesta: Request) {
  const corpo = await richiesta.text()
  console.log('Ricevuti', corpo.length, 'caratteri')
  return new Response('ok')
}
```

## Gestire un JSON non valido {#route-errori}
sintassi: try { await request.json() } catch { … }
cosa: `request.json()` lancia un’eccezione se il corpo non è JSON: intercettala e rispondi 400 invece di lasciare un errore 500.
cerca: errore json non valido 400 try catch bad request validazione api
concetto: errore.cattura
livello: base

```ts
// app/api/contatti/route.ts
export async function POST(richiesta: Request) {
  let dati: unknown
  try {
    dati = await richiesta.json()
  } catch {
    return Response.json({ errore: 'JSON non valido' }, { status: 400 })
  }
  return Response.json({ ricevuto: dati }, { status: 201 })
}
```

## Consentire richieste da un altro sito {#route-cors}
sintassi: export async function OPTIONS() { … }
cosa: Per le richieste da un altro dominio rispondi al preflight `OPTIONS` e aggiungi le intestazioni `Access-Control-*` a ogni risposta.
cerca: cors cross-origin access-control preflight options origin dominio
concetto: rete.cors
livello: medio

```ts
// app/api/pubblico/route.ts
const cors = {
  'Access-Control-Allow-Origin': 'https://example.com',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: cors })
}

export async function GET() {
  return Response.json({ ok: true }, { headers: cors })
}
```

## Invalidare la cache da un endpoint {#route-revalidate}
sintassi: revalidateTag(tag, 'max')
cosa: Un route handler può invalidare i dati con tag: utile come webhook chiamato da un CMS quando un contenuto cambia.
cerca: revalidateTag webhook cms invalidare cache endpoint tag aggiorna
livello: avanzato

Proteggilo con un segreto, altrimenti chiunque può svuotare la cache.

```ts
// app/api/rivalida/route.ts
import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'

export async function POST(richiesta: NextRequest) {
  const tag = richiesta.nextUrl.searchParams.get('tag')
  if (!tag) return Response.json({ errore: 'Manca il tag' }, { status: 400 })
  revalidateTag(tag, 'max')
  return Response.json({ rivalidato: tag })
}
```

## Inviare una risposta a pezzi {#route-stream}
sintassi: new Response(new ReadableStream({ start(controllo) { … } }))
cosa: Una risposta con un `ReadableStream` parte subito e continua man mano che metti i dati in coda: utile per esportazioni lunghe e per testo generato poco per volta.
cerca: stream readablestream streaming risposta chunk testo progressivo enqueue lungo
concetto: rete.risposta-a-pezzi
livello: medio
vedi: next.route-sse

```ts
// app/api/righe/route.ts
export async function GET() {
  const testo = new TextEncoder()
  const flusso = new ReadableStream({
    async start(controllo) {
      for (let i = 1; i <= 3; i++) {
        controllo.enqueue(testo.encode(`riga ${i}\n`))
        await new Promise((fine) => setTimeout(fine, 500))
      }
      controllo.close()
    },
  })
  return new Response(flusso, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
```

## Mandare aggiornamenti con Server-Sent Events {#route-sse}
sintassi: Content-Type: text/event-stream
cosa: Le Server-Sent Events tengono aperta la connessione e mandano righe `data:` al browser, che le legge con `EventSource`; si ferma quando `richiesta.signal` scatta.
cerca: sse server-sent events eventsource tempo reale notifiche push text/event-stream live
concetto: rete.eventi-server
livello: avanzato
vedi: next.route-stream

Dietro Nginx serve disattivare il buffer (`proxy_buffering off`), altrimenti gli eventi arrivano tutti insieme.

```ts
// app/api/eventi/route.ts
export async function GET(richiesta: Request) {
  const testo = new TextEncoder()
  const flusso = new ReadableStream({
    start(controllo) {
      const invia = () => controllo.enqueue(testo.encode(`data: ${new Date().toISOString()}\n\n`))
      const timer = setInterval(invia, 1000)
      richiesta.signal.addEventListener('abort', () => { clearInterval(timer); controllo.close() })
    },
  })
  const intestazioni = { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform' }
  return new Response(flusso, { headers: intestazioni })
}
```

## Fermare il lavoro se il client se ne va {#route-signal}
sintassi: richiesta.signal.aborted
cosa: Il `signal` della richiesta passa ad `aborted` quando il client chiude la connessione: controllalo nei cicli lunghi per non sprecare lavoro.
cerca: signal abort annullare richiesta client disconnesso chiusa connessione ciclo lungo
livello: medio

Puoi anche passare lo stesso `signal` a un `fetch` interno, che si annulla da solo.

```ts
// app/api/lungo/route.ts
export async function GET(richiesta: Request) {
  const passi: string[] = []
  for (let i = 0; i < 10; i++) {
    if (richiesta.signal.aborted) break
    await new Promise((fine) => setTimeout(fine, 200))
    passi.push(`passo ${i}`)
  }
  return Response.json(passi)
}
```

## Esportare i metodi HTTP di un route handler {#route-metodi}
sintassi: export async function GET | POST | PUT | PATCH | DELETE | HEAD | OPTIONS
cosa: Ogni metodo HTTP è una funzione esportata con il suo nome; un metodo non esportato risponde 405, e `OPTIONS` è creato da Next.js con l’intestazione `Allow` giusta.
cerca: metodi http head options 405 method not allowed allow route esportare funzione
livello: base
vedi: next.route-cors

Aggiungi `HEAD` solo se vuoi intestazioni particolari senza corpo.

```ts
// app/api/stato/route.ts
export async function HEAD() {
  return new Response(null, { headers: { 'X-Versione': '3' } })
}

export async function GET() {
  return Response.json({ versione: 3 })
}
```

## Rendere statica o rivalidare una GET {#route-statico}
sintassi: export const dynamic = 'force-static'
cosa: Dalla 15 un `GET` non è più in cache da solo; con `force-static` il risultato è prodotto alla build e con `revalidate` si rigenera ogni N secondi.
cerca: get statico force-static revalidate route handler cache build json generato isr
livello: medio
vedi: next.route-use-cache

Vale senza Cache Components: con `cacheComponents` queste opzioni non esistono più.

```ts
// app/api/versione/route.ts
export const dynamic = 'force-static'
export const revalidate = 3600

export function GET() {
  return Response.json({ versione: '1.0' })
}
```

## Mettere in cache una GET con use cache {#route-use-cache}
sintassi: funzione 'use cache' chiamata dal GET
cosa: Con `cacheComponents` metti il dato in una funzione con `use cache` e `cacheLife`: il route handler resta semplice e la cache si controlla come nelle pagine.
cerca: route handler use cache cacheLife cache components get json cache endpoint
livello: medio
da: Next.js 16
vedi: next.use-cache, next.route-statico

```ts
// app/api/gruppi/route.ts
import { cacheLife } from 'next/cache'

async function leggiGruppi() {
  'use cache'
  cacheLife('hours')
  return ['Famiglia', 'Amici', 'Lavoro']
}

export async function GET() {
  return Response.json(await leggiGruppi())
}
```

## Tipizzare params con RouteContext {#route-context-tipo}
sintassi: RouteContext<'/api/contatti/[id]'>
cosa: Tipo globale generato da `next typegen`: dà a `params` la forma giusta per quella rotta, senza scrivere `{ params: Promise<{ id: string }> }` a mano.
cerca: routecontext tipi params route handler typegen contesto generato
livello: medio
prova: doc
vedi: next.typegen, next.route-parametro

```ts
// app/api/contatti/[id]/route.ts
export async function GET(_richiesta: Request, contesto: RouteContext<'/api/contatti/[id]'>) {
  const { id } = await contesto.params
  return Response.json({ id })
}
```

## Dire a CDN e browser quanto tenere la risposta {#route-cache-control}
sintassi: headers: { 'Cache-Control': 'public, s-maxage=60' }
cosa: Con `Cache-Control` un’API risponde da cache di CDN e browser: `s-maxage` vale per le cache condivise, `stale-while-revalidate` serve il vecchio dato mentre si aggiorna.
cerca: cache-control s-maxage stale-while-revalidate cdn max-age intestazione api cache http
livello: medio

Non mettere `public` su risposte che dipendono dal cookie o dall’utente.

```ts
// app/api/gruppi/route.ts
export function GET() {
  return Response.json(['Famiglia', 'Amici'], {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  })
}
```

## Pubblicare un feed RSS {#route-xml}
sintassi: new Response(xml, { headers: { 'Content-Type': 'application/rss+xml' } })
cosa: Un route handler può rispondere con testo qualsiasi: per RSS, XML o testo semplice serve il `Content-Type` giusto; la cartella `feed.xml` dà l’indirizzo `/feed.xml`.
cerca: rss feed xml atom testo content-type sitemap manuale risposta non json
livello: medio

```ts
// app/feed.xml/route.ts
export function GET() {
  const xml = `<?xml version='1.0' encoding='UTF-8'?>
<rss version='2.0'><channel>
  <title>Novità della rubrica</title>
  <link>https://example.com</link>
  <item><title>Nuovo contatto</title></item>
</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
```

## Rispondere con un’immagine o un file binario {#route-binario}
sintassi: new Response(buffer, { headers: { 'Content-Type': … } })
cosa: Un `Buffer` o un `Uint8Array` come corpo, più `Content-Type` e `Content-Length`, servono immagini, PDF o file generati dal codice.
cerca: binario buffer immagine png pdf uint8array content-length file generato risposta bytes
concetto: rete.risposta-file
livello: medio
vedi: next.route-download

```ts
// app/api/pixel/route.ts
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

export function GET() {
  const corpo = new Uint8Array(Buffer.from(PNG, 'base64'))
  return new Response(corpo, {
    headers: { 'Content-Type': 'image/png', 'Content-Length': String(corpo.length) },
  })
}
```

## Riconoscere browser, dispositivo e bot {#route-user-agent}
sintassi: userAgent(richiesta)
cosa: L’helper `userAgent` legge l’intestazione `User-Agent` e restituisce browser, sistema, motore, dispositivo e `isBot`.
cerca: userAgent isBot browser device mobile bot crawler sistema operativo next/server
livello: base

L’intestazione si falsifica con facilità: non usarla per decisioni di sicurezza.

```ts
// app/api/client/route.ts
import { userAgent, type NextRequest } from 'next/server'

export function GET(richiesta: NextRequest) {
  const { browser, device, isBot } = userAgent(richiesta)
  return Response.json({ browser: browser.name, tipo: device.type ?? 'desktop', bot: isBot })
}
```

## Leggere l’indirizzo IP del client {#route-ip}
sintassi: richiesta.headers.get('x-forwarded-for')
cosa: `request.ip` non esiste più dalla 15: l’indirizzo arriva dall’intestazione `x-forwarded-for`, impostata dal proxy o dalla piattaforma; il primo valore è il client.
cerca: ip client indirizzo x-forwarded-for request.ip rimosso rate limit geolocalizzazione
livello: base

Fidati dell’intestazione solo dietro un proxy che la riscrive: altrimenti il client può inventarla.

```ts
// app/api/ip/route.ts
export function GET(richiesta: Request) {
  const elenco = richiesta.headers.get('x-forwarded-for') ?? ''
  const ip = elenco.split(',')[0]?.trim() || 'sconosciuto'
  return Response.json({ ip })
}
```

## Inoltrare a un’API esterna nascondendo la chiave {#route-proxy-api}
sintassi: return new Response(upstream.body, …)
cosa: Il browser chiama la tua rotta e il server aggiunge la chiave segreta prima di inoltrare la richiesta: la chiave non compare mai nel codice del client.
cerca: proxy api esterna chiave segreta bff inoltrare backend for frontend token
livello: medio
vedi: next.fetch-intestazioni

Inoltra solo ciò che serve: un proxy aperto a qualunque indirizzo è una falla di sicurezza.

```ts
// app/api/meteo/route.ts
export async function GET() {
  const upstream = await fetch('https://example.com/api/meteo', {
    headers: { 'X-Api-Key': process.env.METEO_KEY ?? '' },
  })
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json' },
  })
}
```
