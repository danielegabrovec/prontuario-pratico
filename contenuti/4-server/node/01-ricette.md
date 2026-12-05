---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate in Node, ognuna completa e da copiare.
---

## Leggere un JSON e scriverlo {#json-leggi-scrivi}
tipo: ricetta
cosa: Legge un file JSON, aggiunge un dato e lo salva di nuovo con il rientro che lo rende leggibile.
cerca: json parse stringify readFile writeFile configurazione salvare oggetto
concetto: file.leggi-json
livello: base
vedi: node.file-leggi, node.file-scrivi

### 1. Leggere il file
cosa: `readFile` restituisce il testo; `JSON.parse` lo trasforma in oggetti e liste.

```js
const testo = await readFile('contatti.json', 'utf8')
const contatti = JSON.parse(testo)
```

### 2. Scrivere il risultato
cosa: `JSON.stringify(valore, null, 2)` produce il testo con rientro di due spazi.

```js
await writeFile('contatti.json', JSON.stringify(contatti, null, 2))
```

### Completo

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('contatti.json', JSON.stringify([
  { nome: 'Anna Bianchi', citta: 'Roma' },
  { nome: 'Marco Conti', citta: 'Milano' },
]))

const contatti = JSON.parse(await readFile('contatti.json', 'utf8'))
contatti.push({ nome: 'Giulia Amato', citta: 'Torino' })

await writeFile('contatti.json', JSON.stringify(contatti, null, 2) + '\n')
const salvati = JSON.parse(await readFile('contatti.json', 'utf8'))
console.log(salvati.map((contatto) => contatto.nome))
```

```uscita
[ 'Anna Bianchi', 'Marco Conti', 'Giulia Amato' ]
```

## Elencare i file anche nelle sottocartelle {#elenca-ricorsivo}
tipo: ricetta
cosa: Percorre tutta la gerarchia di una cartella e stampa i percorsi dei soli file.
cerca: ricorsivo recursive readdir withFileTypes isFile sottocartelle albero walk
concetto: cartella.visita
livello: base
vedi: node.cartella-elenca

### 1. Chiedere la lettura ricorsiva
cosa: L’opzione `recursive` fa scendere `readdir` in ogni sottocartella.

```js
const voci = await readdir('progetto', { recursive: true, withFileTypes: true })
```

### 2. Tenere solo i file
cosa: Ogni voce è un `Dirent`: `isFile()` scarta le cartelle e `parentPath` dà la cartella che la contiene.

```js
const file = voci.filter((voce) => voce.isFile())
```

### Completo

```js
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

await mkdir('progetto/src/util', { recursive: true })
await writeFile('progetto/leggimi.txt', 'ciao')
await writeFile('progetto/src/app.js', '')
await writeFile('progetto/src/util/date.js', '')

const voci = await readdir('progetto', { recursive: true, withFileTypes: true })
const file = voci
  .filter((voce) => voce.isFile())
  .map((voce) => join(voce.parentPath, voce.name).replaceAll('\\', '/'))
  .sort()

for (const percorso of file) console.log(percorso)
```

```uscita
progetto/leggimi.txt
progetto/src/app.js
progetto/src/util/date.js
```

## Un server HTTP che risponde JSON {#server-json}
tipo: ricetta
cosa: Crea un server con `node:http` che risponde con una lista di contatti in JSON e lo prova con una richiesta.
cerca: createServer listen http api rest writeHead content-type risposta json
concetto: rete.server
livello: base
vedi: node.server-crea, node.server-risposta-json

### 1. Creare il server
cosa: La funzione riceve richiesta e risposta; `writeHead` imposta stato e intestazioni, `end` chiude.

```js
const server = createServer((richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Type': 'application/json' })
  risposta.end(JSON.stringify(contatti))
})
```

### 2. Metterlo in ascolto
cosa: `server.listen(3000)` apre la porta 3000; con `0` il sistema sceglie una porta libera (utile nelle prove).

```js
server.listen(3000)
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const contatti = [{ nome: 'Anna Bianchi' }, { nome: 'Marco Conti' }]

const server = createServer((richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Type': 'application/json' })
  risposta.end(JSON.stringify(contatti))
})
server.listen(0)
await once(server, 'listening')

