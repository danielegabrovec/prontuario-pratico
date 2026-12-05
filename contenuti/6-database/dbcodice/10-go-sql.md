---
argomento: go-sql
titolo: Go con database/sql
intro: Il pacchetto database/sql della libreria standard. Il driver del motore (SQLite, PostgreSQL, MySQL) è un modulo esterno, importato con un import anonimo. Dopo le operazioni di base: struct, valori NULL, date, blocchi, pagine, upsert, JSON, JOIN, vincoli, context, migrazioni e repository.
---

## Aprire la connessione {#go-apri}
sintassi: sql.Open(driver, indirizzo) · db.Ping()
cosa: `sql.Open` prepara l’oggetto `*sql.DB` ma non si collega: il primo contatto avviene con `Ping` o con la prima query. Il driver si registra con un import anonimo.
cerca: sql.Open sql.DB ping driver connessione connettersi collegarsi sqlite postgres mysql import anonimo
concetto: dbcodice.connetti
livello: base
vedi: go.db-apri, dbcodice.java-apri
prova: compila

`*sql.DB` non è una connessione sola ma un pool, sicuro per le goroutine: aprilo una volta e condividilo. Il nome del driver dipende dal modulo scelto (`"sqlite"`, `"pgx"`, `"mysql"`).

```go
import (
	"database/sql"
	"fmt"
	// _ "modernc.org/sqlite"  (il driver, importato solo per registrarsi)
)

db, err := sql.Open("sqlite", "rubrica.db")
if err != nil {
	fmt.Println(err)
	return
}
defer db.Close()
fmt.Println(db.Ping())
```

## Creare la tabella {#go-crea-tabella}
sintassi: db.Exec("CREATE TABLE …")
cosa: `Exec` esegue i comandi che non restituiscono righe. Il risultato (`sql.Result`) si ignora con `_` quando non serve.
cerca: Exec CREATE TABLE schema if not exists ddl inizializzare struttura sql.Result
concetto: dbcodice.crea-tabella
livello: base
vedi: dbcodice.java-crea-tabella, dbcodice.node-sqlite-crea-tabella
prova: compila

```go
import "database/sql"

func creaTabella(db *sql.DB) error {
	_, err := db.Exec(`CREATE TABLE IF NOT EXISTS contatti (
		id INTEGER PRIMARY KEY,
		nome TEXT NOT NULL,
		telefono TEXT
	)`)
	return err
}
```

## Inserire una riga con parametri {#go-inserisci}
sintassi: esito, err := db.Exec(sql, valori…) · esito.LastInsertId()
cosa: I valori seguono il testo SQL come argomenti e riempiono i segnaposto in ordine. `LastInsertId` dà l’id nuovo, `RowsAffected` le righe scritte.
cerca: Exec LastInsertId RowsAffected insert parametri riga id nuovo query parametrizzata sql injection
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.java-inserisci, dbcodice.node-sqlite-inserisci
prova: compila

Il segnaposto è `?` in SQLite e MySQL, `$1`, `$2` in PostgreSQL. In PostgreSQL `LastInsertId` non esiste: usa `INSERT … RETURNING id` con `QueryRow`.

```go
import "database/sql"

func inserisci(db *sql.DB, nome, telefono string) (int64, error) {
	esito, err := db.Exec(
		"INSERT INTO contatti (nome, telefono) VALUES (?, ?)", nome, telefono,
	)
	if err != nil {
		return 0, err
	}
	return esito.LastInsertId()
}
```

## Leggere tutte le righe {#go-tutte}
sintassi: righe, err := db.Query(sql) · righe.Next() · righe.Scan(&variabili…)
cosa: `Query` restituisce un cursore: `Next` passa alla riga successiva, `Scan` copia le colonne nelle variabili. Alla fine controlla `righe.Err()`.
cerca: Query Rows Next Scan Err Close leggere righe select elenco cursore sql.Rows
concetto: dbcodice.interroga
livello: base
vedi: go.db-righe, dbcodice.java-tutte
prova: compila

Dimenticare `defer righe.Close()` lascia la connessione occupata.

```go
import "database/sql"

// righe, err := db.Query("SELECT nome FROM contatti ORDER BY nome")
func nomi(righe *sql.Rows) (elenco []string, err error) {
	defer righe.Close()
	for righe.Next() {
		var nome string
		if err = righe.Scan(&nome); err != nil {
			return nil, err
		}
		elenco = append(elenco, nome)
	}
	return elenco, righe.Err()
}
```

