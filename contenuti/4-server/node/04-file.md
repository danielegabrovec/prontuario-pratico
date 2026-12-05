---
argomento: file
titolo: File e cartelle
intro: Leggere, scrivere, copiare, spostare, cercare e controllare file e cartelle con node:fs/promises.
---

## Leggere un file di testo {#file-leggi}
sintassi: await readFile(percorso, 'utf8')
cosa: Legge un intero file e lo restituisce come testo; senza il secondo argomento restituisce byte.
cerca: readFile leggere contenuto testo utf8 apri file fs promises
concetto: file.leggi-tutto
livello: base
vedi: node.file-leggi-binario, node.file-sync

I percorsi relativi partono dalla cartella da cui lanci `node`, non da quella del file `.mjs`.

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('nota.txt', 'Chiamare Anna')
const testo = await readFile('nota.txt', 'utf8')
console.log(testo)
```

```uscita
Chiamare Anna
```

## Leggere un file binario {#file-leggi-binario}
sintassi: await readFile(percorso)
cosa: Senza codifica `readFile` restituisce un `Buffer`, cioè i byte del file.
cerca: buffer byte binario immagine readFile leggere dati raw
concetto: file.leggi-binario
livello: base
vedi: node.file-leggi

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('dato.bin', Buffer.from([72, 105, 33]))
const byte = await readFile('dato.bin')
console.log(byte, byte.length)
```

```uscita
<Buffer 48 69 21> 3
```

## Scrivere un file {#file-scrivi}
sintassi: await writeFile(percorso, contenuto)
cosa: Crea il file o lo sovrascrive del tutto con il testo o i byte indicati.
cerca: writeFile salvare creare sovrascrivere scrivere testo fs promises
concetto: file.scrivi
livello: base
vedi: node.file-append

Se la cartella di destinazione non esiste, dà l’errore `ENOENT`: creala prima con `mkdir`.

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('lista.txt', 'Anna\nMarco\n')
await writeFile('lista.txt', 'Giulia\n')
console.log(JSON.stringify(await readFile('lista.txt', 'utf8')))
```

```uscita
"Giulia\n"
```

## Aggiungere in fondo a un file {#file-append}
sintassi: await appendFile(percorso, testo)
cosa: Accoda il testo alla fine del file, creandolo se non esiste, senza toccare il contenuto precedente.
cerca: appendFile accodare aggiungere log fondo flag a
concetto: file.aggiungi
livello: base
vedi: node.log-su-file

```js
import { appendFile, readFile, writeFile } from 'node:fs/promises'

await writeFile('lista.txt', 'Anna\n')
await appendFile('lista.txt', 'Marco\n')
console.log(JSON.stringify(await readFile('lista.txt', 'utf8')))
```

```uscita
"Anna\nMarco\n"
```

## Leggere un file JSON {#file-json-leggi}
sintassi: JSON.parse(await readFile(percorso, 'utf8'))
cosa: Legge il testo del file e lo converte in oggetto; se il JSON è rotto, `parse` lancia un `SyntaxError`.
cerca: json parse configurazione leggere oggetto file config
concetto: file.leggi-json
livello: base
vedi: node.json-leggi-scrivi, node.json-import

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('config.json', '{"porta":3000,"debug":true}')
const config = JSON.parse(await readFile('config.json', 'utf8'))
console.log(config.porta, config.debug)
```

```uscita
3000 true
```

## Scrivere un file JSON {#file-json-scrivi}
sintassi: await writeFile(percorso, JSON.stringify(valore, null, 2))
cosa: Trasforma un oggetto in testo JSON; il terzo argomento è il rientro che lo rende leggibile.
cerca: json stringify salvare oggetto formattato indent pretty configurazione
concetto: file.scrivi-json
livello: base
vedi: node.json-leggi-scrivi

```js
import { readFile, writeFile } from 'node:fs/promises'

const contatto = { nome: 'Sara Bruni', email: 'sara@example.com' }
await writeFile('contatto.json', JSON.stringify(contatto, null, 2))
console.log(await readFile('contatto.json', 'utf8'))
```

```uscita
{
  "nome": "Sara Bruni",
  "email": "sara@example.com"
}
```

