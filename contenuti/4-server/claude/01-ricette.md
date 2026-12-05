---
argomento: ricette
titolo: Ricette pronte
intro: I compiti più cercati con l’API di Claude, ognuno completo: riassumere, estrarre JSON, chattare, classificare, usare strumenti, streaming, immagini, PDF e cache.
---

## Riassumere un testo {#riassumi-testo}
tipo: ricetta
cosa: Una funzione che riceve un testo lungo e restituisce un riassunto di poche frasi, con le regole fissate nel prompt di sistema.
cerca: riassunto sintesi summary summarize testo lungo verbale abstract
concetto: ia.messaggio
livello: base
vedi: claude.system, claude.unisci-testo, claude.effort

### 1. Fissare le regole nel prompt di sistema
cosa: Lingua, lunghezza e stile vanno nel `system`, non mescolati al testo da riassumere.

```ts
system: `Riassumi il testo dell’utente in italiano, in ${frasi} frasi al massimo.`,
```

### 2. Abbassare lo sforzo
cosa: Riassumere non richiede un ragionamento profondo: con `effort: 'low'` la risposta arriva prima e costa meno.

```ts
output_config: { effort: 'low' },
```

### 3. Unire i blocchi di testo
cosa: Raccogli il testo di tutti i blocchi `text`, dopo aver escluso un eventuale rifiuto.

```ts
return risposta.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map((b) => b.text).join('')
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()

async function riassumi(testo: string, frasi = 3): Promise<string> {
  const risposta = await claude.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'low' },
    system: `Riassumi il testo dell’utente in italiano, in ${frasi} frasi al massimo. Non aggiungere commenti.`,
    messages: [{ role: 'user', content: testo }],
  })
  if (risposta.stop_reason === 'refusal') throw new Error('Riassunto rifiutato')
  if (risposta.stop_reason === 'max_tokens') throw new Error('Riassunto tagliato: alza max_tokens')
  return risposta.content
    .filter((blocco): blocco is Anthropic.TextBlock => blocco.type === 'text')
    .map((blocco) => blocco.text)
    .join('')
}

const verbale = readFileSync('verbale-riunione.txt', 'utf8')
console.log(await riassumi(verbale))
```

## Estrarre dati in JSON da un’email {#estrai-json-email}
tipo: ricetta
cosa: Legge un’email in testo libero e ne ricava mittente, contatti e richiesta in un oggetto tipizzato, pronto da salvare.
cerca: estrarre dati email parsing json strutturato campi mittente telefono extraction
concetto: ia.risposta-json
livello: medio
vedi: claude.messages-parse, claude.schema-regole, claude.json-controlla

### 1. Descrivere i dati con uno schema
cosa: Ogni campo ha un tipo; per un dato che può mancare usa `anyOf` con `null`.

```ts
telefono: { anyOf: [{ type: 'string' }, { type: 'null' }] },
```

### 2. Chiedere la risposta già convertita
cosa: `messages.parse` con `jsonSchemaOutputFormat` mette il risultato in `parsed_output`, con il tipo ricavato dallo schema.

```ts
const risposta = await claude.messages.parse({ …, output_config: { format: formato } })
```

### 3. Controllare l’esito
cosa: Se la risposta non è completa o la conversione fallisce, `parsed_output` non è affidabile: fermati con un errore chiaro.

```ts
if (risposta.stop_reason !== 'end_turn' || !risposta.parsed_output) throw new Error('Estrazione fallita')
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'

const claude = new Anthropic()

const formato = jsonSchemaOutputFormat({
  type: 'object',
  additionalProperties: false,
  required: ['mittente', 'email', 'telefono', 'richiesta', 'urgente'],
  properties: {
    mittente: { type: 'string' },
    email: { type: 'string' },
    telefono: { anyOf: [{ type: 'string' }, { type: 'null' }] },
    richiesta: { type: 'string', description: 'Che cosa chiede, in una frase' },
    urgente: { type: 'boolean' },
  },
})

const email = `Da: Paolo Galli <paolo@example.com>
Oggetto: nuovo numero