## Leggere una riga per id {#go-per-id}
sintassi: db.QueryRow(sql, valori…).Scan(&variabili…)
cosa: `QueryRow` esegue una query che dà al massimo una riga. Se la riga non c’è, `Scan` restituisce `sql.ErrNoRows`: è un caso normale, non un guasto.
cerca: QueryRow Scan ErrNoRows errors.Is riga singola non trovata parametro injection query parametrizzata
concetto: dbcodice.parametri
livello: base
vedi: go.db-riga, dbcodice.sicurezza-injection
prova: compila

```go
import (
	"database/sql"
	"errors"
)

func telefonoDi(db *sql.DB, id int) (string, bool, error) {
	var telefono string
	err := db.QueryRow("SELECT telefono FROM contatti WHERE id = ?", id).Scan(&telefono)
	if errors.Is(err, sql.ErrNoRows) {
		return "", false, nil
	}
	return telefono, err == nil, err
}
```

## Aggiornare una riga {#go-aggiorna}
sintassi: esito, err := db.Exec("UPDATE … WHERE id = ?", …) · esito.RowsAffected()
cosa: `RowsAffected` restituisce quante righe ha modificato il comando: 0 significa che l’id non esiste.
cerca: Exec RowsAffected update modifica righe modificate set where aggiornare
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.java-aggiorna, dbcodice.node-sqlite-aggiorna
prova: compila

```go
import "database/sql"

func cambiaCitta(db *sql.DB, id int, citta string) (int64, error) {
	esito, err := db.Exec("UPDATE contatti SET citta = ? WHERE id = ?", citta, id)
	if err != nil {
		return 0, err
	}
	return esito.RowsAffected()
}
```

## Eliminare una riga {#go-elimina}
sintassi: db.Exec("DELETE FROM … WHERE id = ?", id)
cosa: `DELETE` si esegue con `Exec`, come `UPDATE`. Con `RowsAffected` sai se la riga c’era davvero.
cerca: Exec DELETE cancella rimuovi righe RowsAffected where eliminare
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.java-elimina, dbcodice.node-sqlite-elimina
prova: compila

```go
import "database/sql"

func elimina(db *sql.DB, id int) (bool, error) {
	esito, err := db.Exec("DELETE FROM contatti WHERE id = ?", id)
	if err != nil {
		return false, err
	}
	n, err := esito.RowsAffected()
	return n > 0, err
}
```

## Fare più scritture tutto o niente {#go-transazione}
sintassi: tx, err := db.Begin(); defer tx.Rollback(); … tx.Commit()
cosa: Dopo `Begin` si lavora su `tx`. Il `defer tx.Rollback()` annulla tutto se esci prima di `Commit`; dopo un `Commit` riuscito non fa più niente.
cerca: Begin Commit Rollback Tx transazione atomica tutto o niente defer sql.Tx
concetto: dbcodice.transazione
livello: medio
vedi: go.db-transazione, dbcodice.java-transazione
prova: compila

Dentro la transazione usa sempre `tx.Exec`, non `db.Exec`: l’ultimo girerebbe su un’altra connessione.

```go
import "database/sql"

func segnaPreferiti(db *sql.DB, ids ...int) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, id := range ids {
		if _, err := tx.Exec("UPDATE contatti SET preferito = 1 WHERE id = ?", id); err != nil {
			return err
		}
	}
	return tx.Commit()
}
```

## Gestire l’errore del database {#go-errore}
sintassi: errors.Is(err, sql.ErrNoRows) · fmt.Errorf("contesto: %w", err)
cosa: Gli errori sono valori da controllare. `errors.Is` riconosce `sql.ErrNoRows` anche se avvolto; `%w` aggiunge il contesto senza perdere l’errore originale.
cerca: errors.Is errors.As ErrNoRows wrap %w errore driver pgconn vincolo gestire errore
concetto: dbcodice.errore
livello: base
vedi: dbcodice.rust-errore, dbcodice.java-errore
prova: compila

Gli errori specifici del motore (violazione di `UNIQUE`, codice SQLSTATE) sono tipi del driver: si leggono con `errors.As`.

