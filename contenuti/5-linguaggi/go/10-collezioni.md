---
argomento: collezioni
titolo: Slice, mappe e insiemi
intro: Le slice sono le liste di Go, le mappe i dizionari. Dalla versione 1.21 i pacchetti slices e maps coprono quasi tutte le operazioni comuni.
---

## Creare una slice {#slice-crea}
sintassi: []tipo{a, b, c} · make([]tipo, lunghezza, capacità)
cosa: Un letterale crea una slice con i valori dati; `make` ne crea una con lunghezza e capacità stabilite, utile quando conosci la dimensione.
cerca: slice array lista creare make letterale capacità lunghezza len cap
concetto: lista.crea
livello: base
ex: pl:go/go-dati#1

`len` dà il numero di elementi, `cap` quanti ne entrano prima che `append` debba riallocare.

```go
import "fmt"

nomi := []string{"Anna", "Marco", "Giulia"}
vuota := make([]int, 0, 10)
fmt.Println(len(nomi), len(vuota), cap(vuota))
```

```uscita
3 0 10
```

## Aggiungere elementi in fondo {#slice-aggiungi}
sintassi: slice = append(slice, elementi…) · append(a, b...)
cosa: `append` aggiunge uno o più elementi e restituisce la slice aggiornata: va sempre riassegnata. Con `b...` accoda un’altra slice intera.
cerca: append aggiungere push fondo elemento slice accodare unire liste
concetto: lista.aggiungi-fondo
livello: base
vedi: go.slice-crea, go.fetta

Se la capacità è esaurita, `append` alloca un nuovo array: altre slice che puntavano al vecchio non vedono la modifica.

```go
import "fmt"

nomi := []string{"Anna"}
nomi = append(nomi, "Marco")
nomi = append(nomi, "Giulia", "Luca")
fmt.Println(nomi, len(nomi))
```

```uscita
[Anna Marco Giulia Luca] 4
```

## Leggere e modificare un elemento {#slice-leggi}
sintassi: slice[indice] · slice[len(slice)-1]
cosa: Gli indici partono da 0. L’ultimo elemento è all’indice `len(slice)-1`; un indice fuori intervallo provoca un panic.
cerca: indice elemento leggere ultimo posizione modificare slice index out of range panic
concetto: lista.leggi
livello: base

Non esistono indici negativi come in Python.

```go
import "fmt"

nomi := []string{"Anna", "Marco", "Giulia"}
nomi[1] = "Paolo"
fmt.Println(nomi[0], nomi[len(nomi)-1], nomi)
```

```uscita
Anna Giulia [Anna Paolo Giulia]
```

## Inserire un elemento in una posizione {#inserisci}
sintassi: slices.Insert(slice, indice, elementi…)
cosa: Inserisce uno o più elementi prima dell’indice indicato e restituisce la slice aggiornata.
cerca: insert inserire posizione indice slices elemento in mezzo splice
concetto: lista.inserisci
livello: medio
da: Go 1.21

Riassegna il risultato: la slice di partenza può essere modificata o riallocata.

```go
import (
	"fmt"
	"slices"
)

nomi := []string{"Anna", "Giulia"}
nomi = slices.Insert(nomi, 1, "Marco")
fmt.Println(nomi)
```

```uscita
[Anna Marco Giulia]
```

## Rimuovere un elemento per posizione {#rimuovi}
sintassi: slices.Delete(slice, da, a)
cosa: Toglie gli elementi da `da` incluso ad `a` escluso e restituisce la slice accorciata. Per un solo elemento: `Delete(s, i, i+1)`.
cerca: delete rimuovere togliere elemento posizione indice slices cancellare remove
concetto: lista.rimuovi-posizione
livello: base
da: Go 1.21

Modifica l’array sotto la slice originale, quindi riassegna sempre il risultato. Dalla 1.22 gli elementi liberati in coda vengono azzerati.

```go
import (
	"fmt"
	"slices"
)

nomi := []string{"Anna", "Marco", "Giulia"}
nomi = slices.Delete(nomi, 1, 2)
fmt.Println(nomi)
```

```uscita
[Anna Giulia]
```

## Verificare se contiene un valore {#slice-contiene}
sintassi: slices.Contains(slice, valore) · slices.Index(slice, valore)
cosa: `Contains` dice se il valore c’è; `Index` ne restituisce la prima posizione, oppure -1 se manca.
cerca: contains index includes indexof trovare cercare valore slice presente
concetto: lista.contiene
livello: base
da: Go 1.21

Per cercare con una regola usa `slices.ContainsFunc` e `slices.IndexFunc`.

```go
import (
	"fmt"
	"slices"
)

nomi := []string{"Anna", "Marco", "Giulia"}
fmt.Println(slices.Contains(nomi, "Marco"), slices.Index(nomi, "Giulia"), slices.Index(nomi, "Luca"))
```

```uscita
true 2 -1
```

## Tenere solo gli elementi che servono {#filtra}
sintassi: for _, x := range s { if regola { risultato = append(risultato, x) } }
cosa: Go non ha una funzione `filter`: si scrive il ciclo e si accumulano gli elementi che rispettano la regola in una nuova slice.
cerca: filter filtrare selezionare elementi regola condizione ciclo append nuova slice
concetto: lista.filtra
livello: base

