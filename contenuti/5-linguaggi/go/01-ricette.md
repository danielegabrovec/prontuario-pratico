---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in Go, ognuna completa e da copiare.
---

## Contare le parole di un testo {#ricetta-frequenza-parole}
tipo: ricetta
cosa: Conta quante volte compare ogni parola, ignorando maiuscole e punteggiatura, e le ordina dalla più frequente; a parità vince l’ordine alfabetico.
cerca: parole frequenza contare conteggio mappa ordinare word count istogramma testo
livello: medio
vedi: go.mappa-conta, go.ordina-per

### 1. Normalizzare e dividere il testo
cosa: `ToLower` uniforma le maiuscole, `Fields` divide sugli spazi e `Trim` toglie la punteggiatura ai bordi di ogni parola.

```go
for _, parola := range strings.Fields(strings.ToLower(testo)) {
	parola = strings.Trim(parola, ".,;:!?\"")
}
```

### 2. Contare con una mappa
cosa: Una chiave assente vale zero, quindi `conteggio[parola]++` funziona anche alla prima occorrenza.

```go
conteggio := make(map[string]int)
conteggio[parola]++
```

### 3. Ordinare per frequenza
cosa: Le mappe non hanno ordine: si copiano le coppie in una slice e si ordina con `SortFunc`. `cmp.Or` usa il secondo criterio quando il primo è pari.

```go
slices.SortFunc(risultato, func(a, b Frequenza) int {
	return cmp.Or(cmp.Compare(b.Volte, a.Volte), cmp.Compare(a.Parola, b.Parola))
})
```

### Completo

```go
package main

import (
	"cmp"
	"fmt"
	"slices"
	"strings"
)

type Frequenza struct {
	Parola string
	Volte  int
}

func contaParole(testo string) []Frequenza {
	conteggio := make(map[string]int)
	for _, parola := range strings.Fields(strings.ToLower(testo)) {
		parola = strings.Trim(parola, ".,;:!?\"")
		if parola != "" {
			conteggio[parola]++
		}
	}
	var risultato []Frequenza
	for parola, volte := range conteggio {
		risultato = append(risultato, Frequenza{parola, volte})
	}
	slices.SortFunc(risultato, func(a, b Frequenza) int {
		return cmp.Or(cmp.Compare(b.Volte, a.Volte), cmp.Compare(a.Parola, b.Parola))
	})
	return risultato
}

func main() {
	testo := "Chiama Anna. Anna chiama Marco, poi Marco chiama Giulia!"
	for _, f := range contaParole(testo)[:3] {
		fmt.Printf("%-8s %d\n", f.Parola, f.Volte)
	}
}
```

```uscita
chiama   3
anna     2
marco    2
```

## Leggere e scrivere un file CSV {#ricetta-csv}
tipo: ricetta
cosa: Salva una tabella di contatti in un file CSV e la rilegge. Il pacchetto `encoding/csv` gestisce da solo virgole e virgolette dentro i campi.
cerca: csv leggere scrivere file encoding/csv righe campi virgola tabella foglio excel
concetto: formato.csv-leggi
livello: medio
vedi: go.file-scrivi, go.file-leggi-righe

### 1. Scrivere le righe
cosa: `csv.NewWriter` avvolge il file; `WriteAll` scrive tutte le righe, mette le virgolette dove servono e svuota il buffer.

```go
w := csv.NewWriter(f)
err := w.WriteAll(righe)
```

### 2. Leggere le righe
cosa: `csv.NewReader(f).ReadAll()` restituisce una slice di righe, ognuna una slice di campi.

```go
righe, err := csv.NewReader(f).ReadAll()
```

### Completo

```go
package main

import (
	"encoding/csv"
	"fmt"
	"os"
)

func scrivi(percorso string, righe [][]string) error {
	f, err := os.Create(percorso)
	if err != nil {
		return err
	}
	defer f.Close()
	return csv.NewWriter(f).WriteAll(righe)
}

func leggi(percorso string) ([][]string, error) {
	f, err := os.Open(percorso)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	return csv.NewReader(f).ReadAll()
}

func main() {
	righe := [][]string{
		{"nome", "email"},
		{"Anna Bianchi", "anna@example.com"},
		{"Marco, detto \"Marc\"", "marco@example.com"},
	}
	if err := scrivi("rubrica.csv", righe); err != nil {
		fmt.Println("errore:", err)
		return
	}
	lette, err := leggi("rubrica.csv")
	if err != nil {
		fmt.Println("errore:", err)
		return
	}
	for i, riga := range lette {
		fmt.Printf("%d: %q\n", i, riga)
	}
}
```

```uscita
0: ["nome" "email"]
1: ["Anna Bianchi" "anna@example.com"]
2: ["Marco, detto \"Marc\"" "marco@example.com"]
```

## Creare un servizio HTTP che risponde in JSON {#ricetta-api-json}
tipo: ricetta
cosa: Un piccolo servizio con tre rotte: elenco, dettaglio e creazione di contatti. Il programma si prova da solo con `httptest` e poi termina.
cerca: api rest json server http servemux rotte get post contatti httptest crud
livello: avanzato
vedi: go.rotta-parametro, go.json-marshal, go.mutex

### 1. Definire i dati e l’archivio
cosa: L’archivio tiene i contatti in una slice; un `Mutex` protegge l’accesso, perché ogni richiesta gira in una goroutine diversa.

```go
type Archivio struct {
	mu       sync.Mutex
	contatti []Contatto
}
```