## Leggere un file riga per riga con open {#file-leggi-righe}
sintassi: for await (const riga of file.readLines())
cosa: `open` restituisce un `FileHandle`; il suo metodo `readLines()` produce una riga alla volta e chiude il file alla fine.
cerca: readLines filehandle open righe linea per linea stream grande file
concetto: file.leggi-righe
livello: medio
vedi: node.readline-righe, node.leggi-righe

```js
import { open, writeFile } from 'node:fs/promises'

await writeFile('nomi.txt', 'Anna\nMarco\nGiulia\n')
const file = await open('nomi.txt')
for await (const riga of file.readLines()) console.log(riga.toUpperCase())
```

```uscita
ANNA
MARCO
GIULIA
```

## Leggere una parte di un file {#file-leggi-parte}
sintassi: await file.read(buffer, scostamento, lunghezza, posizione)
cosa: Legge solo alcuni byte a partire da una posizione, senza caricare l’intero file.
cerca: read filehandle posizione offset byte parziale buffer seek porzione
livello: avanzato

Ricordati di chiudere il `FileHandle` con `close()`, altrimenti il file resta aperto.

```js
import { open, writeFile } from 'node:fs/promises'

await writeFile('testo.txt', 'ciao mondo')
const file = await open('testo.txt')
const { buffer, bytesRead } = await file.read(Buffer.alloc(5), 0, 5, 5)
console.log(buffer.toString('utf8', 0, bytesRead))
await file.close()
```

```uscita
mondo
```

## Elencare il contenuto di una cartella {#cartella-elenca}
sintassi: await readdir(percorso, { withFileTypes })
cosa: Restituisce i nomi dei file e delle cartelle contenuti; con `withFileTypes` restituisce oggetti con `isFile()` e `isDirectory()`.
cerca: readdir elencare directory ls dir contenuto nomi dirent
concetto: cartella.elenca
livello: base
vedi: node.cartella-ricorsiva

L’ordine non è garantito dal sistema operativo: se serve, ordina tu.

```js
import { mkdir, readdir, writeFile } from 'node:fs/promises'

await mkdir('rubrica')
await writeFile('rubrica/marco.txt', '')
await writeFile('rubrica/anna.txt', '')
console.log((await readdir('rubrica')).sort())
```

```uscita
[ 'anna.txt', 'marco.txt' ]
```

## Elencare anche le sottocartelle {#cartella-ricorsiva}
sintassi: await readdir(percorso, { recursive: true })
cosa: Con `recursive` restituisce i percorsi di tutto ciò che sta dentro, a qualsiasi profondità, relativi alla cartella data.
cerca: recursive ricorsivo sottocartelle albero tutti file visitare walk
concetto: cartella.visita
livello: medio
vedi: node.elenca-ricorsivo

Su Windows i separatori sono barre rovesciate: l’esempio le trasforma in barre normali per mostrare lo stesso risultato ovunque.

```js
import { mkdir, readdir, writeFile } from 'node:fs/promises'

await mkdir('src/util', { recursive: true })
await writeFile('src/app.js', '')
await writeFile('src/util/date.js', '')
const voci = await readdir('src', { recursive: true })
console.log(voci.map((voce) => voce.replaceAll('\\', '/')).sort())
```

```uscita
[ 'app.js', 'util', 'util/date.js' ]
```

## Cercare file con un modello {#file-glob}
sintassi: glob('src/**/*.js')
cosa: Trova i file che corrispondono a un modello con `*` e `**` e li restituisce uno alla volta.
cerca: glob pattern asterisco wildcard cercare file estensione modello jolly
concetto: cartella.cerca-modello
livello: medio
vedi: node.cartella-ricorsiva

`**` attraversa le sottocartelle. L’ordine dei risultati non è garantito.

```js
import { glob, mkdir, writeFile } from 'node:fs/promises'

await mkdir('src')
await writeFile('src/app.js', '')
await writeFile('src/util.js', '')
await writeFile('src/leggimi.md', '')

const trovati = []
for await (const file of glob('src/*.js')) trovati.push(file.replaceAll('\\', '/'))
console.log(trovati.sort())
```

