---
argomento: file-avanzati
titolo: File: tecniche avanzate e ricette
intro: Scritture sicure, posizioni dentro un file, link, date, ultime righe, dimensioni, pulizia, CSV, BOM e codifiche, nomi di file.
---

## Scrivere un file solo se non esiste {#file-non-sovrascrivere}
sintassi: await writeFile(percorso, dati, { flag: 'wx' })
cosa: Con il flag `wx` la scrittura fallisce con `EEXIST` se il file c’è già: serve per non sovrascrivere dati e come semplice file di blocco (lock) tra processi.
cerca: flag wx esclusivo non sovrascrivere EEXIST lock file blocco crea solo se
concetto: file.crea-esclusivo
livello: base
vedi: node.file-scrivi, node.file-esiste

La verifica e la scrittura avvengono in un solo passo: con «controlla se esiste, poi scrivi» due processi potrebbero scrivere insieme.

```js
import { writeFile } from 'node:fs/promises'

await writeFile('config.json', '{"porta":3000}', { flag: 'wx' })

try {
  await writeFile('config.json', '{}', { flag: 'wx' })
} catch (errore) {
  console.log(errore.code)
}
```

```uscita
EEXIST
```

## Salvare un file senza rischiare di corromperlo {#file-scrittura-atomica}
sintassi: scrivi su file temporaneo, poi rename(temporaneo, definitivo)
cosa: Se il programma si ferma a metà di una scrittura, il file resta troncato. Scrivendo prima in un file temporaneo e rinominandolo, il file definitivo è sempre intero.
cerca: scrittura atomica rename temporaneo corrotto crash salvataggio sicuro writeFile atomic tmp
concetto: file.scrittura-atomica
livello: medio
vedi: node.file-rename

La rinomina nella stessa cartella è un’operazione atomica sui sistemi comuni.

```js
import { readFile, rename, writeFile } from 'node:fs/promises'

async function salvaAtomico(percorso, testo) {
  const temporaneo = `${percorso}.${process.pid}.tmp`
  await writeFile(temporaneo, testo)
  await rename(temporaneo, percorso)
}

await salvaAtomico('contatti.json', JSON.stringify([{ nome: 'Anna' }]))
console.log(await readFile('contatti.json', 'utf8'))
```

```uscita
[{"nome":"Anna"}]
```

## Leggere e scrivere in un punto preciso del file {#file-posizione}
sintassi: const file = await open(percorso, 'r+') · file.write(dati, posizione) · file.read(buffer, 0, n, posizione)
cosa: Un `FileHandle` aperto in `r+` permette di leggere e modificare i byte a una certa posizione, senza riscrivere tutto il file.
cerca: FileHandle open r+ posizione offset write read byte accesso casuale seek modificare
concetto: file.posizione
livello: avanzato
vedi: node.file-leggi-parte

```js
import { open, writeFile } from 'node:fs/promises'

await writeFile('dati.bin', 'AAAAAAAAAA')
const file = await open('dati.bin', 'r+')

await file.write('XYZ', 3)
const { buffer } = await file.read(Buffer.alloc(5), 0, 5, 2)
await file.close()

console.log(buffer.toString())
```

```uscita
AXYZA
```

## Accorciare o svuotare un file {#file-truncate}
sintassi: await truncate(percorso, lunghezza)
cosa: `truncate` taglia il file alla lunghezza indicata in byte; senza lunghezza lo svuota del tutto.
cerca: truncate svuotare file accorciare tagliare lunghezza azzerare log ftruncate
concetto: file.accorcia
livello: base

```js
import { readFile, truncate, writeFile } from 'node:fs/promises'

await writeFile('log.txt', 'riga 1\nriga 2\nriga 3\n')

await truncate('log.txt', 7)
console.log(JSON.stringify(await readFile('log.txt', 'utf8')))

await truncate('log.txt')
console.log((await readFile('log.txt')).length)
```

```uscita
"riga 1\n"
0
```

## Dare due nomi allo stesso file con un link {#file-link}
sintassi: await link(esistente, nuovo) · await symlink(destinazione, percorso)
cosa: Un collegamento fisso (`link`) è un secondo nome per gli stessi dati; un collegamento simbolico (`symlink`) è invece un file che rimanda a un altro percorso.
cerca: link symlink hard link collegamento simbolico readlink nlink inode alias scorciatoia fs
concetto: file.collegamento
livello: medio

Su Windows creare collegamenti simbolici richiede privilegi o la modalità sviluppatore; i collegamenti fissi no.

```js
import { link, readFile, stat, writeFile } from 'node:fs/promises'

await writeFile('originale.txt', 'Anna Bianchi')
await link('originale.txt', 'secondo-nome.txt')

console.log(await readFile('secondo-nome.txt', 'utf8'))
console.log((await stat('originale.txt')).nlink)
```