Per filtrare sul posto, senza una slice nuova, c’è `slices.DeleteFunc` (togli quelli che rispettano la regola).

```go
import "fmt"

minuti := []int{12, 4, 7, 25, 3}
var lunghe []int
for _, m := range minuti {
	if m >= 7 {
		lunghe = append(lunghe, m)
	}
}
fmt.Println(lunghe)
```

```uscita
[12 7 25]
```

## Ordinare una slice {#ordina}
sintassi: slices.Sort(slice)
cosa: Ordina la slice sul posto in ordine crescente. Funziona con numeri e testi; per altri tipi serve `SortFunc`.
cerca: sort ordinare ordine crescente slices sorted alfabetico numeri
concetto: lista.ordina
livello: base
da: Go 1.21

Per l’ordine decrescente ordina e poi chiama `slices.Reverse`.

```go
import (
	"fmt"
	"slices"
)

numeri := []int{5, 2, 9, 1}
slices.Sort(numeri)
fmt.Println(numeri)
```

```uscita
[1 2 5 9]
```

## Ordinare per un criterio {#ordina-per}
sintassi: slices.SortFunc(slice, func(a, b T) int { … })
cosa: La funzione di confronto restituisce un numero negativo, zero o positivo. `cmp.Compare` produce il valore giusto per numeri e testi.
cerca: sortfunc ordinare per criterio comparatore cmp.Compare chiave campo struct sort.Slice
concetto: lista.ordina-per
livello: medio
da: Go 1.21

Per ordinare per più campi restituisci il primo confronto diverso da zero, oppure usa `cmp.Or`.

```go
import (
	"cmp"
	"fmt"
	"slices"
	"strings"
)

nomi := []string{"Giulia", "anna", "Marco"}
slices.SortFunc(nomi, func(a, b string) int {
	return cmp.Compare(strings.ToLower(a), strings.ToLower(b))
})
fmt.Println(nomi)
```

```uscita
[anna Giulia Marco]
```

## Estrarre una parte della slice {#fetta}
sintassi: slice[inizio:fine]
cosa: Una fetta prende gli elementi da `inizio` incluso a `fine` escluso. Non copia: condivide la memoria con la slice originale.
cerca: fetta slice sottoinsieme intervallo porzione subarray condivide memoria alias
concetto: lista.fetta
livello: base
vedi: go.copia
ex: pl:go/go-dati#2

Modificare la fetta modifica anche l’originale. Per staccarla usa `slices.Clone`.

```go
import "fmt"

numeri := []int{10, 20, 30, 40, 50}
parte := numeri[1:4]
parte[0] = 99
fmt.Println(parte, numeri)
```

```uscita
[99 30 40] [10 99 30 40 50]
```

## Copiare una slice {#copia}
sintassi: slices.Clone(slice) · copy(destinazione, origine)
cosa: `slices.Clone` crea una slice nuova con gli stessi elementi, indipendente dall’originale. `copy` copia in una slice già esistente.
cerca: copia clone duplicare slice copy superficiale shallow indipendente
concetto: lista.copia
livello: base
da: Go 1.21

La copia è superficiale: se gli elementi sono puntatori o slice, restano condivisi.

```go
import (
	"fmt"
	"slices"
)

originale := []int{1, 2, 3}
copia := slices.Clone(originale)
copia[0] = 99
fmt.Println(originale, copia)
```

```uscita
[1 2 3] [99 2 3]
```

## Togliere i doppioni {#unici}
sintassi: slices.Sort(s) · slices.Compact(s)
cosa: `Compact` elimina i valori uguali consecutivi: dopo `Sort` rimane un solo esemplare di ogni valore.
cerca: unici duplicati doppioni distinct dedup compact uniq rimuovere ripetuti
concetto: lista.unici
livello: medio
da: Go 1.21

Senza ordinare prima, `Compact` toglie solo i doppioni adiacenti. Per mantenere l’ordine d’arrivo usa una mappa dei valori già visti.

```go
import (
	"fmt"
	"slices"
)

numeri := []int{3, 1, 3, 2, 1}
slices.Sort(numeri)
numeri = slices.Compact(numeri)
fmt.Println(numeri)
```

```uscita
[1 2 3]
```

## Trovare il più grande e il più piccolo {#massimo}
sintassi: slices.Max(slice) · slices.Min(slice)
cosa: Restituiscono l’elemento massimo o minimo di una slice di numeri o testi. Con la slice vuota vanno in panic.
cerca: max min massimo minimo slice elemento più grande piccolo slices.MaxFunc
concetto: lista.massimo
livello: base
da: Go 1.21

Controlla `len(slice) > 0` prima di chiamarle.

```go
import (
	"fmt"
	"slices"
)

minuti := []int{12, 4, 25, 7}
fmt.Println(slices.Max(minuti), slices.Min(minuti))
```

```uscita
25 4
```

