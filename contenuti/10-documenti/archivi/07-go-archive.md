---
argomento: go-archive
titolo: Go: archive/zip, archive/tar e compress/gzip
intro: La libreria standard di Go ha tutto: `archive/zip`, `archive/tar`, `compress/gzip`, `compress/flate`, `compress/bzip2` (solo lettura). `zip.Reader` e `zip.Writer` si integrano con `io/fs`, quindi con `os.DirFS` e `os.CopyFS`.
---

## Creare un archivio ZIP {#go-zip-crea}
sintassi: zip.NewWriter(file) · w.Create(nome) · w.Close()
cosa: `Create` apre una nuova voce con il nome interno e restituisce un `io.Writer` su cui scrivere i byte. La voce si chiude da sola alla `Create` successiva o a `w.Close()`, che scrive l’indice.
cerca: go archive/zip zip.NewWriter Create Close creare zip comprimere nome interno Writer deflate
concetto: archivio.zip-crea
livello: base
vedi: archivi.py-zip-crea, archivi.js-zip-crea, archivi.cs-zip-crea, archivi.java-zip-crea, archivi.rust-zip-crea

Senza `Close()` lo ZIP è incompleto. Il nome interno usa `/`, anche su Windows.

```go
import (
	"archive/zip"
	"fmt"
	"os"
)

file, _ := os.Create("copia.zip")
defer file.Close()
w := zip.NewWriter(file)
for _, nome := range []string{"dati/rubrica.csv", "leggimi.txt"} {
	voce, _ := w.Create(nome)
	voce.Write([]byte("contenuto di " + nome))
}
fmt.Println(w.Close())
```

```uscita
<nil>
```

## Comprimere un’intera cartella {#go-zip-cartella}
sintassi: w.AddFS(os.DirFS(cartella))
cosa: Da Go 1.22 `AddFS` copia nello ZIP tutto il contenuto di un `fs.FS`, per esempio una cartella aperta con `os.DirFS`: percorsi relativi e separatori `/` sono gestiti da sé.
cerca: go zip AddFS os.DirFS comprimere cartella intera directory ricorsiva fs.FS io/fs Go
concetto: archivio.zip-cartella
livello: medio
vedi: archivi.py-zip-cartella, archivi.js-zip-cartella, archivi.cs-zip-cartella, archivi.java-zip-cartella, archivi.rust-zip-cartella

`AddFS` aggiunge anche le cartelle come voci con il nome che finisce per `/`. Restituisce un errore: controllalo.

```go
import (
	"archive/zip"
	"fmt"
	"os"
)

os.MkdirAll("progetto/src", 0o755)
os.WriteFile("progetto/src/app.go", []byte("package app"), 0o644)
file, _ := os.Create("progetto.zip")
defer file.Close()
w := zip.NewWriter(file)
fmt.Println(w.AddFS(os.DirFS("progetto")), w.Close())
```

```uscita
<nil> <nil>
```

## Elencare le voci con le misure {#go-zip-elenca}
sintassi: zip.OpenReader(nome) · r.File · f.Name · f.UncompressedSize64 · f.CompressedSize64
cosa: `OpenReader` legge l’indice; `r.File` è l’elenco delle voci, ognuna con nome, misure, data di modifica (`Modified`) e CRC. Le cartelle hanno il nome che finisce con `/`.
cerca: go archive/zip OpenReader File Name UncompressedSize64 CompressedSize64 Modified elencare contenuto zip voci
concetto: archivio.zip-elenca
livello: base
vedi: archivi.py-zip-elenca, archivi.js-zip-elenca, archivi.cs-zip-elenca, archivi.java-zip-elenca, archivi.rust-zip-elenca

Chiudi sempre il reader con `defer r.Close()`.

```go
import (
	"archive/zip"
	"fmt"
)

r, err := zip.OpenReader("archivio.zip")
if err != nil {
	panic(err)
}
defer r.Close()
for _, f := range r.File {
	fmt.Println(f.Name, f.UncompressedSize64, f.CompressedSize64)
}
```

```uscita
dati/ 0 0
immagini/ 0 0
leggimi.txt 90 79
dati/rubrica.csv 623 315
dati/nota.txt 43 43
immagini/logo.png 3582 3496
```

## Leggere una voce senza estrarla {#go-zip-leggi}
sintassi: fs.ReadFile(&r.Reader, nome) · f.Open()
cosa: `zip.ReadCloser` si comporta come un `fs.FS`: `fs.ReadFile` legge una voce per nome in un solo passo. Con `f.Open()` su una `*zip.File` ottieni invece uno stream da leggere a pezzi.
cerca: go zip fs.ReadFile Open io.ReadAll leggere file dentro zip senza estrarre voce
concetto: archivio.zip-leggi
livello: base
vedi: archivi.py-zip-leggi, archivi.js-zip-leggi, archivi.cs-zip-leggi, archivi.java-zip-leggi, archivi.rust-zip-leggi

Se il nome non esiste `fs.ReadFile` restituisce un errore che soddisfa `errors.Is(err, fs.ErrNotExist)`.

