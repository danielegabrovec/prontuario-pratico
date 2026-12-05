---
argomento: go-pgx
titolo: Go con pgx (PostgreSQL)
intro: pgx è il driver di PostgreSQL più usato in Go e ha una sua API, più ricca di database/sql: connessione, righe in struct, pool, batch, COPY e gli errori di PostgreSQL. L’indirizzo del database sta nella variabile d’ambiente DATABASE_URL.
---

## Collegarsi a PostgreSQL con pgx {#go-pgx-connetti}
sintassi: conn, err := pgx.Connect(ctx, url) · defer conn.Close(ctx)
cosa: `pgx.Connect` apre una connessione sola a PostgreSQL con un URL `postgres://utente:password@host:5432/database`. Ogni chiamata prende un `context`, per annullarla o fissare un tempo massimo.
cerca: pgx.Connect pgx v5 conn.Close context URL postgres connessione connettersi collegarsi DATABASE_URL
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.go-apri, dbcodice.node-pg-apri

L’URL viene da una variabile d’ambiente: password e indirizzo non vanno scritti nel sorgente. Una `pgx.Conn` non è sicura tra goroutine: per più richieste insieme usa un pool.

```go prepara
func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}
```

```go
import (
	"context"
	"fmt"
	"os"

	"github.com/jackc/pgx/v5"
)

ctx := context.Background()
conn := must(pgx.Connect(ctx, os.Getenv("DATABASE_URL")))
defer conn.Close(ctx)
var versione string
controlla(conn.QueryRow(ctx, "SHOW server_version").Scan(&versione))
fmt.Println("PostgreSQL", versione[:2])
```

```uscita
PostgreSQL 18
```

## Leggere righe con parametri {#go-pgx-query}
sintassi: righe, err := conn.Query(ctx, sql, valori…) · righe.Next() · righe.Scan(&variabili…)
cosa: I valori seguono il testo SQL e riempiono i segnaposto `$1`, `$2`… Il ciclo `Next`/`Scan` è come in `database/sql`; la connessione resta occupata finché le righe non sono finite o chiuse.
cerca: Query Next Scan segnaposto $1 $2 pgx.Rows righe parametri select leggere
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.go-tutte, dbcodice.node-pg-tutte

Se esci dal ciclo prima della fine chiama `righe.Close()` (o usa `defer`): rilascia la connessione.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
righe := must(conn.Query(ctx, "SELECT nome, citta FROM contatti WHERE citta = $1 ORDER BY id", "Milano"))
for righe.Next() {
	var nome, citta string
	controlla(righe.Scan(&nome, &citta))
	fmt.Println(nome, citta)
}
```

```uscita
Marco Milano
Luca Milano
```

## Trasformare le righe in struct {#go-pgx-collect}
sintassi: pgx.CollectRows(righe, pgx.RowToStructByName[Tipo]) · pgx.RowTo[string]
cosa: `CollectRows` legge tutte le righe e le raccoglie in una slice, chiudendo il cursore. `RowToStructByName` abbina le colonne ai campi per nome; `RowTo[T]` serve per una colonna sola.
cerca: CollectRows RowToStructByName RowTo CollectOneRow struct slice mapping colonne campi
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.go-oggetti

Le colonne `NULL` vanno in campi puntatore (`*string`): il puntatore è `nil` quando il valore manca.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

type Contatto struct{ Nome string; Citta *string }
conn := connetti()
righe := must(conn.Query(ctx, "SELECT nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id"))
contatti := must(pgx.CollectRows(righe, pgx.RowToStructByName[Contatto]))
for _, c := range contatti {
	fmt.Println(c.Nome, c.Citta == nil)
}
```

```uscita
Anna false
Sara true
```

## Inserire una riga e ottenere l’id {#go-pgx-inserisci}
sintassi: conn.QueryRow(ctx, "INSERT … RETURNING id", valori…).Scan(&id)
cosa: PostgreSQL non ha un «ultimo id inserito»: con `RETURNING id` l’id nuovo torna nella stessa istruzione e `QueryRow(…).Scan` lo legge. `Exec` serve quando non ti serve niente indietro.
cerca: RETURNING QueryRow Scan Exec insert id generato identity serial CommandTag RowsAffected
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.go-inserisci, dbcodice.node-pg-inserisci