```uscita
[ 'src/app.js', 'src/util.js' ]
```

## Leggere dimensione e data di un file {#file-stat}
sintassi: await stat(percorso)
cosa: Restituisce un oggetto con `size` in byte, `mtime` (ultima modifica) e i metodi `isFile()` e `isDirectory()`.
cerca: stat dimensione size data modifica mtime informazioni metadati tipo
concetto: file.dimensione
livello: base
vedi: node.cartella-esiste

Se il percorso non esiste lancia `ENOENT`; per i collegamenti simbolici usa `lstat`.

```js
import { stat, writeFile } from 'node:fs/promises'

await writeFile('nota.txt', 'ciao mondo')
const info = await stat('nota.txt')
console.log(info.size, info.isFile(), info.isDirectory())
console.log(info.mtime instanceof Date)
```

```uscita
10 true false
true
```

## Creare una cartella {#cartella-crea}
sintassi: await mkdir(percorso)
cosa: Crea una cartella; se esiste già o la cartella padre manca, lancia un errore.
cerca: mkdir creare directory nuova cartella EEXIST ENOENT
concetto: cartella.crea
livello: base
vedi: node.cartella-crea-annidata

```js
import { mkdir, stat } from 'node:fs/promises'

await mkdir('archivio')
console.log((await stat('archivio')).isDirectory())
```

```uscita
true
```

## Creare cartelle annidate {#cartella-crea-annidata}
sintassi: await mkdir(percorso, { recursive: true })
cosa: Crea tutto il percorso, cartelle intermedie comprese, e non dà errore se esiste già.
cerca: mkdir recursive mkdir -p annidate percorso intero creare gerarchia
concetto: cartella.crea-annidata
livello: base
vedi: node.cartella-crea

```js
import { mkdir, readdir } from 'node:fs/promises'

await mkdir('a/b/c', { recursive: true })
await mkdir('a/b/c', { recursive: true }) // nessun errore
console.log(await readdir('a/b'))
```

```uscita
[ 'c' ]
```

## Eliminare un file {#file-elimina}
sintassi: await unlink(percorso) · await rm(percorso, { force: true })
cosa: `unlink` cancella un file e dà errore se manca; `rm` con `force: true` non si lamenta se non c’è.
cerca: unlink rm cancellare eliminare delete remove file force
concetto: file.elimina
livello: base
vedi: node.cartella-elimina

Non c’è cestino: il file sparisce subito.

```js
import { access, rm, unlink, writeFile } from 'node:fs/promises'

await writeFile('vecchio.txt', 'x')
await unlink('vecchio.txt')
await rm('vecchio.txt', { force: true })
console.log(await access('vecchio.txt').then(() => 'esiste', () => 'non esiste'))
```

```uscita
non esiste
```

## Eliminare una cartella e il contenuto {#cartella-elimina}
sintassi: await rm(percorso, { recursive: true, force: true })
cosa: Cancella la cartella con tutto ciò che contiene, come `rm -rf`; senza `recursive` fallisce se non è vuota.
cerca: rm recursive rmdir cancellare directory rm -rf svuotare pulizia
concetto: cartella.elimina
livello: base
vedi: node.file-elimina

Controlla bene il percorso: l’operazione non si può annullare.

```js
import { access, mkdir, rm, writeFile } from 'node:fs/promises'

await mkdir('temp/dati', { recursive: true })
await writeFile('temp/dati/a.txt', 'a')
await rm('temp', { recursive: true, force: true })
console.log(await access('temp').then(() => 'esiste', () => 'eliminata'))
```

```uscita
eliminata
```

## Rinominare o spostare un file {#file-rename}
sintassi: await rename(vecchio, nuovo)
cosa: Cambia nome o posizione di un file o di una cartella; se la destinazione esiste, viene sostituita.
cerca: rename spostare move mv rinominare nome cambiare cartella
concetto: file.sposta
livello: base
vedi: node.rinomina-in-blocco

Tra dischi diversi `rename` fallisce con `EXDEV`: copia il file e poi eliminalo.

