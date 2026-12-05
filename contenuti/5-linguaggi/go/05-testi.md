---
argomento: testi
titolo: Testi (stringhe)
intro: Le stringhe di Go sono sequenze di byte UTF-8, immutabili. Il pacchetto strings fa quasi tutto; per i caratteri si usano le rune.
---

## Contare i caratteri di un testo {#lunghezza}
sintassi: len(testo) · utf8.RuneCountInString(testo)
cosa: `len` conta i byte, non i caratteri. Per contare i caratteri Unicode usa `utf8.RuneCountInString` o `len([]rune(testo))`.
cerca: len lunghezza stringa caratteri byte rune utf8 count unicode accenti vuoto
concetto: testo.lunghezza
livello: base

Una lettera accentata occupa due byte. Per sapere se un testo è vuoto confronta con `""`.

```go
import (
	"fmt"
	"unicode/utf8"
)

testo := "città"
fmt.Println(len(testo), utf8.RuneCountInString(testo))
```

```uscita
6 5
```

## Unire due testi {#concatena}
sintassi: a + b · a += b
cosa: L’operatore `+` concatena due stringhe e crea un testo nuovo; `+=` aggiunge in fondo a una variabile.
cerca: concatenare unire stringhe più append aggiungere testo
concetto: testo.concatena
livello: base

In un ciclo con molte aggiunte usa `strings.Builder`: ogni `+` copia l’intero testo.

```go
import "fmt"

nome := "Anna"
cognome := "Bianchi"
completo := nome + " " + cognome
completo += "!"
fmt.Println(completo)
```

```uscita
Anna Bianchi!
```

## Costruire un testo con strings.Builder {#builder}
sintassi: var sb strings.Builder · sb.WriteString(testo) · sb.String()
cosa: Accumula pezzi di testo senza ricopiare ogni volta: è il modo efficiente per costruire una stringa in un ciclo.
cerca: builder strings.Builder WriteString concatenare ciclo efficiente buffer
concetto: testo.concatena
livello: medio

`strings.Builder` implementa `io.Writer`: puoi scriverci con `fmt.Fprintf`. Non copiarlo dopo il primo uso.

```go
import (
	"fmt"
	"strings"
)

var sb strings.Builder
for i := 1; i <= 3; i++ {
	fmt.Fprintf(&sb, "riga %d;", i)
}
fmt.Println(sb.String(), sb.Len())
```

```uscita
riga 1;riga 2;riga 3; 21
```

## Inserire valori in un testo {#interpola}
sintassi: fmt.Sprintf(formato, valori…)
cosa: `Sprintf` costruisce una stringa da un formato con segnaposto: `%s` testo, `%d` intero, `%.2f` decimale con due cifre, `%%` il simbolo percento.
cerca: sprintf format interpolazione template segnaposto printf formattare stringa
concetto: testo.interpola
livello: base

`%v` stampa qualsiasi valore nel formato predefinito.

```go
import "fmt"

nome, minuti := "Anna", 12
messaggio := fmt.Sprintf("%s ha chiamato per %d minuti (%.1f%%)", nome, minuti, 12.0/60*100)
fmt.Println(messaggio)
```

```uscita
Anna ha chiamato per 12 minuti (20.0%)
```

## Convertire in maiuscolo o minuscolo {#maiuscolo}
sintassi: strings.ToUpper(testo) · strings.ToLower(testo)
cosa: Restituiscono una copia del testo con tutte le lettere maiuscole o minuscole. Funzionano anche con le lettere accentate.
cerca: toupper tolower maiuscolo minuscolo case uppercase lowercase equalfold
concetto: testo.maiuscolo
livello: base

Per confrontare due testi ignorando le maiuscole usa `strings.EqualFold(a, b)`, senza creare copie.

```go
import (
	"fmt"
	"strings"
)

nome := "Anna Bianchi"
fmt.Println(strings.ToUpper(nome))
fmt.Println(strings.ToLower(nome))
```

```uscita
ANNA BIANCHI
anna bianchi
```