Ciao, ho cambiato telefono: il nuovo è 333 000 0106.
Potete aggiornare la rubrica entro domani? Grazie, Paolo`

const risposta = await claude.messages.parse({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  system: 'Estrai i dati dall’email. Se un dato manca, usa null.',
  output_config: { format: formato },
  messages: [{ role: 'user', content: email }],
})

if (risposta.stop_reason !== 'end_turn' || !risposta.parsed_output) {
  throw new Error(`Estrazione fallita: ${risposta.stop_reason}`)
}
const dati = risposta.parsed_output
console.log(dati.mittente, dati.email, dati.telefono ?? '(nessun telefono)')
console.log(dati.urgente ? 'URGENTE:' : 'Richiesta:', dati.richiesta)
```

## Chatbot da terminale con cronologia {#chatbot-terminale}
tipo: ricetta
cosa: Una chat nel terminale che ricorda i turni precedenti e mostra le risposte mentre vengono scritte; «esci» chiude il programma.
cerca: chatbot chat terminale console readline cronologia conversazione streaming repl assistente
concetto: ia.conversazione
livello: base
vedi: claude.funzione-chat, claude.stream-testo, claude.cache-automatica

### 1. Leggere le righe dalla tastiera
cosa: `readline/promises` dà una `question` che restituisce una promessa con la riga scritta.

```ts
const terminale = createInterface({ input: stdin, output: stdout })
const domanda = (await terminale.question('\nTu: ')).trim()
```

### 2. Rispondere in streaming
cosa: Ogni pezzo di testo va subito sullo schermo; la cache automatica fa riusare i turni già mandati.

```ts
stream.on('text', (pezzo) => stdout.write(pezzo))
```

### 3. Salvare la risposta nella cronologia
cosa: Aggiungi il `content` completo; se la richiesta fallisce, togli la domanda per lasciare la cronologia coerente.

```ts
messaggi.push({ role: 'assistant', content: finale.content })
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

const claude = new Anthropic()
const terminale = createInterface({ input: stdin, output: stdout })
const messaggi: Anthropic.MessageParam[] = []

console.log('Chat con Claude. Scrivi «esci» per finire.')
while (true) {
  const domanda = (await terminale.question('\nTu: ')).trim()
  if (domanda === 'esci') break
  if (!domanda) continue
  messaggi.push({ role: 'user', content: domanda })
  stdout.write('Claude: ')
  const stream = claude.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 64000,
    system: 'Sei un assistente cordiale. Rispondi in italiano, in modo breve.',
    messages: messaggi,
    cache_control: { type: 'ephemeral' },
  })
  stream.on('text', (pezzo) => stdout.write(pezzo))
  try {
    const finale = await stream.finalMessage()
    messaggi.push({ role: 'assistant', content: finale.content })
  } catch (errore) {
    messaggi.pop()
    console.error('\nErrore:', errore instanceof Anthropic.APIError ? errore.message : errore)
  }
}
terminale.close()
```

## Classificare messaggi {#classifica-messaggi}
tipo: ricetta
cosa: Assegna a ogni messaggio dei clienti una categoria fissa (richiesta, reclamo, spam, altro) con il modello veloce e una risposta JSON.
cerca: classificare categoria etichetta classification routing smistare spam haiku enum triage
concetto: ia.risposta-json
livello: medio
vedi: claude.scegli-modello, claude.messages-parse, claude.effort

### 1. Elencare le categorie nello schema
cosa: Con `enum` il modello può scegliere solo tra i valori ammessi, e TypeScript conosce l’unione dei valori.

```ts
categoria: { type: 'string', enum: ['richiesta', 'reclamo', 'spam', 'altro'] },
```