```go
import (
	"archive/zip"
	"fmt"
	"io/fs"
	"strings"
)

r, _ := zip.OpenReader("archivio.zip")
defer r.Close()
dati, _ := fs.ReadFile(&r.Reader, "dati/nota.txt")
fmt.Println(strings.TrimSpace(string(dati)))
_, err := fs.ReadFile(&r.Reader, "manca.txt")
fmt.Println(err != nil)
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
true
```

## Estrarre uno ZIP in una cartella {#go-zip-estrai}
sintassi: os.CopyFS(cartella, &r.Reader) · filepath.IsLocal(nome)
cosa: `os.CopyFS` (Go 1.23) copia il file system dello ZIP in una cartella, con soli percorsi validi per `io/fs`. Se scrivi il ciclo, controlla i nomi con `filepath.IsLocal`.
cerca: go zip estrarre decomprimere os.CopyFS filepath.IsLocal zip slip path traversal scompattare cartella
concetto: archivio.zip-estrai
livello: base
vedi: archivi.py-zip-estrai, archivi.js-zip-estrai, archivi.cs-zip-estrai, archivi.java-zip-estrai, archivi.rust-zip-estrai

`CopyFS` non sovrascrive: se un file esiste già dà errore. Il vecchio schema `filepath.Join(base, f.Name)` senza controllo è la causa classica della zip slip in Go.

```go
import (
	"archive/zip"
	"fmt"
	"os"
	"path/filepath"
)

r, _ := zip.OpenReader("archivio.zip")
defer r.Close()
if err := os.CopyFS("fuori", &r.Reader); err != nil {
	panic(err)
}
dati, _ := os.ReadFile("fuori/leggimi.txt")
fmt.Println(len(dati), filepath.IsLocal("dati/x.txt"), filepath.IsLocal("../x.txt"))
```

```uscita
90 true false
```

## Creare e leggere uno ZIP in memoria {#go-zip-memoria}
sintassi: zip.NewWriter(&buffer) · zip.NewReader(bytes.NewReader(byte), misura)
cosa: Il writer accetta qualunque `io.Writer`: con un `bytes.Buffer` crei lo ZIP in memoria. Per rileggerlo `zip.NewReader` vuole un `io.ReaderAt` e la misura in byte.
cerca: go zip bytes.Buffer bytes.NewReader zip.NewReader memoria in memory zip byte risposta http
concetto: archivio.zip-memoria
livello: medio
vedi: archivi.py-zip-memoria, archivi.js-zip-memoria, archivi.cs-zip-memoria, archivi.java-zip-memoria

Chiama `w.Close()` prima di usare il buffer: scrive l’indice finale.

```go
import (
	"archive/zip"
	"bytes"
	"fmt"
	"io/fs"
)

var buffer bytes.Buffer
w := zip.NewWriter(&buffer)
voce, _ := w.Create("nota.txt")
voce.Write([]byte("Tre gruppi."))
w.Close()
r, _ := zip.NewReader(bytes.NewReader(buffer.Bytes()), int64(buffer.Len()))
dati, _ := fs.ReadFile(r, "nota.txt")
fmt.Println(string(buffer.Bytes()[:2]), string(dati))
```

```uscita
PK Tre gruppi.
```

## Comprimere e decomprimere con gzip {#go-gzip}
sintassi: gzip.NewWriter(file) · gzip.NewReader(file) · io.Copy
cosa: `gzip.NewWriter` avvolge un `io.Writer`: scrivendoci comprimi. `gzip.NewReader` avvolge un `io.Reader` e decomprime. `io.Copy` sposta i dati a blocchi.
cerca: go compress/gzip NewWriter NewReader io.Copy comprimere decomprimere file stream gz Close
concetto: file.comprimi
livello: base
vedi: archivi.py-gzip-flusso, archivi.js-gzip-flusso, archivi.cs-gzip, archivi.java-gzip, archivi.rust-gzip

Chiudi il `gzip.Writer` prima di rileggere il file: `Close` scrive l’ultimo blocco e il CRC. Con `io.LimitReader` limiti i byte decompressi.

```go
import (
	"compress/gzip"
	"fmt"
	"io"
	"os"
)

file, _ := os.Create("registro.log.gz")
w := gzip.NewWriter(file)
io.WriteString(w, "Anna Bianchi 333 000 0101\n")
w.Close()
file.Seek(0, io.SeekStart)
r, _ := gzip.NewReader(file)
n, _ := io.Copy(io.Discard, r)
fmt.Println(n)
```

```uscita
26
```

## Creare un archivio tar.gz {#go-tar-crea}
sintassi: tar.NewWriter(gzip) · tw.WriteHeader(&tar.Header{…}) · tw.AddFS(os.DirFS(cartella))
cosa: `AddFS` (Go 1.22) scrive nel TAR tutta una cartella con intestazioni e contenuti. In alternativa, per ogni file scrivi un `tar.Header` con nome, modo e misura, poi i byte.
cerca: go archive/tar tar.NewWriter WriteHeader AddFS os.DirFS gzip creare tar gz archivio tgz
concetto: archivio.tar-crea
livello: base
vedi: archivi.py-tar-crea, archivi.cs-tar-crea, archivi.java-tar-crea, archivi.rust-tar-crea

