---
argomento: strumenti
titolo: Strumenti (tool use)
intro: Descrivere funzioni al modello, eseguire quelle che chiede e rimandargli i risultati; il tool runner fa il ciclo da solo.
---

## Definire uno strumento {#strumento-definisci}
sintassi: tools: [{ name, description, input_schema }]
cosa: Descrivi al modello una tua funzione: il nome, quando usarla e uno schema JSON dei parametri; sarà il modello a chiedere di chiamarla.
cerca: tool use function calling funzione input_schema json schema definizione Tool
concetto: ia.strumenti
livello: base
vedi: claude.strumento-richiesta, claude.strumento-ciclo, claude.tool-runner

Nella descrizione scrivi **quando** chiamare lo strumento, non solo che cosa fa: il modello la usa per decidere.

```ts
import Anthropic from '@anthropic-ai/sdk'

const cercaContatto: Anthropic.Tool = {
  name: 'cerca_contatto',
  description: 'Cerca un contatto della rubrica. Usalo quando l’utente chiede telefono o email di qualcuno.',
  input_schema: {
    type: 'object',
    properties: { nome: { type: 'string', description: 'Nome e cognome, es. Marco Conti' } },
    required: ['nome'],
  },
}
const claude = new Anthropic()
const risposta = await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000,
  tools: [cercaContatto], messages: [{ role: 'user', content: 'Numero di Marco Conti?' }] })
```

## Riconoscere la richiesta di uno strumento {#strumento-richiesta}
sintassi: stop_reason === 'tool_use' · blocco.type === 'tool_use'
cosa: Quando vuole uno strumento il modello si ferma con `tool_use` e mette nel `content` un blocco con `id`, `name` e `input`.
cerca: tool_use ToolUseBlock input id name stop_reason richiesta chiamata funzione
livello: base
vedi: claude.strumento-risultato, claude.stop-reason

```ts prepara
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const strumenti: Anthropic.Tool[] = [{
  name: 'cerca_contatto',
  description: 'Restituisce il telefono di un contatto della rubrica.',
  input_schema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] },
}]
```

`input` ha tipo `unknown`: controllalo prima di usarlo.

```ts
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  tools: strumenti,
  messages: [{ role: 'user', content: 'Mi serve il numero di Anna Bianchi.' }],
})
if (risposta.stop_reason === 'tool_use') {
  const richiesta = risposta.content.find((blocco) => blocco.type === 'tool_use')
  console.log(richiesta?.name, richiesta?.input, richiesta?.id)
}
```

## Rimandare il risultato di uno strumento {#strumento-risultato}
sintassi: { type: 'tool_result', tool_use_id, content }
cosa: Esegui la funzione, poi rimanda la risposta del modello intera e un messaggio `user` con un blocco `tool_result` che ha lo stesso `tool_use_id`.
cerca: tool_result tool_use_id risultato rispondere funzione eseguita ToolResultBlockParam
livello: base
vedi: claude.strumento-ciclo, claude.strumento-errore

```ts prepara
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const strumenti: Anthropic.Tool[] = [{
  name: 'cerca_contatto',
  description: 'Restituisce il telefono di un contatto della rubrica.',
  input_schema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] },
}]
const esegui = (input: unknown) => (String((input as { nome: string }).nome).includes('Anna') ? '333 000 0101' : 'Non trovato')
```

```ts
const domanda: Anthropic.MessageParam = { role: 'user', content: 'Telefono di Anna Bianchi?' }
const prima = await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, tools: strumenti, messages: [domanda] })
const richiesta = prima.content.find((blocco) => blocco.type === 'tool_use')
if (richiesta) {
  const seconda = await claude.messages.create({
    model: 'claude-opus-5-5', max_tokens: 16000, tools: strumenti,
    messages: [
      domanda,
      { role: 'assistant', content: prima.content },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: richiesta.id, content: esegui(richiesta.input) }] },
    ],
  })
  console.log(seconda.content)
}
```