### 2. Usare il modello veloce con poco sforzo
cosa: Per classificare va bene Haiku con `effort: 'low'`: è rapido ed economico.

```ts
model: 'claude-haiku-5-5',
output_config: { format: formato, effort: 'low' },
```

### 3. Classificare tutti i messaggi insieme
cosa: Le richieste sono indipendenti: `Promise.all` le manda in parallelo e restituisce i risultati nello stesso ordine.

```ts
const esiti = await Promise.all(messaggi.map(classifica))
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'

const claude = new Anthropic()

const formato = jsonSchemaOutputFormat({
  type: 'object',
  additionalProperties: false,
  required: ['categoria', 'motivo'],
  properties: {
    categoria: { type: 'string', enum: ['richiesta', 'reclamo', 'spam', 'altro'] },
    motivo: { type: 'string' },
  },
})

async function classifica(testo: string) {
  const risposta = await claude.messages.parse({
    model: 'claude-haiku-5-5',
    max_tokens: 16000,
    output_config: { format: formato, effort: 'low' },
    system: 'Classifica il messaggio di un cliente della rubrica. Il motivo è una frase breve.',
    messages: [{ role: 'user', content: testo }],
  })
  return risposta.parsed_output ?? { categoria: 'altro' as const, motivo: `risposta non valida (${risposta.stop_reason})` }
}

const messaggi = [
  'Buongiorno, potete aggiungere Elena Costa al gruppo Famiglia?',
  'Da tre giorni la rubrica non si sincronizza, sono molto deluso.',
  'HAI VINTO UN PREMIO! Clicca qui subito!!!',
]
const esiti = await Promise.all(messaggi.map(classifica))
esiti.forEach((esito, i) => console.log(`${esito.categoria.padEnd(9)} ${messaggi[i]}  (${esito.motivo})`))
```

## Assistente che usa lo strumento «cerca contatto» {#assistente-cerca-contatto}
tipo: ricetta
cosa: Un assistente che risponde sulla rubrica chiamando due funzioni locali, con il ciclo degli strumenti scritto a mano e un limite di giri.
cerca: assistente agente tool use strumenti rubrica cerca contatto function calling ciclo manuale
concetto: ia.strumenti
livello: medio
vedi: claude.strumento-ciclo, claude.strumento-strict, claude.strumento-errore

### 1. Descrivere gli strumenti
cosa: Ogni strumento dice quando usarlo; con `strict: true` gli input rispettano sempre lo schema.

```ts
{ name: 'cerca_contatto', description: 'Cerca contatti per nome o cognome. Usalo quando…', strict: true, input_schema: { … } }
```

### 2. Eseguire le richieste del modello
cosa: Una funzione smista per `name`; un errore diventa un `tool_result` con `is_error: true`.

```ts
risultati.push({ type: 'tool_result', tool_use_id: blocco.id, content: esegui(blocco.name, blocco.input) })
```

### 3. Ripetere finché non ha finito
cosa: Il ciclo continua mentre `stop_reason` vale `tool_use`, con un massimo di giri per non girare all’infinito.

