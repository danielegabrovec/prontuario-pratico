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

## Rotta con un parametro {#route-parametro}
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
concetto: rete.parametri-query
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