const { port } = server.address()
const risposta = await fetch(`http://127.0.0.1:${port}/`)
console.log(risposta.status, await risposta.json())
server.close()
```

```uscita
200 [ { nome: 'Anna Bianchi' }, { nome: 'Marco Conti' } ]
```

## Leggere gli argomenti da riga di comando {#argomenti-cli}
tipo: ricetta
cosa: Legge opzioni come `--nome Anna` e argomenti liberi con `util.parseArgs`, con valori predefiniti.
cerca: argv parseArgs flag opzioni cli positionals comando terminale parametri
concetto: avvio.argomenti
livello: base
vedi: node.parseargs, node.argv

### 1. Descrivere le opzioni
cosa: Per ogni opzione indichi il tipo, la forma corta e il valore predefinito.

```js
const opzioni = {
  nome: { type: 'string', short: 'n', default: 'Ospite' },
  forte: { type: 'boolean', short: 'f', default: false },
}
```

### 2. Analizzare gli argomenti
cosa: `process.argv.slice(2)` toglie i due percorsi iniziali (Node e script).

```js
const { values, positionals } = parseArgs({ args: process.argv.slice(2), options: opzioni, allowPositionals: true })
```

### Completo

```js
import { parseArgs } from 'node:util'

// node saluta.mjs --nome Anna -f note.txt
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    nome: { type: 'string', short: 'n', default: 'Ospite' },
    forte: { type: 'boolean', short: 'f', default: false },
  },
})

const saluto = `Ciao ${values.nome}`
console.log(values.forte ? saluto.toUpperCase() : saluto, positionals)
```

```uscita
Ciao Ospite []
```

## Leggere un file riga per riga {#leggi-righe}
tipo: ricetta
cosa: Scorre un file di testo una riga alla volta, senza caricarlo tutto in memoria.
cerca: readline createInterface createReadStream for await riga lettura grande file stream
concetto: file.leggi-righe
livello: base
vedi: node.readline-righe, node.stream-file-lettura

### 1. Aprire il flusso di lettura
cosa: `createReadStream` legge il file a blocchi; `crlfDelay: Infinity` tratta `\r\n` come un solo a capo.

```js
const righe = createInterface({ input: createReadStream('nomi.txt'), crlfDelay: Infinity })
```

### 2. Scorrere le righe
cosa: L’interfaccia di `readline` si può usare con `for await`.

```js
for await (const riga of righe) console.log(riga)
```

### Completo

```js
import { createReadStream } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'

await writeFile('nomi.txt', 'Anna\nMarco\nGiulia\n')

const righe = createInterface({ input: createReadStream('nomi.txt'), crlfDelay: Infinity })
let numero = 0
for await (const riga of righe) {
  numero++
  console.log(numero, riga)
}
```

```uscita
1 Anna
2 Marco
3 Giulia
```

## Chiamare un’API con fetch {#fetch-api}
tipo: ricetta
cosa: Fa una richiesta GET, controlla lo stato e legge il JSON; qui il server è locale, così l’esempio gira da solo.
cerca: fetch get api richiesta response ok json status errore http chiamata
concetto: rete.get
livello: base
vedi: node.fetch-get, node.fetch-stato

### 1. Fare la richiesta
cosa: `fetch` restituisce una promessa con la risposta: non lancia errori per gli stati 404 o 500.

```js
const risposta = await fetch('https://api.example.com/contatti/7')
```

### 2. Controllare e leggere
cosa: Con `risposta.ok` controlli che lo stato sia 200–299; poi `json()` legge il corpo.

```js
if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
const contatto = await risposta.json()
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.setHeader('Content-Type', 'application/json')
  risposta.end(JSON.stringify({ nome: 'Elena Costa', email: 'elena@example.com' }))
})
server.listen(0)
await once(server, 'listening')

const url = `http://127.0.0.1:${server.address().port}/contatti/7`
const risposta = await fetch(url)
if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
const contatto = await risposta.json()
console.log(contatto.nome, contatto.email)
server.close()
```

```uscita
Elena Costa elena@example.com
```

## Caricare le variabili da un file .env {#dotenv}
tipo: ricetta
cosa: Legge un file `.env` e rende i valori disponibili in `process.env`, senza pacchetti esterni.
cerca: dotenv env-file loadEnvFile variabili ambiente configurazione segreti parseEnv
concetto: processo.dotenv
livello: base
vedi: node.avvio-env-file, node.env-leggi

### 1. Scrivere il file .env
cosa: Una riga `NOME=valore` per variabile; i commenti iniziano con `#`. Non metterlo mai nel repository.