```js
import { readFile, rename, writeFile } from 'node:fs/promises'

await writeFile('bozza.txt', 'testo')
await rename('bozza.txt', 'definitivo.txt')
console.log(await readFile('definitivo.txt', 'utf8'))
```

```uscita
testo
```

## Copiare un file {#file-copia}
sintassi: await copyFile(origine, destinazione, modo)
cosa: Copia un solo file; con `COPYFILE_EXCL` fallisce se la destinazione esiste, invece di sovrascriverla.
cerca: copyFile copiare duplicare cp sovrascrivere COPYFILE_EXCL backup
concetto: file.copia
livello: base
vedi: node.file-cp

```js
import { constants } from 'node:fs'
import { copyFile, readFile, writeFile } from 'node:fs/promises'

await writeFile('a.txt', 'dati')
await copyFile('a.txt', 'b.txt')
await copyFile('a.txt', 'b.txt', constants.COPYFILE_EXCL).catch((errore) => console.log(errore.code))
console.log(await readFile('b.txt', 'utf8'))
```

```uscita
EEXIST
dati
```

## Copiare file e cartelle con filtro {#file-cp}
sintassi: await cp(origine, destinazione, { recursive, filter })
cosa: Copia file o intere cartelle; `filter` riceve ogni percorso e decide se copiarlo.
cerca: cp recursive copiare cartella directory duplicare backup sottocartelle filtro escludere
concetto: cartella.copia
livello: base
vedi: node.file-copia

Per copiare una cartella serve `recursive: true`; senza, `cp` rifiuta e lancia un errore.

```js
import { cp, mkdir, readdir, writeFile } from 'node:fs/promises'

await mkdir('a/b', { recursive: true })
await writeFile('a/b/x.txt', 'x')
await writeFile('a/y.log', 'y')

await cp('a', 'copia', { recursive: true, filter: (origine) => !origine.endsWith('.log') })
console.log(await readdir('copia'))
```

```uscita
[ 'b' ]
```

## Verificare se un file esiste {#file-esiste}
sintassi: await access(percorso)
cosa: `access` non lancia errori se il file c’è e li lancia se manca: avvolto in try/catch dà un controllo vero o falso.
cerca: access exists esiste controllare presenza file verifica existsSync
concetto: file.esiste
livello: base
vedi: node.file-sync, node.file-errore-codice

Spesso è meglio provare a leggere e gestire l’errore `ENOENT`: tra il controllo e l’uso il file può sparire.

```js
import { access, writeFile } from 'node:fs/promises'

async function esiste(percorso) {
  try {
    await access(percorso)
    return true
  } catch {
    return false
  }
}

await writeFile('presente.txt', '')
console.log(await esiste('presente.txt'), await esiste('manca.txt'))
```

```uscita
true false
```

## Verificare se una cartella esiste {#cartella-esiste}
sintassi: (await stat(percorso)).isDirectory()
cosa: Controlla che il percorso esista e sia proprio una cartella, non un file con lo stesso nome.
cerca: isDirectory stat directory esiste controllo cartella presenza verifica
concetto: cartella.esiste
livello: base
vedi: node.file-stat

```js
import { mkdir, stat } from 'node:fs/promises'

const eUnaCartella = async (percorso) => (await stat(percorso).catch(() => null))?.isDirectory() ?? false

await mkdir('archivio')
console.log(await eUnaCartella('archivio'), await eUnaCartella('manca'))
```

```uscita
true false
```

## Creare una cartella temporanea {#file-temporaneo}
sintassi: await mkdtemp(join(tmpdir(), 'prefisso-'))
cosa: Crea una cartella con nome casuale unico dentro la cartella temporanea del sistema e ne restituisce il percorso.
cerca: mkdtemp tmp temp temporaneo tmpdir cartella unica provvisorio
concetto: file.temporaneo
livello: medio
vedi: node.os-tmpdir

Node non la cancella da solo: eliminala con `rm` quando hai finito.

```js
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const cartella = await mkdtemp(join(tmpdir(), 'rubrica-'))
await writeFile(join(cartella, 'dati.txt'), 'provvisorio')
console.log(cartella.includes('rubrica-'))
await rm(cartella, { recursive: true })
```

