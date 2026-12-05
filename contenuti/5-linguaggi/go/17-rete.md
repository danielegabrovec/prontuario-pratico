---
argomento: rete
titolo: Rete, HTTP e JSON
intro: Server e client HTTP stanno nella libreria standard (net/http), con encoding/json per i dati. Gli esempi con un server usano httptest: rispondono a sé stessi e terminano.
---

## Avviare un server HTTP {#server}
sintassi: http.ListenAndServe(indirizzo, gestore) · httptest.NewServer(gestore)
cosa: Un gestore è una funzione che riceve `ResponseWriter` e `Request`. `ListenAndServe` lo serve su una porta; `httptest.NewServer` avvia un server di prova su una porta libera e fornisce `srv.URL`.
cerca: server http listenandserve handlerfunc httptest net/http web servire porta risposta
concetto: rete.server
livello: medio
vedi: go.get, go.rotta-parametro

In un programma vero scrivi `http.ListenAndServe(":8080", mux)`. Per rispondere in JSON usa `json.NewEncoder(w).Encode(valore)`. Qui l’errore di `http.Get` è ignorato solo per brevità.

```go
import (
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
)

srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
	fmt.Fprint(w, "Ciao dal server")
}))
defer srv.Close()
r, _ := http.Get(srv.URL)
corpo, _ := io.ReadAll(r.Body)
fmt.Println(r.StatusCode, string(corpo))
```

```uscita
200 Ciao dal server
```

## Fare una richiesta GET {#get}
sintassi: http.Get(url) (*http.Response, error)
cosa: Invia una richiesta GET e restituisce la risposta. Controlla `StatusCode`, leggi il corpo con `io.ReadAll` e chiudilo sempre con `defer risposta.Body.Close()`.
cerca: http get richiesta scaricare pagina client status code body io.ReadAll fetch
concetto: rete.get
livello: base
prova: fermo

`http.Get` non dà errore per un 404: guarda `StatusCode`. Per timeout e intestazioni usa un `http.Client` con `Timeout`.

```go
import (
	"fmt"
	"io"
	"net/http"
)

risposta, err := http.Get("https://example.com/contatti")
if err != nil {
	fmt.Println(err)
	return
}
defer risposta.Body.Close()
corpo, _ := io.ReadAll(risposta.Body)
fmt.Println(risposta.StatusCode, len(corpo))
```

## Definire una rotta con un parametro {#rotta-parametro}
sintassi: mux.HandleFunc("GET /contatti/{id}", gestore) · r.PathValue("id")
cosa: Dalla versione 1.22 il `ServeMux` accetta nel modello il metodo HTTP e segmenti variabili tra graffe; `r.PathValue` legge il valore.
cerca: servemux rotta route parametro percorso pathvalue pattern metodo get {id} handlefunc router
concetto: rete.rotta-parametro
livello: medio
da: Go 1.22

Per prendere il resto del percorso usa `{percorso...}`. Un modello senza metodo risponde a qualsiasi metodo.

```go
import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

mux := http.NewServeMux()
mux.HandleFunc("GET /contatti/{id}", func(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, "contatto", r.PathValue("id"))
})
rec := httptest.NewRecorder()
mux.ServeHTTP(rec, httptest.NewRequest("GET", "/contatti/7", nil))
fmt.Print(rec.Body.String())
```

```uscita
contatto 7
```

## Convertire una struct in JSON {#json-marshal}
sintassi: json.Marshal(valore) · json.MarshalIndent(valore, prefisso, rientro)
cosa: Produce il JSON di un valore. Solo i campi esportati (maiuscola) entrano nel risultato; i tag `json:"nome"` ne scelgono il nome, `omitempty` salta i vuoti, `-` esclude.
cerca: json marshal struct serializzare tag omitempty encoding/json indent formatta stringify
concetto: json.in-testo
livello: base
ex: pl:go/go-ref-tipi-json-file#4

`MarshalIndent(v, "", "  ")` dà un JSON a capo e rientrato, comodo per i file di configurazione.

```go
import (
	"encoding/json"
	"fmt"
)

type Contatto struct {
	Nome  string `json:"nome"`
	Email string `json:"email,omitempty"`
	Eta   int    `json:"-"`
}

dati, err := json.Marshal(Contatto{Nome: "Anna", Eta: 34})
fmt.Println(string(dati), err)
```

```uscita
{"nome":"Anna"} <nil>
```

## Leggere un JSON in una struct {#json-unmarshal}
sintassi: json.Unmarshal(dati, &destinazione)
cosa: Decodifica il JSON nella variabile indicata, che va passata per puntatore. Le chiavi sconosciute sono ignorate; se il JSON non è valido restituisce un errore.
cerca: json unmarshal decode parsing leggere deserializzare struct tag puntatore
concetto: json.in-tipo
livello: base
ex: pl:go/go-ref-tipi-json-file#5

Per rifiutare le chiavi sconosciute usa `decoder.DisallowUnknownFields()`.

```go
import (
	"encoding/json"
	"fmt"
)

var c struct {
	Nome   string   `json:"nome"`
	Gruppi []string `json:"gruppi"`
}
err := json.Unmarshal([]byte(`{"nome":"Anna","gruppi":["Famiglia","Amici"]}`), &c)
fmt.Println(c.Nome, c.Gruppi, err)
```

```uscita
Anna [Famiglia Amici] <nil>
```