```text
PORTA=3000
NOME_APP="Rubrica"
```

### 2. Caricarlo
cosa: Da riga di comando usi `node --env-file=.env app.mjs`; dal codice `process.loadEnvFile`.

```js
process.loadEnvFile('.env')
```

### Completo

```js
import { writeFile } from 'node:fs/promises'

await writeFile('.env', 'PORTA=3000\nNOME_APP="Rubrica"\n# commento\nTOKEN=abc123\n')
process.loadEnvFile('.env')

console.log(process.env.PORTA, process.env.NOME_APP)
console.log(Number(process.env.PORTA ?? 8080) + 1)
```

```uscita
3000 Rubrica
3001
```

## Scaricare un file e salvarlo su disco {#scarica-file}
tipo: ricetta
cosa: Scarica il corpo di una risposta direttamente su file, a blocchi, senza tenerlo tutto in memoria.
cerca: download scaricare fetch pipeline createWriteStream Readable.fromWeb body stream
concetto: rete.scarica
livello: medio
vedi: node.pipeline, node.fetch-scarica

### 1. Fare la richiesta
cosa: `risposta.body` è uno stream del Web, non ancora letto.

```js
const risposta = await fetch(url)
```

### 2. Collegarlo a un file
cosa: `Readable.fromWeb` lo converte in uno stream di Node, `pipeline` lo copia sul file e gestisce gli errori.

```js
await pipeline(Readable.fromWeb(risposta.body), createWriteStream('dati.txt'))
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createWriteStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const server = createServer((richiesta, risposta) => risposta.end('contenuto del file da scaricare'))
server.listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/dati.txt`)
await pipeline(Readable.fromWeb(risposta.body), createWriteStream('dati.txt'))

console.log((await stat('dati.txt')).size, 'byte')
server.close()
```

```uscita
31 byte
```

## Leggere un CSV semplice {#csv-leggi}
tipo: ricetta
cosa: Trasforma un file CSV senza virgolette in una lista di oggetti, usando la prima riga come intestazione.
cerca: csv split virgola colonne intestazione fromEntries tabella righe
concetto: formato.csv-leggi
livello: base

### 1. Dividere in righe e campi
cosa: `split` due volte: prima per riga, poi per virgola.

```js
const righe = testo.trim().split(/\r?\n/).map((riga) => riga.split(','))
```

### 2. Costruire gli oggetti
cosa: `Object.fromEntries` unisce intestazione e valori; un CSV con virgole dentro i campi richiede una libreria.

```js
const [intestazione, ...dati] = righe
```

### Completo

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('rubrica.csv', 'nome,citta,eta\nAnna Bianchi,Roma,34\nMarco Conti,Milano,41\n')

const testo = await readFile('rubrica.csv', 'utf8')
const [intestazione, ...dati] = testo.trim().split(/\r?\n/).map((riga) => riga.split(','))
const contatti = dati.map((campi) =>
  Object.fromEntries(campi.map((valore, i) => [intestazione[i], valore])))

console.log(contatti)
```

```uscita
[
  { nome: 'Anna Bianchi', citta: 'Roma', eta: '34' },
  { nome: 'Marco Conti', citta: 'Milano', eta: '41' }
]
```

## Cercare un testo nei file di una cartella {#cerca-testo-file}
tipo: ricetta
cosa: Scorre i file di una cartella e stampa nome, numero di riga e testo delle righe che contengono una parola.
cerca: grep cerca testo includes readdir readFile ricerca parola righe file
livello: medio

### 1. Elencare i file
cosa: `withFileTypes` permette di scartare le sottocartelle con `isFile()`.

```js
const voci = await readdir('note', { withFileTypes: true })
```

### 2. Controllare ogni riga
cosa: Dividi il contenuto in righe e usa `includes`; l’indice più uno è il numero di riga.

```js
righe.forEach((riga, i) => { if (riga.includes(cerca)) console.log(i + 1, riga) })
```

### Completo

```js
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

await mkdir('note')
await writeFile('note/lunedi.txt', 'chiamare Anna\ncomprare il pane\n')
await writeFile('note/martedi.txt', 'riunione con Marco\nchiamare Giulia\n')

const cerca = 'chiamare'
const voci = await readdir('note', { withFileTypes: true })
voci.sort((a, b) => a.name.localeCompare(b.name))

for (const voce of voci.filter((v) => v.isFile())) {
  const righe = (await readFile(join('note', voce.name), 'utf8')).split('\n')
  righe.forEach((riga, i) => {
    if (riga.includes(cerca)) console.log(`${voce.name}:${i + 1}: ${riga}`)
  })
}
```