```go
import (
	"database/sql"
	"errors"
	"fmt"
)

func trova(db *sql.DB, id int) (string, error) {
	var nome string
	err := db.QueryRow("SELECT nome FROM contatti WHERE id = ?", id).Scan(&nome)
	if errors.Is(err, sql.ErrNoRows) {
		return "", fmt.Errorf("contatto %d: non esiste", id)
	}
	return nome, err
}
```

## Limitare le connessioni del pool {#go-pool}
sintassi: db.SetMaxOpenConns(n) · db.SetMaxIdleConns(n) · db.SetConnMaxLifetime(durata)
cosa: `*sql.DB` è già un pool. Questi tre metodi ne regolano le dimensioni: connessioni aperte al massimo, connessioni inattive tenute pronte e vita massima di una connessione.
cerca: SetMaxOpenConns SetMaxIdleConns SetConnMaxLifetime pool connessioni limite sql.DB Stats
concetto: dbcodice.pool
livello: avanzato
vedi: dbcodice.node-pg-pool, dbcodice.go-pgx-pool
prova: compila

Senza limiti Go apre tutte le connessioni che servono, anche quelle che il server non regge.

```go
import (
	"database/sql"
	"time"
)

func configura(db *sql.DB) {
	db.SetMaxOpenConns(10)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(30 * time.Minute)
}
```

## Chiudere il database e le righe {#go-chiudi}
sintassi: defer db.Close() · defer righe.Close()
cosa: `db.Close` chiude il pool e va chiamato a fine programma; `righe.Close` rilascia la connessione di una query. Con `defer` si chiama da sola all’uscita dalla funzione.
cerca: Close defer chiudere database righe rilasciare connessione leak sql.DB sql.Rows
concetto: dbcodice.chiudi
livello: base
vedi: dbcodice.java-chiudi, dbcodice.node-sqlite-chiudi
prova: compila

```go
import (
	"database/sql"
	"fmt"
)

db, err := sql.Open("sqlite", "rubrica.db")
if err != nil {
	fmt.Println(err)
	return
}
defer db.Close() // chiude il pool quando main termina
fmt.Println("database pronto")
```

## Trasformare le righe in struct {#go-oggetti}
sintassi: righe.Scan(&c.ID, &c.Nome, &c.Citta) · type Contatto struct{ … }
cosa: `Scan` copia le colonne nei campi di una `struct`, nell’ordine della `SELECT`. Per una colonna che può essere `NULL` il campo è un `sql.NullString` (o un puntatore).
cerca: Scan struct campi riga oggetto sql.NullString mapping modello dominio colonne Rows Next
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.go-tutte, dbcodice.node-sqlite-oggetti

`Scan` non guarda i nomi delle colonne: conta l’ordine. Per mappare per nome c’è la libreria `sqlx` (`db.Select`).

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
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

type Contatto struct { ID int; Nome string; Citta sql.NullString }
db := must(sql.Open("sqlite", "rubrica.sqlite"))
righe := must(db.Query("SELECT id, nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id"))
for righe.Next() {
	var c Contatto
	controlla(righe.Scan(&c.ID, &c.Nome, &c.Citta))
	fmt.Printf("%+v\n", c)
}
```

```uscita
{ID:1 Nome:Anna Citta:{String:Roma Valid:true}}
{ID:5 Nome:Sara Citta:{String: Valid:false}}
```

## Leggere una colonna che può essere NULL {#go-nullo}
sintassi: var c sql.NullString · var p *string · sql.Null[string]
cosa: Fare `Scan` di un `NULL` in una `string` dà un errore. Servono un `sql.NullString` (con il campo `Valid`), un puntatore (`nil` se manca) o il generico `sql.Null[T]`.
cerca: NullString NullInt64 Null[T] puntatore nil NULL valore mancante Scan converting
concetto: dbcodice.valore-nullo
livello: base
vedi: dbcodice.go-oggetti

L’errore tipico è «converting NULL to string is unsupported».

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
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
var puntatore *string
var nullabile sql.NullString
controlla(db.QueryRow("SELECT citta, citta FROM contatti WHERE id = 5").Scan(&puntatore, &nullabile))
fmt.Println(puntatore == nil, nullabile.Valid)
```

```uscita
true false
```

