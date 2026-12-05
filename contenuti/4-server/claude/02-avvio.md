---
argomento: avvio
titolo: Installare, chiave e prima richiesta
intro: Installare l’SDK, tenere la chiave fuori dal codice, creare il client e mandare la prima richiesta.
---

## Installare l’SDK per TypeScript {#installa-sdk}
sintassi: npm install @anthropic-ai/sdk
cosa: Aggiunge al progetto il pacchetto ufficiale per chiamare l’API di Claude da Node e TypeScript; i tipi sono già inclusi.
cerca: npm pacchetto anthropic sdk dipendenza node typescript setup
livello: base
prova: fermo
vedi: claude.installa-python, claude.crea-client

Il pacchetto si importa con `import Anthropic from '@anthropic-ai/sdk'`.

```bash
npm install @anthropic-ai/sdk
```

## Installare l’SDK per Python {#installa-python}
sintassi: pip install anthropic
cosa: Installa il pacchetto ufficiale per Python; dentro il codice si importa con `import anthropic`.
cerca: pip python pacchetto anthropic venv dipendenza setup
livello: base
prova: fermo
vedi: claude.installa-sdk, claude.prima-richiesta-python

Installalo dentro un ambiente virtuale del progetto, non in quello di sistema.

```bash
python -m venv .venv
source .venv/bin/activate
pip install anthropic
```

## Mettere la chiave in una variabile d’ambiente {#chiave-ambiente}
sintassi: ANTHROPIC_API_KEY=chiave
cosa: L’SDK legge da solo la chiave da `ANTHROPIC_API_KEY`: così non finisce mai nel codice né su Git.
cerca: api key chiave segreta env environment variabile ambiente sicurezza export dotenv
concetto: servizio.chiave-api
livello: base
prova: fermo
vedi: claude.crea-client, claude.errore-chiave, node.env-leggi

La chiave si crea nella Console di Claude. In PowerShell la sintassi è `$env:ANTHROPIC_API_KEY = 'chiave'`; in un file `.env` ricordati di aggiungerlo a `.gitignore`.

```bash
export ANTHROPIC_API_KEY='sk-ant-la-tua-chiave'
node app.ts
```

## Creare il client {#crea-client}
sintassi: new Anthropic()
cosa: Crea l’oggetto che fa tutte le chiamate; senza argomenti prende le credenziali dall’ambiente.
cerca: client istanza costruttore anthropic sdk inizializzare apiKey credenziali
livello: base
vedi: claude.chiave-ambiente, claude.chiave-esplicita

Crea un solo client e riusalo per tutte le richieste del programma.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
console.log(typeof claude.messages.create)
```

## Passare la chiave in modo esplicito {#chiave-esplicita}
sintassi: new Anthropic({ apiKey: valore })
cosa: Usa una chiave letta altrove (un’altra variabile, un gestore di segreti) invece di `ANTHROPIC_API_KEY`.
cerca: apiKey opzione chiave segreta vault configurazione costruttore
concetto: servizio.chiave-api
livello: medio
vedi: claude.crea-client

Serve solo quando devi iniettare una chiave precisa; non scrivere mai la chiave in chiaro nel sorgente.

```ts
import Anthropic from '@anthropic-ai/sdk'

const chiave = process.env.CHIAVE_CLAUDE_RUBRICA
if (!chiave) throw new Error('Manca CHIAVE_CLAUDE_RUBRICA')
const claude = new Anthropic({ apiKey: chiave })
```

## Mandare la prima richiesta {#prima-richiesta}
sintassi: await client.messages.create({ model, max_tokens, messages })
cosa: Manda un messaggio dell’utente al modello e stampa il testo della risposta.
cerca: hello world primo esempio richiesta chiamata prompt risposta messages create
concetto: ia.messaggio
livello: base
vedi: claude.parametri-obbligatori, claude.leggi-testo

`content` è un elenco di blocchi: controlla `type` prima di leggere `text`.

```ts
import Anthropic from '@anthropic-ai/sdk'

const claude = new Anthropic()
const risposta = await claude.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [{ role: 'user', content: 'Dammi un nome per una rubrica telefonica.' }],
})
for (const blocco of risposta.content) {
  if (blocco.type === 'text') console.log(blocco.text)
}
```

## Mandare la prima richiesta in Python {#prima-richiesta-python}
sintassi: client.messages.create(model=…, max_tokens=…, messages=[…])
cosa: La stessa chiamata con l’SDK Python: i parametri sono argomenti con nome e i blocchi hanno l’attributo `type`.
cerca: python anthropic esempio richiesta prompt risposta messages create
concetto: ia.messaggio
livello: base
prova: sintassi
vedi: claude.prima-richiesta

```python
import anthropic

claude = anthropic.Anthropic()
risposta = claude.messages.create(
    model='claude-opus-5-5',
    max_tokens=16000,
    messages=[{'role': 'user', 'content': 'Dammi un nome per una rubrica.'}],
)
for blocco in risposta.content:
    if blocco.type == 'text':
        print(blocco.text)
```