```uscita
lunedi.txt:1: chiamare Anna
martedi.txt:2: chiamare Giulia
```

## Inviare dati JSON con una richiesta POST {#fetch-post-json}
tipo: ricetta
cosa: Manda un oggetto come JSON con `fetch`; il server di prova lo legge e risponde con stato 201.
cerca: fetch post body json content-type invio dati richiesta creare risorsa
concetto: rete.post
livello: medio
vedi: node.fetch-post, node.server-json-entrata

### 1. Descrivere la richiesta
cosa: Metodo, intestazione `Content-Type` e corpo come testo JSON.

```js
const opzioni = {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'Luca Ferri' }),
}
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(async (richiesta, risposta) => {
  const pezzi = []
  for await (const pezzo of richiesta) pezzi.push(pezzo)
  const dati = JSON.parse(Buffer.concat(pezzi).toString())
  risposta.writeHead(201, { 'Content-Type': 'application/json' })
  risposta.end(JSON.stringify({ id: 1, ...dati }))
})
server.listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/contatti`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'Luca Ferri', email: 'luca@example.com' }),
})
console.log(risposta.status, await risposta.json())
server.close()
```

```uscita
201 { id: 1, nome: 'Luca Ferri', email: 'luca@example.com' }
```

## Scrivere un log su file con la data {#log-su-file}
tipo: ricetta
cosa: Aggiunge una riga con data e messaggio in fondo a un file di log, senza cancellare le righe precedenti.
cerca: log appendFile toISOString registro eventi file testo timestamp
concetto: debug.log-file
livello: base
vedi: node.file-append

### 1. Costruire la riga
cosa: `toISOString()` dà una data come `2026-12-05T10:30:00.000Z`, facile da ordinare e da leggere.

```js
const riga = `${new Date().toISOString()} ${messaggio}\n`
```

### Completo

```js
import { appendFile, readFile } from 'node:fs/promises'

async function log(messaggio) {
  const riga = `${new Date().toISOString()} ${messaggio}\n`
  await appendFile('app.log', riga)
}

await log('avvio')
await log('contatto salvato')

