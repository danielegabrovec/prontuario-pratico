---
argomento: risposta-strutturata
titolo: Risposte strutturate (JSON)
intro: Far rispondere il modello con un JSON che rispetta sempre uno schema, da leggere a mano o già convertito con `messages.parse`.
---

## Ottenere un JSON che rispetta uno schema {#json-schema}
sintassi: output_config: { format: { type: 'json_schema', schema } }
cosa: Il modello risponde con un solo blocco di testo che contiene un JSON valido secondo lo schema: lo leggi con `JSON.parse`.
cerca: structured outputs json schema output_config format estrarre dati parse formato garantito
concetto: ia.risposta-json
livello: base
vedi: claude.messages-parse, claude.schema-regole, claude.estrai-json-email

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const schema = {
  type: 'object', additionalProperties: false, required: ['nome', 'telefono'],
  properties: { nome: { type: 'string' }, telefono: { type: 'string' } },
}
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  output_config: { format: { type: 'json_schema', schema } },
  messages: [{ role: 'user', content: 'Estrai i dati: «Sono Luca Ferri, chiamami al 333 000 0104».' }],
})
const testo = risposta.content.find((blocco) => blocco.type === 'text')?.text ?? '{}'
console.log(JSON.parse(testo))
```

## Avere il JSON già convertito e tipizzato {#messages-parse}
sintassi: client.messages.parse({ …, output_config: { format: jsonSchemaOutputFormat(schema) } })
cosa: `messages.parse` controlla la risposta con lo schema e la mette in `parsed_output`, già con il tipo TypeScript giusto.
cerca: parse parsed_output jsonSchemaOutputFormat zodOutputFormat tipizzato validazione helper
concetto: ia.risposta-json
livello: medio
vedi: claude.json-schema, claude.json-python

`parsed_output` vale `null` se la conversione fallisce. Con Zod installato puoi passare `zodOutputFormat(schemaZod)` da `@anthropic-ai/sdk/helpers/zod`.

```ts
import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'

const claude = new Anthropic()
const risposta = await claude.messages.parse({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  output_config: { format: jsonSchemaOutputFormat({
    type: 'object', additionalProperties: false, required: ['nome', 'gruppo'],
    properties: { nome: { type: 'string' }, gruppo: { type: 'string', enum: ['Famiglia', 'Amici', 'Lavoro'] } },
  }) },
  messages: [{ role: 'user', content: 'Elena Costa è mia cugina.' }],
})
const contatto = risposta.parsed_output
console.log(contatto?.nome, contatto?.gruppo)
```

## Scrivere uno schema accettato {#schema-regole}
sintassi: { type: 'object', properties, required, additionalProperties: false }
cosa: Ogni oggetto dello schema vuole `additionalProperties: false`; sono ammessi tipi base, `enum`, `const`, `anyOf`, `$ref` e i formati come `email` e `date`.
cerca: json schema regole additionalProperties enum format limiti minimum maxLength ricorsivo supportato
livello: medio
vedi: claude.json-schema, claude.strumento-strict

Non sono supportati schemi ricorsivi, `minimum`/`maximum` e `minLength`/`maxLength`: gli SDK li tolgono dallo schema inviato e li controllano sul client.

```ts
import Anthropic from '@anthropic-ai/sdk'

const formato: Anthropic.JSONOutputFormat = {
  type: 'json_schema',
  schema: {
    type: 'object', additionalProperties: false, required: ['contatti'],
    properties: {
      contatti: { type: 'array', items: {
        type: 'object', additionalProperties: false, required: ['nome', 'email'],
        properties: { nome: { type: 'string' }, email: { type: 'string', format: 'email' } },
      } },
    },
  },
}
```

## Controllare la risposta prima del JSON {#json-controlla}
sintassi: if (stop_reason === 'refusal' || stop_reason === 'max_tokens') …
cosa: Lo schema è garantito solo se la risposta è completa: con un rifiuto o con `max_tokens` il testo può essere assente o tagliato.
cerca: JSON.parse errore SyntaxError refusal max_tokens incompleto controllo validazione risposta
livello: base
vedi: claude.stop-reason, claude.rifiuto

```ts
import Anthropic from '@anthropic-ai/sdk'

function leggiJson(risposta: Anthropic.Message): unknown {
  if (risposta.stop_reason === 'refusal') throw new Error('Richiesta rifiutata')
  if (risposta.stop_reason === 'max_tokens') throw new Error('JSON incompleto: alza max_tokens')
  const testo = risposta.content.find((blocco) => blocco.type === 'text')?.text
  if (!testo) throw new Error('Nessun testo nella risposta')
  return JSON.parse(testo)
}
```

## Ottenere un oggetto Pydantic in Python {#json-python}
sintassi: client.messages.parse(…, output_format=Modello)
cosa: In Python passi una classe Pydantic a `output_format`: `parsed_output` è già un’istanza validata di quella classe.
cerca: python pydantic BaseModel parse output_format parsed_output validazione json
concetto: ia.risposta-json
livello: medio
prova: sintassi
vedi: claude.messages-parse

```python
import anthropic
from pydantic import BaseModel


class Contatto(BaseModel):
    nome: str
    email: str


claude = anthropic.Anthropic()
risposta = claude.messages.parse(
    model='claude-opus-5-5', max_tokens=16000, output_format=Contatto,
    messages=[{'role': 'user', 'content': 'Sara Bruni, sara@example.com'}],
)
print(risposta.parsed_output)
```