`Exec` restituisce un `CommandTag`: `RowsAffected()` dice quante righe ha scritto.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
var id int
controlla(conn.QueryRow(ctx, "INSERT INTO contatti (nome, citta) VALUES ($1, $2) RETURNING id", "Irene", "Genova").Scan(&id))
fmt.Println("id nuovo:", id)
```

```uscita
id nuovo: 9
```

## Condividere le connessioni con pgxpool {#go-pgx-pool}
sintassi: pool, err := pgxpool.New(ctx, url) · pool.Query(…) · pool.Close()
cosa: `pgxpool` tiene aperte più connessioni e le presta: `pool.Query`, `QueryRow` ed `Exec` ne prendono una e la rimettono a posto da soli. Si crea una volta e si usa da tutte le goroutine.
cerca: pgxpool New Config MaxConns pool connessioni goroutine sicuro condiviso Acquire Stat
concetto: dbcodice.pool
livello: medio
vedi: dbcodice.go-pool, dbcodice.node-pg-pool

Per regolare il pool parti da `pgxpool.ParseConfig(url)`: `MaxConns`, `MinConns`, `MaxConnLifetime`.

```go prepara
var ctx = context.Background()

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5/pgxpool"
)

pool := must(pgxpool.New(ctx, os.Getenv("DATABASE_URL")))
defer pool.Close()
var n int
controlla(pool.QueryRow(ctx, "SELECT COUNT(*) FROM contatti").Scan(&n))
fmt.Println(n, pool.Stat().TotalConns() >= 1)
```

```uscita
8 true
```

## Mandare più comandi in un solo viaggio {#go-pgx-batch}
sintassi: batch := &pgx.Batch{} · batch.Queue(sql, valori…) · conn.SendBatch(ctx, batch)
cosa: Un `pgx.Batch` raccoglie più comandi e li spedisce insieme: un solo scambio con il server invece di uno per comando. I risultati si leggono nello stesso ordine.
cerca: Batch Queue SendBatch BatchResults pipeline round trip più comandi viaggio Exec
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.go-pgx-copy, dbcodice.node-pg-blocchi

Chiudi sempre i `BatchResults` con `Close()`: finché è aperto la connessione non si può usare.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
batch := &pgx.Batch{}
for _, nome := range []string{"Sport", "Studio"} {
	batch.Queue("INSERT INTO gruppi (nome) VALUES ($1)", nome)
}
risultati := conn.SendBatch(ctx, batch)
fmt.Println(must(risultati.Exec()).RowsAffected(), must(risultati.Exec()).RowsAffected())
controlla(risultati.Close())
```

```uscita
1 1
```

## Caricare molte righe con COPY {#go-pgx-copy}
sintassi: conn.CopyFrom(ctx, pgx.Identifier{"tabella"}, []string{"colonne"}, pgx.CopyFromSlice(n, funzione))
cosa: `CopyFrom` usa il protocollo `COPY` di PostgreSQL: carica migliaia di righe in un solo flusso, molto più veloce di tanti `INSERT`. Restituisce quante righe ha scritto.
cerca: CopyFrom CopyFromSlice CopyFromRows COPY bulk insert caricamento massivo Identifier inserimento
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.go-pgx-batch, dbcodice.node-pg-blocchi

`CopyFrom` è tutto o niente: se una riga viola un vincolo non ne viene scritta nessuna.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
n := must(conn.CopyFrom(ctx, pgx.Identifier{"gruppi"}, []string{"nome"},
	pgx.CopyFromSlice(1000, func(i int) ([]any, error) { return []any{fmt.Sprintf("Gruppo %d", i)}, nil })))
fmt.Println("righe copiate:", n)
```

```uscita
righe copiate: 1000
```

## Fare più scritture tutto o niente {#go-pgx-transazione}
sintassi: pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error { … })
cosa: `BeginFunc` apre la transazione, esegue la funzione e fa `Commit` se restituisce `nil`, `Rollback` se restituisce un errore o va in panico. Non puoi dimenticare di chiuderla.
cerca: BeginFunc BeginTxFunc Begin Commit Rollback transazione atomica tutto o niente pgx.Tx
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.go-transazione, dbcodice.node-pg-transazione

Dentro la funzione usa `tx` e non `conn`, altrimenti i comandi girano fuori dalla transazione.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func conta(conn *pgx.Conn, query string) int {
	var n int
	if err := conn.QueryRow(ctx, query).Scan(&n); err != nil {
		panic(err)
	}
	return n
}
```

