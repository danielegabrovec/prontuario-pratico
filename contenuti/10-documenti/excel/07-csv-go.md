---
argomento: csv-go
titolo: CSV in Go (encoding/csv)
intro: Il pacchetto encoding/csv della libreria standard legge e scrive CSV. Non conosce intestazioni né tipi: restituisce liste di stringhe. Gli esempi sono frammenti senza `main`.
---

## Leggere tutto un CSV {#go-csv-leggi}
sintassi: csv.NewReader(file).ReadAll() → [][]string
cosa: `ReadAll` legge tutte le righe come lista di liste di stringhe, intestazione compresa, senza convertire nulla. Controlla sempre l’errore di `ReadAll`: segnala le righe malformate.
cerca: encoding/csv NewReader ReadAll leggere csv righe slice stringhe os.Open intestazione
concetto: foglio.csv-leggi
livello: base
vedi: go.ricetta-csv

`ReadAll` carica tutto in memoria: per file grandi usa `Read` in un ciclo.

```go
import (
	"encoding/csv"
	"fmt"
	"os"
)

file, _ := os.Open("rubrica.csv")
defer file.Close()
righe, err := csv.NewReader(file).ReadAll()
if err != nil {
	panic(err)
}
fmt.Println(len(righe), righe[0][1], righe[1][1])
```

```uscita
9 nome Anna
```

## Leggere un CSV una riga alla volta {#go-csv-leggi-riga}
sintassi: lettore.Read() → ([]string, error) · io.EOF
cosa: `Read` restituisce una riga alla volta e `io.EOF` quando il file è finito. Il ciclo non tiene in memoria più di una riga.
cerca: encoding/csv Read io.EOF ciclo for riga per riga file grande streaming lettore
concetto: foglio.csv-flusso
livello: medio

```go
import (
	"encoding/csv"
	"fmt"
	"io"
	"strings"
)

lettore := csv.NewReader(strings.NewReader("Anna,Roma\nMarco,Milano\nGiulia,Torino\n"))
for {
	riga, err := lettore.Read()
	if err == io.EOF {
		break
	}
	fmt.Println(riga[0], "abita a", riga[1])
}
```

```uscita
Anna abita a Roma
Marco abita a Milano
Giulia abita a Torino
```

## Leggere le righe come mappe {#go-csv-mappe}
sintassi: map[string]string{intestazione[i]: riga[i]}
cosa: Il pacchetto non ha un `DictReader`: costruisci tu una mappa per riga, abbinando l’intestazione ai valori. Se le colonne sono poche e fisse, una struct è più chiara.
cerca: encoding/csv mappa map string intestazione DictReader record nomi colonne dizionario
concetto: foglio.csv-leggi-record
livello: medio

```go
import (
	"encoding/csv"
	"fmt"
	"strings"
)
righe, _ := csv.NewReader(strings.NewReader("nome,citta\nAnna,Roma\nMarco,Milano\n")).ReadAll()
var contatti []map[string]string
for _, riga := range righe[1:] {
	m := map[string]string{}
	for i, valore := range riga {
		m[righe[0][i]] = valore
	}
	contatti = append(contatti, m)
}
fmt.Println(len(contatti), contatti[1]["nome"], contatti[1]["citta"])
```

```uscita
2 Marco Milano
```

## Convertire i campi in numeri e date {#go-csv-tipi}
sintassi: strconv.Atoi(campo) · strconv.ParseFloat(campo, 64) · time.Parse(formato, campo)
cosa: Le conversioni si fanno a mano con `strconv` (`Atoi` per gli interi, `ParseFloat` per i decimali) e con `time.Parse` per le date. Ognuna restituisce un errore da controllare.
cerca: csv strconv Atoi ParseFloat time.Parse conversione tipi campo numero data booleano
concetto: foglio.csv-tipi
livello: medio

```go
import (
	"encoding/csv"
	"fmt"
	"strconv"
	"strings"
	"time"
)

righe, _ := csv.NewReader(strings.NewReader("1,Anna,1990-05-12\n")).ReadAll()
id, _ := strconv.Atoi(righe[0][0])
nato, err := time.Parse("2006-01-02", righe[0][2])
fmt.Println(id+1, nato.Year(), err)
```

```uscita
2 1990 <nil>
```

## Accettare righe con un numero di campi diverso {#go-csv-campi-variabili}
sintassi: lettore.FieldsPerRecord = -1
cosa: Per impostazione predefinita ogni riga deve avere tanti campi quanti la prima, altrimenti `Read` restituisce `ErrFieldCount`. Con `FieldsPerRecord = -1` il controllo è disattivato.
cerca: encoding/csv FieldsPerRecord ErrFieldCount wrong number of fields righe lunghezza diversa errore
concetto: foglio.csv-campi-variabili
livello: medio
vedi: excel.go-csv-opzioni

