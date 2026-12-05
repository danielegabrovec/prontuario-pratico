---
argomento: percorsi
titolo: Percorsi
intro: Costruire e analizzare percorsi di file con node:path, node:url e node:os.
---

## Unire parti di un percorso {#percorso-unisci}
sintassi: path.join(parte1, parte2, …)
cosa: Unisce le parti con il separatore del sistema e risolve `.` e `..`; non controlla che il percorso esista.
cerca: join unire concatenare percorso cartella file separatore slash backslash
concetto: percorso.unisci
livello: base
vedi: node.percorso-posix, node.percorso-risolvi

Mai concatenare i percorsi con `+` e `/`: su Windows il separatore è diverso. L’esempio spezza il risultato per mostrare le parti.

```js
import { join, sep } from 'node:path'

const percorso = join('archivio', '2026', '..', '2025', 'rubrica.json')
console.log(percorso.split(sep))
```

```uscita
[ 'archivio', '2025', 'rubrica.json' ]
```

## Ottenere il percorso assoluto {#percorso-risolvi}
sintassi: path.resolve(parte1, parte2, …)
cosa: Calcola il percorso assoluto partendo dalla cartella di lavoro e applicando le parti da destra a sinistra.
cerca: resolve assoluto absolute cwd relativo completo isAbsolute percorso intero
concetto: percorso.assoluto
livello: base
vedi: node.percorso-unisci, node.percorso-sicuro

Se una parte è già assoluta, quelle prima vengono ignorate.

```js
import { basename, isAbsolute, resolve } from 'node:path'

const completo = resolve('dati', '..', 'nota.txt')
console.log(isAbsolute(completo), basename(completo))
```

```uscita
true nota.txt
```

## Ricavare il nome del file da un percorso {#percorso-nome-file}
sintassi: path.basename(percorso)
cosa: Restituisce l’ultima parte del percorso, cioè il nome del file con l’estensione.
cerca: basename nome file ultima parte percorso estrarre filename
concetto: percorso.nome-file
livello: base
vedi: node.percorso-senza-estensione

```js
import { basename } from 'node:path'

console.log(basename('/archivio/2026/rubrica.json'))
```

```uscita
rubrica.json
```

## Togliere l’estensione dal nome del file {#percorso-senza-estensione}
sintassi: path.basename(percorso, estensione) · path.parse(percorso).name
cosa: Si toglie l’estensione passandola come secondo argomento di `basename`, oppure si legge `name` da `parse`.
cerca: basename name senza estensione togliere ext stem nome pulito
concetto: percorso.senza-estensione
livello: base
vedi: node.percorso-nome-file

`parse(...).name` funziona con qualsiasi estensione, `basename` solo con quella indicata.

```js
import { basename, parse } from 'node:path'

console.log(basename('/archivio/rubrica.json', '.json'))
console.log(parse('/archivio/foto.vacanza.png').name)
```

```uscita
rubrica
foto.vacanza
```

## Ricavare l’estensione di un file {#percorso-estensione}
sintassi: path.extname(percorso)
cosa: Restituisce l’estensione con il punto, o una stringa vuota se non c’è.
cerca: extname estensione ext suffisso tipo file punto
concetto: percorso.estensione
livello: base

Per `archivio.tar.gz` restituisce solo l’ultima parte, `.gz`. Un file come `.gitignore` non ha estensione.

```js
import { extname } from 'node:path'

console.log(extname('rubrica.json'), extname('archivio.tar.gz'), extname('LEGGIMI') === '')
```

```uscita
.json .gz true
```

## Ricavare la cartella che contiene un file {#percorso-cartella-padre}
sintassi: path.dirname(percorso)
cosa: Restituisce il percorso senza l’ultima parte, cioè la cartella che contiene il file.
cerca: dirname cartella padre parent directory contenitore percorso livello superiore
concetto: percorso.cartella-padre
livello: base
vedi: node.import-meta-dirname

```js
import { dirname } from 'node:path'

console.log(dirname('/archivio/2026/rubrica.json'))
console.log(dirname(dirname('/archivio/2026/rubrica.json')))
```

```uscita
/archivio/2026
/archivio
```

## Scomporre un percorso nelle sue parti {#percorso-parse}
sintassi: path.parse(percorso)
cosa: Restituisce un oggetto con `root`, `dir`, `base`, `name` ed `ext`, per leggere più parti in una volta.
cerca: parse scomporre oggetto root dir base name ext analizzare percorso
concetto: percorso.scomponi
livello: base
vedi: node.percorso-cambia-estensione

```js
import { parse } from 'node:path'

const { dir, name, ext } = parse('/archivio/rubrica.json')
console.log(dir, name, ext)
```

```uscita
/archivio rubrica .json
```