## Creare una mappa {#mappa-crea}
sintassi: map[chiave]valore{k: v} · make(map[chiave]valore)
cosa: Un letterale crea una mappa con i dati iniziali; `make` ne crea una vuota. Scrivere in una mappa `nil` provoca un panic.
cerca: mappa dizionario creare make letterale dictionary assignment to entry in nil map
concetto: mappa.crea
livello: base
ex: pl:go/go-dati#4

Le chiavi devono essere confrontabili: testi, numeri e strutture sì, slice no.

```go
import "fmt"

eta := map[string]int{"Anna": 34, "Marco": 41}
vuota := make(map[string]int)
vuota["Luca"] = 29
fmt.Println(len(eta), vuota)
```

```uscita
2 map[Luca:29]
```

## Leggere e scrivere un valore {#mappa-leggi}
sintassi: mappa[chiave] · mappa[chiave] = valore
cosa: Con una chiave assente la lettura dà il valore zero del tipo, senza errori. La scrittura aggiunge la voce oppure ne cambia il valore.
cerca: leggere scrivere valore mappa chiave aggiungere cambiare set get dizionario
concetto: mappa.leggi
livello: base

Per distinguere «assente» da «presente con valore zero» usa la forma con due valori.

```go
import "fmt"

eta := map[string]int{"Anna": 34}
eta["Marco"] = 41
fmt.Println(eta["Anna"], eta["Sconosciuto"])
```

```uscita
34 0
```

## Verificare se una chiave esiste {#mappa-esiste}
sintassi: valore, esiste := mappa[chiave]
cosa: La lettura a due valori restituisce anche un `bool` che dice se la chiave è presente. Se non ti serve il valore scrivi `_`.
cerca: chiave esiste presente comma ok contains key haskey mappa verificare
concetto: mappa.contiene-chiave
livello: base
ex: pl:go/go-dati#4

```go
import "fmt"

eta := map[string]int{"Anna": 34}
valore, esiste := eta["Luca"]
fmt.Println(valore, esiste)
if _, ok := eta["Anna"]; ok {
	fmt.Println("trovata")
}
```

```uscita
0 false
trovata
```

## Rimuovere una voce da una mappa {#mappa-rimuovi}
sintassi: delete(mappa, chiave)
cosa: Toglie la voce con quella chiave. Se la chiave non c’è, non succede niente. Con `clear(mappa)` si svuota l’intera mappa.
cerca: delete rimuovere togliere voce chiave mappa clear svuotare cancellare
concetto: mappa.rimuovi
livello: base

`clear` è incorporato dalla versione 1.21.

```go
import "fmt"

eta := map[string]int{"Anna": 34, "Marco": 41}
delete(eta, "Marco")
delete(eta, "Inesistente")
fmt.Println(eta, len(eta))
```

```uscita
map[Anna:34] 1
```

## Scorrere una mappa in ordine {#mappa-ordinata}
sintassi: slices.Sorted(maps.Keys(mappa))
cosa: Il `range` su una mappa visita le voci in ordine casuale. Per un ordine stabile ordina prima le chiavi e leggi i valori una per una.
cerca: ordinare mappa chiavi sorted maps.Keys scorrere ordine range iterare dizionario
concetto: mappa.scorri
livello: medio
da: Go 1.23

`fmt.Println` di una mappa stampa invece le chiavi già in ordine.

```go
import (
	"fmt"
	"maps"
	"slices"
)

eta := map[string]int{"Marco": 41, "Anna": 34, "Giulia": 27}
for _, nome := range slices.Sorted(maps.Keys(eta)) {
	fmt.Println(nome, eta[nome])
}
```

```uscita
Anna 34
Giulia 27
Marco 41
```

## Contare le occorrenze con una mappa {#mappa-conta}
sintassi: conteggio[chiave]++
cosa: Leggere una chiave assente dà 0, quindi `conteggio[x]++` funziona anche alla prima occorrenza, senza controlli.
cerca: conteggio frequenza occorrenze contare mappa counter istogramma ripetizioni
concetto: mappa.conta
livello: base

```go
import "fmt"

citta := []string{"Roma", "Milano", "Roma", "Napoli", "Roma"}
conteggio := map[string]int{}
for _, c := range citta {
	conteggio[c]++
}
fmt.Println(conteggio)
```

```uscita
map[Milano:1 Napoli:1 Roma:3]
```

## Creare un insieme senza doppioni {#insieme}
sintassi: map[tipo]struct{}
cosa: Go non ha un tipo insieme: si usa una mappa che ha come valore `struct{}`, un tipo che non occupa memoria. Le chiavi sono gli elementi.
cerca: set insieme unici hashset map struct{} appartenenza elementi senza doppioni
concetto: insieme.crea
livello: medio

Per l’appartenenza leggi con `_, presente := insieme[x]`. Con `map[T]bool` il codice è più corto, ma sprechi un byte per voce.

```go
import "fmt"

visti := map[string]struct{}{}
visti["Roma"] = struct{}{}
visti["Milano"] = struct{}{}
visti["Roma"] = struct{}{}
_, presente := visti["Roma"]
fmt.Println(len(visti), presente)
```

```uscita
2 true
```
