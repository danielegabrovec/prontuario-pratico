---
argomento: sicurezza
titolo: Sicurezza: zip slip, bombe di decompressione e link nei TAR
intro: Un archivio che arriva da fuori non è mai affidabile. Tre rischi: i nomi con `..` che scrivono fuori dalla cartella (zip slip), i file che esplodono in gigabyte (bombe) e i collegamenti simbolici nei TAR.
---

## Estrarre uno ZIP senza zip slip in Python {#py-zip-slip}
sintassi: ZipFile.extractall(cartella) · percorso.resolve().is_relative_to(base)
cosa: Una voce con nome `../fuori.txt` o `/assoluto.txt` può sovrascrivere file fuori dalla cartella. `zipfile` toglie da solo `..` e radici dai nomi: il file finisce comunque dentro la cartella.
cerca: zipfile zip slip path traversal extractall nome pericoloso .. assoluto sicurezza estrazione
concetto: archivio.zip-sicuro
livello: medio
vedi: archivi.py-zip-estrai, archivi.js-zip-slip, archivi.cs-zip-slip, archivi.rust-zip-slip, archivi.go-zip-slip

Se scrivi tu il percorso di destinazione (per esempio con `open(base / voce.filename, 'wb')`), la protezione di `extractall` non c’è più: controlla con `is_relative_to`.

```python
import io
import zipfile
from pathlib import Path

buffer = io.BytesIO()
with zipfile.ZipFile(buffer, 'w') as archivio:
    for nome in ('dati/ok.txt', '../fuori.txt', '/assoluto.txt'):
        archivio.writestr(nome, 'x')
with zipfile.ZipFile(buffer) as archivio:
    archivio.extractall('sandbox')
print(sorted(p.relative_to('sandbox').as_posix() for p in Path('sandbox').rglob('*') if p.is_file()))
print(Path('fuori.txt').exists())
```

```uscita
['assoluto.txt', 'dati/ok.txt', 'fuori.txt']
False
```

## Estrarre uno ZIP senza zip slip in JavaScript {#js-zip-slip}
sintassi: resolve(base, nome).startsWith(base + sep)
cosa: JSZip toglie i `..` dai nomi (ma non la barra iniziale), fflate non toglie niente. Prima di scrivere su disco risolvi il percorso e controlla che resti dentro la cartella di destinazione.
cerca: fflate jszip zip slip path traversal resolve startsWith sep nome pericoloso sicurezza
concetto: archivio.zip-sicuro
livello: medio
vedi: archivi.js-zip-estrai, archivi.py-zip-slip, archivi.go-zip-slip

Con Node 24 puoi anche usare `path.relative(base, destinazione)` e rifiutare i risultati che iniziano con `..`.

```js
import { resolve, sep } from 'node:path'
import { strToU8, unzipSync, zipSync } from 'fflate'

const zip = zipSync({ 'dati/ok.txt': strToU8('x'), '../fuori.txt': strToU8('x') })
const base = resolve('fuori')
for (const nome of Object.keys(unzipSync(zip))) {
  const sicuro = resolve(base, nome).startsWith(base + sep)
  console.log(nome, sicuro ? 'ok' : 'rifiutata')
}
```

```uscita
dati/ok.txt ok
../fuori.txt rifiutata
```

## Estrarre uno ZIP senza zip slip in C# {#cs-zip-slip}
sintassi: ZipFile.ExtractToDirectory(zip, cartella) · catch (IOException)
cosa: `ExtractToDirectory` controlla da solo i nomi: una voce che uscirebbe dalla cartella fa lanciare `IOException` e non scrive niente. Se estrai con `ExtractToFile`, il controllo è tuo.
cerca: ZipFile ExtractToDirectory zip slip IOException path traversal outside destination directory sicurezza ExtractToFile
concetto: archivio.zip-sicuro
livello: medio
vedi: archivi.cs-zip-estrai, archivi.py-zip-slip

Il messaggio dell’errore è «Extracting Zip entry would have resulted in a file outside the specified destination directory».

