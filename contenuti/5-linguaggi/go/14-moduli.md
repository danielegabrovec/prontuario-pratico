---
argomento: moduli
titolo: Moduli e pacchetti
intro: Un modulo è un progetto con un file go.mod; ogni cartella al suo interno è un pacchetto. La visibilità dei nomi dipende dalla prima lettera.
---

## Creare un modulo {#mod-init}
sintassi: go mod init percorso/del/modulo
cosa: Crea il file `go.mod` nella cartella corrente: da quel momento la cartella è la radice di un modulo, con il nome che hai scelto.
cerca: go mod init go.mod creare progetto modulo nuovo inizializzare nome modulo
concetto: build.crea-progetto
livello: base
prova: fermo
ex: pl:go/go-strumenti#1

Il nome è di solito il percorso del repository, come `github.com/utente/rubrica`; per un progetto locale va bene `esempio/rubrica`.

```bash
mkdir rubrica
cd rubrica
go mod init esempio/rubrica
```

## Dividere il codice in pacchetti {#pacchetto}
sintassi: package nome · import "modulo/cartella"
cosa: Ogni cartella è un pacchetto, con il nome dichiarato in `package`. Per usarlo importi il percorso del modulo seguito dalla cartella.
cerca: package pacchetto cartella import interno organizzare codice struttura progetto
concetto: modulo.pacchetto
livello: base
prova: fermo

Una cartella contiene un solo pacchetto (più i suoi test). Il pacchetto eseguibile si chiama sempre `main`.

```go
// contatti/contatti.go
package contatti

import "fmt"

func Saluta(nome string) { fmt.Println("Ciao,", nome) }

// main.go
package main

import "esempio/rubrica/contatti"

func main() { contatti.Saluta("Anna") }
```

## Rendere visibile un nome agli altri pacchetti {#esporta}
sintassi: NomeEsportato · nomeInterno
cosa: Un nome che inizia con la maiuscola è esportato e usabile dagli altri pacchetti; con la minuscola resta privato al suo pacchetto. Vale per funzioni, tipi, campi e costanti.
cerca: esportare visibilità maiuscola minuscola privato pubblico export public private campi
concetto: modulo.esporta
livello: base
prova: fermo

Non esistono `public` e `private`: la prima lettera decide tutto.

```go
package contatti

type Contatto struct {
	// Nome comincia con la maiuscola: visibile dagli altri pacchetti.
	Nome string
	// email comincia con la minuscola: visibile solo in questo pacchetto.
	email string
}

func (c Contatto) Email() string { return c.email }
```

## Importare un pacchetto {#importa}
sintassi: import ( "percorso" )
cosa: Elenca i pacchetti in un blocco `import`. Quelli della libreria standard hanno percorsi come `strings` o `math/rand/v2`; si usano con il nome dell’ultimo elemento.
cerca: import importare pacchetto libreria standard percorso usare modulo include
concetto: modulo.importa
livello: base

Il nome usato nel codice è l’ultimo elemento del percorso: `math/rand/v2` si usa come `rand`.

```go
import (
	"fmt"
	"math/rand/v2"
	"strings"
)

fmt.Println(strings.Repeat("ab", 2), rand.IntN(1))
```

```uscita
abab 0
```

## Importare un pacchetto con un altro nome {#importa-alias}
sintassi: import alias "percorso"
cosa: Un nome davanti al percorso rinomina il pacchetto nel file. Serve quando due pacchetti hanno lo stesso nome. Con `_` importi solo per gli effetti collaterali, come un driver.
cerca: alias import rinominare pacchetto as conflitto nomi blank import underscore
concetto: modulo.alias
livello: medio

L’import con `_` si usa per registrare i driver di `database/sql`.

```go
import (
	"fmt"
	str "strings"
)

fmt.Println(str.ToUpper("anna"))
```

```uscita
ANNA
```

## Aggiungere una dipendenza {#go-get}
sintassi: go get percorso@versione · go mod tidy
cosa: `go get` scarica un modulo esterno e lo registra in `go.mod`. `go mod tidy` aggiunge i moduli che il codice importa e toglie quelli inutili.
cerca: go get dipendenza scaricare modulo esterno go.sum tidy versione aggiornare
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
ex: pl:go/go-strumenti#1

I checksum finiscono in `go.sum`: tieni nel repository sia `go.mod` sia `go.sum`.

```bash
go get golang.org/x/sync@latest
go mod tidy
```
