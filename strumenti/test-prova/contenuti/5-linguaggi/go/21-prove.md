---
argomento: prove
titolo: Prove dell’adattatore Go
---

## Tipo e metodo nel frammento {#t-frammento-ok}
cosa: Deve passare: type e func vanno a livello di pacchetto, il resto in main.
cerca: prova collaudo go metodo frammento

```go
import "fmt"

type Contatto struct {
	Nome string
}

func (c Contatto) Saluto() string {
	return "Ciao " + c.Nome
}

fmt.Println(Contatto{"Anna"}.Saluto())
```

```uscita
Ciao Anna
```

## Variabile non usata {#t-errore-ko}
cosa: Deve fallire: in Go una variabile non usata è un errore.
cerca: prova collaudo go errore

```go
import "fmt"

eta := 35
fmt.Println("ciao")
```
