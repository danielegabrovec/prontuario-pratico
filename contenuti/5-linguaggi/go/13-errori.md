---
argomento: errori
titolo: Errori, panic e defer
intro: Go non ha eccezioni: le funzioni restituiscono un valore error e il chiamante lo controlla. Panic e recover restano per i casi eccezionali.
---

## Restituire un risultato o un errore {#restituisci}
sintassi: func f() (valore, error) · errors.New(messaggio)
cosa: Per convenzione l’errore è l’ultimo valore restituito. `errors.New` crea un errore con un messaggio; `nil` significa «nessun errore».
cerca: error errore restituire errors.New nil err gestione idioma
concetto: errore.risultato
livello: base
ex: pl:go/go-funzioni-errori#3

Il chiamante controlla sempre `err != nil` prima di usare il valore. Il testo si legge con `err.Error()` o stampando `err`.

```go
import (
	"errors"
	"fmt"
)

func dividi(a, b int) (int, error) {
	if b == 0 {
		return 0, errors.New("divisione per zero")
	}
	return a / b, nil
}

_, err := dividi(1, 0)
fmt.Println("errore:", err)
```

```uscita
errore: divisione per zero
```

## Aggiungere contesto a un errore {#propaga}
sintassi: fmt.Errorf("contesto: %w", err)
cosa: `%w` avvolge l’errore originale in uno nuovo con un messaggio in più: il chiamante vede il contesto e può ancora riconoscere la causa.
cerca: wrap avvolgere errore contesto %w errorf propagare unwrap catena errori
concetto: errore.propaga
livello: medio
vedi: go.is, go.restituisci

Per passare l’errore così com’è, senza contesto, scrivi `return err`.

```go
import (
	"fmt"
	"strconv"
)

func leggiEta(testo string) (int, error) {
	n, err := strconv.Atoi(testo)
	if err != nil {
		return 0, fmt.Errorf("valore non valido: %w", err)
	}
	return n, nil
}

_, err := leggiEta("abc")
fmt.Println(err)
```

```uscita
valore non valido: strconv.Atoi: parsing "abc": invalid syntax
```

## Riconoscere un errore noto {#is}
sintassi: errors.Is(err, ErrNoto)
cosa: Dichiara un errore come variabile di pacchetto (sentinella) e confrontalo con `errors.Is`, che guarda anche dentro gli errori avvolti con `%w`.
cerca: errors.Is sentinella confrontare errore noto ErrNotFound wrapped uguaglianza catena
concetto: errore.tipo-specifico
livello: medio
vedi: go.propaga, go.personalizzato
ex: pl:go/go-ref-concorrenza-contesto#4

Non confrontare con `==` se l’errore può essere stato avvolto: `==` non guarda dentro.

```go
package main

import (
	"errors"
	"fmt"
)

var ErrAssente = errors.New("contatto assente")

func main() {
	err := fmt.Errorf("cerca Luca: %w", ErrAssente)
	fmt.Println(err, errors.Is(err, ErrAssente))
}
```

```uscita
cerca Luca: contatto assente true
```

## Definire un errore con dati propri {#personalizzato}
sintassi: type MioErrore struct{…} · func (e *MioErrore) Error() string · errors.As(err, &destinazione)
cosa: Qualsiasi tipo con il metodo `Error() string` è un errore. `errors.As` cerca nella catena un errore di quel tipo e lo copia nella variabile indicata.
cerca: errore personalizzato custom error type errors.As Error() struct campi estrarre
concetto: errore.personalizzato
livello: medio
ex: pl:go/go-ref-concorrenza-contesto#5

Passa a `errors.As` un puntatore alla variabile, del tipo che stai cercando.

```go
package main

import (
	"errors"
	"fmt"
)

type ErroreValidazione struct{ Campo string }
func (e *ErroreValidazione) Error() string { return "campo non valido: " + e.Campo }

func main() {
	err := fmt.Errorf("salvataggio: %w", &ErroreValidazione{"email"})
	var ev *ErroreValidazione
	fmt.Println(errors.As(err, &ev), ev.Campo)
}
```

```uscita
true email
```

## Fermare il programma con panic {#panic}
sintassi: panic(valore)
cosa: `panic` interrompe il flusso normale, esegue le chiamate `defer` e termina il programma con una traccia dello stack. Riservalo agli errori di programmazione.
cerca: panic crash arresto anomalo fatale errore irrecuperabile stack trace
concetto: errore.lancia
livello: medio
vedi: go.recover, go.restituisci
atteso: errore

Per gli errori attesi, come un file mancante, restituisci un `error`: non usare `panic`.

```go
import "fmt"

func controlla(n int) {
	if n < 0 {
		panic("n negativo")
	}
	fmt.Println("ok", n)
}

controlla(3)
controlla(-1)
```

```uscita
ok 3
```

## Intercettare un panic con recover {#recover}
sintassi: defer func() { if r := recover(); r != nil { … } }()
cosa: `recover` ferma il panic e restituisce il valore passato a `panic`. Funziona solo dentro una funzione differita con `defer`.
cerca: recover panic intercettare catturare defer try catch ripresa errore fatale
concetto: errore.cattura
livello: avanzato
vedi: go.panic, go.defer
ex: pl:go/go-ref-concorrenza-contesto#6

`recover` agisce solo nella goroutine in cui è stato chiamato: un panic in un’altra goroutine non si intercetta da fuori.

```go
import "fmt"

func provaSicura(f func()) {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("recuperato:", r)
		}
	}()
	f()
}

provaSicura(func() { panic("guasto") })
fmt.Println("il programma continua")
```

```uscita
recuperato: guasto
il programma continua
```

## Eseguire sempre una pulizia con defer {#defer}
sintassi: defer chiamata()
cosa: `defer` rimanda una chiamata al momento in cui la funzione termina, anche per `return` o panic. Più `defer` partono in ordine inverso, dall’ultimo al primo.
cerca: defer finally pulizia cleanup chiudere risorse ritorno ordine lifo
concetto: errore.finalmente
livello: base
vedi: go.recover, go.file-aggiungi
ex: pl:go/go-funzioni-errori#5

Gli argomenti di una chiamata differita vengono valutati subito, non alla fine della funzione.

```go
import "fmt"

func elabora() {
	defer fmt.Println("pulizia 1")
	defer fmt.Println("pulizia 2")
	fmt.Println("lavoro")
}

elabora()
```

```uscita
lavoro
pulizia 2
pulizia 1
```