```ts
for (let giro = 0; giro < 10; giro++) { … }
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'

type Contatto = { nome: string, telefono: string, email: string, gruppo: string }
const rubrica: Contatto[] = [
  { nome: 'Anna Bianchi', telefono: '333 000 0101', email: 'anna@example.com', gruppo: 'Famiglia' },
  { nome: 'Marco Conti', telefono: '333 000 0102', email: 'marco@example.com', gruppo: 'Lavoro' },
  { nome: 'Giulia Amato', telefono: '333 000 0103', email: 'giulia@example.com', gruppo: 'Amici' },
  { nome: 'Luca Ferri', telefono: '333 000 0104', email: 'luca@example.com', gruppo: 'Lavoro' },
]

const strumenti: Anthropic.Tool[] = [
  {
    name: 'cerca_contatto',
    description: 'Cerca contatti per nome o cognome. Usalo quando l’utente chiede telefono, email o gruppo di una persona.',
    strict: true,
    input_schema: {
      type: 'object', additionalProperties: false, required: ['testo'],
      properties: { testo: { type: 'string', description: 'Parte del nome, es. Conti' } },
    },
  },
  {
    name: 'elenca_gruppo',
    description: 'Elenca i nomi dei contatti di un gruppo. Usalo quando l’utente chiede chi c’è in un gruppo.',
    strict: true,
    input_schema: {
      type: 'object', additionalProperties: false, required: ['gruppo'],
      properties: { gruppo: { type: 'string', enum: ['Famiglia', 'Amici', 'Lavoro'] } },
    },
  },
]

function esegui(nome: string, input: unknown): string {
  const parametri = input as Record<string, string>
  if (nome === 'cerca_contatto') {
    const trovati = rubrica.filter((c) => c.nome.toLowerCase().includes(parametri.testo.toLowerCase()))
    return trovati.length ? JSON.stringify(trovati) : 'Nessun contatto trovato'
  }
  if (nome === 'elenca_gruppo') {
    return JSON.stringify(rubrica.filter((c) => c.gruppo === parametri.gruppo).map((c) => c.nome))
  }
  throw new Error(`Strumento sconosciuto: ${nome}`)
}

const claude = new Anthropic()

async function assistente(domanda: string): Promise<string> {
  const messaggi: Anthropic.MessageParam[] = [{ role: 'user', content: domanda }]
  for (let giro = 0; giro < 10; giro++) {
    const risposta = await claude.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      system: 'Sei l’assistente di una rubrica. Usa gli strumenti e non inventare dati.',
      tools: strumenti,
      messages: messaggi,
    })
    messaggi.push({ role: 'assistant', content: risposta.content })
    if (risposta.stop_reason !== 'tool_use') {
      return risposta.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map((b) => b.text).join('')
    }
    const risultati: Anthropic.ToolResultBlockParam[] = []
    for (const blocco of risposta.content) {
      if (blocco.type !== 'tool_use') continue
      try {
        risultati.push({ type: 'tool_result', tool_use_id: blocco.id, content: esegui(blocco.name, blocco.input) })
      } catch (errore) {
        risultati.push({ type: 'tool_result', tool_use_id: blocco.id, content: String(errore), is_error: true })
      }
    }
    messaggi.push({ role: 'user', content: risultati })
  }
  throw new Error('Troppi giri di strumenti')
}

console.log(await assistente('Mi dai il numero di Marco? E chi altro c’è nel gruppo Lavoro?'))
```

## Risposta in streaming in una pagina web {#streaming-pagina}
tipo: ricetta
cosa: Un piccolo server Node con una pagina: la domanda parte dal browser e la risposta compare a pezzi mentre il modello la scrive.
cerca: streaming pagina web browser server http fetch ReadableStream tempo reale chat sito
concetto: ia.streaming
livello: avanzato
vedi: claude.stream-testo, claude.stream-finale

La chiave resta sul server: il browser parla solo con il tuo server, mai direttamente con l’API.

### 1. Inoltrare i pezzi al browser
cosa: Il server scrive ogni pezzo di testo nella risposta HTTP senza chiuderla, finché lo stream non è finito.

```ts
stream.on('text', (pezzo) => risposta.write(pezzo))
await stream.finalMessage()
risposta.end()
```

### 2. Leggere i pezzi nella pagina
cosa: Nel browser `fetch` dà un corpo leggibile a pezzi: `TextDecoderStream` lo trasforma in testo da aggiungere alla pagina.