```uscita
true
```

## Reagire alle modifiche di un file {#file-watch}
sintassi: for await (const evento of watch(percorso, { signal }))
cosa: Restituisce un evento ogni volta che il file o la cartella cambia; si ferma con un `AbortController`.
cerca: watch watcher osservare cambiamenti modifiche file monitor eventType abort
concetto: file.osserva
livello: avanzato
vedi: node.watch

Lo stesso salvataggio può produrre più eventi e il tipo (`change` o `rename`) cambia tra sistemi operativi.

```js
import { watch, writeFile } from 'node:fs/promises'

await writeFile('a.txt', '1')
const ac = new AbortController()
setTimeout(() => writeFile('a.txt', '2'), 200)

try {
  for await (const evento of watch('a.txt', { signal: ac.signal })) {
    console.log('modificato', evento.filename)
    ac.abort()
  }
} catch (errore) {
  if (errore.name !== 'AbortError') throw errore
}
```

```uscita
modificato a.txt
```

## Leggere e scrivere in modo sincrono {#file-sync}
sintassi: readFileSync(percorso, 'utf8') · writeFileSync(percorso, testo)
cosa: Le versioni con `Sync` bloccano il programma finché finiscono e restituiscono il valore, senza `await`.
cerca: readFileSync writeFileSync existsSync sincrono bloccante script avvio configurazione
livello: base
vedi: node.file-forme-fs

Vanno bene negli script e all’avvio. In un server, dentro una richiesta, bloccano tutti gli altri utenti.

```js
import { readFileSync, writeFileSync } from 'node:fs'

writeFileSync('nota.txt', 'ciao')
console.log(readFileSync('nota.txt', 'utf8'))
```

```uscita
ciao
```

## Scegliere tra callback, promesse e Sync {#file-forme-fs}
sintassi: node:fs (callback e Sync) · node:fs/promises (promesse)
cosa: Ogni operazione esiste con callback, con promesse e sincrona; nel codice nuovo si usano le promesse.
cerca: callback promise sync fs promises util.promisify confronto async stili
livello: medio
vedi: node.file-sync

```js
import { readFile as conCallback, readFileSync as sincrona, writeFileSync } from 'node:fs'
import { readFile as conPromesse } from 'node:fs/promises'

writeFileSync('x.txt', 'ciao')
console.log(sincrona('x.txt', 'utf8'))
console.log(await conPromesse('x.txt', 'utf8'))
conCallback('x.txt', 'utf8', (errore, testo) => console.log(testo))
```

```uscita
ciao
ciao
ciao
```

## Riconoscere l’errore di un file {#file-errore-codice}
sintassi: errore.code (ENOENT, EACCES, EEXIST, EISDIR…)
cosa: Gli errori di `node:fs` hanno un `code` testuale che dice la causa: il confronto con il codice è più sicuro che leggere il messaggio.
cerca: ENOENT EACCES EEXIST EISDIR ENOTEMPTY errore codice catch file mancante permesso
livello: base
vedi: node.config-riserva, node.err-codici-sistema

`ENOENT` = non esiste · `EACCES` = permesso negato · `EEXIST` = esiste già · `EISDIR` = è una cartella.

```js
import { readFile } from 'node:fs/promises'

try {
  await readFile('manca.txt')
} catch (errore) {
  console.log(errore.code, errore.syscall)
}
```

```uscita
ENOENT open
```

## Controllare i permessi su un file {#file-permessi}
sintassi: await access(percorso, constants.R_OK | constants.W_OK)
cosa: Verifica se il processo può leggere, scrivere o eseguire il file; lancia `EACCES` se non può.
cerca: access permessi R_OK W_OK X_OK leggibile scrivibile eseguibile constants
livello: avanzato
vedi: node.file-esiste

Su Windows i permessi di esecuzione non esistono: `X_OK` si comporta come `F_OK`.

```js
import { constants } from 'node:fs'
import { access, writeFile } from 'node:fs/promises'

await writeFile('dati.txt', 'x')
await access('dati.txt', constants.R_OK | constants.W_OK)
console.log('leggibile e scrivibile')
```

```uscita
leggibile e scrivibile
```