## Cambiare l’estensione di un file {#percorso-cambia-estensione}
sintassi: path.format({ dir, name, ext })
cosa: `format` ricompone un percorso da `dir`, `name` ed `ext`: modifica una parte e le altre restano uguali.
cerca: format cambiare estensione rinominare csv json ricomporre percorso nome
livello: medio
vedi: node.percorso-parse

L’esempio usa `posix` per avere sempre le barre normali.

```js
import { posix } from 'node:path'

const { dir, name } = posix.parse('archivio/rubrica.csv')
console.log(posix.format({ dir, name, ext: '.json' }))
```

```uscita
archivio/rubrica.json
```

## Pulire un percorso con . e .. {#percorso-normalizza}
sintassi: path.normalize(percorso)
cosa: Elimina i segmenti `.` e `..` e i separatori doppi, senza toccare il disco.
cerca: normalize pulire normalizzare punti doppio slash percorso sporco
concetto: percorso.normalizza
livello: medio

```js
import { posix } from 'node:path'

console.log(posix.normalize('dati//2026/../2025/./rubrica.json'))
```

```uscita
dati/2025/rubrica.json
```

## Calcolare il percorso relativo tra due cartelle {#percorso-relativo}
sintassi: path.relative(da, a)
cosa: Calcola come si arriva dalla prima cartella alla seconda, con una serie di `..` se serve.
cerca: relative relativo da a differenza percorsi cartelle navigare
concetto: percorso.relativo
livello: medio

```js
import { posix } from 'node:path'

console.log(posix.relative('/progetto/src/util', '/progetto/dati/rubrica.json'))
```

```uscita
../../dati/rubrica.json
```

## Percorsi uguali su ogni sistema operativo {#percorso-posix}
sintassi: path.posix · path.win32 · path.sep
cosa: `path` usa le regole del sistema in cui gira; `path.posix` e `path.win32` forzano quelle di Linux/macOS o di Windows.
cerca: posix win32 sep delimiter barra rovesciata portabile multipiattaforma separatore
livello: medio
vedi: node.percorso-unisci

`path.sep` è il separatore del sistema e `path.delimiter` quello degli elenchi di cartelle (`;` su Windows, `:` altrove).

```js
import { posix, win32 } from 'node:path'

console.log(posix.join('dati', 'rubrica.json'))
console.log(win32.join('dati', 'rubrica.json'))
```

```uscita
dati/rubrica.json
dati\rubrica.json
```

## Convertire tra percorso e URL di file {#percorso-file-url}
sintassi: fileURLToPath(url) · pathToFileURL(percorso)
cosa: Passa da un URL `file:` (come `import.meta.url`) a un percorso del sistema e viceversa.
cerca: fileURLToPath pathToFileURL file url import.meta.url node:url percorso conversione
livello: medio
vedi: node.import-meta-url

Non togliere `file://` a mano: sui percorsi con spazi o con la lettera di unità di Windows sbaglia.

```js
import { basename } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const percorso = fileURLToPath(new URL('./dati/rubrica.json', import.meta.url))
console.log(basename(percorso), pathToFileURL('rubrica.json').protocol)
```

```uscita
rubrica.json file:
```

## Evitare l’uscita da una cartella {#percorso-sicuro}
sintassi: resolve(radice, richiesto).startsWith(radice + sep)
cosa: Prima di servire o aprire un file scelto dall’utente, verifica che il percorso finale resti dentro la cartella consentita.
cerca: path traversal sicurezza .. sicuro cartella radice startsWith injection file statici
livello: medio
vedi: node.server-statici

Senza questo controllo `../../segreto.txt` esce dalla cartella pubblica.

```js
import { resolve, sep } from 'node:path'

const radice = resolve('pubblico')
const dentro = resolve(radice, 'img/logo.png')
const fuori = resolve(radice, '../segreto.txt')

console.log(dentro.startsWith(radice + sep), fuori.startsWith(radice + sep))
```

```uscita
true false
```

## Trovare la cartella personale dell’utente {#os-homedir}
sintassi: os.homedir()
cosa: Restituisce il percorso della cartella personale, come `C:\Users\anna` o `/home/anna`.
cerca: homedir home utente cartella personale os documenti profilo
concetto: percorso.cartella-utente
livello: base
uscita: varia
vedi: node.os-tmpdir

```js
import { homedir } from 'node:os'
import { join } from 'node:path'

console.log(join(homedir(), '.config', 'rubrica'))
```

## Trovare la cartella temporanea del sistema {#os-tmpdir}
sintassi: os.tmpdir()
cosa: Restituisce la cartella dove mettere file provvisori; il sistema la svuota ogni tanto.
cerca: tmpdir temp tmp temporanea provvisori os cartella file temporanei
concetto: percorso.cartella-temporanea
livello: base
uscita: varia
vedi: node.file-temporaneo

```js
import { tmpdir } from 'node:os'
import { join } from 'node:path'

console.log(join(tmpdir(), 'rubrica-cache.json'))
```
