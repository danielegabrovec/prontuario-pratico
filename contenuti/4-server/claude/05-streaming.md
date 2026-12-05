---
argomento: streaming
titolo: Streaming delle risposte
intro: Ricevere il testo mentre il modello lo scrive, poi il messaggio completo con `finalMessage()`.
---

## Ricevere il testo a pezzi {#stream-testo}
sintassi: client.messages.stream(parametri).on('text', (pezzo) => …)
cosa: Apre uno stream e chiama la funzione a ogni pezzo di testo: l’utente vede la risposta mentre viene scritta.
cerca: stream streaming tempo reale SSE delta text event pezzi progressivo typing
concetto: ia.streaming
livello: base
vedi: claude.stream-finale, claude.stream-eventi, claude.streaming-pagina

Usa lo streaming per le risposte lunghe (con `max_tokens` alto): una richiesta normale resterebbe ferma fino alla fine.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const stream = claude.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  messages: [{ role: 'user', content: 'Racconta una storia breve su Elena Costa.' }],
})
stream.on('text', (pezzo) => process.stdout.write(pezzo))
await stream.finalMessage()
```

## Scorrere gli eventi dello stream {#stream-eventi}
sintassi: for await (const evento of stream) { … }
cosa: Ogni evento ha un `type`; il testo arriva negli eventi `content_block_delta` con `delta.type === 'text_delta'`.
cerca: for await eventi content_block_delta text_delta iterare async iterator SSE
concetto: ia.streaming
livello: medio
vedi: claude.stream-testo, claude.stream-fine

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const stream = claude.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  messages: [{ role: 'user', content: 'Scrivi tre consigli per una rubrica ordinata.' }],
})
for await (const evento of stream) {
  if (evento.type === 'content_block_delta' && evento.delta.type === 'text_delta') {
    process.stdout.write(evento.delta.text)
  }
}
```

## Ottenere il messaggio completo alla fine {#stream-finale}
sintassi: await stream.finalMessage()
cosa: Aspetta la fine dello stream e restituisce lo stesso `Message` di `create`, con `content`, `stop_reason` e `usage`.
cerca: finalMessage messaggio finale completo usage stop_reason promise fine stream
livello: base
vedi: claude.stream-testo, claude.usage

Non avvolgere gli eventi `.on()` in una `new Promise`: `finalMessage()` gestisce già fine, errori e interruzioni.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const stream = claude.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  messages: [{ role: 'user', content: 'Descrivi il gruppo Amici.' }],
})
stream.on('text', (pezzo) => process.stdout.write(pezzo))
const messaggio = await stream.finalMessage()
console.log(`\n${messaggio.stop_reason}, ${messaggio.usage.output_tokens} token`)
```

## Leggere la fine dagli eventi {#stream-fine}
sintassi: evento.type === 'message_delta' → evento.delta.stop_reason
cosa: L’evento `message_delta` arriva verso la fine e porta il motivo dello stop e i token di uscita.
cerca: message_delta message_stop stop_reason usage eventi fine stream output_tokens
livello: avanzato
vedi: claude.stream-eventi, claude.stop-reason

L’ordine degli eventi è `message_start`, poi per ogni blocco `content_block_start`, `content_block_delta`, `content_block_stop`, infine `message_delta` e `message_stop`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const stream = claude.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  messages: [{ role: 'user', content: 'Elenca i gruppi della rubrica.' }],
})
for await (const evento of stream) {
  if (evento.type === 'message_delta') {
    console.log(evento.delta.stop_reason, evento.usage.output_tokens)
  }
}
```

## Mostrare il ragionamento in streaming {#stream-thinking}
sintassi: thinking: { type: 'adaptive', display: 'summarized' } · delta.type === 'thinking_delta'
cosa: Con `display: 'summarized'` arriva anche il riassunto del ragionamento, negli eventi `thinking_delta`, prima del testo.
cerca: thinking ragionamento streaming thinking_delta display summarized pensiero mostrare
livello: avanzato
vedi: claude.thinking-mostra, claude.stream-eventi

Senza `display` il testo del ragionamento resta vuoto.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const stream = claude.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  thinking: { type: 'adaptive', display: 'summarized' },
  messages: [{ role: 'user', content: 'Quanti contatti servono per riempire 3 gruppi da 4?' }],
})
for await (const evento of stream) {
  if (evento.type !== 'content_block_delta') continue
  if (evento.delta.type === 'thinking_delta') process.stdout.write(`[pensa] ${evento.delta.thinking}`)
  if (evento.delta.type === 'text_delta') process.stdout.write(evento.delta.text)
}
```

## Ricevere il testo a pezzi in Python {#stream-python}
sintassi: with client.messages.stream(…) as stream: for testo in stream.text_stream
cosa: In Python lo stream si apre con `with`; `text_stream` restituisce solo i pezzi di testo, uno alla volta.
cerca: python streaming text_stream with context manager flush print pezzi
concetto: ia.streaming
livello: base
prova: sintassi
vedi: claude.stream-testo

`stream.get_final_message()` dà il messaggio completo alla fine.

```python
import anthropic

claude = anthropic.Anthropic()
with claude.messages.stream(
    model='claude-opus-5-5',
    max_tokens=64000,
    messages=[{'role': 'user', 'content': 'Racconta una storia breve.'}],
) as stream:
    for testo in stream.text_stream:
        print(testo, end='', flush=True)
```
