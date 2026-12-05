---
argomento: conversazione
titolo: Conversazioni a più turni
intro: L’API non ricorda niente: a ogni richiesta mandi tutta la cronologia, con i ruoli giusti.
---

## Mandare la cronologia dei turni {#cronologia}
sintassi: messages: [{ role: 'user' }, { role: 'assistant' }, { role: 'user' }]
cosa: L’API è senza stato: per continuare una conversazione rimandi ogni volta tutti i messaggi precedenti, in ordine.
cerca: multi-turn storia history memoria contesto stateless turni chat ricordare
concetto: ia.conversazione
livello: base
vedi: claude.aggiungi-risposta, claude.regole-ruoli

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const messaggi: Anthropic.MessageParam[] = [
  { role: 'user', content: 'Mi chiamo Sara Bruni.' },
  { role: 'assistant', content: 'Piacere, Sara!' },
  { role: 'user', content: 'Come mi chiamo?' },
]
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: messaggi,
})
```

## Aggiungere la risposta alla cronologia {#aggiungi-risposta}
sintassi: messaggi.push({ role: 'assistant', content: risposta.content })
cosa: Rimetti nella cronologia l’intero `content` della risposta, non solo il testo: contiene anche ragionamento e richieste di strumenti.
cerca: push assistant content cronologia append storia blocchi thinking tool_use
concetto: ia.conversazione
livello: base
vedi: claude.cronologia, claude.strumento-risultato

Se togli o modifichi blocchi già inviati, i blocchi di ragionamento non valgono più e la richiesta successiva può fallire con un 400.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const messaggi: Anthropic.MessageParam[] = [{ role: 'user', content: 'Ciao, sono Luca.' }]
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: messaggi,
})
messaggi.push({ role: 'assistant', content: risposta.content })
messaggi.push({ role: 'user', content: 'Ripeti il mio nome.' })
```

## Rispettare le regole dei ruoli {#regole-ruoli}
sintassi: primo messaggio 'user' · ultimo messaggio 'user'
cosa: La cronologia comincia con `user`; due messaggi di fila con lo stesso ruolo vengono uniti in un solo turno.
cerca: role user assistant ordine alternare prefill 400 primo messaggio errore ruoli
livello: medio
prova: esegui
vedi: claude.cronologia, claude.json-schema

Non chiudere la cronologia con un messaggio `assistant` per «iniziare» la risposta (prefill): sui modelli attuali dà errore 400; per imporre un formato usa le istruzioni o la risposta strutturata.

```ts
import Anthropic from '@anthropic-ai/sdk'

const messaggi: Anthropic.MessageParam[] = [
  { role: 'user', content: 'Ecco i contatti: Anna, Marco.' },
  { role: 'user', content: 'Quanti sono?' },
]
const ultimo = messaggi.at(-1)
console.log(messaggi[0].role === 'user' && ultimo?.role === 'user')
```

```uscita
true
```

## Scrivere una funzione di chat che ricorda {#funzione-chat}
sintassi: async function chiedi(testo) { messaggi.push(…); … }
cosa: Una funzione che aggiunge la domanda, chiama l’API, salva la risposta e restituisce il testo: la cronologia resta in memoria.
cerca: chat funzione memoria conversazione wrapper helper cronologia closure
concetto: ia.conversazione
livello: medio
vedi: claude.chatbot-terminale

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const messaggi: Anthropic.MessageParam[] = []

async function chiedi(testo: string): Promise<string> {
  messaggi.push({ role: 'user', content: testo })
  const risposta = await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, messages: messaggi })
  messaggi.push({ role: 'assistant', content: risposta.content })
  return risposta.content.find((b) => b.type === 'text')?.text ?? ''
}
console.log(await chiedi('Il gruppo di Davide è Lavoro.'))
console.log(await chiedi('In che gruppo è Davide?'))
```

## Aggiungere un’istruzione di sistema a metà {#sistema-meta}
sintassi: { role: 'system', content: testo }
cosa: Un messaggio `system` in fondo alla cronologia cambia le regole da quel punto in poi, senza toccare il `system` iniziale.
cerca: system message mid-conversation modalità cambio istruzioni operatore cache
concetto: ia.istruzioni
livello: avanzato
vedi: claude.system, claude.cache-stabile

Non può essere il primo messaggio e deve seguire un messaggio `user`. Lascia intatto il prompt in cache; i modelli che non lo supportano rispondono con 400.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  system: 'Sei l’assistente della rubrica.',
  messages: [
    { role: 'user', content: 'Descrivi il gruppo Famiglia.' },
    { role: 'system', content: 'Da ora rispondi in meno di 20 parole.' },
  ],
})
```

## Compattare le conversazioni lunghe {#compattazione}
sintassi: context_management: { edits: [{ type: 'compact_20260112' }] }
cosa: Con la compattazione (beta) il server riassume da solo la parte vecchia quando la conversazione diventa troppo lunga.
cerca: compaction compattazione contesto lungo riassunto beta context_management finestra token
livello: avanzato
vedi: claude.aggiungi-risposta

Rimanda sempre l’intero `content`: il blocco di compattazione deve tornare nelle richieste successive.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const messaggi: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: 'Riassumi la rubrica.' }]
const risposta = await claude.beta.messages.create({
  betas: ['compact-2026-01-12'],
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: messaggi,
  context_management: { edits: [{ type: 'compact_20260112' }] },
})
messaggi.push({ role: 'assistant', content: risposta.content })
```
