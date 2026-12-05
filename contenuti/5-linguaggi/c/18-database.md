---
argomento: database
titolo: Database con SQLite
intro: L’API C di SQLite: aprire il database, eseguire SQL, leggere righe con prepare e step, parametri e transazioni.
---

## Aprire e chiudere un database SQLite {#db-sqlite-apri-chiudi}
sintassi: sqlite3_open(percorso, &db) · sqlite3_close(db)
cosa: `sqlite3_open` apre il file del database, o lo crea se non esiste; con `:memory:` il database vive solo in memoria. Restituisce `SQLITE_OK` se va bene.
cerca: sqlite3 open close sqlite3.h database file connessione memory apri chiudi sqlite
concetto: dbcodice.connetti
livello: base
vedi: c.db-sqlite-exec, c.db-sqlite-errori

SQLite è una libreria, non un server: si collega con `-lsqlite3`. Chiudi sempre il database, anche se l’apertura è fallita, perché `db` contiene il messaggio d’errore.

```c
#include <sqlite3.h>
#include <stdio.h>

int main(void) {
    sqlite3 *db;
    if (sqlite3_open(":memory:", &db) != SQLITE_OK) {
        printf("errore: %s\n", sqlite3_errmsg(db));
        sqlite3_close(db);
        return 1;
    }
    puts("database aperto");
    sqlite3_close(db);
}
```

```uscita
database aperto
```

## Eseguire un comando SQL con sqlite3_exec {#db-sqlite-exec}
sintassi: sqlite3_exec(db, sql, callback, argomento, &messaggioErrore)
cosa: Esegue una o più istruzioni separate da punto e virgola. Va bene per creare tabelle e inserire righe fisse; per leggere i risultati è più comodo `prepare` e `step`.
cerca: sqlite3_exec create table insert eseguire sql comando changes inserire righe
concetto: dbcodice.inserisci
livello: base
vedi: c.db-sqlite-prepare-step, c.db-sqlite-bind

Per valori che arrivano dall’utente non comporre mai il testo SQL: usa `sqlite3_bind_*`, altrimenti rischi una SQL injection.

```c
#include <sqlite3.h>
#include <stdio.h>

int main(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    int esito = sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT);"
        "INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco');",
        NULL, NULL, NULL);
    printf("esito %d, righe inserite %d\n", esito, sqlite3_changes(db));
    sqlite3_close(db);
}
```

```uscita
esito 0, righe inserite 2
```

## Leggere righe con prepare, step e finalize {#db-sqlite-prepare-step}
sintassi: sqlite3_prepare_v2(db, sql, -1, &st, NULL) · sqlite3_step(st) · sqlite3_finalize(st)
cosa: Compila la query, poi `sqlite3_step` produce una riga alla volta (`SQLITE_ROW`) fino a `SQLITE_DONE`; le colonne si leggono con `sqlite3_column_*`.
cerca: sqlite3_prepare_v2 sqlite3_step sqlite3_column_text sqlite3_finalize select leggere righe statement
concetto: dbcodice.interroga
livello: medio
vedi: c.db-sqlite-bind

Le colonne partono da 0. Il puntatore di `sqlite3_column_text` vale solo fino al prossimo `step`: copia il testo se ti serve dopo.

```c
#include <sqlite3.h>
#include <stdio.h>

int main(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db, "CREATE TABLE contatti (nome TEXT); INSERT INTO contatti VALUES ('Marco'), ('Anna');", NULL, NULL, NULL);
    sqlite3_stmt *st;
    sqlite3_prepare_v2(db, "SELECT nome FROM contatti ORDER BY nome", -1, &st, NULL);
    while (sqlite3_step(st) == SQLITE_ROW) {
        printf("%s\n", (const char *)sqlite3_column_text(st, 0));
    }
    sqlite3_finalize(st);
    sqlite3_close(db);
}
```

```uscita
Anna
Marco
```

