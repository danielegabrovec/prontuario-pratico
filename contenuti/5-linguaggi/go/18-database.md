---
argomento: database
titolo: Database con database/sql
intro: Il pacchetto database/sql è comune a tutti i database; il collegamento al motore (SQLite, PostgreSQL, MySQL) lo fornisce un driver da importare a parte. Gli esempi si compilano senza driver.
---

## Aprire la connessione a un database {#db-apri}
sintassi: sql.Open(driver, indirizzo) (*sql.DB, error)
cosa: `sql.Open` prepara l’oggetto `*sql.DB` ma non si collega davvero: il primo contatto avviene con `db.Ping()` o con la prima query. Il driver si registra con un import anonimo.
cerca: sql.Open database sql connessione driver ping sqlite postgres mysql close pool
concetto: dbcodice.connetti
livello: medio
prova: compila

`*sql.DB` è un pool di connessioni sicuro per le goroutine: aprilo una volta e condividilo. Senza il driver `Open` fallisce con «unknown driver».

```go
import (
	"database/sql"
	"fmt"
)

// serve un driver, ad esempio: import _ "modernc.org/sqlite"

db, err := sql.Open("sqlite", "rubrica.db")
if err != nil {
	fmt.Println(err)
	return
}
defer db.Close()
fmt.Println(db.Ping())
```

## Leggere una riga con parametri {#db-riga}
sintassi: db.QueryRow(sql, parametri…).Scan(&variabili…)
cosa: `QueryRow` esegue una query che dà al massimo una riga; `Scan` copia le colonne nelle variabili. I parametri sostituiscono i segnaposto e proteggono dalla SQL injection.
cerca: queryrow scan parametri segnaposto placeholder sql injection una riga ErrNoRows
concetto: dbcodice.parametri
livello: medio
prova: compila

Il segnaposto è `?` in SQLite e MySQL, `$1`, `$2` in PostgreSQL. Se la riga manca `Scan` restituisce `sql.ErrNoRows`.

```go
import "database/sql"

func nomeDi(db *sql.DB, id int) (string, error) {
	var nome string
	err := db.QueryRow("SELECT nome FROM contatti WHERE id = ?", id).Scan(&nome)
	return nome, err
}
```

## Leggere più righe {#db-righe}
sintassi: righe, err := db.Query(sql, parametri…) · righe.Next() · righe.Scan(…)
cosa: `db.Query` restituisce un `*sql.Rows`. Il ciclo `Next` passa alla riga successiva, `Scan` copia le colonne, `Err` riporta un errore avvenuto durante il ciclo.
cerca: query rows next scan righe risultati ciclo select elenco sql.Rows close
concetto: dbcodice.interroga
livello: medio
prova: compila

Chiudi sempre le righe con `defer righe.Close()`, altrimenti la connessione resta occupata.

```go
import "database/sql"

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

## Eseguire più comandi in una transazione {#db-transazione}
sintassi: tx, err := db.Begin() · tx.Exec(sql, …) · tx.Commit() · tx.Rollback()
cosa: `Begin` apre la transazione, `Exec` esegue INSERT, UPDATE e DELETE al suo interno, `Commit` conferma tutto. Con `defer tx.Rollback()` ogni uscita anticipata annulla le modifiche.
cerca: transazione begin commit rollback tx exec insert update atomico annullare
concetto: dbcodice.transazione
livello: medio
prova: compila

`Rollback` dopo un `Commit` riuscito non fa nulla: si può lasciare nel `defer`.

```go
import "database/sql"

func segnaPreferito(db *sql.DB) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.Exec("UPDATE contatti SET preferito = 1 WHERE id = ?", 2); err != nil {
		return err
	}
	return tx.Commit()
}
```
