---
argomento: immagini-pdf
titolo: Immagini, PDF e file
intro: Mandare al modello immagini e documenti PDF, in base64, per indirizzo o caricati una volta con la Files API.
---

## Mandare un’immagine dal disco {#immagine-base64}
sintassi: { type: 'image', source: { type: 'base64', media_type, data } }
cosa: Legge un’immagine, la codifica in base64 e la mette in un blocco `image` accanto alla domanda.
cerca: vision immagine foto base64 png jpeg readFileSync descrivere visione screenshot
concetto: ia.immagine
livello: base
vedi: claude.immagine-url, claude.descrivi-foto

`media_type` può essere `image/jpeg`, `image/png`, `image/gif` o `image/webp` e deve corrispondere al file.

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()
const dati = readFileSync('biglietto-da-visita.png').toString('base64')
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: 'image/png', data: dati } },
    { type: 'text', text: 'Trascrivi nome, telefono ed email.' },
  ] }],
})
```

## Mandare un’immagine da un indirizzo web {#immagine-url}
sintassi: { type: 'image', source: { type: 'url', url } }
cosa: Invece di leggere e codificare il file, passi l’URL pubblico dell’immagine nel blocco `image`.
cerca: immagine url link https remota vision indirizzo web
concetto: ia.immagine
livello: base
vedi: claude.immagine-base64

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'url', url: 'https://example.com/foto-gruppo.jpg' } },
    { type: 'text', text: 'Quante persone ci sono nella foto?' },
  ] }],
})
```

## Confrontare più immagini {#immagini-confronta}
sintassi: content: [immagine, immagine, { type: 'text', text }]
cosa: In un messaggio puoi mettere più blocchi `image`: il modello li vede tutti, nell’ordine, insieme alla domanda.
cerca: più immagini confronto differenze due foto multiple vision prima dopo
livello: medio
vedi: claude.immagine-base64

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()
const immagine = (file: string): Anthropic.ImageBlockParam => ({
  type: 'image', source: { type: 'base64', media_type: 'image/png', data: readFileSync(file).toString('base64') },
})
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: [
    immagine('rubrica-prima.png'), immagine('rubrica-dopo.png'),
    { type: 'text', text: 'Quali contatti sono cambiati tra le due schermate?' },
  ] }],
})
```

## Mandare un PDF {#pdf-base64}
sintassi: { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } }
cosa: Un blocco `document` porta un PDF intero, codificato in base64, insieme alla domanda che lo riguarda.
cerca: pdf documento document base64 application/pdf leggere file allegato pagine
livello: base
vedi: claude.riassumi-pdf, claude.file-carica

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()
const pdf = readFileSync('elenco-contatti.pdf').toString('base64')
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: [
    { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf } },
    { type: 'text', text: 'Quanti contatti ci sono nel gruppo Lavoro?' },
  ] }],
})
```

## Caricare un file con la Files API {#file-carica}
sintassi: await client.files.upload({ file: await toFile(stream, nome, { type }) })
cosa: Carica il file una volta sola e restituisce un `id` da riusare in più richieste, senza rimandare i byte ogni volta.
cerca: files api upload caricare file_id toFile createReadStream riuso allegato
concetto: servizio.carica-file
livello: avanzato
vedi: claude.file-usa

I file restano salvati finché non li cancelli con `client.files.delete(id)`; la Files API non c’è su Amazon Bedrock e Google Vertex AI.

```ts
import Anthropic, { toFile } from '@anthropic-ai/sdk'
import { createReadStream } from 'node:fs'

const claude = new Anthropic()
const caricato = await claude.files.upload({
  file: await toFile(createReadStream('elenco-contatti.pdf'), 'elenco-contatti.pdf', { type: 'application/pdf' }),
})
console.log(caricato.id, caricato.size_bytes)
```

## Usare un file caricato in un messaggio {#file-usa}
sintassi: { type: 'document', source: { type: 'file', file_id } }
cosa: Al posto dei byte metti l’`id` restituito da `files.upload`: vale per i PDF (`document`) e per le immagini (`image`).
cerca: file_id document source file riuso files api allegato caricato
livello: avanzato
vedi: claude.file-carica, claude.pdf-base64

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const idFile = 'file_0123456789'
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: [
    { type: 'document', source: { type: 'file', file_id: idFile }, title: 'Elenco contatti' },
    { type: 'text', text: 'Elenca le persone del gruppo Famiglia.' },
  ] }],
})
```
