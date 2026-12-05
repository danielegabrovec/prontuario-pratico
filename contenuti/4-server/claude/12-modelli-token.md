---
argomento: modelli-token
titolo: Modelli, token e costi
intro: Quale modello scegliere, come elencarli dal codice, contare i token prima di mandare una richiesta e capire che cosa si paga.
---

## Scegliere il modello {#scegli-modello}
sintassi: model: 'claude-opus-5-5' | 'claude-sonnet-5-5' | 'claude-haiku-5-5' | 'claude-fable-5-2'
cosa: Opus è il punto di partenza; Sonnet per molte richieste a costo minore; Haiku per compiti semplici e veloci; Fable per il ragionamento più impegnativo.
cerca: modello model id opus sonnet haiku fable scelta confronto alias versione
livello: base
prova: esegui
vedi: claude.modelli-elenca, claude.effort, claude.costi

Scrivi gli ID esattamente così, senza date in coda: un ID inventato dà errore 404. Haiku va bene per classificare, smistare ed estrarre dati.

```ts
import Anthropic from '@anthropic-ai/sdk'

const modelli: Record<string, Anthropic.Model> = {
  predefinito: 'claude-opus-5-5',
  volumi: 'claude-sonnet-5-5',
  veloce: 'claude-haiku-5-5',
  massimo: 'claude-fable-5-2',
}
console.log(modelli.veloce)
```

```uscita
claude-haiku-5-5
```

## Elencare i modelli disponibili {#modelli-elenca}
sintassi: for await (const modello of client.models.list()) { … }
cosa: Restituisce i modelli che la tua organizzazione può usare; il ciclo `for await` scorre da solo tutte le pagine.
cerca: models list elenco modelli disponibili paginazione id display_name organizzazione
livello: medio
vedi: claude.modello-info, claude.scegli-modello

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
for await (const modello of claude.models.list()) {
  console.log(modello.id, '-', modello.display_name)
}
```

## Leggere i limiti di un modello {#modello-info}
sintassi: await client.models.retrieve(id)
cosa: Dà nome, finestra di contesto (`max_input_tokens`), uscita massima (`max_tokens`) e le capacità del modello, letti dall’API e non da una tabella.
cerca: models retrieve contesto finestra max_input_tokens max_tokens capabilities vision limiti
livello: medio
vedi: claude.modelli-elenca, claude.max-tokens

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const info = await claude.models.retrieve('claude-opus-5-5')
console.log(info.display_name)
console.log('Contesto:', info.max_input_tokens, 'Uscita massima:', info.max_tokens)
console.log('Immagini:', info.capabilities?.image_input.supported)
```

## Contare i token prima di mandare {#conta-token}
sintassi: await client.messages.countTokens({ model, messages, system })
cosa: Conta i token di ingresso di una richiesta senza eseguirla: utile per non superare il contesto o stimare il costo.
cerca: count_tokens countTokens contare token input_tokens stima lunghezza contesto prima
concetto: ia.token
livello: base
vedi: claude.usage, claude.costi, claude.conta-token-python

Il conteggio dipende dal modello: passa lo stesso `model` della richiesta vera. Non usare tokenizzatori di altri fornitori, come `tiktoken`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const conteggio = await claude.messages.countTokens({
  model: 'claude-opus-5-5',
  system: 'Sei l’assistente della rubrica.',
  messages: [{ role: 'user', content: 'Elenca i contatti del gruppo Lavoro.' }],
})
console.log(conteggio.input_tokens)
```

## Capire che cosa si paga {#costi}
sintassi: costo ≈ token di ingresso × prezzo + token di uscita × prezzo
cosa: Si pagano i token letti e quelli scritti, con prezzi diversi per modello; l’uscita (ragionamento compreso) costa più dell’ingresso e i token letti dalla cache molto meno.
cerca: costo prezzo pricing spesa fattura token ingresso uscita risparmio stima
livello: base
vedi: claude.usage, claude.cache-verifica, claude.scegli-modello

I prezzi cambiano: prendili dalla pagina ufficiale dei prezzi, non scriverli nel codice. Scrivere in cache costa un po’ più dell’ingresso normale.

```ts
import Anthropic from '@anthropic-ai/sdk'

type Prezzi = { ingresso: number, uscita: number, letturaCache: number, scritturaCache: number }

function stimaCosto(u: Anthropic.Usage, prezziPerMilione: Prezzi): number {
  const p = prezziPerMilione
  const totale = u.input_tokens * p.ingresso + u.output_tokens * p.uscita
    + (u.cache_read_input_tokens ?? 0) * p.letturaCache
    + (u.cache_creation_input_tokens ?? 0) * p.scritturaCache
  return totale / 1_000_000
}
```

## Contare i token in Python {#conta-token-python}
sintassi: client.messages.count_tokens(model=…, messages=[…])
cosa: La stessa funzione in Python: restituisce un oggetto con `input_tokens`, senza generare risposta.
cerca: python count_tokens contare token input_tokens file stima
concetto: ia.token
livello: medio
prova: sintassi
vedi: claude.conta-token

```python
import anthropic

claude = anthropic.Anthropic()
with open('note-contatti.txt', encoding='utf-8') as file:
    testo = file.read()
conteggio = claude.messages.count_tokens(
    model='claude-opus-5-5',
    messages=[{'role': 'user', 'content': testo}],
)
print(conteggio.input_tokens)
```