```uscita
Anna Bianchi
2
```

## Cambiare la data di modifica di un file {#file-utimes}
sintassi: await utimes(percorso, dataAccesso, dataModifica)
cosa: `utimes` imposta le date di accesso e di modifica: serve ai test, ai programmi di sincronizzazione e a chi vuole riprodurre la data di un file copiato.
cerca: utimes data modifica mtime atime touch cambiare data file timestamp stat
concetto: file.data-modifica
livello: medio
vedi: node.file-stat

```js
import { stat, utimes, writeFile } from 'node:fs/promises'

await writeFile('nota.txt', 'x')

const data = new Date('2026-01-15T10:00:00Z')
await utimes('nota.txt', data, data)

const { mtime } = await stat('nota.txt')
console.log(mtime.toISOString())
```

```uscita
2026-01-15T10:00:00.000Z
```

## Leggere le ultime righe di un file grande {#file-ultime-righe}
sintassi: file.read(buffer, 0, lunghezza, dimensione - lunghezza)
cosa: Per un equivalente di `tail` non serve leggere tutto: apri il file, salta alla fine, leggi gli ultimi kilobyte e dividi in righe.
cerca: tail ultime righe log file grande fine file leggere dalla fine open
concetto: file.ultime-righe
livello: medio
vedi: node.file-posizione

La prima riga letta può essere tagliata a metà: per questo si prendono solo le ultime.

```js
import { open, writeFile } from 'node:fs/promises'

async function ultimeRighe(percorso, quante) {
  const file = await open(percorso)
  const { size } = await file.stat()
  const lunghezza = Math.min(size, 4096)
  const { buffer } = await file.read(Buffer.alloc(lunghezza), 0, lunghezza, size - lunghezza)
  await file.close()
  return buffer.toString().trimEnd().split('\n').slice(-quante)
}

await writeFile('log.txt', Array.from({ length: 1000 }, (_, i) => `riga ${i + 1}`).join('\n'))
console.log(await ultimeRighe('log.txt', 2))
```

```uscita
[ 'riga 999', 'riga 1000' ]
```

## Calcolare la dimensione di una cartella {#file-dimensione-cartella}
sintassi: somma di stat(file).size su readdir(cartella, { recursive: true, withFileTypes: true })
cosa: Una cartella non ha una dimensione propria: la ricavi sommando quella dei file che contiene, anche nelle sottocartelle.
cerca: dimensione cartella size du somma byte ricorsivo spazio occupato directory size readdir
concetto: cartella.dimensione
livello: base
vedi: node.cartella-ricorsiva

```js prepara
import { mkdir, writeFile } from 'node:fs/promises'

await mkdir('dati/sotto', { recursive: true })
await writeFile('dati/a.txt', 'x'.repeat(10))
await writeFile('dati/sotto/b.txt', 'y'.repeat(20))
```

```js
import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

let totale = 0
for (const voce of await readdir('dati', { recursive: true, withFileTypes: true })) {
  if (voce.isFile()) totale += (await stat(join(voce.parentPath, voce.name))).size
}
console.log(totale, 'byte')
```

```uscita
30 byte
```

## Trovare il file modificato per ultimo {#file-piu-recente}
sintassi: ordinare i file per stat(file).mtimeMs in modo decrescente
cosa: Per sapere quale file di una cartella è il più recente (l’ultimo backup, l’ultimo log) leggi `mtimeMs` di ognuno e ordina.
cerca: file più recente ultimo modificato mtime ordinare per data ultimo backup newest
concetto: cartella.piu-recente
livello: base

```js prepara
import { mkdir, utimes, writeFile } from 'node:fs/promises'

await mkdir('backup')
for (const [nome, giorno] of [['lunedi.zip', 5], ['martedi.zip', 6], ['domenica.zip', 4]]) {
  await writeFile(`backup/${nome}`, 'x')
  await utimes(`backup/${nome}`, new Date(2026, 0, giorno), new Date(2026, 0, giorno))
}
```

```js
import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

const file = await Promise.all((await readdir('backup')).map(async (nome) => ({
  nome,
  ora: (await stat(join('backup', nome))).mtimeMs,
})))

console.log(file.sort((a, b) => b.ora - a.ora)[0].nome)
```

```uscita
martedi.zip
```

## Sapere quanto spazio libero c’è sul disco {#file-spazio-disco}
sintassi: await statfs(percorso) → { bsize, bavail, blocks }
cosa: `statfs` descrive il file system che contiene il percorso: moltiplicando i blocchi disponibili per la loro dimensione ottieni lo spazio libero in byte.
cerca: statfs spazio libero disco bavail bsize free space capacità volume quota controllo
concetto: cartella.spazio-disco
livello: medio

