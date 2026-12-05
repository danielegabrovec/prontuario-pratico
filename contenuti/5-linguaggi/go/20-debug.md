---
argomento: debug
titolo: Debug, log e strumenti
intro: Stampe formattate con fmt, log strutturati con log/slog e gli strumenti della toolchain: go vet, Delve e pprof.
---

## Ispezionare un valore con i verbi di fmt {#debug-verbi}
sintassi: fmt.Printf("%v %+v %#v %T", valore)
cosa: `%v` stampa il valore, `%+v` aggiunge i nomi dei campi, `%#v` lo scrive come codice Go, `%T` mostra il tipo. Sono i quattro verbi da ricordare per il debug.
cerca: printf %v %+v %#v %T stampare struct debug ispezionare tipo valore dump
concetto: debug.ispeziona
livello: base

`%q` mostra un testo tra virgolette e rende visibili spazi e a capo. Per un dump più ricco serve un pacchetto esterno.

```go
import "fmt"

type Contatto struct {
	Nome string
	Eta  int
}

c := Contatto{"Anna", 34}
fmt.Printf("%v\n%+v\n%#v\n%T\n", c, c, c, c)
```

```uscita
{Anna 34}
{Nome:Anna Eta:34}
main.Contatto{Nome:"Anna", Eta:34}
main.Contatto
```

## Scrivere log con livelli {#debug-slog}
sintassi: slog.Info(messaggio, chiave, valore…) · slog.New(handler)
cosa: `log/slog` scrive log strutturati: un messaggio più coppie chiave-valore, con livello Debug, Info, Warn o Error. Un handler decide il formato, testo o JSON.
cerca: slog log livelli info warn error debug logging strutturato logger handler
concetto: debug.log-livelli
livello: medio
da: Go 1.21

Di solito ogni riga comincia con `time=…`. Qui l’handler toglie l’orario, così l’uscita è stabile.

```go
import (
	"log/slog"
	"os"
)

opzioni := &slog.HandlerOptions{ReplaceAttr: func(gruppi []string, a slog.Attr) slog.Attr {
	if a.Key == slog.TimeKey {
		return slog.Attr{}
	}
	return a
}}
logger := slog.New(slog.NewTextHandler(os.Stdout, opzioni))
logger.Info("contatto creato", "nome", "Anna", "id", 1)
logger.Warn("email mancante", "id", 8)
```

```uscita
level=INFO msg="contatto creato" nome=Anna id=1
level=WARN msg="email mancante" id=8
```

## Cercare errori sospetti con go vet {#go-vet}
sintassi: go vet ./...
cosa: `go vet` analizza il codice senza eseguirlo e segnala errori probabili: formati di `Printf` sbagliati, copie di `Mutex`, codice irraggiungibile.
cerca: go vet analisi statica controllo errori sospetti lint staticcheck avvisi gofmt
concetto: debug.avvisi
livello: base
prova: fermo
ex: pl:go/go-strumenti#3

`go vet` parte da solo prima di `go test`. Per formattare il codice si usa `gofmt` o `go fmt ./...`.

```bash
go vet ./...
```

## Fermare il programma con il debugger Delve {#delve}
sintassi: dlv debug · break nome · continue · print variabile
cosa: Delve è il debugger di Go. `dlv debug` compila ed esegue il programma sotto controllo: puoi fissare breakpoint, procedere passo passo e leggere le variabili.
cerca: delve dlv debugger breakpoint passo passo ispezionare variabili goroutine vscode
concetto: debug.breakpoint
livello: avanzato
prova: fermo

Delve non è incluso in Go: si installa con `go install`. VS Code lo usa da solo con l’estensione ufficiale di Go.

```bash
go install github.com/go-delve/delve/cmd/dlv@latest
dlv debug .
# nel prompt: break main.main, continue, print variabile, next
```

## Trovare le parti lente con pprof {#pprof}
sintassi: go test -cpuprofile cpu.out · go tool pprof cpu.out
cosa: Il profilo della CPU registra dove il programma passa il tempo. `go tool pprof -top` elenca le funzioni più costose; il comando `web` ne disegna il grafico.
cerca: pprof profilo cpu memoria profiling prestazioni lento flame graph net/http/pprof benchmark
concetto: debug.profila
livello: avanzato
prova: fermo

In un server aggiungi `import _ "net/http/pprof"`: i profili si leggono dall’indirizzo `/debug/pprof/`.

```bash
go test -bench . -cpuprofile cpu.out
go tool pprof -top cpu.out
```
