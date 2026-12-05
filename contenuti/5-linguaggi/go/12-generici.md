---
argomento: generici
titolo: Interfacce e generici
intro: Le interfacce di Go si soddisfano in modo implicito: serve solo avere i metodi richiesti. I generici (dalla versione 1.18) usano parametri di tipo con vincoli.
---

## Definire un’interfaccia {#interfaccia}
sintassi: type Nome interface { Metodo() tipo }
cosa: Un’interfaccia è un elenco di metodi. Una variabile di quel tipo può contenere qualsiasi valore che ha quei metodi.
cerca: interface interfaccia contratto metodi astrazione tipo definire duck typing
concetto: interfaccia.definisci
livello: base
vedi: go.implementa, go.tipo-asserzione
ex: pl:go/go-ref-tipi-json-file#1

Tieni le interfacce piccole, di uno o due metodi: sono le più riusabili.

```go
import "fmt"

type Descrivibile interface {
	Descrivi() string
}

type Contatto struct{ Nome string }

func (c Contatto) Descrivi() string { return "contatto " + c.Nome }

var d Descrivibile = Contatto{"Anna"}
fmt.Println(d.Descrivi())
```

```uscita
contatto Anna
```

## Implementare un’interfaccia {#implementa}
sintassi: (nessuna dichiarazione: servono i metodi dell’interfaccia)
cosa: In Go non si scrive `implements`: un tipo soddisfa l’interfaccia se ha tutti i suoi metodi. Così tipi diversi si usano allo stesso modo.
cerca: implements implementare interfaccia implicita polimorfismo tipi diversi metodi soddisfare
concetto: interfaccia.implementa
livello: base

Il compilatore controlla l’assegnazione. Per verificarla a tempo di compilazione: `var _ Chiamabile = Persona{}`.

```go
import "fmt"

type Chiamabile interface{ Telefono() string }

type Persona struct{ Numero string }
type Ufficio struct{ Interno string }

func (p Persona) Telefono() string { return p.Numero }

func (u Ufficio) Telefono() string { return "centralino " + u.Interno }

for _, c := range []Chiamabile{Persona{"333 000 0101"}, Ufficio{"12"}} {
	fmt.Println(c.Telefono())
}
```

```uscita
333 000 0101
centralino 12
```

## Recuperare il tipo concreto da un’interfaccia {#tipo-asserzione}
sintassi: valore, ok := interfaccia.(Tipo)
cosa: L’asserzione di tipo estrae il valore concreto da un’interfaccia o da `any`. Con la forma a due valori non va in panic se il tipo non corrisponde.
cerca: type assertion asserzione tipo any interface cast downcast ok
livello: medio
ex: pl:go/go-ref-tipi-json-file#2

Senza `ok`, un tipo sbagliato provoca un panic. Per più tipi usa un type switch.

```go
import "fmt"

var dato any = "Anna"
testo, ok := dato.(string)
numero, ok2 := dato.(int)
fmt.Println(testo, ok, numero, ok2)
```

```uscita
Anna true 0 false
```

## Scrivere una funzione generica {#generica}
sintassi: func Nome[T any](parametro T) T
cosa: Tra parentesi quadre dopo il nome dichiari un parametro di tipo. La funzione lavora con qualsiasi tipo e il compilatore lo deduce dagli argomenti.
cerca: generics generico parametro di tipo T any funzione generica template tipo
concetto: interfaccia.generico-funzione
livello: medio
da: Go 1.18
vedi: go.vincolo, go.tipo-generico
ex: pl:go/go-ref-tipi-json-file#3

Di solito il tipo si deduce: non serve scrivere `Primo[int](…)`.

```go
import "fmt"

func Primo[T any](elementi []T) T {
	return elementi[0]
}

fmt.Println(Primo([]string{"Anna", "Marco"}), Primo([]int{7, 8}))
```

```uscita
Anna 7
```

## Scrivere un tipo generico {#tipo-generico}
sintassi: type Pila[T any] struct { … } · func (p *Pila[T]) Metodo()
cosa: Anche una struct può avere un parametro di tipo. I metodi lo ripetono nel ricevitore e lo usano nei campi e nelle firme.
cerca: tipo generico struct pila stack generics lista parametro di tipo metodi
concetto: interfaccia.generico-tipo
livello: avanzato
da: Go 1.18

I metodi non possono avere parametri di tipo propri: solo quelli del tipo.

```go
import "fmt"

type Pila[T any] struct{ elementi []T }
func (p *Pila[T]) Metti(x T) { p.elementi = append(p.elementi, x) }

func (p *Pila[T]) Togli() T {
	ultimo := p.elementi[len(p.elementi)-1]
	p.elementi = p.elementi[:len(p.elementi)-1]
	return ultimo
}

var p Pila[string]
p.Metti("Anna")
p.Metti("Marco")
fmt.Println(p.Togli(), p.Togli())
```

```uscita
Marco Anna
```

## Limitare i tipi ammessi con un vincolo {#vincolo}
sintassi: type Numero interface { ~int | ~float64 }
cosa: Il vincolo elenca i tipi ammessi per il parametro `T`; solo così puoi usare operatori come `+` o `<`. La tilde include i tipi definiti sopra quello base.
cerca: vincolo constraint cmp.Ordered union tipi ammessi tilde generics numeri operatori
concetto: interfaccia.vincolo
livello: avanzato
da: Go 1.18

La libreria standard offre `cmp.Ordered` per tutti i tipi che si possono ordinare.

```go
import "fmt"

type Numero interface {
	~int | ~float64
}

func Somma[T Numero](valori []T) T {
	var totale T
	for _, v := range valori {
		totale += v
	}
	return totale
}

fmt.Println(Somma([]int{1, 2, 3}), Somma([]float64{0.5, 1.5}))
```

```uscita
6 2
```