## Togliere gli spazi ai bordi {#rimuovi-spazi}
sintassi: strings.TrimSpace(testo) · strings.Trim(testo, caratteri)
cosa: `TrimSpace` toglie spazi, tabulazioni e a capo da inizio e fine. `Trim` toglie i caratteri indicati.
cerca: trim spazi bordi pulire strip whitespace TrimLeft TrimRight a capo
concetto: testo.rimuovi-spazi
livello: base

`Trim` considera il secondo argomento come un insieme di caratteri, non come un prefisso. Per un prefisso preciso usa `TrimPrefix`.

```go
import (
	"fmt"
	"strings"
)

fmt.Printf("[%s]\n", strings.TrimSpace("  Roma \n"))
fmt.Println(strings.Trim("--Roma--", "-"))
```

```uscita
[Roma]
Roma
```

## Verificare se un testo contiene un altro {#contiene}
sintassi: strings.Contains(testo, parte) · strings.ContainsAny(testo, caratteri)
cosa: `Contains` è vero se la parte compare nel testo; `ContainsAny` se compare almeno uno dei caratteri indicati.
cerca: contains cercare sottostringa includes presente testo contiene
concetto: testo.contiene
livello: base

```go
import (
	"fmt"
	"strings"
)

email := "anna@example.com"
fmt.Println(strings.Contains(email, "@"), strings.ContainsAny(email, "qwz"))
```

```uscita
true false
```

## Verificare come inizia o finisce un testo {#inizia-con}
sintassi: strings.HasPrefix(testo, prefisso) · strings.HasSuffix(testo, suffisso)
cosa: Controllano se il testo comincia o termina con la parte indicata. Utili per prefissi di nomi e per le estensioni dei file.
cerca: hasprefix hassuffix startswith endswith inizia finisce estensione prefisso suffisso
concetto: testo.inizia-con
livello: base

Per togliere anche il prefisso in un solo passo usa `strings.CutPrefix`.

```go
import (
	"fmt"
	"strings"
)

file := "rubrica.csv"
fmt.Println(strings.HasPrefix(file, "rub"), strings.HasSuffix(file, ".csv"))
```

```uscita
true true
```

## Trovare la posizione di un testo {#posizione}
sintassi: strings.Index(testo, parte) · strings.LastIndex(testo, parte)
cosa: Restituisce la posizione in byte della prima (o ultima) occorrenza, oppure -1 se non c’è.
cerca: index indexof lastindex posizione trovare cercare sottostringa find
concetto: testo.posizione
livello: base

La posizione è in byte: con testi accentati non coincide con il numero di caratteri.

```go
import (
	"fmt"
	"strings"
)

email := "anna@example.com"
fmt.Println(strings.Index(email, "@"), strings.Index(email, "#"), strings.LastIndex(email, "."))
```

```uscita
4 -1 12
```

## Estrarre una parte di un testo {#sottostringa}
sintassi: testo[inizio:fine]
cosa: Una fetta di stringa prende i byte da `inizio` a `fine` escluso. Un indice può mancare: `testo[:4]` parte dall’inizio, `testo[6:]` va fino alla fine.
cerca: substring slice fetta sottostringa estrarre taglio intervallo indici
concetto: testo.sottostringa
livello: base

Con caratteri multibyte si può tagliare a metà una lettera: converti prima in `[]rune`.

```go
import "fmt"

testo := "Roma, Italia"
fmt.Println(testo[:4], testo[6:])
```

```uscita
Roma Italia
```

## Leggere un carattere per posizione {#carattere}
sintassi: []rune(testo)[posizione]
cosa: `testo[i]` dà un byte. Per ottenere il carattere convertito in `rune` metti prima il testo in una slice di rune.
cerca: carattere rune char indice posizione byte unicode accento lettera
concetto: testo.carattere
livello: medio

Un ciclo `for _, r := range testo` scorre già i caratteri uno alla volta.

```go
import "fmt"

testo := "città"
lettere := []rune(testo)
fmt.Println(string(lettere[4]), testo[0])
```

```uscita
à 99
```

## Dividere un testo in parti {#dividi}
sintassi: strings.Split(testo, separatore) · strings.Fields(testo)
cosa: `Split` taglia a ogni separatore e restituisce una slice; `Fields` divide sugli spazi di qualsiasi tipo e ignora quelli ripetuti.
cerca: split fields dividere separare csv spezzare tokenizzare parole
concetto: testo.dividi
livello: base