```js
const lettore = esito.body.pipeThrough(new TextDecoderStream()).getReader()
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { createServer } from 'node:http'

const claude = new Anthropic()

const pagina = `<!doctype html>
<html lang="it">
<meta charset="utf-8">
<title>Chiedi a Claude</title>
<form id="modulo"><input id="domanda" size="50" placeholder="Fai una domanda"> <button>Chiedi</button></form>
<pre id="risposta"></pre>
<script>
  const modulo = document.getElementById('modulo')
  const campo = document.getElementById('domanda')
  const uscita = document.getElementById('risposta')
  modulo.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    uscita.textContent = ''
    const esito = await fetch('/chiedi?d=' + encodeURIComponent(campo.value))
    const lettore = esito.body.pipeThrough(new TextDecoderStream()).getReader()
    while (true) {
      const { value, done } = await lettore.read()
      if (done) break
      uscita.textContent += value
    }
  })
</script>
</html>`

createServer(async (richiesta, risposta) => {
  const indirizzo = new URL(richiesta.url ?? '/', 'http://localhost')
  if (indirizzo.pathname !== '/chiedi') {
    risposta.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(pagina)
    return
  }
  const domanda = indirizzo.searchParams.get('d')?.trim() || 'Saluta in una riga.'
  risposta.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' })
  const stream = claude.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 64000,
    system: 'Rispondi in italiano, in modo chiaro e breve.',
    messages: [{ role: 'user', content: domanda }],
  })
  stream.on('text', (pezzo) => risposta.write(pezzo))
  try {
    await stream.finalMessage()
  } catch {
    risposta.write('\n[errore durante la risposta]')
  }
  risposta.end()
}).listen(3000, () => console.log('Apri http://localhost:3000'))
```

## Descrivere le foto di una cartella {#descrivi-foto}
tipo: ricetta
cosa: Manda al modello ogni immagine di una cartella, chiede una didascalia di una riga e salva tutte le didascalie in un file JSON.
cerca: didascalia immagini foto cartella vision descrivere alt text caption base64 lotto
concetto: ia.immagine
livello: medio
vedi: claude.immagine-base64, claude.effort

### 1. Riconoscere il tipo dell’immagine
cosa: `media_type` deve corrispondere al file: lo ricavi dall’estensione e salti i file che non sono immagini.

```ts
const tipo = tipi[extname(file).toLowerCase()]
if (!tipo) continue
```

### 2. Chiedere la didascalia
cosa: Il blocco `image` con i byte in base64 va prima della richiesta testuale.

```ts
{ type: 'image', source: { type: 'base64', media_type: tipo, data: readFileSync(percorso).toString('base64') } },
```

### 3. Salvare il risultato
cosa: Un oggetto nome file → didascalia, scritto con rientro di due spazi.

```ts
writeFileSync('didascalie.json', JSON.stringify(didascalie, null, 2))
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const claude = new Anthropic()
const tipi: Record<string, Anthropic.Base64ImageSource['media_type']> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp',
}

async function didascalia(percorso: string, tipo: Anthropic.Base64ImageSource['media_type']): Promise<string> {
  const risposta = await claude.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: tipo, data: readFileSync(percorso).toString('base64') } },
      { type: 'text', text: 'Scrivi una didascalia di una riga, in italiano, per questa foto.' },
    ] }],
  })
  return risposta.content.find((blocco) => blocco.type === 'text')?.text.trim() ?? ''
}

const cartella = 'foto'
const didascalie: Record<string, string> = {}
for (const file of readdirSync(cartella)) {
  const tipo = tipi[extname(file).toLowerCase()]
  if (!tipo) continue
  didascalie[file] = await didascalia(join(cartella, file), tipo)
  console.log(`${file}: ${didascalie[file]}`)
}
writeFileSync('didascalie.json', JSON.stringify(didascalie, null, 2))
```

## Riassumere un PDF {#riassumi-pdf}
tipo: ricetta
cosa: Legge un PDF dal disco, lo manda come documento e stampa in streaming un riassunto per punti, poi segnala se è stato tagliato.
cerca: pdf riassunto documento regolamento contratto streaming document base64 punti elenco
livello: medio
vedi: claude.pdf-base64, claude.stream-finale, claude.stop-reason

