---
argomento: stream-avanzati
titolo: Stream avanzati
intro: Generatori in pipeline, stream di oggetti, scrittori personali, errori, web stream, JSON Lines e file passati a una risposta HTTP.
---

## Trasformare i dati con una funzione generatore {#stream-gen-pipeline}
sintassi: await pipeline(origine, async function* (flusso) { … yield … }, destinazione)
cosa: In `pipeline` una funzione generatore asincrona fa da trasformazione: legge i blocchi con `for await` e restituisce i nuovi con `yield`.
cerca: pipeline async generator yield trasformazione transform for await stream funzione generatore
livello: medio
vedi: node.stream-transform, node.pipeline

È più corta di una classe `Transform` e la pressione dei dati è gestita da sola.

```js
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

async function* maiuscolo(origine) {
  for await (const blocco of origine) yield blocco.toString().toUpperCase()
}

await pipeline(Readable.from(['anna\n', 'marco\n']), maiuscolo, process.stdout)
```

```uscita
ANNA
MARCO
```

## Trasformare testo in oggetti con uno stream {#stream-transform-oggetti}
sintassi: new Transform({ readableObjectMode: true, transform(blocco, codifica, avanti) {} })
cosa: Con `readableObjectMode` il lato in uscita di un `Transform` emette oggetti JavaScript: ogni blocco in entrata diventa un oggetto.
cerca: objectMode readableObjectMode Transform oggetti csv parse stream righe record
livello: medio
vedi: node.stream-transform

```js
import { Readable, Transform } from 'node:stream'

const inContatto = new Transform({
  readableObjectMode: true,
  transform(riga, codifica, avanti) {
    const [nome, citta] = riga.toString().split(',')
    avanti(null, { nome, citta })
  },
})

for await (const contatto of Readable.from(['Anna,Roma', 'Marco,Milano']).pipe(inContatto)) {
  console.log(contatto)
}
```

```uscita
{ nome: 'Anna', citta: 'Roma' }
{ nome: 'Marco', citta: 'Milano' }
```

## Contare i byte che passano in uno stream {#stream-conta-byte}
sintassi: new Transform({ transform(blocco, codifica, avanti) { avanti(null, blocco) } })
cosa: Un `Transform` che passa avanti i blocchi senza cambiarli permette di osservare il flusso: contare i byte, fare una somma di controllo, mostrare l’avanzamento.
cerca: contare byte passthrough osservare flusso progress dimensione stream copia spia
livello: medio
vedi: node.fetch-avanzamento

```js
import { createWriteStream } from 'node:fs'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

let byte = 0
const contatore = new Transform({
  transform(blocco, codifica, avanti) {
    byte += blocco.length
    avanti(null, blocco)
  },
})

await pipeline(Readable.from(['Anna Bianchi\n', 'Marco Conti\n']), contatore, createWriteStream('elenco.txt'))
console.log(byte)
```

```uscita
25
```

## Creare uno stream di scrittura personale {#stream-writable}
sintassi: new Writable({ write(blocco, codifica, avanti) { avanti() } })
cosa: Uno `Writable` decide che cosa fare di ogni blocco ricevuto (salvarlo, inviarlo, accumularlo) e chiama `avanti()` quando ha finito.
cerca: Writable personalizzato destinazione sink write final stream scrittura custom callback
livello: medio

Chiamare `avanti(errore)` segnala il fallimento e chiude la pipeline.

```js
import { Readable, Writable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const righe = []
const raccolta = new Writable({
  write(blocco, codifica, avanti) {
    righe.push(blocco.toString().trim())
    avanti()
  },
})

await pipeline(Readable.from(['uno\n', 'due\n']), raccolta)
console.log(righe)
```

```uscita
[ 'uno', 'due' ]
```

## Capire cosa succede quando una pipeline fallisce {#stream-pipeline-errore}
sintassi: try { await pipeline(…) } catch (errore) { … }
cosa: Se uno stream della catena fallisce, `pipeline` rifiuta la promessa e distrugge tutti gli altri stream: nessun file resta aperto.
cerca: pipeline errore catch destroy stream fallisce pulizia chiudere file aperti ERR_STREAM_PREMATURE_CLOSE
livello: medio
vedi: node.pipeline

```js
import { Readable, Writable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

async function* guasto() {
  yield 'Anna'
  throw new Error('disco pieno')
}
const destinazione = new Writable({ write: (blocco, codifica, avanti) => avanti() })

try {
  await pipeline(Readable.from(guasto()), destinazione)
} catch (errore) {
  console.log(errore.message, destinazione.destroyed)
}
```

```uscita
disco pieno true
```

## Interrompere una pipeline con un segnale {#stream-pipeline-abort}
sintassi: await pipeline(origine, destinazione, { signal })
cosa: Passando un `AbortSignal` come ultimo argomento fermi una pipeline in corso: la promessa viene rifiutata con `AbortError` e gli stream sono chiusi.
cerca: pipeline signal AbortController abort annullare interrompere stream AbortError timeout copia lunga
livello: medio
vedi: node.annulla-abort