## Salvare e leggere le date {#go-date}
sintassi: data.Format(time.DateOnly) · time.Parse(time.DateOnly, testo)
cosa: SQLite non ha un tipo data: si salva il testo ISO `aaaa-mm-gg` ottenuto con `Format(time.DateOnly)` e lo si rilegge con `time.Parse`. Con PostgreSQL il driver converte `time.Time` da solo.
cerca: time.Time DateOnly Parse Format data nascita testo ISO 8601 giorno settimana Weekday
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-sqlite-date

`time.DateOnly` (da Go 1.20) vale `2006-01-02`: è il formato di riferimento di Go per scrivere «aaaa-mm-gg».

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
	"database/sql"
	"fmt"
	"time"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
must(db.Exec("UPDATE contatti SET nato = ? WHERE id = 5", time.Date(1996, 3, 9, 0, 0, 0, 0, time.UTC).Format(time.DateOnly)))
var testo string
controlla(db.QueryRow("SELECT nato FROM contatti WHERE id = 5").Scan(&testo))
fmt.Println(testo, must(time.Parse(time.DateOnly, testo)).Weekday())
```

```uscita
1996-03-09 Saturday
```

## Inserire molte righe in un colpo solo {#go-blocchi}
sintassi: st, err := tx.Prepare(sql) · st.Exec(valori…) in un ciclo · tx.Commit()
cosa: Dentro una transazione prepari il comando una volta e lo esegui per ogni riga: SQLite compila il testo una volta e scrive su disco una volta sola, al `Commit`.
cerca: Prepare Stmt Exec bulk insert batch inserimento massivo transazione Begin Commit
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.go-transazione, dbcodice.node-sqlite-blocchi

Senza transazione ogni `Exec` è una scrittura separata su disco: con migliaia di righe la differenza è enorme.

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

func conta(db *sql.DB, query string) int {
	var n int
	controlla(db.QueryRow(query).Scan(&n))
	return n
}
```

```go
import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
tx := must(db.Begin())
st := must(tx.Prepare("INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', ?)"))
for i := 1; i <= 1000; i++ {
	must(st.Exec(i))
}
controlla(tx.Commit())
fmt.Println(conta(db, "SELECT COUNT(*) FROM chiamate WHERE contatto_id = 5"))
```

```uscita
1000
```

## Leggere i risultati a pagine {#go-pagina}
sintassi: db.Query("… ORDER BY … LIMIT ? OFFSET ?", dimensione, salto)
cosa: `LIMIT` dice quante righe e `OFFSET` quante saltarne; il salto è `(pagina - 1) * dimensione`. Senza `ORDER BY` le pagine non sono stabili.
cerca: LIMIT OFFSET paginazione pagina dimensione salta righe elenco lungo
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina

Con tabelle grandi `OFFSET` rallenta man mano che il salto cresce: riparti dall’ultimo `id` letto.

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
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

pagina, dimensione := 2, 3
db := must(sql.Open("sqlite", "rubrica.sqlite"))
righe := must(db.Query("SELECT nome FROM contatti ORDER BY nome LIMIT ? OFFSET ?", dimensione, (pagina-1)*dimensione))
for righe.Next() {
	var nome string
	controlla(righe.Scan(&nome))
	fmt.Println(nome)
}
```

```uscita
Giulia
Luca
Marco
```

## Inserire oppure aggiornare {#go-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET c = excluded.c
cosa: Se la riga con quella chiave esiste la aggiorna, altrimenti la inserisce: un solo comando. `excluded` è la riga che si tentava di inserire.
cerca: upsert ON CONFLICT DO UPDATE excluded merge INSERT OR REPLACE duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert

In MariaDB si scrive `ON DUPLICATE KEY UPDATE`, in PostgreSQL la sintassi è la stessa di SQLite.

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

func conta(db *sql.DB, query string) int {
	var n int
	controlla(db.QueryRow(query).Scan(&n))
	return n
}
```

```go
import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
const comando = "INSERT INTO contatti (id, nome, telefono) VALUES (?, 'Nuovo', '333 999 0000') ON CONFLICT (id) DO UPDATE SET telefono = excluded.telefono"
must(db.Exec(comando, 1)) // aggiorna Anna
must(db.Exec(comando, 9)) // inserisce una riga nuova
fmt.Println(conta(db, "SELECT COUNT(*) FROM contatti WHERE telefono = '333 999 0000'"))
```