## Ripetere finché il modello ha finito {#strumento-ciclo}
sintassi: while (true) { create → se stop_reason !== 'tool_use' esci → esegui → tool_result }
cosa: Il ciclo manuale: chiama, aggiunge la risposta alla cronologia, esegue gli strumenti richiesti e rimanda i risultati finché il modello non chiede più niente.
cerca: agent loop ciclo agentico manuale tool_use end_turn iterazioni agente
livello: medio
vedi: claude.tool-runner, claude.strumento-parallelo, claude.assistente-cerca-contatto

Se puoi, preferisci il tool runner: fa questo ciclo da solo.

```ts prepara
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const strumenti: Anthropic.Tool[] = [{
  name: 'cerca_contatto',
  description: 'Restituisce il telefono di un contatto della rubrica.',
  input_schema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] },
}]
const esegui = (input: unknown) => (String((input as { nome: string }).nome).includes('Conti') ? '333 000 0102' : 'Non trovato')
```

```ts
const messaggi: Anthropic.MessageParam[] = [{ role: 'user', content: 'Telefono di Marco Conti?' }]
while (true) {
  const risposta = await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, tools: strumenti, messages: messaggi })
  messaggi.push({ role: 'assistant', content: risposta.content })
  if (risposta.stop_reason !== 'tool_use') break
  const risultati: Anthropic.ToolResultBlockParam[] = []
  for (const blocco of risposta.content) {
    if (blocco.type === 'tool_use') {
      risultati.push({ type: 'tool_result', tool_use_id: blocco.id, content: esegui(blocco.input) })
    }
  }
  messaggi.push({ role: 'user', content: risultati })
}
console.log(messaggi.length)
```

## Segnalare un errore dello strumento {#strumento-errore}
sintassi: { type: 'tool_result', tool_use_id, content: 'messaggio', is_error: true }
cosa: Se la funzione fallisce, rimanda comunque un `tool_result` con `is_error: true` e un messaggio chiaro: il modello può riprovare o chiedere chiarimenti.
cerca: is_error errore strumento eccezione fallimento tool_result recupero try catch
livello: medio
vedi: claude.strumento-risultato

```ts
import Anthropic from '@anthropic-ai/sdk'

function cercaTelefono(nome: string): string {
  if (nome === 'Marco Conti') return '333 000 0102'
  throw new Error(`Nessun contatto di nome ${nome}`)
}

function risultato(blocco: Anthropic.ToolUseBlock): Anthropic.ToolResultBlockParam {
  try {
    return { type: 'tool_result', tool_use_id: blocco.id, content: cercaTelefono(String((blocco.input as { nome: string }).nome)) }
  } catch (errore) {
    return { type: 'tool_result', tool_use_id: blocco.id, content: String(errore), is_error: true }
  }
}
```

## Gestire più strumenti nella stessa risposta {#strumento-parallelo}
sintassi: Promise.all(blocchiToolUse.map(…)) → un solo messaggio user con tutti i tool_result
cosa: Il modello può chiedere più strumenti insieme: eseguili tutti e rimanda tutti i risultati in un unico messaggio `user`.
cerca: parallel tool use più chiamate contemporanee Promise.all disable_parallel_tool_use multipli
livello: medio
vedi: claude.strumento-ciclo, claude.tool-choice

Per avere al massimo una chiamata per risposta usa `tool_choice: { type: 'auto', disable_parallel_tool_use: true }`.

```ts
import Anthropic from '@anthropic-ai/sdk'

async function cercaTelefono(nome: string): Promise<string> {
  return nome.includes('Anna') ? '333 000 0101' : '333 000 0103'
}

async function risultati(risposta: Anthropic.Message): Promise<Anthropic.MessageParam> {
  const richieste = risposta.content.filter((blocco) => blocco.type === 'tool_use')
  const blocchi = await Promise.all(richieste.map(async (r): Promise<Anthropic.ToolResultBlockParam> => (
    { type: 'tool_result', tool_use_id: r.id, content: await cercaTelefono(String((r.input as { nome: string }).nome)) }
  )))
  return { role: 'user', content: blocchi }
}
```

## Garantire parametri validi con strict {#strumento-strict}
sintassi: { name, strict: true, input_schema: { …, additionalProperties: false } }
cosa: Con `strict: true` l’input dello strumento rispetta sempre lo schema; ogni oggetto dello schema deve avere `additionalProperties: false`.
cerca: strict schema valido structured tool input garantito additionalProperties enum validazione
livello: medio
vedi: claude.tool-choice, claude.schema-regole

