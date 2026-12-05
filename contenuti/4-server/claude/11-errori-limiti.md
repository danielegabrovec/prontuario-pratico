---
argomento: errori-limiti
titolo: Errori, limiti e rifiuti
intro: Le classi di errore dell’SDK, i tentativi automatici, i tempi massimi, il limite di velocità (429) e i rifiuti.
---

## Gestire gli errori per tipo {#errori-classi}
sintassi: catch (errore) { if (errore instanceof Anthropic.RateLimitError) … }
cosa: L’SDK lancia una classe diversa per ogni stato HTTP: controllale dalla più specifica alla più generica, `Anthropic.APIError` per ultima.
cerca: errori eccezioni instanceof APIError BadRequestError NotFoundError RateLimitError APIConnectionError try catch
concetto: errore.tipo-specifico
livello: base
vedi: claude.rate-limit, claude.errore-chiave, claude.errori-python

Non confrontare il testo dei messaggi d’errore: usa le classi. `APIConnectionError` è una sottoclasse di `APIError`, quindi va controllata prima.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
try {
  await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, messages: [{ role: 'user', content: 'Ciao' }] })
} catch (errore) {
  if (errore instanceof Anthropic.BadRequestError) console.error('Richiesta sbagliata:', errore.message)
  else if (errore instanceof Anthropic.NotFoundError) console.error('Modello o indirizzo inesistente')
  else if (errore instanceof Anthropic.RateLimitError) console.error('Troppe richieste: riprova più tardi')
  else if (errore instanceof Anthropic.APIConnectionError) console.error('Rete non raggiungibile')
  else if (errore instanceof Anthropic.APIError) console.error(`Errore ${errore.status}:`, errore.message)
  else throw errore
}
```

## Riconoscere una chiave mancante o sbagliata {#errore-chiave}
sintassi: errore instanceof Anthropic.AuthenticationError
cosa: Con una chiave assente, revocata o scritta male l’API risponde 401 e l’SDK lancia `AuthenticationError`.
cerca: 401 authentication_error chiave api non valida unauthorized ANTHROPIC_API_KEY credenziali
livello: base
vedi: claude.chiave-ambiente, claude.errori-classi

Se hai impostato sia `ANTHROPIC_API_KEY` sia `ANTHROPIC_AUTH_TOKEN`, vince la chiave: togli quella che non usi.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
try {
  await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, messages: [{ role: 'user', content: 'Ciao' }] })
} catch (errore) {
  if (errore instanceof Anthropic.AuthenticationError) {
    console.error('Chiave non valida: controlla ANTHROPIC_API_KEY')
  } else {
    throw errore
  }
}
```

## Gestire il limite di velocità (429) {#rate-limit}
sintassi: errore.headers.get('retry-after')
cosa: Oltre il limite di richieste o di token al minuto arriva un 429: l’intestazione `retry-after` dice quanti secondi aspettare.
cerca: 429 rate limit rate_limit_error retry-after troppe richieste quota limite velocità attendere
livello: base
vedi: claude.max-retries, claude.errori-classi, http.retry-after

L’SDK riprova già da solo i 429. Un 429 senza `retry-after` può indicare il tetto di spesa mensile: riprovare non serve finché non viene alzato.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
try {
  await claude.messages.create({ model: 'claude-opus-5-5', max_tokens: 16000, messages: [{ role: 'user', content: 'Ciao' }] })
} catch (errore) {
  if (!(errore instanceof Anthropic.RateLimitError)) throw errore
  const secondi = Number(errore.headers.get('retry-after') ?? 60)
  console.error(`Limite raggiunto: riprova tra ${secondi} secondi`)
}
```

## Regolare i tentativi automatici {#max-retries}
sintassi: new Anthropic({ maxRetries: n }) · create(parametri, { maxRetries: n })
cosa: L’SDK ripete da solo, con attese crescenti, gli errori di rete, i 429 e i 5xx: di norma 2 volte. Puoi cambiarlo per tutto il client o per una richiesta.
cerca: retry riprovare tentativi backoff esponenziale maxRetries 529 overloaded 500 automatico
livello: medio
vedi: claude.rate-limit, claude.timeout

Con `maxRetries: 0` i tentativi automatici sono disattivati.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic({ maxRetries: 4 })
const risposta = await claude.messages.create(
  {
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    messages: [{ role: 'user', content: 'Ciao' }],
  },
  { maxRetries: 0 },
)
```

