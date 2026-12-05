---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: Dichiarazioni con var e :=, costanti con iota, valori zero, conversioni esplicite, nil e puntatori.
---

## Dichiarare una variabile con var {#dichiara}
sintassi: var nome tipo = valore
cosa: `var` dichiara una variabile con il tipo scritto; senza valore parte dal valore zero del tipo. Vale anche fuori dalle funzioni.
cerca: var dichiarare variabile tipo esplicito assegnare inizializzare declared and not used inutilizzata
concetto: variabile.dichiara
livello: base
ex: pl:go/go-basi#2

Una variabile locale dichiarata e mai usata è un errore di compilazione.

```go
import "fmt"

var nome string = "Anna"
var eta int
eta = 34
fmt.Println(nome, eta)
```

```uscita
Anna 34
```

## Lasciare dedurre il tipo con := {#tipo-inferito}
sintassi: nome := valore
cosa: La dichiarazione breve crea la variabile e ne deduce il tipo dal valore. Si usa solo dentro le funzioni.
cerca: := dichiarazione breve inferenza tipo dedotto short declaration
concetto: variabile.tipo-inferito
livello: base

Un letterale intero dà `int`, uno decimale `float64`, un testo `string`. Per un altro tipo converti: `x := int64(5)`.

```go
import "fmt"

citta := "Roma"
conteggio := 8
media := 7.5
fmt.Printf("%s %d %.1f\n", citta, conteggio, media)
```

```uscita
Roma 8 7.5
```

## Dichiarare una costante {#costante}
sintassi: const nome = valore · const ( … )
cosa: Una costante non cambia più e si calcola in compilazione. Più costanti si raggruppano con `const ( … )`.
cerca: const costante immutabile valore fisso costanti non tipizzate
concetto: variabile.costante
livello: base

Le costanti numeriche senza tipo hanno precisione arbitraria e si adattano al tipo in cui le usi.

```go
import "fmt"

const iva = 0.22
const (
	nomeApp     = "Rubrica"
	maxContatti = 100
)
fmt.Println(nomeApp, maxContatti, iva)
```

```uscita
Rubrica 100 0.22
```

## Definire un elenco di valori con iota {#iota}
sintassi: const ( A Tipo = iota; B; C )
cosa: `iota` vale 0 nella prima costante del gruppo e cresce di uno a ogni riga: è il modo di fare un’enumerazione.
cerca: iota enum enumerazione costanti elenco valori fissi sequenza
concetto: variabile.enumerazione
livello: medio

Le righe senza espressione ripetono quella sopra. Salta un valore con `_`.

```go
import "fmt"

type Gruppo int

const (
	Famiglia Gruppo = iota
	Amici
	Lavoro
)

fmt.Println(Famiglia, Amici, Lavoro)
```

```uscita
0 1 2
```

## Conoscere il valore zero {#valore-zero}
sintassi: var x T
cosa: Ogni variabile non inizializzata riceve il valore zero del suo tipo: 0 per i numeri, `""` per i testi, `false`, `nil` per puntatori, slice e mappe.
cerca: zero value valore predefinito default non inizializzato nil falso vuoto
livello: base

In Go non esistono variabili con valore indefinito.

```go
import "fmt"

var n int
var testo string
var ok bool
var lista []string
fmt.Printf("%d %q %t %v\n", n, testo, ok, lista == nil)
```

```uscita
0 "" false true
```

## Conoscere il tipo di un valore {#tipo-di}
sintassi: fmt.Printf("%T", valore)
cosa: Il verbo `%T` stampa il tipo di un valore; utile per capire che tipo ha dedotto `:=`.
cerca: tipo typeof reflect type stampare tipo %T deduzione
concetto: variabile.tipo-di
livello: base
vedi: go.tipo-asserzione, go.switch-tipo

Per un confronto nel codice usa `reflect.TypeOf` o un type switch.

```go
import "fmt"

fmt.Printf("%T\n", 42)
fmt.Printf("%T\n", 3.14)
fmt.Printf("%T\n", "Anna")
fmt.Printf("%T\n", []int{1, 2})
```

```uscita
int
float64
string
[]int
```

## Convertire un numero in un altro tipo {#converti-tipo}
sintassi: Tipo(valore)
cosa: Go non converte da solo tra tipi diversi: scrivi la conversione. Da decimale a intero si perde la parte frazionaria.
cerca: conversione cast float64 int int64 tipo numerico troncamento
concetto: variabile.converti-tipo
livello: base

Con una variabile, `int8(n)` verso un tipo più piccolo tronca i bit senza avvisi; una costante fuori intervallo, come `int8(300)`, non compila.

```go
import "fmt"

n := 7
media := float64(n) / 2
parziale := int(media)
fmt.Println(media, parziale)
```

```uscita
3.5 3
```

## Convertire un testo in numero {#atoi}
sintassi: strconv.Atoi(testo) (int, error)
cosa: Legge un intero da una stringa. Se il testo non è un numero valido restituisce l’errore e 0.
cerca: strconv atoi parse int stringa in intero convertire errore
concetto: variabile.testo-in-numero
livello: base
vedi: go.itoa, go.propaga
ex: pl:go/go-funzioni-errori#2

Controlla sempre `err` prima di usare il numero.

```go
import (
	"fmt"
	"strconv"
)

n, err := strconv.Atoi("42")
fmt.Println(n, err)
_, err = strconv.Atoi("4x2")
fmt.Println(err)
```

```uscita
42 <nil>
strconv.Atoi: parsing "4x2": invalid syntax
```

## Convertire un numero in testo {#itoa}
sintassi: strconv.Itoa(numero)
cosa: Trasforma un intero nella sua scrittura decimale. `string(65)` invece dà il carattere con quel codice, non «65».
cerca: itoa intero in stringa numero in testo strconv formatint sprint
concetto: variabile.numero-in-testo
livello: base

Per un decimale usa `strconv.FormatFloat` oppure `fmt.Sprintf("%.2f", x)`.

```go
import (
	"fmt"
	"strconv"
)

testo := strconv.Itoa(2027)
fmt.Println(testo+"-05", len(testo))
```

```uscita
2027-05 4
```

## Rappresentare l’assenza di valore con nil {#nil}
sintassi: var p *T · p == nil
cosa: `nil` è il valore zero di puntatori, interfacce, slice, mappe, canali e funzioni. Un puntatore `nil` indica «nessun valore».
cerca: nil null assenza valore puntatore opzionale controllare nullo vuoto
concetto: variabile.nullo
livello: base

Leggere `*p` quando `p` è `nil` provoca un panic: controlla prima.

```go
import "fmt"

var email *string
fmt.Println(email == nil)
indirizzo := "anna@example.com"
email = &indirizzo
fmt.Println(*email)
```

```uscita
true
anna@example.com
```

## Usare un puntatore {#puntatori}
sintassi: &variabile · *puntatore
cosa: `&x` dà l’indirizzo di `x`, `*p` legge o scrive il valore puntato. Serve per far modificare una variabile a una funzione.
cerca: puntatore pointer indirizzo dereferenza & * passaggio per riferimento
livello: medio
ex: pl:go/go-concorrenza#1

Go passa tutto per valore, puntatori compresi (si copia l’indirizzo). Non c’è aritmetica sui puntatori.

```go
import "fmt"

func raddoppia(n *int) {
	*n *= 2
}

x := 5
raddoppia(&x)
fmt.Println(x)
```

```uscita
10
```
