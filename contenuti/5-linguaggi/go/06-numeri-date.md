---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Il pacchetto math per i calcoli, math/rand/v2 per i numeri casuali e time per date, durate e pause.
---

## Arrotondare un numero {#arrotonda}
sintassi: math.Round(x)
cosa: Arrotonda al numero intero più vicino; i valori a metà si arrotondano lontano dallo zero. Restituisce un `float64`.
cerca: round arrotondare math intero più vicino mezzo decimale
concetto: numero.arrotonda
livello: base

Per ottenere un `int` converti il risultato: `int(math.Round(x))`.

```go
import (
	"fmt"
	"math"
)

fmt.Println(math.Round(2.5), math.Round(-2.5), math.Round(2.4))
```

```uscita
3 -3 2
```

## Arrotondare per difetto o per eccesso {#giu-su}
sintassi: math.Floor(x) · math.Ceil(x) · math.Trunc(x)
cosa: `Floor` arrotonda verso il basso, `Ceil` verso l’alto, `Trunc` toglie la parte decimale, cioè arrotonda verso lo zero.
cerca: floor ceil trunc arrotondare difetto eccesso pavimento soffitto troncare
concetto: numero.arrotonda-giu
livello: base

Con i numeri negativi `Floor` e `Trunc` danno risultati diversi: `Floor(-2.7)` vale -3, `Trunc(-2.7)` vale -2.

```go
import (
	"fmt"
	"math"
)

fmt.Println(math.Floor(2.7), math.Ceil(2.1), math.Trunc(-2.7))
```

```uscita
2 3 -2
```

## Arrotondare a N decimali {#decimali}
sintassi: fmt.Sprintf("%.2f", x) · math.Round(x*100) / 100
cosa: Per mostrare un numero con due decimali usa `%.2f`. Per arrotondare il valore, non solo la stampa, moltiplica, arrotonda e dividi.
cerca: decimali round due cifre precisione formato %.2f virgola mobile
concetto: numero.decimali
livello: base

I decimali in virgola mobile sono approssimati: per importi di denaro usa interi in centesimi.

```go
import (
	"fmt"
	"math"
)

x := 3.14159
fmt.Printf("%.2f\n", x)
fmt.Println(math.Round(x*100) / 100)
```

```uscita
3.14
3.14
```

## Calcolare il valore assoluto {#assoluto}
sintassi: math.Abs(x)
cosa: `math.Abs` lavora sui `float64`. Per gli interi non c’è una funzione pronta: cambia il segno con un `if`.
cerca: abs valore assoluto modulo segno negativo positivo
concetto: numero.assoluto
livello: base

```go
import (
	"fmt"
	"math"
)

fmt.Println(math.Abs(-4.5))
n := -7
if n < 0 {
	n = -n
}
fmt.Println(n)
```

```uscita
4.5
7
```

## Trovare il minimo e il massimo {#min-max}
sintassi: min(a, b, …) · max(a, b, …)
cosa: Le funzioni incorporate `min` e `max` funzionano con numeri e stringhe, con quanti argomenti vuoi. Per una slice usa `slices.Min` e `slices.Max`.
cerca: min max minimo massimo funzioni incorporate più piccolo più grande slices.Min
concetto: numero.minimo
livello: base
da: Go 1.21

```go
import "fmt"

fmt.Println(min(4, 9, 2), max(4, 9, 2))
fmt.Println(min(2.5, 3), max("a", "b"))
```

```uscita
2 9
2.5 b
```

## Calcolare radice e potenza {#radice-potenza}
sintassi: math.Sqrt(x) · math.Pow(base, esponente)
cosa: `Sqrt` dà la radice quadrata, `Pow` eleva la base all’esponente. Entrambe lavorano con `float64`.
cerca: sqrt pow radice quadrata potenza esponente elevare math
concetto: numero.radice
livello: base

La radice di un numero negativo dà `NaN`, non un errore.

```go
import (
	"fmt"
	"math"
)

fmt.Println(math.Sqrt(81), math.Pow(2, 10))
```

```uscita
9 1024
```