```js
import { Readable, Writable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { setTimeout as attendi } from 'node:timers/promises'

const lenta = Readable.from((async function* () {
  yield 'a'
  await attendi(500)
  yield 'b'
})())
const destinazione = new Writable({ write: (blocco, codifica, avanti) => avanti() })

const controller = new AbortController()
setTimeout(() => controller.abort(), 30)
await pipeline(lenta, destinazione, { signal: controller.signal }).catch((e) => console.log(e.name))
```

```uscita
AbortError
```

## Usare map, filter e take sugli stream {#stream-helpers}
sintassi: flusso.filter(funzione).map(funzione).take(n).toArray()
cosa: Gli stream di lettura hanno gli stessi metodi degli array (`map`, `filter`, `take`, `drop`, `toArray`) ma lavorano un blocco alla volta.
cerca: map filter take drop toArray flatMap reduce stream iterator helpers operatori readable
livello: medio
vedi: node.stream-generatore

`take(n)` ferma anche la lettura della sorgente: utile per «le prime n righe» di un file enorme.

```js
import { Readable } from 'node:stream'

const nomi = Readable.from(['Anna', 'Marco', 'Giulia', 'Luca'])

const risultato = await nomi
  .filter((nome) => nome.length > 3)
  .map((nome) => nome.toUpperCase())
  .take(2)
  .toArray()

console.log(risultato)
```

```uscita
[ 'ANNA', 'MARCO' ]
```

## Passare tra stream di Node e web stream {#stream-web}
sintassi: Readable.toWeb(flusso) · Readable.fromWeb(flussoWeb)
cosa: `fetch`, `Response` e le API del browser usano i web stream; `toWeb` e `fromWeb` li convertono negli stream di Node e viceversa.
cerca: toWeb fromWeb web streams ReadableStream converti Readable Response body whatwg stream
livello: avanzato
vedi: node.stream-web-crea

```js
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const daWeb = Readable.fromWeb(new Response('dati dal web\n').body)
await pipeline(daWeb, process.stdout)

const web = Readable.toWeb(Readable.from([Buffer.from('dati da Node')]))
console.log(await new Response(web).text())
```

```uscita
dati dal web
dati da Node
```

## Creare un web stream con ReadableStream {#stream-web-crea}
sintassi: new ReadableStream({ start(controller) { controller.enqueue(x) } }) · flusso.pipeThrough(new TransformStream(…))
cosa: `ReadableStream` e `TransformStream` sono globali, identici a quelli del browser: li crei, li colleghi con `pipeThrough` e li leggi con `for await`.
cerca: ReadableStream TransformStream globali web stream enqueue controller pipeThrough WritableStream
livello: avanzato
vedi: node.stream-web

```js
const flusso = new ReadableStream({
  start(controller) {
    controller.enqueue('Anna')
    controller.enqueue('Marco')
    controller.close()
  },
})
const maiuscolo = new TransformStream({
  transform: (blocco, controller) => controller.enqueue(blocco.toUpperCase()),
})

for await (const nome of flusso.pipeThrough(maiuscolo)) console.log(nome)
```

```uscita
ANNA
MARCO
```

## Leggere un file JSON Lines riga per riga {#stream-jsonl-leggi}
sintassi: for await (const riga of readline.createInterface({ input })) JSON.parse(riga)
cosa: Un file con un oggetto JSON per riga (JSON Lines, NDJSON) si legge in streaming, senza caricare tutto in memoria come farebbe `JSON.parse`.
cerca: jsonl ndjson json lines log file grande streaming parse readline dati
livello: medio
vedi: node.stream-jsonl-scrivi, node.leggi-righe

```js prepara
import { writeFile } from 'node:fs/promises'

await writeFile('contatti.jsonl', '{"nome":"Anna","citta":"Roma"}\n{"nome":"Marco","citta":"Milano"}\n')
```

```js
import { createReadStream } from 'node:fs'
import readline from 'node:readline'

const righe = readline.createInterface({ input: createReadStream('contatti.jsonl') })

for await (const riga of righe) {
  const contatto = JSON.parse(riga)
  console.log(contatto.nome, contatto.citta)
}
```

```uscita
Anna Roma
Marco Milano
```

## Scrivere un file JSON Lines in streaming {#stream-jsonl-scrivi}
sintassi: yield JSON.stringify(oggetto) + '\n'
cosa: Una funzione generatore in `pipeline` trasforma gli oggetti in righe JSON: il file cresce un record alla volta, adatto a log e esportazioni grandi.
cerca: jsonl ndjson scrivere stringify pipeline generatore esportazione log file record streaming
livello: medio
vedi: node.stream-jsonl-leggi

```js
import { createWriteStream } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

async function* inRighe(oggetti) {
  for await (const oggetto of oggetti) yield `${JSON.stringify(oggetto)}\n`
}

const contatti = Readable.from([{ nome: 'Anna' }, { nome: 'Marco' }])
await pipeline(contatti, inRighe, createWriteStream('uscita.jsonl'))
console.log((await readFile('uscita.jsonl', 'utf8')).trim())
```