```js
import { statfs } from 'node:fs/promises'

const { bsize, bavail, blocks } = await statfs('.')
const liberi = bsize * bavail
const totali = bsize * blocks

console.log(liberi > 0, liberi <= totali)
```

```uscita
true true
```

## Contare i file per estensione {#file-conta-estensioni}
sintassi: path.extname(nome) come chiave di un oggetto contatore
cosa: Scorri i nomi di una cartella e conta quanti file ci sono per ogni estensione: utile per un riepilogo o per decidere come ordinare una cartella disordinata.
cerca: contare estensioni tipi file raggruppare extname riepilogo cartella statistiche conteggio per tipo
livello: base
vedi: node.percorso-estensione

```js prepara
import { mkdir, writeFile } from 'node:fs/promises'

await mkdir('progetto')
for (const nome of ['app.js', 'util.js', 'README.md', 'LICENSE']) await writeFile(`progetto/${nome}`, '')
```

```js
import { readdir } from 'node:fs/promises'
import { extname } from 'node:path'

const conteggio = {}
for (const nome of await readdir('progetto')) {
  const estensione = extname(nome) || '(nessuna)'
  conteggio[estensione] = (conteggio[estensione] ?? 0) + 1
}
console.log(conteggio)
```

```uscita
{ '.js': 2, '(nessuna)': 1, '.md': 1 }
```

## Eliminare i file più vecchi di N giorni {#file-elimina-vecchi}
sintassi: if (stat(file).mtimeMs < Date.now() - giorni * 86400000) rm(file)
cosa: Confronta la data di modifica di ogni file con un limite e cancella quelli troppo vecchi: è la pulizia classica di log e cache.
cerca: eliminare file vecchi pulizia log retention giorni mtime cleanup cache scaduti rm
concetto: file.elimina-vecchi
livello: base
vedi: node.file-elimina

Prima prova stampando i nomi, senza cancellare: un errore nel limite elimina file preziosi.

```js prepara
import { mkdir, utimes, writeFile } from 'node:fs/promises'

await mkdir('log')
await writeFile('log/vecchio.log', 'x')
await writeFile('log/recente.log', 'x')
const quarantaGiorniFa = new Date(Date.now() - 40 * 24 * 3600 * 1000)
await utimes('log/vecchio.log', quarantaGiorniFa, quarantaGiorniFa)
```

```js
import { readdir, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'

const limite = Date.now() - 30 * 24 * 3600 * 1000

for (const nome of await readdir('log')) {
  if ((await stat(join('log', nome))).mtimeMs < limite) {
    await rm(join('log', nome))
    console.log('eliminato', nome)
  }
}
```

```uscita
eliminato vecchio.log
```

## Scrivere un file CSV con le virgolette giuste {#file-csv-scrivi}
sintassi: campo con , " o a capo → tra virgolette, con " raddoppiate
cosa: In un CSV i campi che contengono virgole, virgolette o a capo vanno racchiusi tra virgolette, e le virgolette interne si raddoppiano: altrimenti le colonne si spostano.
cerca: csv scrivere escape virgolette separatore export esportare righe campo virgola rfc 4180
concetto: formato.csv-scrivi
livello: base
vedi: node.csv-leggi, node.file-csv-bom

```js
import { writeFile } from 'node:fs/promises'

const campo = (v) => (/[",\n]/.test(v) ? `"${String(v).replaceAll('"', '""')}"` : String(v))
const righe = [
  ['nome', 'nota'],
  ['Anna Bianchi', 'dice "ciao", poi esce'],
  ['Marco Conti', 'ok'],
]
const csv = righe.map((riga) => riga.map(campo).join(',')).join('\n')

await writeFile('rubrica.csv', `${csv}\n`)
console.log(csv)
```

```uscita
nome,nota
Anna Bianchi,"dice ""ciao"", poi esce"
Marco Conti,ok
```

## Togliere il BOM all’inizio di un file {#file-csv-bom}
sintassi: if (testo.codePointAt(0) === 0xFEFF) testo = testo.slice(1)
cosa: Excel e altri programmi scrivono un carattere invisibile (BOM) all’inizio dei file UTF-8: resta nel primo nome di colonna e fa fallire i confronti. Toglilo dopo la lettura.
cerca: bom utf-8 byte order mark 0xFEFF csv excel primo carattere invisibile intestazione
concetto: file.togli-bom
livello: base
vedi: node.file-csv-scrivi

Per fare aprire un CSV con gli accenti giusti in Excel, al contrario, scrivi tu i tre byte `EF BB BF` in testa.

```js
import { readFile, writeFile } from 'node:fs/promises'

const bom = Buffer.from([0xef, 0xbb, 0xbf])
await writeFile('excel.csv', Buffer.concat([bom, Buffer.from('nome;citta\n')]))

let testo = await readFile('excel.csv', 'utf8')
console.log(testo.codePointAt(0) === 0xfeff)

