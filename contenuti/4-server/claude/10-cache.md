---
argomento: cache
titolo: Prompt caching
intro: Riusare la parte iniziale del prompt che non cambia, per pagarla meno e avere risposte più rapide.
---

## Attivare la cache in una conversazione {#cache-automatica}
sintassi: cache_control: { type: 'ephemeral' }
cosa: Con `cache_control` al primo livello della richiesta l’API mette da sola il segno di cache sull’ultimo blocco: ogni turno riusa tutti i precedenti.
cerca: prompt caching cache automatica ephemeral conversazione risparmio costo latenza prefisso
concetto: ia.cache
livello: medio
vedi: claude.cache-system, claude.cache-verifica, claude.funzione-chat

La cache confronta il prompt dall’inizio, byte per byte: qualunque modifica prima del segno la invalida.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const messaggi: Anthropic.MessageParam[] = []

async function chiedi(testo: string) {
  messaggi.push({ role: 'user', content: testo })
  const risposta = await claude.messages.create({
    model: 'claude-opus-5-5', max_tokens: 16000, messages: messaggi,
    cache_control: { type: 'ephemeral' },
  })
  messaggi.push({ role: 'assistant', content: risposta.content })
  return risposta
}
```

## Mettere in cache un prompt di sistema lungo {#cache-system}
sintassi: system: [{ type: 'text', text, cache_control: { type: 'ephemeral' } }]
cosa: Segni il blocco grande e fisso (istruzioni, manuale, documento): le richieste che cambiano solo la domanda finale lo leggono dalla cache.
cerca: cache_control system blocco documento lungo manuale breakpoint esplicito domande diverse
concetto: ia.cache
livello: medio
vedi: claude.cache-automatica, claude.domande-documento

Metti il segno alla fine della parte comune, non sulla domanda che cambia ogni volta; al massimo 4 segni per richiesta.

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()
const manuale = readFileSync('manuale-rubrica.txt', 'utf8')
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  system: [
    { type: 'text', text: `Rispondi solo in base a questo manuale:\n${manuale}`, cache_control: { type: 'ephemeral' } },
  ],
  messages: [{ role: 'user', content: 'Come si esporta la rubrica in CSV?' }],
})
```

## Verificare che la cache funzioni {#cache-verifica}
sintassi: usage.cache_read_input_tokens · usage.cache_creation_input_tokens
cosa: `cache_creation_input_tokens` conta i token scritti in cache, `cache_read_input_tokens` quelli letti; `input_tokens` è solo la parte fuori cache.
cerca: cache_read_input_tokens cache_creation_input_tokens usage verifica hit miss controllo
concetto: ia.cache
livello: medio
vedi: claude.cache-stabile, claude.usage

Se a richieste identiche `cache_read_input_tokens` resta 0, qualcosa nel prefisso cambia ogni volta. Il prompt intero è la somma dei tre campi.

```ts
import Anthropic from '@anthropic-ai/sdk'

function rapportoCache(risposta: Anthropic.Message): string {
  const u = risposta.usage
  const letti = u.cache_read_input_tokens ?? 0
  const scritti = u.cache_creation_input_tokens ?? 0
  const totale = u.input_tokens + letti + scritti
  return `dalla cache ${letti} su ${totale} token (scritti ora: ${scritti})`
}
```

## Tenere la cache per un’ora {#cache-ttl}
sintassi: cache_control: { type: 'ephemeral', ttl: '1h' }
cosa: Di norma la cache dura 5 minuti e si rinnova a ogni lettura; con `ttl: '1h'` dura un’ora, ma scriverla costa di più.
cerca: ttl durata scadenza 1h 5 minuti cache lunga pause utente
livello: avanzato
vedi: claude.cache-system

Conviene solo se tra una richiesta e l’altra passano più di 5 minuti (un utente che risponde dopo un po’); con richieste fitte è sufficiente quella da 5 minuti, che costa meno.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const istruzioni = 'Sei l’assistente della rubrica. Ecco le regole complete…'
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  system: [{ type: 'text', text: istruzioni, cache_control: { type: 'ephemeral', ttl: '1h' } }],
  messages: [{ role: 'user', content: 'Quali gruppi esistono?' }],
})
```

## Non rompere la cache senza accorgersene {#cache-stabile}
sintassi: strumenti → system → messaggi, dal più stabile al più variabile
cosa: Il prompt si legge nell’ordine strumenti, system, messaggi: tieni fisse le parti iniziali e metti date, ID e dati variabili solo in fondo.
cerca: invalidare cache miss Date.now uuid timestamp ordine strumenti prefisso stabile errore comune
livello: avanzato
vedi: claude.cache-verifica, claude.sistema-meta

Rompono la cache una data nel `system`, strumenti in ordine diverso e un cambio di modello. Sotto i 512 token circa (sui modelli recenti) il prefisso non va in cache, senza errori.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  // sbagliato: system: `Oggi è ${new Date().toISOString()}. Sei…`
  system: [{ type: 'text', text: 'Sei l’assistente della rubrica.', cache_control: { type: 'ephemeral' } }],
  messages: [{ role: 'user', content: `Oggi è ${new Date().toLocaleDateString('it-IT')}. Chi compie gli anni?` }],
})
```

## Preparare la cache prima delle richieste {#cache-prewarm}
sintassi: max_tokens: 0
cosa: Una richiesta con `max_tokens: 0` scrive la cache senza generare risposta: la prima domanda vera dell’utente parte già veloce.
cerca: pre-warm riscaldare cache avvio max_tokens 0 latenza prima richiesta warmup
livello: avanzato
vedi: claude.cache-system, claude.cache-ttl

Usa gli stessi `system`, strumenti, modello e sforzo delle richieste vere; non funziona con lo streaming né con `output_config.format`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const istruzioni = 'Sei l’assistente della rubrica. Ecco il manuale completo…'
const preparazione = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 0,
  system: [{ type: 'text', text: istruzioni, cache_control: { type: 'ephemeral' } }],
  messages: [{ role: 'user', content: 'preparazione' }],
})
console.log(preparazione.usage.cache_creation_input_tokens)
```