```csharp
using System.IO.Compression;

using var memoria = new MemoryStream();
using (var zip = new ZipArchive(memoria, ZipArchiveMode.Create, leaveOpen: true))
using (var scrittore = new StreamWriter(zip.CreateEntry("../fuori.txt").Open()))
    scrittore.Write("x");
File.WriteAllBytes("cattivo.zip", memoria.ToArray());
try { ZipFile.ExtractToDirectory("cattivo.zip", "sicuro"); }
catch (IOException) { Console.WriteLine("voce rifiutata"); }
Console.WriteLine(File.Exists("fuori.txt"));
```

```uscita
voce rifiutata
False
```

## Estrarre uno ZIP senza zip slip in Rust {#rust-zip-slip}
sintassi: voce.enclosed_name() → Option<PathBuf>
cosa: `enclosed_name()` dà il percorso solo se è relativo e resta dentro la cartella di estrazione; per `..` o percorsi assoluti dà `None`. Usalo al posto di `name()` per costruire la destinazione.
cerca: rust zip enclosed_name zip slip path traversal Option None sicurezza estrazione nome
concetto: archivio.zip-sicuro
livello: medio
vedi: archivi.rust-zip-estrai, archivi.py-zip-slip

`extract()` usa già `enclosed_name()`: è sicuro. Evita i vecchi `sanitized_name()` e `mangled_name()`.

```rust
use std::io::{Cursor, Write};
use zip::write::SimpleFileOptions;
use zip::{ZipArchive, ZipWriter};

let mut zip = ZipWriter::new(Cursor::new(Vec::new()));
for nome in ["dati/ok.txt", "../fuori.txt"] {
    zip.start_file(nome, SimpleFileOptions::default())?;
    zip.write_all(b"x")?;
}
let mut archivio = ZipArchive::new(zip.finish()?)?;
for i in 0..archivio.len() {
    let voce = archivio.by_index(i)?;
    println!("{} {}", voce.name()?, voce.enclosed_name().is_some());
}
```

```uscita
dati/ok.txt true
../fuori.txt false
```

## Estrarre uno ZIP senza zip slip in Go {#go-zip-slip}
sintassi: filepath.IsLocal(nome)
cosa: `filepath.IsLocal` dice se un nome è relativo, senza `..` che escono e senza nomi riservati del sistema. Applicalo a ogni `f.Name` prima di `filepath.Join(base, f.Name)`.
cerca: go filepath.IsLocal zip slip path traversal nome pericoloso Join sicurezza estrazione zip
concetto: archivio.zip-sicuro
livello: medio
vedi: archivi.go-zip-estrai, archivi.go-tar-leggi, archivi.py-zip-slip

Dal Go 1.20 `zip.OpenReader` può anche restituire `zip.ErrInsecurePath` se si imposta `GODEBUG=zipinsecurepath=0`.

```go
import (
	"fmt"
	"path/filepath"
)

for _, nome := range []string{"dati/ok.txt", "../fuori.txt", "/assoluto.txt", "a/../../b.txt"} {
	fmt.Println(nome, filepath.IsLocal(nome))
}
```

```uscita
dati/ok.txt true
../fuori.txt false
/assoluto.txt false
a/../../b.txt false
```

## Bomba di decompressione con ZIP in Python {#py-bomba-zip}
sintassi: archivio.open(voce).read(limite + 1)
cosa: Uno ZIP di 10 KB può contenere 10 MB di zeri, o gigabyte con più livelli. Non fidarti della misura dichiarata: leggi con un limite e rifiuta se lo superi.
cerca: zipfile bomba decompressione zip bomb limite memoria file_size compress_size rapporto dos sicurezza
concetto: archivio.bomba
livello: avanzato
vedi: archivi.py-zip-estrai, archivi.js-bomba, archivi.go-bomba, immagini.py-limite-pixel

Leggere `limite + 1` byte è sufficiente per sapere se il limite è superato, senza caricare tutto. `file_size` viene dall’intestazione e può mentire.

