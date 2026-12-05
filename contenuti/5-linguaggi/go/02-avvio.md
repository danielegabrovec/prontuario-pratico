---
argomento: avvio
titolo: Avvio e struttura del programma
intro: Un programma Go parte da `main` nel pacchetto `main`; qui trovi come stampare, leggere argomenti e input, uscire, eseguire e compilare.
---

## Stampare un messaggio {#ciao-mondo}
sintassi: fmt.Println(valori…) · fmt.Printf(formato, valori…)
cosa: `Println` stampa i valori separati da spazio e va a capo; `Printf` usa un formato con segnaposto come `%d` e `%s`.
cerca: hello world print stampa console output fmt printf println
concetto: avvio.ciao-mondo
livello: base
ex: pl:go/go-basi#1

`Printf` non va a capo da solo: aggiungi `\n` alla fine del formato.

```go
package main

import "fmt"

func main() {
	fmt.Println("Ciao, mondo")
	fmt.Printf("Hai %d contatti\n", 8)
}
```

```uscita
Ciao, mondo
Hai 8 contatti
```

## Scrivere il punto d’ingresso {#punto-ingresso}
sintassi: package main · import (…) · func main() { … }
cosa: Un programma eseguibile è un pacchetto `main` con una funzione `main` senza parametri né risultato; i pacchetti usati si elencano in `import`.
cerca: package main import func main struttura programma eseguibile imported and not used
concetto: avvio.punto-ingresso
livello: base
ex: pl:go/go-basi#1

Un import non usato è un errore di compilazione, come una variabile locale non usata.

```go
package main

import (
	"fmt"
	"strings"
)

func saluta(nome string) string {
	return "Ciao, " + strings.ToUpper(nome)
}

func main() {
	fmt.Println(saluta("Anna"))
}
```

```uscita
Ciao, ANNA
```

## Leggere gli argomenti del programma {#argomenti}
sintassi: os.Args
cosa: `os.Args` è una slice di stringhe: il primo elemento è il nome del programma, gli altri sono gli argomenti passati da riga di comando.
cerca: os.Args argomenti riga di comando argv parametri programma
concetto: avvio.argomenti
livello: base

Con `go run main.go uno due` gli argomenti sono `uno` e `due`.

```go
import (
	"fmt"
	"os"
)

args := os.Args[1:]
fmt.Println(len(args), "argomenti")
for _, a := range args {
	fmt.Println(a)
}
```

```uscita
0 argomenti
```

## Leggere le opzioni con il pacchetto flag {#flag}
sintassi: flag.String(nome, predefinito, aiuto) · flag.Parse()
cosa: Dichiara le opzioni come `-nome Anna`, con valore predefinito e testo d’aiuto; `flag.Parse()` le legge da `os.Args`.
cerca: flag opzioni cli parametri nome valore predefinito parse help argomenti
livello: medio

Le funzioni di `flag` restituiscono puntatori: leggi il valore con `*nome`. Chiama `flag.Parse()` prima di usarlo.

```go
import (
	"flag"
	"fmt"
)

nome := flag.String("nome", "mondo", "chi salutare")
flag.Parse()
fmt.Println("Ciao,", *nome)
```

```uscita
Ciao, mondo
```

## Leggere una riga dalla tastiera {#leggi-input}
sintassi: bufio.NewScanner(os.Stdin) · scanner.Scan() · scanner.Text()
cosa: `Scan` legge la riga successiva dall’input standard e restituisce `false` alla fine; `Text` ne restituisce il contenuto senza il fine riga.
cerca: input tastiera stdin scanner readline scanf leggere riga utente
concetto: avvio.leggi-input
livello: base
prova: compila

Per leggere tutte le righe usa `for scanner.Scan() { … }`.

```go
import (
	"bufio"
	"fmt"
	"os"
)

scanner := bufio.NewScanner(os.Stdin)
fmt.Print("Nome: ")
if scanner.Scan() {
	fmt.Println("Ciao,", scanner.Text())
}
```

## Stampare sull’errore standard {#stampa-errore}
sintassi: fmt.Fprintln(os.Stderr, valori…)
cosa: Scrive sul canale degli errori, separato dall’output normale: si può reindirizzare a parte.
cerca: stderr errore standard messaggi diagnostica fprintln fprintf os.Stderr
concetto: avvio.stampa-errore
livello: base

L’uscita qui sotto mostra solo lo standard output: il messaggio su `os.Stderr` non vi compare.

```go
import (
	"fmt"
	"os"
)

fmt.Println("risultato")
fmt.Fprintln(os.Stderr, "attenzione: file mancante")
```

```uscita
risultato
```

## Scrivere un commento {#commento}
sintassi: // riga · /* blocco */
cosa: `//` commenta fino a fine riga, `/* … */` commenta un blocco anche su più righe. L’uso normale è `//`.
cerca: commento commenti note codice disattivare slash asterisco
concetto: avvio.commento
livello: base

I commenti a blocco non si annidano: un `*/` interno chiude tutto.

```go
import "fmt"

// Commento su una riga
fmt.Println("uno") // commento a fine riga
/* Commento
   su più righe */
fmt.Println("due")
```

```uscita
uno
due
```

## Documentare una funzione {#doc-commento}
sintassi: // NomeFunzione fa… (subito sopra la dichiarazione)
cosa: Un commento attaccato a una dichiarazione, che inizia con il suo nome, diventa documentazione: lo mostrano `go doc` e il sito pkg.go.dev.
cerca: documentazione godoc go doc commento doc funzione esportata pkg.go.dev
concetto: avvio.doc-commento
livello: medio

Nessuna riga vuota tra il commento e la dichiarazione. Il comando `go doc NomeFunzione` stampa il testo.

```go
package main

import "fmt"

// Quadrato restituisce n moltiplicato per sé stesso.
func Quadrato(n int) int {
	return n * n
}

func main() {
	fmt.Println(Quadrato(7))
}
```

```uscita
49
```

## Terminare con un codice di uscita {#esci}
sintassi: os.Exit(codice)
cosa: Chiude subito il programma con il codice indicato: 0 significa successo, un valore diverso da zero segnala un errore.
cerca: exit codice uscita terminare programma os.Exit errore status shell
concetto: processo.esci
livello: base
atteso: errore

`os.Exit` non esegue le chiamate `defer`: fai la pulizia prima di chiamarlo.

```go
import (
	"fmt"
	"os"
)

fmt.Println("file non trovato")
os.Exit(2)
```

```uscita
file non trovato
```

## Eseguire un programma {#go-run}
sintassi: go run file.go · go run .
cosa: Compila ed esegue il programma in un solo passo, senza lasciare un eseguibile. `go run .` esegue il pacchetto `main` della cartella.
cerca: go run eseguire lanciare compilare al volo avviare programma terminale
concetto: build.esegui
livello: base
vedi: go.go-build
prova: fermo

Gli argomenti per il programma vanno dopo il nome: `go run . -nome Anna`.

```bash
go run main.go
go run . -nome Anna
```

## Compilare un eseguibile {#go-build}
sintassi: go build -o nome ./cartella
cosa: Produce un file eseguibile nativo, da avviare senza Go installato. Senza `-o` il nome viene dal modulo.
cerca: go build compilare eseguibile binario exe output release distribuire
concetto: build.compila
livello: base
prova: fermo

Per ridurre la dimensione aggiungi `-ldflags="-s -w"`.

```bash
go build -o rubrica .
./rubrica
```
