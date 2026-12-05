---
argomento: funzioni
titolo: Funzioni
intro: Funzioni con più risultati, numero variabile di parametri, funzioni anonime e chiusure. I tipi si scrivono dopo il nome.
---

## Definire una funzione {#definisci}
sintassi: func nome(parametro tipo) tipoRisultato { return … }
cosa: Dichiara una funzione con parametri tipizzati e un tipo di risultato. Parametri consecutivi dello stesso tipo si raggruppano: `a, b float64`.
cerca: func funzione definire dichiarare parametri return risultato tipo
concetto: funzione.definisci
livello: base
ex: pl:go/go-funzioni-errori#1

Il tipo del risultato va dopo la lista dei parametri; senza risultato non si scrive niente.

```go
package main

import "fmt"

func area(base, altezza float64) float64 {
	return base * altezza / 2
}

func main() {
	fmt.Println(area(6, 4))
}
```

```uscita
12
```

## Restituire più valori {#restituisci-piu}
sintassi: func f() (tipo1, tipo2) { return a, b }
cosa: Una funzione può restituire più valori. Chi chiama li riceve con un’assegnazione multipla e può scartarne uno con `_`.
cerca: più valori ritorno multiplo tupla restituire due risultati multiple return
concetto: funzione.restituisci-piu
livello: base

Il secondo valore è spesso un `error`: vedi la voce sulla gestione degli errori.

```go
package main

import "fmt"

func dividi(a, b int) (int, int) {
	return a / b, a % b
}

func main() {
	quoziente, resto := dividi(17, 5)
	fmt.Println(quoziente, resto)
}
```

```uscita
3 2
```

## Accettare un numero variabile di argomenti {#variadica}
sintassi: func f(valori ...tipo) · f(slice...)
cosa: Con `...` davanti al tipo la funzione riceve gli argomenti come slice. Per passare una slice già pronta aggiungi `...` dopo il nome.
cerca: variadica variadic argomenti variabili args spread slice tre punti
concetto: funzione.parametri-variabili
livello: medio

Il parametro variadico deve essere l’ultimo della lista.

```go
package main

import "fmt"

func somma(numeri ...int) int {
	totale := 0
	for _, n := range numeri {
		totale += n
	}
	return totale
}

func main() {
	fmt.Println(somma(1, 2, 3), somma([]int{4, 5}...))
}
```

```uscita
6 9
```

## Usare un valore predefinito per un parametro {#predefinito}
sintassi: cmp.Or(valore, predefinito)
cosa: Go non ha parametri con valore predefinito. `cmp.Or` restituisce il primo argomento diverso dal valore zero: comodo per un testo o un numero non indicato.
cerca: default predefinito parametro opzionale cmp.Or valore di riserva argomento
concetto: funzione.parametri-predefiniti
livello: medio
da: Go 1.22

Con molte opzioni è più chiaro passare una struct di impostazioni, con i campi non indicati a zero.

```go
import (
	"cmp"
	"fmt"
)

func saluta(nome string) string {
	return "Ciao, " + cmp.Or(nome, "ospite")
}

fmt.Println(saluta("Anna"), saluta(""))
```

```uscita
Ciao, Anna Ciao, ospite
```

## Scrivere una funzione anonima {#anonima}
sintassi: func(parametri) tipo { … }
cosa: Una funzione senza nome si può assegnare a una variabile o chiamare subito, aggiungendo le parentesi dopo la graffa.
cerca: anonima lambda closure funzione letterale inline arrow function immediata
concetto: funzione.anonima
livello: base

```go
import "fmt"

quadrato := func(n int) int { return n * n }
fmt.Println(quadrato(6))
func() {
	fmt.Println("subito")
}()
```

```uscita
36
subito
```

## Far ricordare le variabili a una funzione {#chiusura}
sintassi: func contatore() func() int { n := 0; return func() int { … } }
cosa: Una funzione anonima ricorda le variabili dell’ambiente in cui è nata, anche dopo che la funzione esterna è terminata: è una chiusura.
cerca: closure chiusura contatore stato funzione interna variabile catturata
concetto: funzione.chiusura
livello: medio

Ogni chiamata a `contatore()` crea una variabile `n` nuova, separata dalle altre.

```go
import "fmt"

func contatore() func() int {
	n := 0
	return func() int {
		n++
		return n
	}
}

prossimo := contatore()
fmt.Println(prossimo(), prossimo(), prossimo())
```

```uscita
1 2 3
```

## Passare una funzione come parametro {#passa-funzione}
sintassi: func applica(f func(int) int)
cosa: Le funzioni sono valori: il tipo di un parametro può essere un tipo funzione, e si passa una funzione già definita o una anonima.
cerca: callback funzione come parametro higher order passare funzione map tipo funzione
concetto: funzione.passa-funzione
livello: medio

```go
import "fmt"

func applica(numeri []int, f func(int) int) []int {
	risultato := make([]int, 0, len(numeri))
	for _, n := range numeri {
		risultato = append(risultato, f(n))
	}
	return risultato
}

fmt.Println(applica([]int{1, 2, 3}, func(n int) int { return n * 10 }))
```

```uscita
[10 20 30]
```

## Scrivere una funzione ricorsiva {#ricorsione}
sintassi: func f(n int) int { … f(n-1) … }
cosa: Una funzione può chiamare sé stessa. Servono un caso base che termina la ricorsione e una chiamata con un problema più piccolo.
cerca: ricorsione ricorsiva fattoriale recursion caso base chiamata se stessa
concetto: funzione.ricorsione
livello: base

Go non ottimizza la ricorsione in coda: una ricorsione molto profonda consuma stack.

```go
package main

import "fmt"

func fattoriale(n int) int {
	if n <= 1 {
		return 1
	}
	return n * fattoriale(n-1)
}

func main() {
	fmt.Println(fattoriale(5))
}
```

```uscita
120
```