Chiudi nell’ordine inverso all’apertura: prima il `tar.Writer`, poi il `gzip.Writer`, poi il file.

```go
import (
	"archive/tar"
	"compress/gzip"
	"fmt"
	"os"
)

os.Mkdir("progetto", 0o755)
os.WriteFile("progetto/leggimi.txt", []byte("ciao"), 0o644)
file, _ := os.Create("progetto.tar.gz")
gz := gzip.NewWriter(file)
tw := tar.NewWriter(gz)
fmt.Println(tw.AddFS(os.DirFS("progetto")), tw.Close(), gz.Close(), file.Close())
```

```uscita
<nil> <nil> <nil> <nil>
```

## Elencare il contenuto di un tar.gz {#go-tar-elenca}
sintassi: tar.NewReader(gzip).Next() · intestazione.Name · intestazione.Size · intestazione.Typeflag
cosa: `Next()` passa alla voce successiva e restituisce `io.EOF` alla fine. L’intestazione ha nome, misura e tipo (`tar.TypeReg` per i file, `tar.TypeDir` per le cartelle).
cerca: go archive/tar tar.NewReader Next Header Name Size Typeflag TypeDir TypeReg elencare contenuto
concetto: archivio.tar-elenca
livello: medio
vedi: archivi.py-tar-elenca, archivi.cs-tar-elenca, archivi.java-tar-elenca, archivi.rust-tar-elenca

Il ciclo finisce con `io.EOF`: qualunque altro errore indica un archivio danneggiato e va gestito.

```go
import (
	"archive/tar"
	"compress/gzip"
	"fmt"
	"os"
)

file, _ := os.Open("archivio.tar.gz")
defer file.Close()
gz, _ := gzip.NewReader(file)
tr := tar.NewReader(gz)
for h, err := tr.Next(); err == nil; h, err = tr.Next() {
	fmt.Println(h.Name, h.Size, h.Typeflag == tar.TypeDir)
}
```

```uscita
dati/ 0 true
immagini/ 0 true
leggimi.txt 90 false
dati/rubrica.csv 623 false
dati/nota.txt 43 false
immagini/logo.png 3582 false
```

## Leggere un file di un tar.gz {#go-tar-leggi}
sintassi: tar.NewReader(gzip).Next() · io.Copy(destinazione, tr)
cosa: Scorri le voci con `Next` finché trovi il nome cercato, poi leggi il suo contenuto dal `tar.Reader` stesso. Per estrarre su disco controlla ogni nome con `filepath.IsLocal` o scrivi con `os.Root`.
cerca: go tar leggere file dentro tar gz senza estrarre Next io.Copy os.Root
concetto: archivio.tar-leggi
livello: medio
vedi: archivi.py-tar-leggi, archivi.py-tar-estrai, archivi.go-zip-estrai

`archive/tar` non controlla i nomi né i link simbolici: per estrarre su disco usa `os.OpenRoot(cartella)` e crea i file con `root.Create`, che non esce dalla cartella.

```go
import (
	"archive/tar"
	"compress/gzip"
	"io"
	"os"
)

file, _ := os.Open("archivio.tar.gz")
gz, _ := gzip.NewReader(file)
tr := tar.NewReader(gz)
for h, err := tr.Next(); err == nil; h, err = tr.Next() {
	if h.Name == "dati/nota.txt" {
		io.Copy(os.Stdout, tr)
	}
}
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
```

## Aggiungere un file a uno ZIP esistente {#go-zip-aggiungi}
sintassi: w.Copy(f) per ogni voce di r.File · w.Create(nome)
cosa: `archive/zip` non modifica uno ZIP sul posto: apri l’originale con `OpenReader`, copia ogni voce nel nuovo ZIP con `w.Copy(f)` (senza ricomprimerla) e poi aggiungi quelle nuove con `Create`.
cerca: go zip aggiungere file zip esistente Copy modificare sostituire riscrivere voce Writer.Copy
concetto: archivio.zip-aggiungi
livello: medio
vedi: archivi.py-zip-aggiungi, archivi.js-zip-aggiungi, archivi.cs-zip-aggiungi, archivi.java-zip-fs, archivi.rust-zip-aggiungi

Per togliere o sostituire una voce salta il suo `Copy` nel ciclo. `Writer.Copy` esiste da Go 1.17; scrivi sempre su un file diverso dall’originale.

```go
import (
	"archive/zip"
	"fmt"
	"os"
)
r, _ := zip.OpenReader("archivio.zip")
defer r.Close()
file, _ := os.Create("copia.zip")
w := zip.NewWriter(file)
for _, f := range r.File {
	w.Copy(f)
}
voce, _ := w.Create("dati/nuovo.txt")
voce.Write([]byte("aggiunto dopo"))
fmt.Println(w.Close(), len(r.File)+1)
```

```uscita
<nil> 7
```