```uscita
2
```

## Salvare e interrogare una colonna JSON {#go-json}
sintassi: json_extract(colonna, '$.chiave')
cosa: SQLite salva il JSON come testo e lo interroga con `json_extract`, usabile in `WHERE` e `ORDER BY`. Da Go il documento passa come stringa o `[]byte`.
cerca: json_extract JSON colonna testo documento campo percorso $.chiave json.Marshal
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json

Per scrivere un oggetto Go come JSON usa `json.Marshal` e passa il risultato come parametro.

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
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
must(db.Exec("CREATE TABLE eventi (id INTEGER PRIMARY KEY, dati TEXT NOT NULL)"))
must(db.Exec(`INSERT INTO eventi (dati) VALUES ('{"tipo":"riunione","ore":2}'), ('{"tipo":"pranzo","ore":1}')`))
var tipo string
controlla(db.QueryRow("SELECT json_extract(dati, '$.tipo') FROM eventi WHERE json_extract(dati, '$.ore') >= ?", 2).Scan(&tipo))
fmt.Println(tipo)
```

```uscita
riunione
```

## Contare e raggruppare nel database {#go-conta}
sintassi: SELECT colonna, COUNT(*) FROM t GROUP BY colonna HAVING COUNT(*) > n
cosa: Contare nel database è molto più veloce che leggere tutte le righe e contarle in Go. `GROUP BY` raggruppa, `HAVING` filtra i gruppi.
cerca: COUNT GROUP BY HAVING aggregazione raggruppare statistiche conteggio per città SUM
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-sqlite-conta

Per un solo numero usa `QueryRow(…).Scan(&n)`; per più gruppi un ciclo `Next`.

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
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
righe := must(db.Query("SELECT citta, COUNT(*) FROM contatti GROUP BY citta HAVING COUNT(*) > 1 ORDER BY citta"))
for righe.Next() {
	var citta string
	var n int
	controlla(righe.Scan(&citta, &n))
	fmt.Printf("%s: %d\n", citta, n)
}
```

```uscita
Milano: 2
Roma: 2
```

## Leggere dati di due tabelle con un JOIN {#go-join}
sintassi: SELECT … FROM a LEFT JOIN b ON b.id = a.b_id
cosa: `JOIN` unisce le righe di due tabelle in una query. Con `LEFT JOIN` i contatti senza gruppo restano nell’elenco e il nome del gruppo arriva `NULL`: leggilo in un `sql.NullString`.
cerca: JOIN LEFT JOIN INNER JOIN unire tabelle chiave esterna gruppo_id relazione
concetto: dbcodice.relazione
livello: base
vedi: dbcodice.node-sqlite-join, dbcodice.go-nullo

Con un `INNER JOIN` Davide, che non ha gruppo, sparirebbe dal risultato.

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
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
righe := must(db.Query("SELECT c.nome, g.nome FROM contatti c LEFT JOIN gruppi g ON g.id = c.gruppo_id WHERE c.id IN (1, 8) ORDER BY c.id"))
for righe.Next() {
	var contatto string
	var gruppo sql.NullString
	controlla(righe.Scan(&contatto, &gruppo))
	fmt.Printf("%s: %q\n", contatto, gruppo.String)
}
```

```uscita
Anna: "Famiglia"
Davide: ""
```

## Riconoscere il vincolo violato {#go-vincolo}
sintassi: var e *sqlite.Error · errors.As(err, &e) · e.Code() == sqlite3.SQLITE_CONSTRAINT_UNIQUE
cosa: Il driver restituisce un errore del suo tipo: `errors.As` lo estrae e `Code()` dà il codice di SQLite (2067 per `UNIQUE`, 787 per una chiave esterna). Con pgx il tipo è `*pgconn.PgError`.
cerca: errors.As sqlite.Error Code SQLITE_CONSTRAINT_UNIQUE 2067 UNIQUE constraint failed errore vincolo
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.go-errore, dbcodice.node-sqlite-vincolo

Confronta sempre il codice, mai il testo del messaggio: il testo può cambiare con la versione del driver.

```go prepara
func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}
```

```go
import (
	"database/sql"
	"errors"
	"fmt"

	"modernc.org/sqlite"
	sqlite3 "modernc.org/sqlite/lib"
)

