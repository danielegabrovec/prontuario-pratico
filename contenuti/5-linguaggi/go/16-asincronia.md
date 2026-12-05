---
argomento: asincronia
titolo: Goroutine, canali e concorrenza
intro: Le goroutine sono attività leggere avviate con go; i canali le fanno comunicare, sync e context le coordinano. Negli esempi si aspetta sempre la fine, così l’output è stabile.
---

## Avviare una goroutine {#goroutine}
sintassi: go funzione()
cosa: `go` davanti a una chiamata la esegue in una goroutine, in parallelo al resto del programma. Un canale restituisce il risultato a chi aspetta.
cerca: goroutine go thread parallelo concorrenza avviare background asincrono
concetto: asincrono.thread
livello: base
vedi: go.waitgroup, go.canale
ex: pl:go/go-concorrenza#2

Quando `main` termina, il programma si chiude anche se le goroutine non hanno finito: bisogna aspettarle.

```go
import "fmt"

ris := make(chan string)
go func() {
	ris <- "calcolo finito"
}()
fmt.Println(<-ris)
```

```uscita
calcolo finito
```

## Aspettare più goroutine con WaitGroup {#waitgroup}
sintassi: var wg sync.WaitGroup · wg.Go(funzione) · wg.Wait()
cosa: Il `WaitGroup` tiene il conto delle attività avviate: `Go` ne lancia una, `Wait` blocca finché tutte sono terminate. Ognuna scrive nel proprio elemento, senza conflitti.
cerca: waitgroup wait sync attendere goroutine tutte join finire parallelo errgroup
concetto: asincrono.attendi-tutte
livello: medio
da: Go 1.25
vedi: go.goroutine, go.mutex
ex: pl:go/go-ref-concorrenza-contesto#3

Prima della 1.25 si scriveva `wg.Add(1)` prima di `go` e `defer wg.Done()` dentro la goroutine. Per raccogliere anche il primo errore esiste `errgroup` in `golang.org/x/sync`.

```go
import (
	"fmt"
	"sync"
)

var wg sync.WaitGroup
var quadrati [4]int
for i := range 4 {
	wg.Go(func() { quadrati[i] = i * i })
}
wg.Wait()
fmt.Println(quadrati)
```

```uscita
[0 1 4 9]
```

## Scambiare valori con un canale {#canale}
sintassi: make(chan T) · c <- valore · valore := <-c · close(c)
cosa: Un canale senza buffer sincronizza chi invia e chi riceve: ognuno aspetta l’altro. `close` segnala che non arrivano altri valori e il `range` termina.
cerca: channel chan invio ricezione close range producer consumer messaggi deadlock goroutines asleep
concetto: asincrono.canale
livello: medio
vedi: go.canale-buffer, go.select
ex: pl:go/go-concorrenza#3

Chiude il canale chi invia, mai chi riceve. Inviare su un canale chiuso provoca un panic.

```go
import "fmt"

nomi := make(chan string)
go func() {
	for _, n := range []string{"Anna", "Marco", "Giulia"} {
		nomi <- n
	}
	close(nomi)
}()
for n := range nomi {
	fmt.Println(n)
}
```

```uscita
Anna
Marco
Giulia
```

## Usare un canale con buffer {#canale-buffer}
sintassi: make(chan T, capacità)
cosa: Con il buffer l’invio non blocca finché c’è posto: i valori restano in coda e si leggono nell’ordine di arrivo. A coda piena l’invio aspetta.
cerca: buffered channel bufferizzato capacità coda len cap blocco deadlock goroutines asleep
livello: medio
ex: pl:go/go-concorrenza#4

Un invio in più sulla coda piena, senza nessuno che legge, blocca il programma: Go segnala il deadlock.

```go
import "fmt"

coda := make(chan int, 2)
coda <- 1
coda <- 2
fmt.Println(len(coda), cap(coda))
fmt.Println(<-coda, <-coda)
```

```uscita
2 2
1 2
```

## Attendere più eventi con select {#select}
sintassi: select { case v := <-c1: … case <-time.After(d): … }
cosa: `select` aspetta più operazioni sui canali ed esegue un `case` pronto (se ce ne sono più d’uno, sceglie a caso). Con `time.After` si aggiunge un limite di tempo.
cerca: select canali timeout time.After multiplexing più eventi scelta pronto default
livello: avanzato
ex: pl:go/go-concorrenza#5

Qui nessuna goroutine scrive su `lento`: vince il timeout. Un `default` rende il `select` non bloccante.

```go
import (
	"fmt"
	"time"
)

lento := make(chan string)
select {
case r := <-lento:
	fmt.Println(r)
case <-time.After(50 * time.Millisecond):
	fmt.Println("scaduto")
}
```

```uscita
scaduto
```

## Proteggere un dato condiviso con un mutex {#mutex}
sintassi: var mu sync.Mutex · mu.Lock() · mu.Unlock()
cosa: Un `Mutex` lascia entrare una sola goroutine alla volta nella sezione critica. Senza, più goroutine che modificano lo stesso dato producono risultati sbagliati.
cerca: mutex lock unlock sync race condition dati condivisi sezione critica data race
concetto: asincrono.mutex
livello: medio
vedi: go.waitgroup
ex: pl:go/go-ref-concorrenza-contesto#2

Cerca le corse con `go test -race` o `go run -race`. Non copiare un `Mutex` dopo il primo uso: passalo per puntatore.

```go
import (
	"fmt"
	"sync"
)

var mu sync.Mutex
var wg sync.WaitGroup
totale := 0
for range 100 {
	wg.Go(func() { mu.Lock(); totale++; mu.Unlock() })
}
wg.Wait()
fmt.Println(totale)
```

```uscita
100
```

## Fermare un’operazione dopo un tempo massimo {#context-timeout}
sintassi: ctx, cancel := context.WithTimeout(genitore, durata) · defer cancel()
cosa: Il contesto scade dopo la durata indicata: `ctx.Done()` si chiude e `ctx.Err()` dice perché. Si passa come primo parametro alle funzioni che possono essere interrotte.
cerca: context timeout withtimeout deadline cancellare scadenza ctx.Done ctx.Err limite tempo
concetto: asincrono.timeout
livello: medio
vedi: go.context-cancel, go.select
ex: pl:go/go-ref-concorrenza-contesto#1

Chiama sempre `cancel`, di solito con `defer`: libera le risorse. Il contesto interrompe solo il codice che lo controlla.

```go
import (
	"context"
	"fmt"
	"time"
)

ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
defer cancel()
select {
case <-time.After(time.Second):
	fmt.Println("finito")
case <-ctx.Done():
	fmt.Println("interrotto:", ctx.Err())
}
```

```uscita
interrotto: context deadline exceeded
```

## Annullare un’operazione con context {#context-cancel}
sintassi: ctx, cancel := context.WithCancel(genitore) · cancel()
cosa: `cancel()` chiude `ctx.Done()` e avvisa tutte le goroutine che lo ascoltano di fermarsi. Il valore di `ctx.Err()` diventa `context.Canceled`.
cerca: context withcancel cancel annullare fermare goroutine ctx.Done interrompere
livello: medio

Annullare un contesto genitore annulla anche tutti i suoi figli.

```go
import (
	"context"
	"fmt"
)

ctx, cancel := context.WithCancel(context.Background())
fatto := make(chan struct{})
go func() {
	<-ctx.Done()
	fmt.Println("lavoratore fermato:", ctx.Err())
	close(fatto)
}()
cancel()
<-fatto
```

```uscita
lavoratore fermato: context canceled
```