```go
import (
	"context"
	"errors"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
err := pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
	must(tx.Exec(ctx, "INSERT INTO gruppi (nome) VALUES ('Sport')"))
	return errors.New("qualcosa è andato storto")
})
fmt.Println(err)
fmt.Println("gruppi:", conta(conn, "SELECT COUNT(*) FROM gruppi"))
```

```uscita
qualcosa è andato storto
gruppi: 3
```

## Riconoscere il vincolo violato {#go-pgx-vincolo}
sintassi: var e *pgconn.PgError · errors.As(err, &e) · e.Code == "23505"
cosa: Gli errori del server sono `*pgconn.PgError`: `Code` è lo `SQLState` standard (`23505` per `UNIQUE`, `23503` per chiave esterna, `23502` per `NOT NULL`) e `ConstraintName` dice quale vincolo.
cerca: pgconn.PgError errors.As SQLSTATE 23505 ConstraintName unique violation duplicate key errore
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.go-vincolo, dbcodice.node-pg-errore

Il pacchetto `pgerrcode` raccoglie i codici con un nome (`pgerrcode.UniqueViolation`).

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}
```

```go
import (
	"context"
	"errors"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

conn := connetti()
_, err := conn.Exec(ctx, "INSERT INTO gruppi (nome) VALUES ('Amici')")
var pgErr *pgconn.PgError
if errors.As(err, &pgErr) {
	fmt.Println(pgErr.Code, pgErr.ConstraintName)
}
```

```uscita
23505 gruppi_nome_key
```

## Salvare e interrogare una colonna jsonb {#go-pgx-json}
sintassi: conn.Exec(ctx, "INSERT … VALUES ($1)", map[string]any{…}) · dati ->> 'chiave' · dati @> '{…}'
cosa: pgx converte da solo una `map`, una `struct` o un `[]byte` JSON nel tipo `jsonb`. `->>` estrae un campo come testo e `@>` cerca i documenti che lo contengono.
cerca: jsonb map struct JSON colonna operatore ->> @> contiene documento JSON PostgreSQL
concetto: dbcodice.json
livello: medio
vedi: dbcodice.go-json, dbcodice.node-pg-json

Per leggere un `jsonb` in una `struct` fai `Scan` direttamente nella variabile: pgx fa `json.Unmarshal`.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
must(conn.Exec(ctx, "CREATE TEMP TABLE eventi (dati jsonb)"))
must(conn.Exec(ctx, "INSERT INTO eventi VALUES ($1)", map[string]any{"tipo": "riunione", "ore": 2}))
var tipo string
controlla(conn.QueryRow(ctx, `SELECT dati ->> 'tipo' FROM eventi WHERE dati @> '{"ore": 2}'`).Scan(&tipo))
fmt.Println(tipo)
```

```uscita
riunione
```

## Cercare con una lista usando un array {#go-pgx-array}
sintassi: WHERE id = ANY($1) con []int · pgx.NamedArgs{"nome": valore} e @nome
cosa: Una slice Go passa come array di PostgreSQL: `= ANY($1)` sostituisce la lista `IN (…)` con un solo parametro. Con `pgx.NamedArgs` puoi anche usare parametri con il nome, `@citta`.
cerca: ANY array slice parametro lista IN NamedArgs @nome elenco id cerca
concetto: dbcodice.lista-in
livello: medio
vedi: dbcodice.node-pg-any, dbcodice.sicurezza-lista-in

Con `ANY($1)` la lista vuota è valida e non trova niente: non c’è bisogno di un controllo a parte.

```go prepara
var ctx = context.Background()

func connetti() *pgx.Conn {
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		panic(err)
	}
	return conn
}

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"github.com/jackc/pgx/v5"
)

conn := connetti()
righe := must(conn.Query(ctx, "SELECT nome FROM contatti WHERE id = ANY($1) ORDER BY id", []int{1, 3, 6}))
fmt.Println(must(pgx.CollectRows(righe, pgx.RowTo[string])))
righe = must(conn.Query(ctx, "SELECT nome FROM contatti WHERE citta = @citta ORDER BY id", pgx.NamedArgs{"citta": "Milano"}))
fmt.Println(must(pgx.CollectRows(righe, pgx.RowTo[string])))
```

```uscita
[Anna Giulia Paolo]
[Marco Luca]
```
