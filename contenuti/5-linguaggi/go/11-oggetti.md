---
argomento: oggetti
titolo: Strutture, metodi ed embedding
intro: Go non ha classi: i dati stanno in una struct, i metodi si dichiarano fuori e il riuso passa dall’embedding, non dall’ereditarietà.
---

## Definire una struttura dati {#struct}
sintassi: type Nome struct { Campo tipo }
cosa: Una struct raggruppa campi con nome e tipo. Si crea con un letterale, indicando i campi per nome; quelli omessi restano al valore zero.
cerca: struct struttura tipo campi record oggetto letterale type definire dati
concetto: oggetto.struttura-dati
livello: base
ex: pl:go/go-dati#5

Con `Printf("%+v", c)` vedi anche i nomi dei campi. I campi con iniziale maiuscola sono visibili da altri pacchetti.

```go
import "fmt"

type Contatto struct {
	Nome  string
	Email string
	Eta   int
}

c := Contatto{Nome: "Anna", Email: "anna@example.com"}
c.Eta = 34
fmt.Println(c.Nome, c.Eta, c)
```

```uscita
Anna 34 {Anna anna@example.com 34}
```

## Definire un metodo {#metodo}
sintassi: func (r Tipo) Nome(parametri) risultato { … }
cosa: Un metodo è una funzione con un ricevitore tra `func` e il nome. Con il ricevitore per valore lavora su una copia.
cerca: metodo method ricevitore receiver funzione associata tipo struct classe
concetto: oggetto.metodo
livello: base

Si chiama con la notazione a punto: `c.NomeCompleto()`.

```go
package main

import "fmt"

type Contatto struct{ Nome, Cognome string }

func (c Contatto) NomeCompleto() string {
	return c.Nome + " " + c.Cognome
}

func main() {
	fmt.Println(Contatto{"Anna", "Bianchi"}.NomeCompleto())
}
```

```uscita
Anna Bianchi
```

## Modificare l’oggetto con un metodo a puntatore {#metodo-puntatore}
sintassi: func (r *Tipo) Nome(…) { r.campo = … }
cosa: Con il ricevitore a puntatore il metodo lavora sull’oggetto originale e può modificarlo. Con il ricevitore per valore le modifiche si perdono.
cerca: ricevitore puntatore pointer receiver modificare stato mutare metodo asterisco
livello: medio

Se un metodo ha il ricevitore a puntatore, usalo a puntatore anche per gli altri metodi del tipo: lo stile resta uniforme.

```go
import "fmt"

type Rubrica struct{ Nomi []string }

func (r *Rubrica) Aggiungi(nome string) {
	r.Nomi = append(r.Nomi, nome)
}

r := Rubrica{}
r.Aggiungi("Anna")
r.Aggiungi("Marco")
fmt.Println(r.Nomi)
```

```uscita
[Anna Marco]
```

## Scrivere un costruttore {#costruttore}
sintassi: func NuovoTipo(parametri) *Tipo
cosa: Go non ha costruttori: per convenzione si scrive una funzione `NuovoTipo` (o `New`) che imposta i valori iniziali e restituisce l’oggetto.
cerca: costruttore new constructor factory inizializzare oggetto creare istanza
concetto: oggetto.costruttore
livello: base

Restituire un puntatore evita copie e permette di usare i metodi a puntatore.

```go
package main

import "fmt"

type Contatto struct{ Nome, Email string }

func NuovoContatto(nome string) *Contatto {
	return &Contatto{Nome: nome, Email: nome + "@example.com"}
}

func main() {
	fmt.Println(*NuovoContatto("anna"))
}
```

```uscita
{anna anna@example.com}
```

## Riusare i campi di un altro tipo con l’embedding {#embedding}
sintassi: type B struct { A; … }
cosa: Un campo senza nome, scritto solo con il tipo, incorpora i campi e i metodi di quel tipo, che si usano come se fossero propri. È l’alternativa Go all’ereditarietà.
cerca: embedding incorporare ereditarietà composizione struct anonima campo promosso extends
concetto: oggetto.eredita
livello: medio

Non è ereditarietà: `Contatto` non è una `Persona`. Si può comunque passare `c.Persona` dove serve una `Persona`.

```go
import "fmt"

type Persona struct{ Nome string }

func (p Persona) Saluta() string { return "Ciao, " + p.Nome }

type Contatto struct {
	Persona
	Email string
}

c := Contatto{Persona{"Anna"}, "anna@example.com"}
fmt.Println(c.Saluta(), c.Nome)
```

```uscita
Ciao, Anna Anna
```

## Rappresentare un oggetto come testo {#stringer}
sintassi: func (t Tipo) String() string
cosa: Se un tipo ha il metodo `String`, `fmt.Println` e `%v` lo usano per stamparlo. Il tipo soddisfa l’interfaccia `fmt.Stringer`.
cerca: string stringer tostring stampare oggetto rappresentazione testo fmt print
concetto: oggetto.testo
livello: base

Dentro `String` non stampare il valore con `%v` dello stesso tipo: richiamerebbe `String` all’infinito.

```go
package main

import "fmt"

type Contatto struct{ Nome, Telefono string }

func (c Contatto) String() string {
	return c.Nome + " (" + c.Telefono + ")"
}

func main() {
	fmt.Println(Contatto{"Anna", "333 000 0101"})
}
```

```uscita
Anna (333 000 0101)
```
