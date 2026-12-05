---
argomento: test
titolo: Test con il pacchetto testing
intro: I test stanno in file con nome che finisce in _test.go, accanto al codice. Le funzioni TestXxx si lanciano con go test. Gli esempi si compilano, ma non si eseguono qui.
---

## Scrivere un test {#test-crea}
sintassi: func TestNome(t *testing.T) { … t.Errorf(formato, …) }
cosa: Una funzione che inizia con `Test` e riceve `*testing.T` è un test. `t.Errorf` segna il fallimento e continua; `t.Fatalf` lo segna e ferma il test.
cerca: testing test TestXxx t.Errorf t.Fatal unit test _test.go verifica asserzione
concetto: test.crea
livello: base
prova: compila
vedi: go.test-tabella, go.go-test
ex: pl:go/go-strumenti#4

Il file si chiama `somma_test.go` e sta nella stessa cartella del codice. Go non ha `assert`: si usa un normale `if`.

```go
import "testing"

func Somma(a, b int) int { return a + b }

func TestSomma(t *testing.T) {
	if risultato := Somma(2, 3); risultato != 5 {
		t.Errorf("Somma(2, 3) = %d; atteso 5", risultato)
	}
}
```

## Provare più casi con una tabella {#test-tabella}
sintassi: casi := []struct{ … }{ … } · for _, c := range casi
cosa: Una slice di casi con ingressi e risultato atteso, percorsa da un ciclo, è lo stile di Go per i test con più dati: aggiungere un caso significa aggiungere una riga.
cerca: table driven test tabella casi t.Run sottotest parametrici dati multipli subtest
concetto: test.parametrici
livello: medio
prova: compila

Dentro il ciclo, `t.Run(nome, func(t *testing.T) { … })` crea un sottotest con il suo nome, che puoi eseguire da solo con `-run`.

```go
import "testing"

func Somma(a, b int) int { return a + b }

func TestSommaTabella(t *testing.T) {
	casi := []struct{ a, b, atteso int }{{2, 3, 5}, {0, 0, 0}, {-2, -3, -5}}
	for _, c := range casi {
		if r := Somma(c.a, c.b); r != c.atteso {
			t.Errorf("Somma(%d, %d) = %d; atteso %d", c.a, c.b, r, c.atteso)
		}
	}
}
```

## Misurare le prestazioni con un benchmark {#test-benchmark}
sintassi: func BenchmarkNome(b *testing.B) { for b.Loop() { … } }
cosa: Un benchmark ripete il codice finché il tempo misurato è affidabile. `b.Loop()` governa il ciclo; si lancia con `go test -bench .`.
cerca: benchmark bench b.Loop b.N prestazioni tempo misurare ns/op testing.B velocità
livello: avanzato
da: Go 1.24
prova: compila

Prima della 1.24 il ciclo era `for i := 0; i < b.N; i++`. Aggiungi `-benchmem` per vedere anche le allocazioni.

```go
import "testing"

func Somma(a, b int) int { return a + b }

func BenchmarkSomma(b *testing.B) {
	for b.Loop() {
		Somma(2, 3)
	}
}
```

## Eseguire i test {#go-test}
sintassi: go test ./... · go test -run Nome · go test -cover
cosa: `go test ./...` esegue i test di tutti i pacchetti. `-v` mostra ogni test, `-run` ne sceglie alcuni per nome (anche un sottotest), `-cover` misura la copertura.
cerca: go test eseguire test run cover copertura verbose race ./... comando
concetto: test.esegui
livello: base
prova: fermo
ex: pl:go/go-strumenti#4

`go test -race ./...` cerca gli accessi concorrenti non protetti; richiede un compilatore C sulla maggior parte dei sistemi.

```bash
go test ./...
go test -v -run TestSomma ./...
go test -cover ./...
```