### 2. Rispondere in JSON
cosa: Una funzione di aiuto imposta l’intestazione, il codice di stato e scrive il valore con `json.NewEncoder`.

```go
func scriviJSON(w http.ResponseWriter, stato int, valore any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(stato)
	json.NewEncoder(w).Encode(valore)
}
```

### 3. Registrare le rotte
cosa: Nel modello della rotta si scrivono metodo e parametri; `r.PathValue("id")` legge il valore.

```go
mux.HandleFunc("GET /contatti", a.elenco)
mux.HandleFunc("GET /contatti/{id}", a.dettaglio)
mux.HandleFunc("POST /contatti", a.crea)
```

### Completo

```go
package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
)

type Contatto struct {
	ID    int    `json:"id"`
	Nome  string `json:"nome"`
	Email string `json:"email"`
}

type Archivio struct {
	mu       sync.Mutex
	contatti []Contatto
}

func scriviJSON(w http.ResponseWriter, stato int, valore any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(stato)
	json.NewEncoder(w).Encode(valore)
}

func (a *Archivio) elenco(w http.ResponseWriter, r *http.Request) {
	a.mu.Lock()
	defer a.mu.Unlock()
	scriviJSON(w, http.StatusOK, a.contatti)
}

func (a *Archivio) dettaglio(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, "id non valido", http.StatusBadRequest)
		return
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	for _, c := range a.contatti {
		if c.ID == id {
			scriviJSON(w, http.StatusOK, c)
			return
		}
	}
	http.Error(w, "contatto assente", http.StatusNotFound)
}

func (a *Archivio) crea(w http.ResponseWriter, r *http.Request) {
	var c Contatto
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, "JSON non valido", http.StatusBadRequest)
		return
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	c.ID = len(a.contatti) + 1
	a.contatti = append(a.contatti, c)
	scriviJSON(w, http.StatusCreated, c)
}

func main() {
	a := &Archivio{}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /contatti", a.elenco)
	mux.HandleFunc("GET /contatti/{id}", a.dettaglio)
	mux.HandleFunc("POST /contatti", a.crea)
	srv := httptest.NewServer(mux)
	defer srv.Close()

	chiedi := func(metodo, percorso, corpo string) {
		req, _ := http.NewRequest(metodo, srv.URL+percorso, strings.NewReader(corpo))
		risposta, err := http.DefaultClient.Do(req)
		if err != nil {
			fmt.Println(err)
			return
		}
		defer risposta.Body.Close()
		dati, _ := io.ReadAll(risposta.Body)
		fmt.Println(metodo, percorso, risposta.StatusCode, strings.TrimSpace(string(dati)))
	}
	chiedi("POST", "/contatti", `{"nome":"Anna","email":"anna@example.com"}`)
	chiedi("GET", "/contatti/1", "")
	chiedi("GET", "/contatti/9", "")
	chiedi("GET", "/contatti", "")
}
```

```uscita
POST /contatti 201 {"id":1,"nome":"Anna","email":"anna@example.com"}
GET /contatti/1 200 {"id":1,"nome":"Anna","email":"anna@example.com"}
GET /contatti/9 404 contatto assente
GET /contatti 200 [{"id":1,"nome":"Anna","email":"anna@example.com"}]
```

## Elaborare in parallelo con un gruppo di lavoratori {#ricetta-worker-pool}
tipo: ricetta
cosa: Tre goroutine prendono i lavori da un canale e mandano i risultati su un altro. Un `WaitGroup` chiude il canale dei risultati quando tutte hanno finito.
cerca: worker pool lavoratori goroutine canali parallelo waitgroup coda lavori concorrenza
livello: avanzato
vedi: go.waitgroup, go.canale

### 1. Avviare i lavoratori
cosa: Ogni lavoratore legge dal canale dei lavori finché viene chiuso e scrive il risultato sull’altro canale.

```go
for n := range lavori {
	risultati <- Risultato{n, n * n}
}
```

### 2. Inviare i lavori e chiudere
cosa: Chi invia chiude il canale dei lavori: i lavoratori escono dal `range` e il gruppo si completa.

```go
for n := 1; n <= 8; n++ {
	lavori <- n
}
close(lavori)
```

### 3. Chiudere i risultati e raccoglierli
cosa: Una goroutine aspetta `wg.Wait()` e poi chiude `risultati`, così il `range` principale termina. L’ordine di arrivo è casuale: si ordina prima di stampare.

```go
go func() {
	wg.Wait()
	close(risultati)
}()
```

### Completo

```go
package main

import (
	"fmt"
	"slices"
	"sync"
)

type Risultato struct {
	Numero, Quadrato int
}

func lavoratore(lavori <-chan int, risultati chan<- Risultato, wg *sync.WaitGroup) {
	defer wg.Done()
	for n := range lavori {
		risultati <- Risultato{n, n * n}
	}
}

func main() {
	lavori := make(chan int)
	risultati := make(chan Risultato)
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go lavoratore(lavori, risultati, &wg)
	}
	go func() {
		for n := 1; n <= 8; n++ {
			lavori <- n
		}
		close(lavori)
	}()
	go func() {
		wg.Wait()
		close(risultati)
	}()
	var tutti []Risultato
	for r := range risultati {
		tutti = append(tutti, r)
	}
	slices.SortFunc(tutti, func(a, b Risultato) int { return a.Numero - b.Numero })
	for _, r := range tutti {
		fmt.Println(r.Numero, r.Quadrato)
	}
}
```

```uscita
1 1
2 4
3 9
4 16
5 25
6 36
7 49
8 64
```
