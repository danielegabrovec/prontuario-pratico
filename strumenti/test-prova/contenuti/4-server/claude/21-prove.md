---
argomento: prove
titolo: Prove dell’API di Claude
---

## Messaggio con i tipi dell’SDK {#t-messaggio-ok}
cosa: Deve passare: compila con i tipi veri di @anthropic-ai/sdk, senza rete.
cerca: prova collaudo claude sdk typescript

```ts
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const risposta = await client.messages.create({
  model: 'claude-opus-4-1',
  max_tokens: 200,
  messages: [{ role: 'user', content: 'Ciao' }],
})
for (const blocco of risposta.content) if (blocco.type === 'text') console.log(blocco.text)
```

## Parametro sbagliato {#t-messaggio-ko}
cosa: Deve fallire: max_tokens deve essere un numero.
cerca: prova collaudo claude tipi errore

```ts
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()
await client.messages.create({ model: 'claude-opus-4-1', max_tokens: 'molti', messages: [] })
```

## Client Python senza rete {#t-python-ok}
cosa: Deve passare: anthropic dall’ambiente virtuale, client costruito senza chiamate.
cerca: prova collaudo claude python anthropic
prova: esegui

```python
import anthropic

client = anthropic.Anthropic(api_key='sk-prova')
print(type(client).__name__, hasattr(client.messages, 'create'))
```

```uscita
Anthropic True
```