## Generare un intero casuale {#casuale}
sintassi: rand.IntN(n) · rand.Float64()
cosa: `rand.IntN(n)` restituisce un intero da 0 a n-1, `rand.Float64()` un decimale da 0 incluso a 1 escluso. Non servono inizializzazioni.
cerca: random casuale rand intn dado numero a caso math/rand/v2 float64
concetto: numero.casuale-intervallo
livello: base
da: Go 1.22
uscita: varia

Il pacchetto è `math/rand/v2`. Non è adatto a password e token: per quelli c’è `crypto/rand`.

```go
import (
	"fmt"
	"math/rand/v2"
)

dado := rand.IntN(6) + 1
fmt.Println(dado >= 1 && dado <= 6, dado)
```

## Leggere la data e l’ora attuali {#adesso}
sintassi: time.Now()
cosa: Restituisce un valore `time.Time` con l’istante corrente nel fuso orario del computer. Con `Format` lo scrivi come testo.
cerca: now data ora attuale oggi time.Now corrente adesso
concetto: data.adesso
livello: base
uscita: varia

Per una data in UTC aggiungi `.UTC()`.

```go
import (
	"fmt"
	"time"
)

adesso := time.Now()
fmt.Println(adesso.Format("2006-01-02 15:04"))
```

## Creare una data {#crea}
sintassi: time.Date(anno, mese, giorno, ora, minuti, secondi, nanosecondi, fuso)
cosa: Costruisce un `time.Time`. Il mese si indica con le costanti `time.January`, `time.February`, …; l’ultimo argomento è il fuso, ad esempio `time.UTC`.
cerca: date creare data time.Date mese anno giorno costruire
concetto: data.crea
livello: base

Un giorno fuori intervallo viene normalizzato: il 32 gennaio diventa il 1° febbraio.

```go
import (
	"fmt"
	"time"
)

nato := time.Date(1990, time.May, 12, 0, 0, 0, 0, time.UTC)
fmt.Println(nato.Year(), nato.Month(), nato.Day())
```

```uscita
1990 May 12
```

## Scrivere una data in un testo {#formatta}
sintassi: data.Format(layout)
cosa: Il layout è la data di riferimento «02 gennaio 2006, 15:04:05» scritta nella forma che vuoi ottenere: `02/01/2006` dà giorno/mese/anno. Esistono costanti come `time.DateOnly`.
cerca: format data testo layout 2006-01-02 strftime formattare stringa
concetto: data.formatta
livello: base

Non usare sigle come `YYYY`: Go riconosce solo i numeri della data di riferimento (2006, 01, 02, 15, 04, 05).

```go
import (
	"fmt"
	"time"
)

d := time.Date(2027, time.June, 10, 14, 30, 0, 0, time.UTC)
fmt.Println(d.Format("02/01/2006 15:04"))
fmt.Println(d.Format(time.DateOnly))
```

```uscita
10/06/2027 14:30
2027-06-10
```

## Leggere una data da un testo {#leggi}
sintassi: time.Parse(layout, testo) (time.Time, error)
cosa: Interpreta il testo secondo il layout. Se il testo non corrisponde o la data non esiste restituisce un errore.
cerca: parse data da testo stringa in data strptime layout errore
concetto: data.leggi
livello: base

Senza fuso nel testo il risultato è in UTC. Per usare il fuso locale c’è `time.ParseInLocation`.

```go
import (
	"fmt"
	"time"
)

d, err := time.Parse("02/01/2006", "12/05/1990")
fmt.Println(d.Format(time.DateOnly), err)
_, err = time.Parse(time.DateOnly, "2027-02-31")
fmt.Println(err != nil)
```

```uscita
1990-05-12 <nil>
true
```

## Aggiungere giorni o ore a una data {#aggiungi}
sintassi: data.AddDate(anni, mesi, giorni) · data.Add(durata)
cosa: `AddDate` somma anni, mesi e giorni sul calendario; `Add` somma una durata esatta, come `36 * time.Hour`. Restituiscono una nuova data.
cerca: adddate add aggiungere giorni mesi ore durata somma data calendario
concetto: data.aggiungi
livello: base

