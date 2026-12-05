---
argomento: istruzioni-parametri
titolo: Istruzioni e parametri
intro: Il prompt di sistema, lo sforzo, il ragionamento adattivo, `max_tokens` e le sequenze di stop.
---

## Dare istruzioni di sistema {#system}
sintassi: system: 'istruzioni'
cosa: Il parametro `system` fissa ruolo, tono e regole valide per tutta la conversazione, separate dai messaggi dell’utente.
cerca: system prompt ruolo persona regole tono lingua comportamento istruzioni operatore
concetto: ia.istruzioni
livello: base
vedi: claude.sistema-meta, claude.cache-system

Tieni il `system` uguale da una richiesta all’altra: niente date o ID dentro, così la cache funziona.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  system: 'Sei l’assistente di una rubrica. Rispondi in italiano, in due frasi al massimo.',
  messages: [{ role: 'user', content: 'Come aggiungo un contatto al gruppo Lavoro?' }],
})
```

## Regolare lo sforzo {#effort}
sintassi: output_config: { effort: 'low' | 'medium' | 'high' | 'xhigh' | 'max' }
cosa: Decide quanto il modello ragiona prima di rispondere: più sforzo dà risposte più accurate ma più lente e costose.
cerca: effort sforzo profondità ragionamento velocità qualità output_config low high max
livello: base
vedi: claude.thinking-adattivo, claude.scegli-modello

Su `claude-opus-5-5` il valore predefinito è `medium`; per compiti semplici e veloci prova `low`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  output_config: { effort: 'high' },
  messages: [{ role: 'user', content: 'Trova i doppioni in: Anna Bianchi, Marco Conti, anna bianchi.' }],
})
```

## Usare il ragionamento adattivo {#thinking-adattivo}
sintassi: thinking: { type: 'adaptive' }
cosa: Il modello decide da solo quanto ragionare in base alla domanda; su Opus 5.5 è sempre attivo e omettere `thinking` equivale ad `adaptive`.
cerca: thinking adaptive ragionamento extended thinking budget_tokens disabled 400 pensiero
livello: medio
vedi: claude.effort, claude.thinking-mostra

Su `claude-opus-5-5` sia `{ type: 'disabled' }` sia un budget di token danno errore 400: per ragionare meno abbassa `effort`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  thinking: { type: 'adaptive' },
  output_config: { effort: 'low' },
  messages: [{ role: 'user', content: 'Quale nome viene prima: Galli o Ferri?' }],
})
```

## Vedere il riassunto del ragionamento {#thinking-mostra}
sintassi: thinking: { type: 'adaptive', display: 'summarized' }
cosa: Con `display: 'summarized'` la risposta contiene blocchi `thinking` con un riassunto leggibile del ragionamento.
cerca: thinking display summarized ragionamento visibile blocco thinking pensiero debug
livello: avanzato
vedi: claude.stream-thinking, claude.blocchi-tipi

Senza `display` i blocchi `thinking` arrivano con il testo vuoto.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  thinking: { type: 'adaptive', display: 'summarized' },
  messages: [{ role: 'user', content: 'Dividi 8 contatti in 3 gruppi il più possibile uguali.' }],
})
for (const blocco of risposta.content) {
  if (blocco.type === 'thinking') console.log('Ragionamento:', blocco.thinking)
  if (blocco.type === 'text') console.log('Risposta:', blocco.text)
}
```

## Scegliere max_tokens {#max-tokens}
sintassi: max_tokens: numero
cosa: È solo un tetto di sicurezza ai token di uscita: il modello non lo vede, e se lo raggiunge la risposta si interrompe a metà.
cerca: max_tokens limite lunghezza troncata tagliata output massimo 64000 stop_reason
livello: base
vedi: claude.stop-reason, claude.stream-testo

Non usarlo per accorciare le risposte (chiedilo nelle istruzioni). Per lavori lunghi parti da 64000 con lo streaming; il massimo dipende dal modello.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Scrivi la guida completa della rubrica.' }],
})
if (risposta.stop_reason === 'max_tokens') {
  console.log('Risposta tagliata: alza max_tokens o usa lo streaming')
}
```

## Fermare la risposta su un testo {#stop-sequences}
sintassi: stop_sequences: ['testo', …]
cosa: Il modello si ferma appena scrive una delle stringhe indicate; `stop_reason` vale `stop_sequence` e `stop_sequence` dice quale.
cerca: stop_sequences stop sequence fermare interrompere delimitatore fine testo
livello: medio
vedi: claude.stop-reason

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  stop_sequences: ['FINE'],
  messages: [{ role: 'user', content: 'Elenca i gruppi della rubrica e poi scrivi FINE.' }],
})
console.log(risposta.stop_reason, risposta.stop_sequence)
```

## Fare a meno di temperature e top_p {#niente-temperature}
sintassi: output_config: { effort } · system: 'istruzioni'
cosa: Sui modelli attuali `temperature`, `top_p` e `top_k` non si usano più: l’API risponde 400 e l’SDK non li accetta; regola sforzo e istruzioni.
cerca: temperature top_p top_k campionamento creatività casualità 400 migrazione deterministico
livello: medio
vedi: claude.effort, claude.system

Per risposte più prevedibili dai istruzioni precise o usa la risposta strutturata.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  // temperature: 0.2  ← errore: non esiste più
  output_config: { effort: 'low' },
  system: 'Rispondi solo con il nome del gruppo: Famiglia, Amici o Lavoro.',
  messages: [{ role: 'user', content: 'Paolo Galli è il mio collega.' }],
})
```