`Split` con un testo vuoto restituisce una slice con un solo elemento vuoto.

```go
import (
	"fmt"
	"strings"
)

riga := "Anna,Bianchi,Roma"
parti := strings.Split(riga, ",")
fmt.Println(len(parti), parti[2])
fmt.Println(strings.Fields("  uno  due tre "))
```

```uscita
3 Roma
[uno due tre]
```

## Dividere al primo separatore {#taglia}
sintassi: strings.Cut(testo, separatore) (prima, dopo, trovato)
cosa: Divide il testo in due parti al primo separatore e dice se l’ha trovato: comodo per coppie `chiave=valore`.
cerca: cut dividere una volta primo separatore chiave valore split coppia
concetto: testo.dividi
livello: base
da: Go 1.18

```go
import (
	"fmt"
	"strings"
)

chiave, valore, trovato := strings.Cut("citta=Roma", "=")
fmt.Println(chiave, valore, trovato)
```

```uscita
citta Roma true
```

## Unire gli elementi con un separatore {#unisci-lista}
sintassi: strings.Join(elementi, separatore)
cosa: Concatena una slice di stringhe inserendo il separatore tra un elemento e il successivo.
cerca: join unire elenco separatore virgola slice stringhe implode
concetto: testo.unisci-lista
livello: base

`Join` vuole `[]string`: per altri tipi converti prima gli elementi.

```go
import (
	"fmt"
	"strings"
)

nomi := []string{"Anna", "Marco", "Giulia"}
fmt.Println(strings.Join(nomi, ", "))
```

```uscita
Anna, Marco, Giulia
```

## Sostituire una parte di un testo {#sostituisci}
sintassi: strings.ReplaceAll(testo, vecchio, nuovo) · strings.Replace(testo, vecchio, nuovo, quante)
cosa: `ReplaceAll` sostituisce tutte le occorrenze; `Replace` solo le prime `quante` (con -1 tutte).
cerca: replace replaceall sostituire cambiare testo rimpiazzare occorrenze
concetto: testo.sostituisci
livello: base

Le stringhe sono immutabili: la funzione restituisce una copia, l’originale non cambia.

```go
import (
	"fmt"
	"strings"
)

telefono := "333 000 0101"
fmt.Println(strings.ReplaceAll(telefono, " ", "-"))
fmt.Println(strings.Replace(telefono, "0", "9", 2))
```

```uscita
333-000-0101
333 990 0101
```

## Invertire un testo {#inverti}
sintassi: slices.Reverse([]rune(testo))
cosa: Go non ha una funzione per invertire una stringa: converti in `[]rune`, inverti la slice e riconverti.
cerca: reverse invertire stringa rovesciare testo rune al contrario
concetto: testo.inverti
livello: medio
da: Go 1.21

Con le rune l’inversione funziona anche con le lettere accentate.

```go
import (
	"fmt"
	"slices"
)

lettere := []rune("Anna Bianchi")
slices.Reverse(lettere)
fmt.Println(string(lettere))
```

```uscita
ihcnaiB annA
```

## Scrivere un testo su più righe {#multiriga}
cosa: Tra apici inversi la stringa è «grezza»: va a capo dove vai a capo tu e il backslash non è speciale. Comoda per JSON, SQL e percorsi.
cerca: raw string multiriga backtick apici inversi heredoc più righe letterale
concetto: testo.multiriga
livello: base

Una stringa grezza non può contenere l’apice inverso stesso.

```go
import "fmt"

testo := `Prima riga
seconda riga con \n letterale`
fmt.Println(testo)
```

```uscita
Prima riga
seconda riga con \n letterale
```

## Convertire un testo in byte e viceversa {#codifica}
sintassi: []byte(testo) · string(dati)
cosa: La conversione a `[]byte` copia i byte UTF-8 del testo; `string(dati)` ricostruisce il testo. Serve per file, rete e hash.
cerca: byte slice utf8 encoding codifica stringa bytes conversione dati
concetto: testo.codifica
livello: avanzato

```go
import "fmt"

dati := []byte("Ciao")
fmt.Println(dati, string(dati[:2]))
```

```uscita
[67 105 97 111] Ci
```
