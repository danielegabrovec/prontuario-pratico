---
argomento: condizioni
titolo: Condizioni
intro: if, if con istruzione iniziale, switch e type switch. La condizione non ha parentesi e la graffa di apertura sta sulla stessa riga.
---

## Eseguire codice in base a una condizione {#se-altrimenti}
sintassi: if condizione { … } else { … }
cosa: Esegue il primo blocco se la condizione è vera, altrimenti il blocco `else`. La condizione deve essere un `bool`: non si usano numeri o testi al suo posto.
cerca: if else condizione ramo booleano se altrimenti decisione
concetto: condizione.se-altrimenti
livello: base
ex: pl:go/go-basi#3

Niente parentesi attorno alla condizione e `else` va sulla stessa riga della graffa che chiude.

```go
import "fmt"

eta := 17
if eta >= 18 {
	fmt.Println("maggiorenne")
} else {
	fmt.Println("minorenne")
}
```

```uscita
minorenne
```

## Scegliere tra più condizioni {#catena}
sintassi: if a { … } else if b { … } else { … }
cosa: Le condizioni si valutano in ordine e parte il primo blocco che risulta vero; l’`else` finale gestisce tutti gli altri casi.
cerca: else if catena più condizioni scaglioni fasce voto ramificazione
concetto: condizione.catena
livello: base

Con molti rami uguali, uno `switch` senza espressione è più leggibile.

```go
import "fmt"

voto := 27
if voto >= 30 {
	fmt.Println("ottimo")
} else if voto >= 24 {
	fmt.Println("buono")
} else {
	fmt.Println("sufficiente")
}
```

```uscita
buono
```

## Dichiarare una variabile dentro l’if {#se-init}
sintassi: if x, err := f(); err == nil { … }
cosa: Prima della condizione si può scrivere un’istruzione: la variabile dichiarata vive solo nell’`if` e nei suoi rami `else`. È l’idioma per controllare un errore.
cerca: if init istruzione iniziale scope variabile err controllo errore breve
livello: medio

Fuori dall’`if` la variabile non esiste più: se ti serve dopo, dichiarala prima.

```go
import (
	"fmt"
	"strconv"
)

if n, err := strconv.Atoi("12"); err == nil {
	fmt.Println("numero", n)
} else {
	fmt.Println("errore:", err)
}
```

```uscita
numero 12
```

## Scegliere in base a un valore con switch {#switch}
sintassi: switch valore { case a, b: … default: … }
cosa: Confronta il valore con ogni `case` e ne esegue uno solo: non serve `break`. Un `case` può elencare più valori separati da virgola.
cerca: switch case default selezione valore fallthrough break scelta multipla
concetto: condizione.switch
livello: base
ex: pl:go/go-basi#5

Senza espressione, `switch { case x < 0: … }` equivale a una catena di `if`. Per passare al caso successivo si scrive `fallthrough`.

```go
import "fmt"

giorno := 6
switch giorno {
case 1, 2, 3, 4, 5:
	fmt.Println("lavoro")
case 6, 7:
	fmt.Println("riposo")
default:
	fmt.Println("giorno non valido")
}
```

```uscita
riposo
```

## Scegliere in base al tipo del valore {#switch-tipo}
sintassi: switch v := valore.(type) { case int: … }
cosa: Il type switch esamina il tipo concreto di un valore di tipo interfaccia; dentro ogni `case` la variabile ha già il tipo giusto.
cerca: type switch tipo dinamico any interface pattern matching assertion case type
concetto: condizione.pattern-matching
livello: medio

Con più tipi nello stesso `case` la variabile resta del tipo interfaccia.

```go
import "fmt"

func descrivi(valore any) string {
	switch v := valore.(type) {
	case int:
		return fmt.Sprintf("intero %d", v)
	case string:
		return "testo " + v
	default:
		return "altro"
	}
}

fmt.Println(descrivi(5), descrivi("Anna"), descrivi(2.5))
```

```uscita
intero 5 testo Anna altro
```

## Verificare che almeno uno rispetti una regola {#qualcuno}
sintassi: slices.ContainsFunc(slice, funzione)
cosa: Restituisce `true` se la funzione dà `true` per almeno un elemento. Per «tutti rispettano la regola» nega la regola e nega il risultato.
cerca: any all almeno uno tutti containsfunc slices some every verifica predicato
concetto: condizione.qualcuno
livello: medio
da: Go 1.21

Non c’è una funzione pronta per «tutti» (`slices.All` restituisce un iteratore, non un `bool`): usa `!slices.ContainsFunc(s, nonRispetta)`.

```go
import (
	"fmt"
	"slices"
)

minuti := []int{12, 4, 7}
lunga := slices.ContainsFunc(minuti, func(m int) bool { return m > 10 })
fmt.Println(lunga)
```

```uscita
true
```