```uscita
{"nome":"Anna"}
{"nome":"Marco"}
```

## Mandare lo stesso flusso a due destinazioni {#stream-due-destinazioni}
sintassi: sorgente.pipe(primo) · sorgente.pipe(secondo)
cosa: Con `pipe` puoi collegare una sola sorgente a più destinazioni: per esempio scrivere un file e calcolarne l’hash nello stesso passaggio.
cerca: pipe due destinazioni tee duplicare flusso hash file contemporaneamente copia checksum
livello: avanzato
vedi: node.hash-file

`pipe` non propaga gli errori: con più destinazioni ascolta `error` su ognuna.

```js
import { createHash } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { Readable } from 'node:stream'
import { finished } from 'node:stream/promises'

const sorgente = Readable.from(['Anna Bianchi\n', 'Marco Conti\n'])
const hash = createHash('sha256')
const file = createWriteStream('elenco.txt')

sorgente.pipe(hash)
sorgente.pipe(file)
await finished(file)

console.log(hash.digest('hex').slice(0, 12), file.bytesWritten)
```

```uscita
ef0f0658e95d 25
```

## Leggere UTF-8 a blocchi senza rompere i caratteri {#stream-utf8-blocchi}
sintassi: new TextDecoder().decode(blocco, { stream: true })
cosa: Un carattere come «à» occupa più byte e può restare spezzato tra due blocchi: `decode` con `stream: true` aspetta i byte mancanti.
cerca: utf8 blocchi chunk carattere spezzato TextDecoder StringDecoder multibyte stream decodifica
livello: avanzato

Alternativa: `StringDecoder` di `node:string_decoder`. Con `readable.setEncoding('utf8')` lo fa già lo stream.

```js
const byte = Buffer.from('città')
const [primo, secondo] = [byte.subarray(0, 5), byte.subarray(5)]

console.log(primo.toString() + secondo.toString() === 'città')

const decodifica = new TextDecoder()
console.log(decodifica.decode(primo, { stream: true }) + decodifica.decode(secondo) === 'città')
```

```uscita
false
true
```

## Aspettare la fine di uno stream {#stream-finished}
sintassi: await finished(flusso)
cosa: `finished` restituisce una promessa che si risolve quando lo stream ha finito di scrivere o leggere, e si rifiuta se c’è un errore.
cerca: finished stream/promises fine scrittura end close aspettare completata flush file write
livello: base
vedi: node.stream-scrivi-file

`write` e `end` non aspettano: dopo `end()` i dati sono sul disco solo quando arriva l’evento `finish`.

```js
import { createWriteStream } from 'node:fs'
import { finished } from 'node:stream/promises'

const file = createWriteStream('log.txt')
file.write('prima riga\n')
file.end('ultima riga\n')

await finished(file)
console.log('scrittura completata', file.bytesWritten)
```

```uscita
scrittura completata 23
```

## Cambiare la dimensione dei blocchi letti {#stream-highwatermark}
sintassi: createReadStream(percorso, { highWaterMark: byte })
cosa: `highWaterMark` fissa quanti byte arrivano per blocco (predefinito 64 KiB per i file): blocchi più grandi riducono le letture, più piccoli la memoria.
cerca: highWaterMark dimensione blocco chunk buffer createReadStream memoria prestazioni lettura
livello: medio
vedi: node.stream-file-lettura

```js
import { createReadStream } from 'node:fs'
import { writeFile } from 'node:fs/promises'

await writeFile('lettere.txt', 'abcdefghij')
const flusso = createReadStream('lettere.txt', { highWaterMark: 4, encoding: 'utf8' })

for await (const blocco of flusso) console.log(blocco)
```

```uscita
abcd
efgh
ij
```

## Inviare un file come risposta HTTP {#stream-file-risposta}
sintassi: await pipeline(createReadStream(percorso), risposta)
cosa: Per servire un file grande lo colleghi alla risposta con `pipeline`: arriva a pezzi, senza caricarlo tutto in memoria.
cerca: servire file download risposta http createReadStream pipeline stream response grande content-type
livello: medio
vedi: node.server-statici

```js prepara
import { writeFile } from 'node:fs/promises'

await writeFile('rubrica.txt', 'Anna Bianchi\nMarco Conti\n')
```

```js
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  pipeline(createReadStream('rubrica.txt'), risposta).catch(console.error)
}).listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/`)
console.log((await risposta.text()).trim())
server.close()
```

```uscita
Anna Bianchi
Marco Conti
```

## Copiare l’input sull’output {#stream-stdin-stdout}
sintassi: process.stdin.pipe(process.stdout)
cosa: `stdin` e `stdout` sono stream: collegandoli ottieni un programma che ripete ciò che riceve, come `cat`.
cerca: stdin stdout pipe cat copia input output filtro unix flusso processo
livello: base
prova: sintassi

Si prova con `echo ciao | node cat.mjs`. Per modificare i dati in mezzo aggiungi un `Transform` con `pipeline`.

```js
import { pipeline } from 'node:stream/promises'

await pipeline(process.stdin, process.stdout)
```