```python
import io
import zipfile

buffer = io.BytesIO()
with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as archivio:
    archivio.writestr('zeri.bin', bytes(10_000_000))
LIMITE = 1_000_000
with zipfile.ZipFile(buffer) as archivio:
    voce = archivio.getinfo('zeri.bin')
    print(len(buffer.getvalue()) < 20_000, voce.file_size // voce.compress_size > 100)
    with archivio.open(voce) as file:
        print('troppo grande' if len(file.read(LIMITE + 1)) > LIMITE else 'ok')
```

```uscita
True True
troppo grande
```

## Bomba di decompressione in JavaScript {#js-bomba}
sintassi: unzipSync(byte, { filter: (voce) => … })
cosa: Il filtro di fflate riceve `originalSize` di ogni voce prima di decomprimerla: somma le misure e rifiuta le voci che superano il totale ammesso.
cerca: fflate unzipSync filter originalSize bomba decompressione limite memoria zip bomb somma misure
concetto: archivio.bomba
livello: avanzato
vedi: archivi.js-fflate-zip, archivi.py-bomba-zip

La misura dichiarata può essere falsa: per archivi non fidati usa anche `Unzip` in streaming e conta i byte che escono davvero.

```js
import { strToU8, unzipSync, zipSync } from 'fflate'

const zip = zipSync({ 'nota.txt': strToU8('ciao'), 'zeri.bin': new Uint8Array(10_000_000) })
const LIMITE = 1_000_000
let totale = 0
const file = unzipSync(zip, { filter: (voce) => (totale += voce.originalSize) <= LIMITE })
console.log(zip.length < 20_000, Object.keys(file), totale)
```

```uscita
true [ 'nota.txt' ] 10000004
```

## Bomba di decompressione con gzip in Go {#go-bomba}
sintassi: io.Copy(destinazione, io.LimitReader(gzip, limite + 1))
cosa: `io.LimitReader` interrompe la lettura dopo `limite + 1` byte: se ne escono più di `limite`, il file decompresso è troppo grande e lo scarti, senza averlo caricato tutto in memoria.
cerca: go gzip LimitReader bomba decompressione limite memoria io.Copy zip bomb sicurezza upload
concetto: archivio.bomba
livello: avanzato
vedi: archivi.py-bomba-zip, archivi.js-bomba

Lo stesso schema vale per `zip.File.Open`, per `tar.Reader` e per `http.MaxBytesReader` sulle richieste.

```go
import (
	"bytes"
	"compress/gzip"
	"fmt"
	"io"
)

var buffer bytes.Buffer
w := gzip.NewWriter(&buffer)
w.Write(make([]byte, 10_000_000))
w.Close()
r, _ := gzip.NewReader(&buffer)
n, _ := io.Copy(io.Discard, io.LimitReader(r, 1_000_001))
fmt.Println(n > 1_000_000)
```

```uscita
true
```

## Estrarre un TAR senza link pericolosi in Python {#py-tar-filtro-sicurezza}
sintassi: archivio.extract(voce, cartella, filter='data') · tarfile.OutsideDestinationError
cosa: Un TAR può contenere collegamenti simbolici verso `/etc/passwd` o nomi con `..`. Il filtro `'data'` solleva `OutsideDestinationError` o `LinkOutsideDestinationError` e non scrive la voce.
cerca: tarfile filter data OutsideDestinationError LinkOutsideDestinationError collegamento simbolico symlink path traversal tar sicurezza
livello: medio
vedi: archivi.py-tar-estrai

I filtri disponibili sono `'data'` (per archivi di dati), `'tar'` (meno severo) e `'fully_trusted'` (nessun controllo, solo per archivi tuoi).

```python
import tarfile

with tarfile.open('cattivo.tar', 'w') as tar:
    tar.addfile(tarfile.TarInfo('../fuori.txt'))
    ponte = tarfile.TarInfo('ponte')
    ponte.type, ponte.linkname = tarfile.SYMTYPE, '/etc/passwd'
    tar.addfile(ponte)
with tarfile.open('cattivo.tar') as tar:
    for voce in tar:
        try:
            tar.extract(voce, 'sicuro', filter='data')
        except tarfile.FilterError as errore:
            print(voce.name, type(errore).__name__)
```

```uscita
../fuori.txt OutsideDestinationError
ponte LinkOutsideDestinationError
```