### 1. Leggere il PDF in base64
cosa: Il percorso arriva dalla riga di comando, con un valore predefinito.

```ts
const pdf = readFileSync(percorso).toString('base64')
```

### 2. Mandarlo come documento
cosa: Il blocco `document` va prima della domanda; `title` aiuta a citarlo nella risposta.

```ts
{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf }, title: percorso },
```

### 3. Controllare come è finita
cosa: Dopo lo streaming `finalMessage()` dice il motivo dello stop e i token usati.

```ts
if (finale.stop_reason === 'max_tokens') console.error('\n[riassunto tagliato]')
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()
const percorso = process.argv[2] ?? 'regolamento.pdf'
const pdf = readFileSync(percorso).toString('base64')

const stream = claude.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  system: 'Riassumi documenti in italiano: un titolo, poi 5 punti elenco e una frase finale con le scadenze.',
  messages: [{ role: 'user', content: [
    { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf }, title: percorso },
    { type: 'text', text: 'Riassumi questo documento.' },
  ] }],
})
stream.on('text', (pezzo) => process.stdout.write(pezzo))

const finale = await stream.finalMessage()
if (finale.stop_reason === 'max_tokens') console.error('\n[riassunto tagliato]')
if (finale.stop_reason === 'refusal') console.error('\n[richiesta rifiutata]')
console.log(`\n\nToken: ${finale.usage.input_tokens} in ingresso, ${finale.usage.output_tokens} in uscita`)
```

## Assistente della rubrica con il tool runner {#rubrica-tool-runner}
tipo: ricetta
cosa: Lo stesso assistente con gli strumenti, ma il ciclo lo fa il tool runner: tu scrivi solo le funzioni `run` e leggi il messaggio finale.
cerca: tool runner betaTool agente strumenti automatico rubrica max_iterations helper beta
concetto: ia.strumenti
livello: avanzato
vedi: claude.tool-runner, claude.assistente-cerca-contatto

`betaTool` non valida l’input a runtime: i controlli vanno dentro `run`.

### 1. Scrivere gli strumenti con betaTool
cosa: Schema JSON e funzione `run` stanno insieme; il tipo dei parametri viene dallo schema.

```ts
const cercaContatto = betaTool({ name: 'cerca_contatto', description: '…', inputSchema: { … }, run: async ({ testo }) => { … } })
```

### 2. Lanciare il runner con un limite
cosa: `max_iterations` ferma il ciclo dopo un certo numero di giri.

```ts
const finale = await claude.beta.messages.toolRunner({ …, tools: [cercaContatto, contaPerGruppo], max_iterations: 10 })
```

### 3. Controllare il messaggio finale
cosa: Se `stop_reason` non è `end_turn` il lavoro può essere incompleto.