`time.Duration` arriva fino all’ora: non esiste l’unità «mese». Per «un mese dopo» usa `AddDate`.

```go
import (
	"fmt"
	"time"
)

d := time.Date(2027, time.January, 31, 0, 0, 0, 0, time.UTC)
fmt.Println(d.AddDate(0, 0, 30).Format(time.DateOnly))
fmt.Println(d.Add(36 * time.Hour).Format(time.DateTime))
```

```uscita
2027-03-02
2027-02-01 12:00:00
```

## Calcolare la differenza tra due date {#differenza}
sintassi: b.Sub(a) · a.Before(b) · a.After(b) · a.Equal(b)
cosa: `Sub` restituisce una `time.Duration`; con `.Hours()/24` ottieni i giorni. `Before`, `After` e `Equal` confrontano due date.
cerca: sub differenza giorni tra date duration confrontare before after equal
concetto: data.differenza
livello: base

Confronta le date con `Equal`, non con `==`: `==` guarda anche fuso e orologio monotono.

```go
import (
	"fmt"
	"time"
)

a := time.Date(2027, time.May, 3, 0, 0, 0, 0, time.UTC)
b := time.Date(2027, time.June, 10, 0, 0, 0, 0, time.UTC)
fmt.Println(b.Sub(a).Hours()/24, b.After(a), a.Equal(b))
```

```uscita
38 true false
```

## Conoscere il giorno della settimana {#giorno-settimana}
sintassi: data.Weekday()
cosa: Restituisce un `time.Weekday`, da `Sunday` (0) a `Saturday` (6). Stampato mostra il nome inglese; per l’italiano usa una slice di nomi.
cerca: weekday giorno settimana lunedì domenica dayofweek nome giorno
concetto: data.giorno-settimana
livello: base

```go
import (
	"fmt"
	"time"
)

d := time.Date(2027, time.June, 10, 0, 0, 0, 0, time.UTC)
fmt.Println(d.Weekday(), int(d.Weekday()))
```

```uscita
Thursday 4
```

## Ottenere un timestamp Unix {#timestamp}
sintassi: data.Unix() · time.Unix(secondi, nanosecondi)
cosa: `Unix` dà i secondi trascorsi dal 1° gennaio 1970 UTC; `time.Unix` fa il percorso inverso. `UnixMilli` dà i millisecondi.
cerca: unix timestamp epoch secondi 1970 unixmilli conversione
concetto: data.timestamp
livello: medio

```go
import (
	"fmt"
	"time"
)

d := time.Date(2027, time.January, 1, 0, 0, 0, 0, time.UTC)
fmt.Println(d.Unix())
fmt.Println(time.Unix(d.Unix(), 0).UTC().Format(time.RFC3339))
```

```uscita
1798761600
2027-01-01T00:00:00Z
```

## Misurare il tempo di esecuzione {#misura-tempo}
sintassi: inizio := time.Now() · time.Since(inizio)
cosa: `time.Since` restituisce la durata trascorsa da un istante. Stampata dà valori come `20.4ms`.
cerca: since elapsed cronometro misurare durata tempo esecuzione benchmark stopwatch
concetto: data.misura-tempo
livello: base

Il tempo misurato varia a ogni esecuzione: qui si stampa solo un controllo sul valore.

```go
import (
	"fmt"
	"time"
)

inizio := time.Now()
time.Sleep(20 * time.Millisecond)
durata := time.Since(inizio)
fmt.Println(durata >= 20*time.Millisecond)
```

```uscita
true
```

## Fermare il programma per un po’ {#pausa}
sintassi: time.Sleep(durata)
cosa: Sospende la goroutine corrente per la durata indicata, ad esempio `2 * time.Second` o `50 * time.Millisecond`.
cerca: sleep pausa attendere ritardo delay aspettare secondi millisecondi
concetto: data.pausa
livello: base

Non si scrive `time.Sleep(2)`: sarebbero 2 nanosecondi. Moltiplica sempre per un’unità.

```go
import (
	"fmt"
	"time"
)

fmt.Println("attendo")
time.Sleep(50 * time.Millisecond)
fmt.Println("fatto")
```

```uscita
attendo
fatto
```
