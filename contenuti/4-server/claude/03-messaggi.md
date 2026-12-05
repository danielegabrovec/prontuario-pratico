---
argomento: messaggi
titolo: Messaggi e risposte
intro: La chiamata `messages.create`, i blocchi della risposta, il motivo dello stop e i token usati.
---

## I tre parametri obbligatori {#parametri-obbligatori}
sintassi: { model, max_tokens, messages }
cosa: Ogni richiesta dice quale modello usare, il tetto ai token di uscita e l’elenco dei messaggi, che comincia sempre con `user`.
cerca: model max_tokens messages richiesta body parametri required 400 invalid_request_error
concetto: ia.messaggio
livello: base
vedi: claude.prima-richiesta, claude.max-tokens, claude.scegli-modello

Scrivi l’ID del modello esattamente come nella tabella dei modelli: un ID sbagliato dà errore 404.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Quanti giorni ha febbraio?' }],
})
console.log(risposta.stop_reason)
```

## Leggere il testo della risposta {#leggi-testo}
sintassi: if (blocco.type === 'text') blocco.text
cosa: `content` è un elenco di blocchi di tipi diversi: TypeScript ti fa controllare `type` prima di leggere `text`.
cerca: content text blocco risposta output stampare TextBlock narrowing content[0].text
livello: base
vedi: claude.unisci-testo, claude.blocchi-tipi

Scrivere `risposta.content[0].text` non compila: il primo blocco potrebbe non essere testo.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Saluta Anna Bianchi in una riga.' }],
})
const primo = risposta.content.find((blocco) => blocco.type === 'text')
console.log(primo?.text ?? '(nessun testo)')
```

## Unire tutti i blocchi di testo {#unisci-testo}
sintassi: content.filter(…).map((b) => b.text).join('')
cosa: Raccoglie in una sola stringa il testo di tutti i blocchi `text`, saltando gli altri (ragionamento, strumenti).
cerca: join concatenare testo completo blocchi filter map stringa unica
livello: base
vedi: claude.leggi-testo

Il predicato con `blocco is Anthropic.TextBlock` dice a TypeScript che dopo il filtro restano solo blocchi di testo.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Elenca tre nomi per un gruppo di amici.' }],
})
const testo = risposta.content
  .filter((blocco): blocco is Anthropic.TextBlock => blocco.type === 'text')
  .map((blocco) => blocco.text)
  .join('')
console.log(testo)
```

## Riconoscere i tipi di blocco {#blocchi-tipi}
sintassi: switch (blocco.type) { case 'text' … case 'thinking' … case 'tool_use' … }
cosa: Una risposta può contenere testo, ragionamento e richieste di strumenti: uno `switch` su `type` li tratta uno per uno.
cerca: ContentBlock thinking tool_use text discriminated union switch tipo blocco
livello: medio
prova: esegui
vedi: claude.leggi-testo, claude.thinking-mostra, claude.strumento-richiesta

```ts
import Anthropic from '@anthropic-ai/sdk'

function descrivi(blocco: Anthropic.ContentBlock): string {
  switch (blocco.type) {
    case 'text': return `testo: ${blocco.text}`
    case 'thinking': return `ragionamento: ${blocco.thinking}`
    case 'tool_use': return `strumento ${blocco.name} con ${JSON.stringify(blocco.input)}`
    default: return `altro blocco: ${blocco.type}`
  }
}
console.log(descrivi({ type: 'text', text: 'Ciao', citations: null }))
```

```uscita
testo: Ciao
```

## Controllare perché la risposta si è fermata {#stop-reason}
sintassi: risposta.stop_reason
cosa: Dice se il modello ha finito (`end_turn`), ha raggiunto `max_tokens`, vuole uno strumento (`tool_use`), si è messo in pausa o ha rifiutato.
cerca: stop_reason end_turn max_tokens tool_use pause_turn refusal stop_sequence troncata
livello: base
vedi: claude.rifiuto, claude.max-tokens, claude.strumento-ciclo

Controllalo sempre prima di usare il testo: con `max_tokens` la risposta è tagliata, con `refusal` può essere vuota.

```ts
import Anthropic from '@anthropic-ai/sdk'

function esito(risposta: Anthropic.Message): string {
  switch (risposta.stop_reason) {
    case 'end_turn': return 'completa'
    case 'max_tokens': return 'tagliata: alza max_tokens'
    case 'tool_use': return 'vuole usare uno strumento'
    case 'pause_turn': return 'in pausa: rimanda la conversazione'
    case 'refusal': return 'rifiutata'
    default: return `altro: ${risposta.stop_reason}`
  }
}
```

## Leggere i token usati {#usage}
sintassi: risposta.usage.input_tokens · risposta.usage.output_tokens
cosa: `usage` conta i token letti e scritti dalla richiesta: è la base del costo e dei limiti di velocità.
cerca: usage token consumo costo input_tokens output_tokens conteggio statistiche
concetto: ia.token
livello: base
vedi: claude.costi, claude.cache-verifica, claude.conta-token

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Scrivi un indirizzo email di prova.' }],
})
const { input_tokens, output_tokens } = risposta.usage
console.log(`Ingresso ${input_tokens}, uscita ${output_tokens}`)
```

## Mandare più blocchi in un messaggio {#contenuto-blocchi}
sintassi: content: [{ type: 'text', text }, …]
cosa: Al posto di una stringa, `content` può essere un elenco di blocchi: testo, immagini, documenti, risultati di strumenti.
cerca: content array blocchi multipli ContentBlockParam text block messaggio composto
livello: medio
vedi: claude.immagine-base64, claude.pdf-base64

Una stringa equivale a un solo blocco `text`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{
    role: 'user',
    content: [
      { type: 'text', text: 'Contatti: Anna Bianchi, Marco Conti, Giulia Amato.' },
      { type: 'text', text: 'Mettili in ordine di cognome.' },
    ],
  }],
})
```

## Usare i tipi dell’SDK {#tipi-sdk}
sintassi: Anthropic.MessageParam · Anthropic.Message · Anthropic.Tool
cosa: L’SDK esporta i tipi di messaggi, risposte e strumenti: usali invece di riscrivere interfacce equivalenti.
cerca: tipi typescript MessageParam Message Tool ContentBlock interfacce namespace import type
livello: medio
prova: esegui
vedi: claude.cronologia, claude.strumento-definisci

```ts
import Anthropic from '@anthropic-ai/sdk'

const messaggi: Anthropic.MessageParam[] = [
  { role: 'user', content: 'Chi è Marco Conti?' },
]

function primoTesto(risposta: Anthropic.Message): string {
  const blocco = risposta.content.find((b) => b.type === 'text')
  return blocco?.text ?? ''
}
console.log(messaggi.length, typeof primoTesto)
```

```uscita
1 function
```