```ts
if (finale.stop_reason !== 'end_turn') console.error(`Fermato con ${finale.stop_reason}`)
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { betaTool } from '@anthropic-ai/sdk/helpers/beta/json-schema'

const rubrica = [
  { nome: 'Anna Bianchi', email: 'anna@example.com', gruppo: 'Famiglia' },
  { nome: 'Marco Conti', email: 'marco@example.com', gruppo: 'Lavoro' },
  { nome: 'Giulia Amato', email: 'giulia@example.com', gruppo: 'Amici' },
  { nome: 'Luca Ferri', email: 'luca@example.com', gruppo: 'Lavoro' },
  { nome: 'Paolo Galli', email: 'paolo@example.com', gruppo: 'Lavoro' },
]

const cercaContatto = betaTool({
  name: 'cerca_contatto',
  description: 'Cerca contatti per nome o cognome. Usalo quando l’utente chiede i dati di una persona.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: ['testo'],
    properties: { testo: { type: 'string' } },
  },
  run: async ({ testo }) => {
    if (typeof testo !== 'string' || !testo.trim()) return 'Errore: serve un testo da cercare'
    const trovati = rubrica.filter((c) => c.nome.toLowerCase().includes(testo.toLowerCase()))
    return trovati.length ? JSON.stringify(trovati) : 'Nessun contatto trovato'
  },
})

const contaPerGruppo = betaTool({
  name: 'conta_per_gruppo',
  description: 'Conta i contatti di ogni gruppo. Usalo per le domande su quanti contatti ci sono.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {} },
  run: async () => {
    const conteggi: Record<string, number> = {}
    for (const contatto of rubrica) conteggi[contatto.gruppo] = (conteggi[contatto.gruppo] ?? 0) + 1
    return JSON.stringify(conteggi)
  },
})

const claude = new Anthropic()
const finale = await claude.beta.messages.toolRunner({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  max_iterations: 10,
  system: 'Sei l’assistente di una rubrica. Usa gli strumenti e non inventare dati.',
  tools: [cercaContatto, contaPerGruppo],
  messages: [{ role: 'user', content: 'Quanti contatti ho nel gruppo Lavoro e qual è l’email di Giulia?' }],
})

if (finale.stop_reason !== 'end_turn') console.error(`Fermato con ${finale.stop_reason}`)
for (const blocco of finale.content) {
  if (blocco.type === 'text') console.log(blocco.text)
}
```

## Fare domande su un documento lungo con la cache {#domande-documento}
tipo: ricetta
cosa: Mette un manuale lungo nel prompt di sistema in cache e gli fa più domande di fila: dalla seconda in poi il manuale si legge dalla cache.
cerca: domande documento manuale faq cache prompt caching risparmio assistenza knowledge base
concetto: ia.cache
livello: avanzato
vedi: claude.cache-system, claude.cache-verifica, claude.cache-stabile

Manda le domande una dopo l’altra: la cache diventa leggibile solo quando la prima risposta ha cominciato ad arrivare.

### 1. Separare la parte fissa
cosa: Istruzioni e manuale sono blocchi di `system` identici a ogni richiesta; il segno di cache va sull’ultimo.

```ts
{ type: 'text', text: `<manuale>\n${manuale}\n</manuale>`, cache_control: { type: 'ephemeral' } },
```

### 2. Cambiare solo la domanda
cosa: La domanda sta nel messaggio `user`, dopo il segno: non tocca la parte in cache.

```ts
messages: [{ role: 'user', content: domanda }],
```

### 3. Controllare i token letti dalla cache
cosa: Dalla seconda domanda `cache_read_input_tokens` deve essere maggiore di zero.

```ts
const { cache_read_input_tokens: letti, cache_creation_input_tokens: scritti } = risposta.usage
```

### Completo

```ts
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'node:fs'

const claude = new Anthropic()
const manuale = readFileSync('manuale-rubrica.txt', 'utf8')

const system: Anthropic.TextBlockParam[] = [
  { type: 'text', text: 'Sei l’assistenza della rubrica. Rispondi solo con le informazioni del manuale; se mancano, dillo.' },
  { type: 'text', text: `<manuale>\n${manuale}\n</manuale>`, cache_control: { type: 'ephemeral' } },
]

async function chiedi(domanda: string): Promise<void> {
  const risposta = await claude.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    system,
    messages: [{ role: 'user', content: domanda }],
  })
  const testo = risposta.content.find((blocco) => blocco.type === 'text')?.text ?? ''
  const { cache_read_input_tokens: letti, cache_creation_input_tokens: scritti, input_tokens: altri } = risposta.usage
  console.log(`\n${domanda}\n${testo}`)
  console.log(`[cache: letti ${letti ?? 0}, scritti ${scritti ?? 0}, fuori cache ${altri}]`)
}

for (const domanda of ['Come si crea un gruppo?', 'Come si esporta in CSV?', 'Si può annullare una cancellazione?']) {
  await chiedi(domanda)
}
```