## Impostare un tempo massimo {#timeout}
sintassi: new Anthropic({ timeout: millisecondi }) · create(parametri, { timeout })
cosa: Fissa quanto aspettare la risposta prima di rinunciare, in millisecondi; anche i timeout vengono ritentati secondo `maxRetries`.
cerca: timeout tempo massimo attesa millisecondi lento bloccato APIConnectionError scadenza
concetto: rete.timeout
livello: medio
vedi: claude.max-retries, claude.stream-testo, node.abort-timeout

Per risposte lunghe non alzare solo il timeout: usa lo streaming.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic({ timeout: 60_000 })
try {
  await claude.messages.create(
    { model: 'claude-opus-5-5', max_tokens: 16000, messages: [{ role: 'user', content: 'Ciao' }] },
    { timeout: 20_000, maxRetries: 1 },
  )
} catch (errore) {
  if (errore instanceof Anthropic.APIConnectionError) console.error('Nessuna risposta in tempo')
  else throw errore
}
```

## Riconoscere un rifiuto {#rifiuto}
sintassi: stop_reason === 'refusal' · risposta.stop_details
cosa: Se il modello rifiuta per motivi di sicurezza, `stop_reason` vale `refusal` e `stop_details` ne indica categoria e spiegazione.
cerca: refusal rifiuto stop_details category explanation sicurezza safety policy bloccata
livello: medio
vedi: claude.stop-reason, claude.json-controlla

Non è un’eccezione: la richiesta riesce, ma il contenuto può essere vuoto o incompleto. Se succedeva a metà di una chiamata a strumento, non eseguirla.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Riassumi le note del contatto Davide Marini.' }],
})
if (risposta.stop_reason === 'refusal') {
  console.log('Rifiutata:', risposta.stop_details?.category, risposta.stop_details?.explanation)
}
```

## Distinguere gli errori dal campo type {#errore-tipo}
sintassi: errore.type === 'overloaded_error'
cosa: Ogni errore dell’API ha un `type` testuale (`rate_limit_error`, `overloaded_error`, `invalid_request_error`…) utile per decidere se riprovare.
cerca: type overloaded_error 529 api_error 500 invalid_request_error sovraccarico classificare riprovare
livello: avanzato
vedi: claude.errori-classi, claude.max-retries

Si possono riprovare 429, 500 e 529; i 4xx come 400, 401, 403 e 404 no, finché non correggi la richiesta.

```ts
import Anthropic from '@anthropic-ai/sdk'

function siPuoRiprovare(errore: unknown): boolean {
  if (!(errore instanceof Anthropic.APIError)) return false
  return errore.type === 'rate_limit_error' || errore.type === 'overloaded_error' || errore.type === 'api_error'
}
```

## Gestire gli errori in Python {#errori-python}
sintassi: except anthropic.RateLimitError as e: … except anthropic.APIStatusError as e: …
cosa: In Python le classi hanno gli stessi nomi; `APIStatusError` copre ogni altra risposta d’errore e `APIConnectionError` i problemi di rete.
cerca: python except eccezioni RateLimitError APIStatusError APIConnectionError status_code retry-after
concetto: errore.tipo-specifico
livello: medio
prova: sintassi
vedi: claude.errori-classi

```python
import anthropic

claude = anthropic.Anthropic(max_retries=3, timeout=30.0)
try:
    claude.messages.create(model='claude-opus-5-5', max_tokens=16000,
                           messages=[{'role': 'user', 'content': 'Ciao'}])
except anthropic.RateLimitError as e:
    attesa = int(e.response.headers.get('retry-after', '60'))
    print(f'Troppe richieste, riprova tra {attesa} s')
except anthropic.APIStatusError as e:
    print(f'Errore {e.status_code}: {e.message}')
except anthropic.APIConnectionError:
    print('Rete non raggiungibile')
```