```go
import (
	"encoding/csv"
	"fmt"
	"strings"
)

testo := "a,b,c\n1,2\n1,2,3,4\n"
lettore := csv.NewReader(strings.NewReader(testo))
lettore.FieldsPerRecord = -1
righe, err := lettore.ReadAll()
fmt.Println(len(righe), err)
```

```uscita
3 <nil>
```

## Regolare virgolette, commenti e spazi {#go-csv-opzioni}
sintassi: lettore.LazyQuotes · lettore.TrimLeadingSpace · lettore.Comment · lettore.Comma
cosa: `LazyQuotes` tollera le virgolette storte, `TrimLeadingSpace` toglie gli spazi dopo il separatore, `Comment` ignora le righe che iniziano con quel carattere. `Comma` cambia il separatore.
cerca: encoding/csv LazyQuotes TrimLeadingSpace Comment Comma opzioni Reader virgolette storte commenti
livello: avanzato

```go
import (
	"encoding/csv"
	"fmt"
	"strings"
)

testo := "# elenco\nnome; citta\nAnna; Roma\n"
lettore := csv.NewReader(strings.NewReader(testo))
lettore.Comma = ';'
lettore.Comment = '#'
lettore.TrimLeadingSpace = true
righe, _ := lettore.ReadAll()
fmt.Println(righe)
```

```uscita
[[nome citta] [Anna Roma]]
```

## Leggere un CSV di Excel italiano {#go-csv-excel-leggi}
sintassi: bytes.TrimPrefix(dati, bom) · lettore.Comma = ';'
cosa: `encoding/csv` non toglie il BOM: resterebbe come carattere invisibile davanti al primo nome di colonna. Toglilo con `TrimPrefix` prima di leggere e imposta `Comma = ';'`.
cerca: encoding/csv bom TrimPrefix excel italiano punto virgola Comma utf-8 primo campo
concetto: foglio.csv-excel-leggi
livello: base
vedi: excel.trappole-bom

```go
import (
	"bytes"
	"encoding/csv"
	"fmt"
	"os"
)

dati, _ := os.ReadFile("rubrica-excel.csv")
dati = bytes.TrimPrefix(dati, []byte{0xEF, 0xBB, 0xBF})
lettore := csv.NewReader(bytes.NewReader(dati))
lettore.Comma = ';'
righe, _ := lettore.ReadAll()
fmt.Println(len(righe), righe[0][0], righe[1][8])
```

```uscita
9 id 12/05/1990
```

## Scrivere un CSV {#go-csv-scrivi}
sintassi: csv.NewWriter(destinazione) · scrittore.Write([]string{…}) · scrittore.Flush()
cosa: `Write` scrive una riga mettendo le virgolette dove servono; `WriteAll` ne scrive molte e chiama `Flush`. Il `Writer` è bufferizzato: senza `Flush` non esce niente.
cerca: encoding/csv NewWriter Write WriteAll Flush scrivere csv righe stdout buffer virgolette
concetto: foglio.csv-scrivi
livello: base
vedi: go.ricetta-csv

```go
import (
	"encoding/csv"
	"os"
)

scrittore := csv.NewWriter(os.Stdout)
scrittore.Write([]string{"nome", "nota"})
scrittore.Write([]string{"Anna", "dice \"ciao\", poi esce"})
scrittore.Flush()
```

```uscita
nome,nota
Anna,"dice ""ciao"", poi esce"
```

## Scrivere un CSV per Excel italiano {#go-csv-excel-scrivi}
sintassi: file.Write([]byte{0xEF, 0xBB, 0xBF}) · scrittore.Comma = ';' · scrittore.UseCRLF = true
cosa: Scrivi per primi i tre byte del BOM, poi usa un `Writer` con `Comma = ';'`. `UseCRLF` chiude le righe con `\r\n`, come fa Excel.
cerca: encoding/csv bom excel italiano scrivere Comma UseCRLF punto virgola file Create
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.trappole-bom

```go
import (
	"encoding/csv"
	"fmt"
	"os"
)

file, _ := os.Create("prezzi.csv")
file.Write([]byte{0xEF, 0xBB, 0xBF})
scrittore := csv.NewWriter(file)
scrittore.Comma = ';'
scrittore.UseCRLF = true
scrittore.WriteAll([][]string{{"nome", "prezzo"}, {"Caffè", "1,20"}})
file.Close()
dati, _ := os.ReadFile("prezzi.csv")
fmt.Printf("% x %d\n", dati[:3], len(dati))
```

```uscita
ef bb bf 29
```
