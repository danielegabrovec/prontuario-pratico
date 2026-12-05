---
argomento: operatori
titolo: Operatori
intro: Aritmetica, confronti, operatori logici e sui bit, incremento e le differenze di Go rispetto ad altri linguaggi.
---

## Fare le operazioni aritmetiche {#aritmetici}
sintassi: a + b · a - b · a * b · a / b
cosa: Le quattro operazioni funzionano su numeri dello stesso tipo. Tra due interi `/` dà un intero troncato; per il risultato decimale almeno uno dei due deve essere decimale.
cerca: somma sottrazione moltiplicazione divisione aritmetica matematica operazioni intero decimale
concetto: operatore.aritmetici
livello: base

Non puoi sommare un `int` e un `float64` senza convertire uno dei due.

```go
import "fmt"

fmt.Println(7+2, 7-2, 7*2)
fmt.Println(7/2, 7.0/2)
```

```uscita
9 5 14
3 3.5
```

## Calcolare il resto della divisione {#resto}
sintassi: a % b
cosa: `%` restituisce il resto della divisione tra interi. Il segno è quello del dividendo: `-17 % 5` vale -2.
cerca: modulo resto divisione modulus pari dispari percentuale
concetto: operatore.resto
livello: base

`%` non esiste per i decimali: usa `math.Mod`.

```go
import "fmt"

fmt.Println(17%5, -17%5)
```

```uscita
2 -2
```

## Confrontare due valori {#confronto}
sintassi: a == b · a != b · a < b · a <= b · a > b · a >= b
cosa: I confronti restituiscono un `bool`. `==` e `!=` valgono anche per testi, strutture con campi confrontabili e puntatori.
cerca: uguale diverso maggiore minore confronto uguaglianza booleano relazionali
concetto: operatore.confronto
livello: base

Le slice, le mappe e le funzioni si possono confrontare solo con `nil`.

```go
import "fmt"

eta := 34
fmt.Println(eta == 34, eta != 34, eta < 18, eta >= 18)
```

```uscita
true false false true
```

## Combinare condizioni con e, o, non {#logici}
sintassi: a && b · a || b · !a
cosa: `&&` è vero se lo sono entrambi, `||` se lo è almeno uno, `!` inverte. I primi due si fermano appena il risultato è chiaro.
cerca: and or not logici booleani && || corto circuito condizioni combinare
concetto: operatore.logici
livello: base

In `p != nil && p.attivo` la seconda parte non viene valutata se `p` è `nil`.

```go
import "fmt"

preferito, nuovo := true, false
fmt.Println(preferito && nuovo, preferito || nuovo, !preferito)
```

```uscita
false true false
```

## Lavorare sui bit {#bit}
sintassi: a & b · a | b · a ^ b · a &^ b · a << n · a >> n
cosa: `&` e, `|` o, `^` o esclusivo, `&^` azzera i bit presenti nel secondo operando; `<<` e `>>` spostano i bit.
cerca: bit bitwise and or xor shift maschera flag binario and not
concetto: operatore.bit
livello: avanzato

`^a` con un solo operando inverte tutti i bit. Il prefisso `0b` scrive un numero in binario.

```go
import "fmt"

a, b := 0b1100, 0b1010
fmt.Printf("%04b %04b %04b %04b\n", a&b, a|b, a^b, a&^b)
fmt.Println(1<<3, 16>>2)
```

```uscita
1000 1110 0110 0100
8 4
```

## Incrementare una variabile {#incrementa}
sintassi: n++ · n-- · n += 5
cosa: `++` e `--` sono istruzioni, non espressioni: non si scrive `x = n++`. Per cambiare di una quantità usa `+=`, `-=`, `*=`.
cerca: incremento decremento ++ -- += aumentare contatore
concetto: operatore.incrementa
livello: base

Esiste solo la forma suffissa: `++n` non è valido.

```go
import "fmt"

n := 10
n++
n += 5
n -= 3
fmt.Println(n)
```

```uscita
13
```

## Sostituire l’operatore ternario {#ternario}
sintassi: if condizione { x = a }
cosa: Go non ha `condizione ? a : b`. Si assegna il valore con un `if`; per numeri la scelta più corta è `min` e `max`.
cerca: ternario ?: operatore condizionale inline if una riga min max
concetto: operatore.ternario
livello: base
da: Go 1.21

`min` e `max` sono funzioni incorporate dalla versione 1.21.

```go
import "fmt"

eta := 20
stato := "minorenne"
if eta >= 18 {
	stato = "maggiorenne"
}
fmt.Println(stato, min(eta, 18), max(eta, 18))
```

```uscita
maggiorenne 18 20
```

## Confrontare il contenuto di due slice {#uguaglianza-slice}
sintassi: slices.Equal(a, b) · maps.Equal(a, b) · reflect.DeepEqual(a, b)
cosa: Le slice non si confrontano con `==`. `slices.Equal` verifica lunghezza ed elementi; `maps.Equal` fa lo stesso per le mappe.
cerca: confrontare slice uguali equal deepequal contenuto array liste mappe uguaglianza profonda
concetto: operatore.uguaglianza-profonda
livello: medio
da: Go 1.21

Per strutture annidate di tipo qualsiasi esiste `reflect.DeepEqual`, più lento e meno controllato dai tipi.

```go
import (
	"fmt"
	"slices"
)

a := []int{1, 2, 3}
b := []int{1, 2, 3}
fmt.Println(slices.Equal(a, b))
```

```uscita
true
```