```ts
import Anthropic from '@anthropic-ai/sdk'

const aggiungiAlGruppo: Anthropic.Tool = {
  name: 'aggiungi_al_gruppo',
  description: 'Aggiunge un contatto a un gruppo della rubrica.',
  strict: true,
  input_schema: {
    type: 'object',
    properties: { nome: { type: 'string' }, gruppo: { type: 'string', enum: ['Famiglia', 'Amici', 'Lavoro'] } },
    required: ['nome', 'gruppo'],
    additionalProperties: false,
  },
}
```

## Scegliere se usare gli strumenti {#tool-choice}
sintassi: tool_choice: { type: 'auto' } · { type: 'none' }
cosa: Con `auto` (predefinito) il modello decide da solo; con `none` non usa strumenti. Su Opus 5.5 `any` e `tool` danno errore 400.
cerca: tool_choice auto none any forzare strumento obbligare 400 tool specifico
livello: medio
vedi: claude.strumento-strict, claude.json-schema

Per far usare uno strumento preciso, chiedilo nel messaggio e poi controlla che sia arrivato un blocco `tool_use`; per estrarre dati usa la risposta strutturata.

```ts prepara
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const strumenti: Anthropic.Tool[] = [{
  name: 'cerca_contatto',
  description: 'Restituisce il telefono di un contatto della rubrica.',
  input_schema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] },
}]
```

```ts
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  tools: strumenti,
  tool_choice: { type: 'auto' },
  messages: [{ role: 'user', content: 'Usa cerca_contatto per trovare Giulia Amato.' }],
})
const usato = risposta.content.some((blocco) => blocco.type === 'tool_use')
console.log(usato ? 'strumento chiesto' : 'nessuno strumento: ripeti la richiesta')
```

## Far girare il ciclo al tool runner {#tool-runner}
sintassi: client.beta.messages.toolRunner({ model, max_tokens, tools, messages })
cosa: Il tool runner (beta) chiama l’API, esegue la funzione `run` degli strumenti, rimanda i risultati e restituisce il messaggio finale.
cerca: toolRunner betaTool runner agente automatico run beta json schema helper ciclo
livello: medio
vedi: claude.strumento-ciclo, claude.rubrica-tool-runner

`betaTool` non controlla l’input a runtime: verificalo dentro `run`. Con Zod installato c’è `betaZodTool`, che invece lo valida.

```ts
import Anthropic from '@anthropic-ai/sdk'
import { betaTool } from '@anthropic-ai/sdk/helpers/beta/json-schema'

const claude = new Anthropic()
const cercaContatto = betaTool({
  name: 'cerca_contatto',
  description: 'Restituisce il telefono di un contatto della rubrica.',
  inputSchema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] },
  run: async ({ nome }) => (nome.includes('Conti') ? '333 000 0102' : 'Non trovato'),
})
const finale = await claude.beta.messages.toolRunner({
  model: 'claude-opus-5-5', max_tokens: 16000, tools: [cercaContatto],
  messages: [{ role: 'user', content: 'Che numero ha Marco Conti?' }],
})
console.log(finale.stop_reason, finale.content)
```

## Cercare sul web con lo strumento del server {#web-search}
sintassi: tools: [{ type: 'web_search_20260209', name: 'web_search' }]
cosa: La ricerca web gira sui server di Anthropic: la dichiari in `tools` e non scrivi codice che la esegue.
cerca: web search ricerca internet server tool pause_turn web_fetch notizie aggiornate
livello: avanzato
vedi: claude.strumento-definisci, claude.stop-reason

Se la risposta finisce con `pause_turn`, rimanda la cronologia con la risposta così com’è: il server riprende da dove si era fermato.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const messaggi: Anthropic.MessageParam[] = [{ role: 'user', content: 'Che cos’è il formato vCard?' }]
let risposta = await claude.messages.create({
  model: 'claude-opus-5-5', max_tokens: 16000, messages: messaggi,
  tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 5 }],
})
while (risposta.stop_reason === 'pause_turn') {
  messaggi.push({ role: 'assistant', content: risposta.content })
  risposta = await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, messages: messaggi,
    tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 5 }] })
}
```