db := must(sql.Open("sqlite", "rubrica.sqlite"))
_, err := db.Exec("INSERT INTO gruppi (nome) VALUES ('Amici')")
var e *sqlite.Error
if errors.As(err, &e) {
	fmt.Println(e.Code(), e.Code() == sqlite3.SQLITE_CONSTRAINT_UNIQUE)
}
```

```uscita
2067 true
```

## Dare un tempo massimo a una query con context {#go-contesto}
sintassi: ctx, annulla := context.WithTimeout(context.Background(), durata) · db.QueryRowContext(ctx, …)
cosa: Le versioni `…Context` dei metodi (`QueryContext`, `ExecContext`, `BeginTx`) obbediscono a un `context`: allo scadere del tempo, o se lo annulli, la query si ferma e restituisce un errore.
cerca: context WithTimeout QueryRowContext ExecContext QueryContext BeginTx deadline annullare interrompere query lenta timeout
concetto: dbcodice.timeout
livello: medio
vedi: dbcodice.go-pool, dbcodice.node-pg-timeout

In un server web passa `r.Context()`: se il client chiude la connessione, la query si ferma e non spreca lavoro.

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
	"database/sql"
	"fmt"
	"time"

	_ "modernc.org/sqlite"
)

ctx, annulla := context.WithTimeout(context.Background(), 2*time.Second)
defer annulla()
db := must(sql.Open("sqlite", "rubrica.sqlite"))
var n int
controlla(db.QueryRowContext(ctx, "SELECT COUNT(*) FROM contatti").Scan(&n))
fmt.Println(n, ctx.Err())
```

```uscita
8 <nil>
```

## Applicare le migrazioni mancanti {#go-migrazioni}
sintassi: PRAGMA user_version · PRAGMA user_version = n
cosa: In SQLite il numero di versione dello schema sta nel database (`user_version`). All’avvio leggi la versione e applichi, in ordine, solo le migrazioni dopo quel numero.
cerca: migrazioni schema versione user_version PRAGMA ALTER TABLE aggiornare database golang-migrate goose
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.sicurezza-migrazioni

`PRAGMA user_version = n` non accetta parametri: il numero va nel testo, ed è sicuro perché lo calcoli tu. Per progetti grandi esistono golang-migrate e goose.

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

func conta(db *sql.DB, query string) int {
	var n int
	controlla(db.QueryRow(query).Scan(&n))
	return n
}
```

```go
import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

migrazioni := []string{"CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT)", "ALTER TABLE note ADD COLUMN autore TEXT"}
db := must(sql.Open("sqlite", "rubrica.sqlite"))
for i := conta(db, "PRAGMA user_version"); i < len(migrazioni); i++ {
	must(db.Exec(migrazioni[i]))
	must(db.Exec(fmt.Sprintf("PRAGMA user_version = %d", i+1)))
}
fmt.Println("versione", conta(db, "PRAGMA user_version"))
```

```uscita
versione 2
```

## Incapsulare l’accesso ai dati in un repository {#go-repository}
sintassi: type ContattiRepository struct{ db *sql.DB } · func (r ContattiRepository) Nome(id int) (string, error)
cosa: Una `struct` che tiene il `*sql.DB` raccoglie le query di una tabella come metodi. Il resto del programma chiama `repo.Nome(3)` e non scrive SQL; per «non trovato» si confronta con `sql.ErrNoRows`.
cerca: repository pattern DAO struct metodi accesso ai dati ErrNoRows errors.Is incapsulare
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.go-per-id, dbcodice.node-sqlite-repository

Il repository riceve il `*sql.DB` dal costruttore: non lo apre né lo chiude.

```go prepara
type ContattiRepository struct{ db *sql.DB }

func (r ContattiRepository) Nome(id int) (string, error) {
	var nome string
	err := r.db.QueryRow("SELECT nome FROM contatti WHERE id = ?", id).Scan(&nome)
	return nome, err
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
	"database/sql"
	"errors"
	"fmt"

	_ "modernc.org/sqlite"
)

repo := ContattiRepository{must(sql.Open("sqlite", "rubrica.sqlite"))}
fmt.Println(repo.Nome(3))
_, err := repo.Nome(99)
fmt.Println(errors.Is(err, sql.ErrNoRows))
```

```uscita
Giulia <nil>
true
```
