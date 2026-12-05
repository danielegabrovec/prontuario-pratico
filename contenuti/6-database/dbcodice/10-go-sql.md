---
argomento: go-sql
titolo: Go con database/sql
intro: Le stesse operazioni con il pacchetto database/sql della libreria standard. Il driver del motore (SQLite, PostgreSQL, MySQL) è un modulo esterno, importato con un import anonimo.
---

## Aprire la connessione {#go-apri}
sintassi: sql.Open(driver, indirizzo) · db.Ping()
cosa: `sql.Open` prepara l’oggetto `*sql.DB` ma non si collega: il primo contatto avviene con `Ping` o con la prima query. Il driver si registra con un import anonimo.
cerca: sql.Open sql.DB ping driver connessione sqlite postgres mysql import anonimo blank identifier
concetto: dbcodice.connetti
livello: medio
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
cerca: Exec LastInsertId RowsAffected insert parametri segnaposto scrivere riga nuova id nuovo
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
cerca: QueryRow Scan ErrNoRows errors.Is riga singola non trovata parametro segnaposto injection
concetto: dbcodice.parametri
livello: medio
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
livello: medio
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
vedi: dbcodice.node-pg-pool, dbcodice.sicurezza-pool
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
livello: medio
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
