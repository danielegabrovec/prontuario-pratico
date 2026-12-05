---
argomento: file
titolo: File e cartelle
intro: I pacchetti os, bufio e path/filepath per leggere e scrivere file, verificarne l’esistenza, elencare e visitare le cartelle.
---

## Leggere un file intero {#file-leggi-tutto}
sintassi: os.ReadFile(percorso) ([]byte, error)
cosa: Legge tutto il contenuto in una slice di byte; con `string(dati)` ottieni il testo. Se il file manca o non è leggibile restituisce un errore.
cerca: readfile leggere file intero contenuto byte os testo ioutil
concetto: file.leggi-tutto
livello: base
vedi: go.file-leggi-righe, go.file-scrivi
ex: pl:go/go-funzioni-errori#4

I percorsi relativi partono dalla cartella da cui lanci il programma. Per file molto grandi leggi a blocchi o per righe.

```go
import (
	"fmt"
	"os"
)

os.WriteFile("nota.txt", []byte("Chiamare Anna"), 0o644)
dati, err := os.ReadFile("nota.txt")
if err != nil {
	fmt.Println(err)
	return
}
fmt.Println(string(dati))
```

```uscita
Chiamare Anna
```

## Scrivere un file {#file-scrivi}
sintassi: os.WriteFile(percorso, dati, permessi)
cosa: Crea il file, o lo sovrascrive se esiste, con i byte indicati. I permessi `0o644` significano lettura e scrittura al proprietario, solo lettura agli altri.
cerca: writefile scrivere file salvare sovrascrivere permessi 0644 os creare
concetto: file.scrivi
livello: base
ex: pl:go/go-ref-tipi-json-file#7

Il risultato è un `error`: controllalo. Su Windows i permessi hanno un significato limitato.

```go
import (
	"fmt"
	"os"
)

err := os.WriteFile("rubrica.txt", []byte("Anna\nMarco\n"), 0o644)
fmt.Println(err)
dati, _ := os.ReadFile("rubrica.txt")
fmt.Print(string(dati))
```

```uscita
<nil>
Anna
Marco
```

## Leggere un file riga per riga {#file-leggi-righe}
sintassi: bufio.NewScanner(file) · scanner.Scan() · scanner.Text()
cosa: Lo `Scanner` legge una riga alla volta senza caricare tutto il file in memoria. `Scan` restituisce `false` alla fine o in caso di errore.
cerca: scanner righe riga per riga bufio leggere file grande linee readline
concetto: file.leggi-righe
livello: base

Una riga più lunga di 64 KB fa fermare lo `Scanner`: allarga il limite con `scanner.Buffer`. Dopo il ciclo controlla `scanner.Err()`.

```bash prepara
printf 'Anna\nMarco\nGiulia\n' > rubrica.txt
```

```go
import (
	"bufio"
	"fmt"
	"os"
)

f, err := os.Open("rubrica.txt")
if err != nil {
	return
}
defer f.Close()
scanner := bufio.NewScanner(f)
for scanner.Scan() {
	fmt.Println(scanner.Text())
}
```

```uscita
Anna
Marco
Giulia
```

## Aggiungere in fondo a un file {#file-aggiungi}
sintassi: os.OpenFile(percorso, os.O_APPEND|os.O_CREATE|os.O_WRONLY, permessi)
cosa: `OpenFile` con i flag di append apre il file senza cancellarlo e scrive in fondo. `defer f.Close()` lo chiude a fine funzione.
cerca: append aggiungere in fondo openfile O_APPEND log scrivere coda file
concetto: file.aggiungi
livello: medio

I flag si combinano con `|`. Senza `os.O_CREATE` il file deve già esistere.

```go
import (
	"fmt"
	"os"
)

f, err := os.OpenFile("log.txt", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)
if err != nil {
	return
}
defer f.Close()
fmt.Fprintln(f, "prima riga")
fmt.Fprintln(f, "seconda riga")
dati, _ := os.ReadFile("log.txt")
fmt.Print(string(dati))
```

```uscita
prima riga
seconda riga
```

