---
argomento: cicli
titolo: Cicli
intro: In Go esiste una sola parola per i cicli, for, che copre il contatore, la condizione, il ciclo infinito e range sulle collezioni.
---

## Ripetere un numero di volte {#per}
sintassi: for inizio; condizione; passo { … }
cosa: Il ciclo classico a tre parti: inizializzazione, condizione controllata a ogni giro e istruzione finale. Le tre parti sono separate da punto e virgola, senza parentesi.
cerca: for contatore ciclo ripetere indice i++ iterare numero volte
concetto: ciclo.per
livello: base
ex: pl:go/go-basi#4

Dalla versione 1.22 ogni giro ha la propria copia di `i`: le chiusure create nel ciclo non condividono più la variabile.

```go
import "fmt"

for i := 0; i < 3; i++ {
	fmt.Println("giro", i)
}
```

```uscita
giro 0
giro 1
giro 2
```

## Ripetere finché una condizione è vera {#finche}
sintassi: for condizione { … }
cosa: Con la sola condizione `for` fa da `while`: ripete finché è vera, controllandola prima di ogni giro.
cerca: while finche condizione ciclo for senza contatore do while ripetere
concetto: ciclo.finche
livello: base

Per eseguire il blocco almeno una volta (do-while) scrivi `for { … ; if !condizione { break } }`.

```go
import "fmt"

n := 100
for n > 10 {
	n /= 2
}
fmt.Println(n)
```

```uscita
6
```

## Scorrere gli elementi di una slice {#per-ogni}
sintassi: for _, elemento := range slice { … }
cosa: `range` restituisce indice ed elemento a ogni giro. Con `_` scarti l’indice che non ti serve.
cerca: foreach range scorrere elementi slice array ciclo for each iterare
concetto: ciclo.per-ogni
livello: base
ex: pl:go/go-dati#3

L’elemento è una copia: modificarlo non cambia la slice. Per modificarla scrivi `slice[i] = …`.

```go
import "fmt"

nomi := []string{"Anna", "Marco", "Giulia"}
for _, nome := range nomi {
	fmt.Println(nome)
}
```

```uscita
Anna
Marco
Giulia
```

## Scorrere con l’indice {#per-indice}
sintassi: for i, elemento := range slice { … }
cosa: Usa entrambi i valori di `range` quando serve anche la posizione. Con la sola `for i := range slice` ottieni solo gli indici.
cerca: indice enumerate range posizione contatore elemento i for indici
concetto: ciclo.per-indice
livello: base

```go
import "fmt"

nomi := []string{"Anna", "Marco", "Giulia"}
for i, nome := range nomi {
	fmt.Println(i+1, nome)
}
```

```uscita
1 Anna
2 Marco
3 Giulia
```

## Uscire da un ciclo {#interrompi}
sintassi: break
cosa: `break` ferma il ciclo più interno che lo contiene. Un `for` senza condizione gira all’infinito finché non incontra un `break` o un `return`.
cerca: break uscire ciclo infinito interrompere fermare for loop
concetto: ciclo.interrompi
livello: base

Dentro uno `switch` o un `select`, `break` esce solo da quelli: per uscire dal ciclo serve un’etichetta.

```go
import "fmt"

for i := 1; ; i++ {
	if i*i > 50 {
		fmt.Println("primo quadrato oltre 50:", i*i)
		break
	}
}
```

```uscita
primo quadrato oltre 50: 64
```

## Saltare all’iterazione successiva {#continua}
sintassi: continue
cosa: `continue` salta il resto del giro e passa al successivo; nel ciclo a tre parti esegue comunque il passo finale.
cerca: continue saltare iterazione successiva ciclo salto filtro dispari
concetto: ciclo.continua
livello: base

```go
import "fmt"

for i := 1; i <= 6; i++ {
	if i%2 == 0 {
		continue
	}
	fmt.Println(i)
}
```

```uscita
1
3
5
```

## Uscire da due cicli con un’etichetta {#etichetta}
sintassi: nome: for … { … break nome }
cosa: Un’etichetta prima di un `for` permette a `break` e `continue` di riferirsi a quel ciclo anche da uno annidato.
cerca: label etichetta break continue cicli annidati goto uscire due cicli
livello: avanzato

L’etichetta si scrive prima del `for` e si cita senza i due punti.

```go
import "fmt"

esterno:
for i := 1; i <= 3; i++ {
	for j := 1; j <= 3; j++ {
		if i*j == 4 {
			break esterno
		}
		fmt.Println(i, j)
	}
}
```

```uscita
1 1
1 2
1 3
2 1
```