## Passare valori a una query con sqlite3_bind {#db-sqlite-bind}
sintassi: sqlite3_bind_text(st, posizione, valore, -1, SQLITE_STATIC)
cosa: Nella query metti `?` al posto dei valori e li assegni con `sqlite3_bind_int`, `sqlite3_bind_text` e simili: SQLite li tratta come dati, mai come SQL.
cerca: sqlite3_bind_text sqlite3_bind_int parametri segnaposto prepared statement sql injection query parametrica
concetto: dbcodice.parametri
livello: medio
vedi: c.db-sqlite-prepare-step

Le posizioni dei parametri partono da 1, quelle delle colonne in lettura da 0. `SQLITE_STATIC` va bene se il testo resta valido fino a `step`.

```c
#include <sqlite3.h>
#include <stdio.h>

int main(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db, "CREATE TABLE contatti (nome TEXT); INSERT INTO contatti VALUES ('Anna'), ('Marco');", NULL, NULL, NULL);
    sqlite3_stmt *st;
    sqlite3_prepare_v2(db, "SELECT rowid, nome FROM contatti WHERE nome = ?", -1, &st, NULL);
    sqlite3_bind_text(st, 1, "Marco", -1, SQLITE_STATIC);
    if (sqlite3_step(st) == SQLITE_ROW) printf("%d %s\n", sqlite3_column_int(st, 0), (const char *)sqlite3_column_text(st, 1));
    sqlite3_finalize(st);
    sqlite3_close(db);
}
```

```uscita
2 Marco
```

## Raggruppare più comandi in una transazione {#db-sqlite-transazione}
sintassi: sqlite3_exec(db, "BEGIN", …) · "COMMIT" · "ROLLBACK"
cosa: `BEGIN` apre la transazione; `COMMIT` rende definitive le modifiche, `ROLLBACK` le annulla. Molti inserimenti dentro una transazione sono molto più veloci.
cerca: transaction begin commit rollback sqlite3_get_autocommit annullare modifiche atomico inserimenti veloci
concetto: dbcodice.transazione
livello: medio
vedi: c.db-sqlite-exec

`sqlite3_get_autocommit` restituisce 0 mentre una transazione è aperta e un valore diverso da zero altrimenti.

```c
#include <sqlite3.h>
#include <stdio.h>

int main(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db, "CREATE TABLE contatti (nome TEXT)", NULL, NULL, NULL);
    sqlite3_exec(db, "BEGIN", NULL, NULL, NULL);
    sqlite3_exec(db, "INSERT INTO contatti VALUES ('Sara')", NULL, NULL, NULL);
    printf("aperta: %d\n", !sqlite3_get_autocommit(db));
    sqlite3_exec(db, "ROLLBACK", NULL, NULL, NULL);
    printf("aperta: %d\n", !sqlite3_get_autocommit(db));
    sqlite3_close(db);
}
```

```uscita
aperta: 1
aperta: 0
```

## Leggere il messaggio di un errore SQLite {#db-sqlite-errori}
sintassi: sqlite3_errmsg(db) · sqlite3_exec(…, &messaggio) · sqlite3_free(messaggio)
cosa: Ogni funzione restituisce un codice; il testo dell’errore si ottiene con `sqlite3_errmsg(db)` oppure dall’ultimo argomento di `sqlite3_exec`, da liberare con `sqlite3_free`.
cerca: sqlite3_errmsg errore SQLITE_ERROR messaggio sqlite3_free syntax error codice ritorno sqlite3_exec
concetto: errore.messaggio
livello: medio
vedi: c.db-sqlite-apri-chiudi

```c
#include <sqlite3.h>
#include <stdio.h>

int main(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    char *errore = NULL;
    if (sqlite3_exec(db, "SELEC * FROM contatti", NULL, NULL, &errore) != SQLITE_OK) {
        printf("errore: %s\n", errore);
        sqlite3_free(errore);
    }
    sqlite3_close(db);
}
```

```uscita
errore: near "SELEC": syntax error
```