## Verificare se un file esiste {#file-esiste}
sintassi: _, err := os.Stat(percorso) · errors.Is(err, os.ErrNotExist)
cosa: `os.Stat` restituisce un errore se il file manca. `errors.Is(err, os.ErrNotExist)` distingue «non esiste» dagli altri errori, come i permessi.
cerca: esiste exists stat file mancante ErrNotExist verificare presenza controllare
concetto: file.esiste
livello: base

Per eliminare un file si usa `os.Remove(percorso)`; `os.RemoveAll` elimina anche una cartella con tutto il contenuto.

```go
import (
	"errors"
	"fmt"
	"os"
)

_, err := os.Stat("manca.txt")
fmt.Println(errors.Is(err, os.ErrNotExist))
_, err = os.Stat(".")
fmt.Println(err == nil)
```

```uscita
true
true
```

## Creare cartelle annidate {#cartella-crea}
sintassi: os.MkdirAll(percorso, permessi)
cosa: Crea la cartella e tutte quelle intermedie mancanti. Se esiste già non dà errore. `os.Mkdir` crea invece una sola cartella e fallisce se manca il padre.
cerca: mkdir mkdirall creare cartella directory annidate intermedie percorso
concetto: cartella.crea-annidata
livello: base

```go
import (
	"fmt"
	"os"
)

err := os.MkdirAll("dati/2027/giugno", 0o755)
fmt.Println(err)
info, _ := os.Stat("dati/2027/giugno")
fmt.Println(info.IsDir())
```

```uscita
<nil>
true
```

## Elencare il contenuto di una cartella {#cartella-elenca}
sintassi: os.ReadDir(percorso) ([]os.DirEntry, error)
cosa: Restituisce le voci della cartella ordinate per nome, senza entrare nelle sottocartelle. Ogni voce ha `Name()` e `IsDir()`.
cerca: readdir elencare cartella directory file ls contenuto dir listing
concetto: cartella.elenca
livello: base

Se ti servono dimensione o data di modifica chiama `voce.Info()`.

```bash prepara
mkdir docs
echo a > docs/uno.txt
echo b > docs/due.txt
mkdir docs/archivio
```

```go
import (
	"fmt"
	"os"
)

voci, err := os.ReadDir("docs")
if err != nil {
	return
}
for _, v := range voci {
	fmt.Println(v.Name(), v.IsDir())
}
```

```uscita
archivio true
due.txt false
uno.txt false
```

## Visitare anche le sottocartelle {#cartella-visita}
sintassi: filepath.WalkDir(radice, func(percorso string, voce fs.DirEntry, err error) error)
cosa: Percorre l’intero albero a partire dalla radice e chiama la funzione per ogni file e cartella, in ordine alfabetico.
cerca: walkdir walk ricorsivo sottocartelle albero visitare tutti i file filepath
concetto: cartella.visita
livello: medio

Restituisci `filepath.SkipDir` per saltare una cartella, un altro errore per fermare la visita.

```bash prepara
mkdir -p docs/archivio
echo a > docs/uno.txt
echo b > docs/archivio/due.txt
```

```go
import (
	"fmt"
	"io/fs"
	"path/filepath"
)

filepath.WalkDir("docs", func(percorso string, v fs.DirEntry, err error) error {
	if !v.IsDir() {
		fmt.Println(filepath.ToSlash(percorso))
	}
	return err
})
```

```uscita
docs/archivio/due.txt
docs/uno.txt
```

## Unire e scomporre i percorsi {#percorso-unisci}
sintassi: filepath.Join(parti…) · filepath.Base(p) · filepath.Ext(p) · filepath.Dir(p)
cosa: `Join` unisce le parti con il separatore del sistema operativo. `Base`, `Ext` e `Dir` estraggono nome, estensione e cartella.
cerca: filepath join percorso path unire separatore basename estensione dirname
concetto: percorso.unisci
livello: base

Non costruire percorsi con `+ "/" +`. Per i percorsi dentro un URL usa il pacchetto `path`, non `filepath`.

```go
import (
	"fmt"
	"path/filepath"
)

p := filepath.Join("dati", "2027", "rubrica.csv")
fmt.Println(filepath.ToSlash(p))
fmt.Println(filepath.Base(p), filepath.Ext(p), filepath.ToSlash(filepath.Dir(p)))
```

```uscita
dati/2027/rubrica.csv
rubrica.csv .csv dati/2027
```