if (testo.codePointAt(0) === 0xfeff) testo = testo.slice(1)
console.log(testo.trim())
```

```uscita
true
nome;citta
```

## Leggere un file in una codifica diversa da UTF-8 {#file-codifica-latin1}
sintassi: new TextDecoder('windows-1252').decode(byte) · buffer.toString('latin1')
cosa: I file vecchi sono spesso in Latin-1 o Windows-1252: letti come UTF-8 mostrano un simbolo di errore al posto delle lettere accentate. Decodificali con la codifica giusta.
cerca: latin1 windows-1252 iso-8859-1 codifica encoding TextDecoder accenti sbagliati caratteri strani buffer
concetto: file.codifica
livello: base

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('vecchio.txt', Buffer.from([0x63, 0x69, 0x74, 0x74, 0xe0])) // «città» in Windows-1252
const byte = await readFile('vecchio.txt')

console.log(new TextDecoder('windows-1252').decode(byte))
console.log(byte.toString('latin1'))
```

```uscita
città
città
```

## Controllare se due file hanno lo stesso contenuto {#file-confronta}
sintassi: bufferA.equals(bufferB) · confronto degli hash
cosa: Per file piccoli confronta i due buffer con `equals`; per file grandi confronta prima la dimensione e poi l’hash, senza caricare tutto in memoria.
cerca: confrontare file uguali identici diff equals hash dimensione duplicati contenuto buffer
concetto: file.confronta
livello: base
vedi: node.hash-file

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('a.txt', 'Anna Bianchi')
await writeFile('b.txt', 'Anna Bianchi')
await writeFile('c.txt', 'Marco Conti')

const [a, b, c] = await Promise.all(['a.txt', 'b.txt', 'c.txt'].map((nome) => readFile(nome)))
console.log(a.equals(b), a.equals(c))
```

```uscita
true false
```

## Pulire un nome di file scritto dall’utente {#file-nome-sicuro}
sintassi: normalize('NFKD') · replace(/[^\w.\- ]+/g, '')
cosa: Un nome di file ricevuto da fuori può contenere `../` o caratteri vietati: togli accenti e simboli, spazi e punti iniziali, e limita la lunghezza.
cerca: nome file sicuro sanitize slugify caratteri vietati path traversal pulire upload filename
concetto: file.nome-sicuro
livello: base
vedi: node.percorso-sicuro, node.sec-validazione

Dopo la pulizia, unisci sempre il nome a una cartella fissa con `path.join`.

```js
const pulisci = (nome) =>
  nome.normalize('NFKD').replace(/[^\w.\- ]+/g, '').replace(/\s+/g, '-').replace(/^\.+/, '').slice(0, 100) || 'senza-nome'

console.log(pulisci('../../etc/passwd'))
console.log(pulisci('Relazione finale: città & più?.pdf'))
```

```uscita
etcpasswd
Relazione-finale-citta-piu.pdf
```

## Scrivere una dimensione in KB, MB o GB {#file-dimensione-leggibile}
sintassi: byte / 1024 ** i con Intl.NumberFormat
cosa: Dividi per 1024 finché il numero è piccolo e scegli l’unità; `Intl.NumberFormat` mette la virgola decimale all’italiana.
cerca: dimensione leggibile KB MB GB formattare byte human readable size file grandezza
livello: base
vedi: node.file-stat

```js
function leggibile(byte) {
  const unita = ['byte', 'KB', 'MB', 'GB', 'TB']
  const i = byte === 0 ? 0 : Math.min(Math.floor(Math.log(byte) / Math.log(1024)), unita.length - 1)
  const numero = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format(byte / 1024 ** i)
  return `${numero} ${unita[i]}`
}

console.log(leggibile(0), '|', leggibile(1536), '|', leggibile(5_242_880))
```

```uscita
0 byte | 1,5 KB | 5 MB
```

## Leggere una cartella enorme una voce alla volta {#file-opendir}
sintassi: for await (const voce of await opendir(cartella))
cosa: `readdir` carica tutti i nomi in memoria; `opendir` restituisce un iteratore che li legge man mano: adatto a cartelle con milioni di file.
cerca: opendir Dir cartella grande iteratore for await dirent memoria readdir milioni file
livello: medio
vedi: node.cartella-elenca

L’ordine dei nomi dipende dal sistema: ordinali se ti serve un ordine fisso.

```js
import { mkdir, opendir, writeFile } from 'node:fs/promises'

await mkdir('foto')
for (const nome of ['b.jpg', 'a.jpg', 'c.png']) await writeFile(`foto/${nome}`, '')

const nomi = []
for await (const voce of await opendir('foto')) nomi.push(voce.name)

console.log(nomi.sort())
```

```uscita
[ 'a.jpg', 'b.jpg', 'c.png' ]
```
