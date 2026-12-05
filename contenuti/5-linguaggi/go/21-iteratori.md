---
argomento: iteratori
titolo: Range su interi e iteratori
intro: Dalla versione 1.22 range accetta un intero; dalla 1.23 accetta anche una funzione, e i pacchetti slices, maps e strings offrono iteratori già pronti.
---

## Ripetere un numero di volte con range su un intero {#range-intero}
sintassi: for i := range n { … } · for range n { … }
cosa: `range` su un intero `n` percorre i valori da 0 a n-1. Se non ti serve il contatore scrivi `for range n`.
cerca: range intero for range n ripetere volte contatore loop sequenza numeri
concetto: ciclo.intervallo
livello: base
da: Go 1.22

Con `n` uguale a zero o negativo il ciclo non gira mai.

```go
import "fmt"

for i := range 3 {
	fmt.Println("giro", i)
}
```

```uscita
giro 0
giro 1
giro 2
```

## Produrre valori uno alla volta con un iteratore {#iteratore}
sintassi: func(rendi func(valore) bool) · iter.Seq[V]
cosa: Un iteratore è una funzione che chiama `rendi` per ogni valore. Il `range` la accetta, e un `break` nel ciclo fa restituire `false` a `rendi`: la funzione deve allora fermarsi.
cerca: iteratore iter.Seq range over func yield generatore generator produrre valori pigro
concetto: ciclo.generatore
livello: avanzato
da: Go 1.23

Il tipo standard `iter.Seq[V]` è proprio `func(yield func(V) bool)`; per coppie chiave-valore c’è `iter.Seq2`.

```go
import "fmt"

func conta(n int) func(func(int) bool) {
	return func(rendi func(int) bool) {
		for i := 1; i <= n; i++ {
			if !rendi(i) {
				return
			}
		}
	}
}

for i := range conta(3) {
	fmt.Println(i)
}
```

```uscita
1
2
3
```

## Dividere un testo in righe con strings.Lines {#righe-iteratore}
sintassi: strings.Lines(testo) · strings.SplitSeq(testo, separatore) · slices.Collect(iteratore)
cosa: `strings.Lines` restituisce un iteratore sulle righe, ognuna con il suo `\n` finale. `SplitSeq` fa lo stesso con un separatore; `slices.Collect` raccoglie un iteratore in una slice.
cerca: strings.Lines SplitSeq righe iteratore collect dividere testo riga per riga slices.Collect
concetto: testo.righe
livello: medio
da: Go 1.24

A differenza di `strings.Split` non crea la slice di tutte le parti: le produce una alla volta.

```go
import (
	"fmt"
	"slices"
	"strings"
)

for riga := range strings.Lines("Anna\nMarco\n") {
	fmt.Printf("%q\n", riga)
}
parti := slices.Collect(strings.SplitSeq("a,b,c", ","))
fmt.Println(parti)
```

```uscita
"Anna\n"
"Marco\n"
[a b c]
```