const righe = (await readFile('app.log', 'utf8')).trim().split('\n')
console.log(righe.length, righe.at(-1).slice(25))
```

```uscita
2 contatto salvato
```

## Rinominare tutti i file di una cartella {#rinomina-in-blocco}
tipo: ricetta
cosa: Dà ai file di una cartella un nome numerato, come `vacanza-01.jpg`, con `rename` in un ciclo.
cerca: rename rinominare serie numeri padStart batch file nomi readdir
livello: medio
vedi: node.file-rename

### 1. Costruire il nuovo nome
cosa: `padStart(2, '0')` porta il numero a due cifre, così l’ordine alfabetico resta quello giusto.

```js
const nuovo = `vacanza-${String(i + 1).padStart(2, '0')}.jpg`
```

### Completo

```js
import { mkdir, readdir, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

await mkdir('foto')
for (const nome of ['a.jpg', 'b.jpg', 'c.jpg']) await writeFile(join('foto', nome), '')

const nomi = (await readdir('foto')).sort()
for (const [i, nome] of nomi.entries()) {
  const nuovo = `vacanza-${String(i + 1).padStart(2, '0')}.jpg`
  await rename(join('foto', nome), join('foto', nuovo))
}
console.log(await readdir('foto'))
```

```uscita
[ 'vacanza-01.jpg', 'vacanza-02.jpg', 'vacanza-03.jpg' ]
```

## Chiudere il programma in modo pulito {#chiusura-pulita}
tipo: ricetta
cosa: Intercetta Ctrl+C (`SIGINT`) e `SIGTERM`, chiude il server e poi termina con codice 0.
cerca: sigint sigterm graceful shutdown ctrl+c chiusura server process.on exit
concetto: processo.esci
livello: medio
vedi: node.segnali, node.server-crea

### 1. Ascoltare i segnali
cosa: `process.on('SIGINT', …)` sostituisce il comportamento predefinito, che è terminare subito.

```js
process.on('SIGINT', chiudi)
process.on('SIGTERM', chiudi)
```

### 2. Chiudere con ordine
cosa: `server.close` smette di accettare richieste e richiama la funzione quando quelle in corso sono finite.

```js
server.close(() => process.exit(0))
```

### Completo

```js
import { createServer } from 'node:http'

const server = createServer((richiesta, risposta) => risposta.end('ok'))
server.listen(0)

function chiudi(segnale) {
  console.log(`Ricevuto ${segnale}, chiudo`)
  server.close(() => process.exit(0))
}
process.on('SIGINT', chiudi)
process.on('SIGTERM', chiudi)

process.emit('SIGINT', 'SIGINT') // simula Ctrl+C
```

```uscita
Ricevuto SIGINT, chiudo
```

## Comprimere un file con gzip {#gzip-file}
tipo: ricetta
cosa: Legge un file, lo comprime e lo scrive in un nuovo file `.gz`, tutto a flusso.
cerca: gzip zlib createGzip compressione comprimere pipeline stream zip
concetto: file.comprimi
livello: medio
vedi: node.pipeline

### 1. Collegare i tre flussi
cosa: Lettura, compressione e scrittura si concatenano con `pipeline`; per decomprimere usi `createGunzip`.

```js
await pipeline(createReadStream('grande.txt'), createGzip(), createWriteStream('grande.txt.gz'))
```

### Completo

```js
import { createReadStream, createWriteStream } from 'node:fs'
import { stat, writeFile } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { createGzip } from 'node:zlib'

await writeFile('grande.txt', 'rubrica '.repeat(10000))
await pipeline(createReadStream('grande.txt'), createGzip(), createWriteStream('grande.txt.gz'))

const prima = (await stat('grande.txt')).size
const dopo = (await stat('grande.txt.gz')).size
console.log(prima, dopo < prima)
```

```uscita
80000 true
```

## Una piccola API REST con Express {#api-express}
tipo: ricetta
cosa: Un server Express 5 con lista, lettura per id e creazione dei contatti; i dati stanno in memoria.
cerca: express rest api crud get post app.listen express.json rotte contatti
concetto: rete.rotta
livello: medio
prova: compila
vedi: node.express-app, node.express-json

### 1. Creare l’app e leggere il JSON
cosa: `express.json()` riempie `req.body`; senza, in Express 5 `req.body` è `undefined`.

```js
const app = express()
app.use(express.json())
```

### 2. Definire le rotte
cosa: `:id` è un parametro, letto da `req.params.id` come testo.

```js
app.get('/contatti/:id', (req, res) => res.json({ id: req.params.id }))
```

### Completo

```js
import express from 'express'

const app = express()
app.use(express.json())

const contatti = [{ id: 1, nome: 'Anna Bianchi' }]

app.get('/contatti', (req, res) => res.json(contatti))

app.get('/contatti/:id', (req, res) => {
  const contatto = contatti.find((c) => c.id === Number(req.params.id))
  if (!contatto) return res.status(404).json({ errore: 'non trovato' })
  res.json(contatto)
})

app.post('/contatti', (req, res) => {
  const nuovo = { id: contatti.length + 1, ...req.body }
  contatti.push(nuovo)
  res.status(201).json(nuovo)
})

app.listen(3000, () => console.log('http://localhost:3000'))
```

## Leggere tutto l’input ricevuto da un altro comando {#stdin-testo}
tipo: ricetta
cosa: Legge lo standard input fino alla fine, per usare lo script in una pipe come `type file.txt | node conta.mjs`.
cerca: stdin pipe input standard process.stdin for await leggere testo righe
livello: medio
prova: fermo
vedi: node.stdin-leggi

### 1. Raccogliere i blocchi
cosa: `process.stdin` è uno stream: con `for await` ricevi i blocchi finché l’input finisce.

```js
let testo = ''
for await (const blocco of process.stdin) testo += blocco
```

### Completo

```js
// uso: type contatti.txt | node conta.mjs   (Linux e macOS: cat contatti.txt | node conta.mjs)
let testo = ''
process.stdin.setEncoding('utf8')
for await (const blocco of process.stdin) testo += blocco

const righe = testo.trim().split(/\r?\n/)
console.log(righe.length, 'righe')
```

## Contare le parole di un file {#conta-parole}
tipo: ricetta
cosa: Conta quante volte compare ogni parola con una `Map` e stampa le più frequenti.
cerca: conteggio frequenza parole map word count classifica sort split
concetto: mappa.conta
livello: base

### 1. Contare con una Map
cosa: `conteggio.get(parola) ?? 0` dà zero la prima volta che incontri una parola.

```js
conteggio.set(parola, (conteggio.get(parola) ?? 0) + 1)
```

### Completo

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('testo.txt', 'il gatto e il cane e il topo')
const parole = (await readFile('testo.txt', 'utf8')).toLowerCase().split(/\s+/)

const conteggio = new Map()
for (const parola of parole) conteggio.set(parola, (conteggio.get(parola) ?? 0) + 1)

const classifica = [...conteggio].sort((a, b) => b[1] - a[1])
console.log(classifica.slice(0, 3))
```

```uscita
[ [ 'il', 3 ], [ 'e', 2 ], [ 'gatto', 1 ] ]
```

## Leggere un file di configurazione con riserva {#config-riserva}
tipo: ricetta
cosa: Legge `config.json` se esiste, altrimenti usa i valori predefiniti; gli altri errori vengono rilanciati.
cerca: configurazione default enoent errore file mancante json spread valori predefiniti
livello: medio
vedi: node.file-esiste

### 1. Riconoscere il file mancante
cosa: L’errore di Node ha un campo `code`: `ENOENT` significa «file o cartella inesistente».

```js
if (errore.code === 'ENOENT') return {}
```

### Completo

```js
import { readFile, writeFile } from 'node:fs/promises'

async function leggiConfig(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (errore) {
    if (errore.code === 'ENOENT') return {}
    throw errore
  }
}

await writeFile('config.json', JSON.stringify({ porta: 4000 }))
const predefiniti = { porta: 3000, citta: 'Roma' }

const conFile = { ...predefiniti, ...await leggiConfig('config.json') }
const senzaFile = { ...predefiniti, ...await leggiConfig('manca.json') }
console.log(conFile, senzaFile)
```

```uscita
{ porta: 4000, citta: 'Roma' } { porta: 3000, citta: 'Roma' }
```

## Creare e verificare un token JWT senza librerie {#jwt-hs256}
tipo: ricetta
cosa: Un JWT è formato da tre parti in base64url (intestazione, dati, firma HMAC): lo crei e lo verifichi con `node:crypto`, controllando firma e scadenza.
cerca: jwt json web token hs256 firma hmac autenticazione token accesso exp scadenza
concetto: sicurezza.jwt
livello: avanzato
vedi: node.crypto-base64url, node.crypto-webhook, node.express-proteggi

In produzione usa una libreria collaudata (`jose`): questa ricetta serve a capire come funziona.

### 1. Costruire intestazione e dati
cosa: Intestazione e dati sono oggetti JSON, trasformati in testo e poi in base64url.

```js
const base64url = (oggetto) => Buffer.from(JSON.stringify(oggetto)).toString('base64url')
```

### 2. Firmare
cosa: La firma è l’HMAC-SHA256 delle prime due parti unite da un punto, con il segreto del server.

```js
const firma = (dati) => createHmac('sha256', segreto).update(dati).digest('base64url')
```

### 3. Verificare
cosa: Ricalcoli la firma, la confronti a tempo costante e controlli che `exp` non sia passato.

```js
if (!timingSafeEqual(attesa, ricevuta)) return null
```

### Completo

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

const segreto = 'segreto-di-prova'
const base64url = (oggetto) => Buffer.from(JSON.stringify(oggetto)).toString('base64url')
const firma = (dati) => createHmac('sha256', segreto).update(dati).digest('base64url')

function creaToken(dati, durataSecondi) {
  const exp = Math.floor(Date.now() / 1000) + durataSecondi
  const parti = `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({ ...dati, exp })}`
  return `${parti}.${firma(parti)}`
}

function verificaToken(token) {
  const [intestazione, corpo, ricevuta = ''] = token.split('.')
  const attesa = Buffer.from(firma(`${intestazione}.${corpo}`))
  const arrivata = Buffer.from(ricevuta)
  if (attesa.length !== arrivata.length || !timingSafeEqual(attesa, arrivata)) return null
  const dati = JSON.parse(Buffer.from(corpo, 'base64url'))
  return dati.exp > Date.now() / 1000 ? dati : null
}

const token = creaToken({ sub: 'anna', ruolo: 'admin' }, 3600)
console.log(verificaToken(token).sub)
console.log(verificaToken(`${token.slice(0, -2)}xx`))
console.log(verificaToken(creaToken({ sub: 'anna' }, -10)))
```

```uscita
anna
null
null
```
