---
argomento: c-cpp-sqlite
titolo: C e C++ con SQLite
intro: Le stesse operazioni con l’API C di SQLite (sqlite3.h): niente server, una libreria da collegare con -lsqlite3. Qui ogni funzione restituisce un codice, da controllare.
---

## Aprire il database {#c-apri}
sintassi: sqlite3_open(percorso, &db) · sqlite3_close(db)
cosa: `sqlite3_open` apre il file, o lo crea se manca; con `":memory:"` il database vive solo in memoria. Restituisce `SQLITE_OK` se va bene.
cerca: sqlite3_open sqlite3_close sqlite3.h database file connessione memory apri lsqlite3
concetto: dbcodice.connetti
livello: base
vedi: c.db-sqlite-apri-chiudi, dbcodice.rust-apri, dbcodice.go-apri

Chiudi `db` anche se l’apertura è fallita: contiene il messaggio d’errore. Compila con `gcc voce.c -lsqlite3`.

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db;
if (sqlite3_open(":memory:", &db) != SQLITE_OK) {
    fprintf(stderr, "errore: %s\n", sqlite3_errmsg(db));
    sqlite3_close(db);
    return 1;
}
printf("SQLite %d aperto\n", SQLITE_VERSION_NUMBER / 1000000);
sqlite3_close(db);
```

```uscita
SQLite 3 aperto
```

## Creare la tabella {#c-crea-tabella}
sintassi: sqlite3_exec(db, sql, NULL, NULL, &messaggio)
cosa: `sqlite3_exec` esegue uno o più comandi senza parametri. In caso di errore scrive un messaggio in `messaggio`, che va liberato con `sqlite3_free`.
cerca: sqlite3_exec sqlite3_free CREATE TABLE schema if not exists ddl inizializzare messaggio errore
concetto: dbcodice.crea-tabella
livello: base
vedi: c.db-sqlite-exec, dbcodice.rust-crea-tabella

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db;
sqlite3_open(":memory:", &db);
char *messaggio = NULL;
const char *sql = "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)";
if (sqlite3_exec(db, sql, NULL, NULL, &messaggio) != SQLITE_OK) {
    fprintf(stderr, "errore: %s\n", messaggio);
    sqlite3_free(messaggio);
}
puts("tabella creata");
sqlite3_close(db);
```

```uscita
tabella creata
```

## Inserire una riga con parametri {#c-inserisci}
sintassi: sqlite3_prepare_v2 · sqlite3_bind_text(st, n, valore, -1, SQLITE_TRANSIENT) · sqlite3_step · sqlite3_finalize
cosa: Si prepara il comando con i `?`, si legano i valori numerando da 1, si esegue con `step` e si libera con `finalize`. `sqlite3_last_insert_rowid` dà l’id nuovo.
cerca: sqlite3_prepare_v2 sqlite3_bind_text sqlite3_step sqlite3_finalize last_insert_rowid insert parametri
concetto: dbcodice.inserisci
livello: medio
vedi: c.db-sqlite-bind, dbcodice.rust-inserisci

`SQLITE_TRANSIENT` dice a SQLite di copiare il testo: usalo sempre, a meno che la stringa viva fino alla `finalize`.

```c prepara
static sqlite3 *apri_rubrica(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);"
        "INSERT INTO contatti (nome, telefono, citta) VALUES "
        "('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');",
        NULL, NULL, NULL);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri_rubrica();
sqlite3_stmt *st;
sqlite3_prepare_v2(db, "INSERT INTO contatti (nome, telefono) VALUES (?, ?)", -1, &st, NULL);
sqlite3_bind_text(st, 1, "Luca", -1, SQLITE_TRANSIENT);
sqlite3_bind_text(st, 2, "333 000 0104", -1, SQLITE_TRANSIENT);
sqlite3_step(st);
sqlite3_finalize(st);
printf("id nuovo: %lld\n", sqlite3_last_insert_rowid(db));
sqlite3_close(db);
```

```uscita
id nuovo: 4
```

## Leggere tutte le righe {#c-tutte}
sintassi: while (sqlite3_step(st) == SQLITE_ROW) { sqlite3_column_text(st, n) }
cosa: Dopo `prepare`, ogni `step` che restituisce `SQLITE_ROW` porta una riga. Le colonne si leggono per posizione, da 0. Alla fine `step` restituisce `SQLITE_DONE`.
cerca: sqlite3_step SQLITE_ROW SQLITE_DONE sqlite3_column_text sqlite3_column_int leggere righe select ciclo
concetto: dbcodice.interroga
livello: base
vedi: c.db-sqlite-prepare-step, dbcodice.rust-tutte

`sqlite3_column_text` restituisce `unsigned char *`: converti in `const char *` per `printf`, e controlla `NULL` se la colonna può mancare.

```c prepara
static sqlite3 *apri_rubrica(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);"
        "INSERT INTO contatti (nome, telefono, citta) VALUES "
        "('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');",
        NULL, NULL, NULL);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri_rubrica();
sqlite3_stmt *st;
sqlite3_prepare_v2(db, "SELECT nome, citta FROM contatti ORDER BY nome", -1, &st, NULL);
while (sqlite3_step(st) == SQLITE_ROW) {
    printf("%s (%s)\n", (const char *)sqlite3_column_text(st, 0), (const char *)sqlite3_column_text(st, 1));
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
Anna (Roma)
Giulia (Torino)
Marco (Milano)
```

## Leggere una riga per id {#c-per-id}
sintassi: sqlite3_bind_int(st, 1, id) · sqlite3_step(st) == SQLITE_ROW
cosa: Con `sqlite3_bind_int` il valore viaggia separato dal testo SQL. Un solo `step` è sufficiente: `SQLITE_ROW` se la riga c’è, `SQLITE_DONE` se non c’è.
cerca: sqlite3_bind_int sqlite3_step SQLITE_ROW SQLITE_DONE where id riga singola non trovata parametro
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.sicurezza-injection, dbcodice.rust-per-id

```c prepara
static sqlite3 *apri_rubrica(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);"
        "INSERT INTO contatti (nome, telefono, citta) VALUES "
        "('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');",
        NULL, NULL, NULL);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri_rubrica();
sqlite3_stmt *st;
sqlite3_prepare_v2(db, "SELECT nome FROM contatti WHERE id = ?", -1, &st, NULL);
for (int id = 2; id <= 99; id += 97) {
    sqlite3_reset(st);
    sqlite3_bind_int(st, 1, id);
    printf("%d: %s\n", id, sqlite3_step(st) == SQLITE_ROW ? (const char *)sqlite3_column_text(st, 0) : "non trovato");
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
2: Marco
99: non trovato
```

## Aggiornare una riga {#c-aggiorna}
sintassi: sqlite3_exec(db, "UPDATE …", …) · sqlite3_changes(db)
cosa: `sqlite3_changes` restituisce quante righe ha toccato l’ultimo `INSERT`, `UPDATE` o `DELETE`: 0 significa che il `WHERE` non ha trovato niente.
cerca: sqlite3_changes update modifica righe modificate set where aggiornare sqlite3_total_changes
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.rust-aggiorna, dbcodice.go-aggiorna

Con valori che arrivano dall’esterno usa `prepare` e `bind`, non `exec` con il testo composto a mano.

```c prepara
static sqlite3 *apri_rubrica(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);"
        "INSERT INTO contatti (nome, telefono, citta) VALUES "
        "('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');",
        NULL, NULL, NULL);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri_rubrica();
sqlite3_exec(db, "UPDATE contatti SET citta = 'Napoli' WHERE id = 1", NULL, NULL, NULL);
printf("modificate: %d\n", sqlite3_changes(db));
sqlite3_exec(db, "UPDATE contatti SET citta = 'Napoli' WHERE id = 99", NULL, NULL, NULL);
printf("modificate: %d\n", sqlite3_changes(db));
sqlite3_close(db);
```

```uscita
modificate: 1
modificate: 0
```

## Eliminare una riga {#c-elimina}
sintassi: sqlite3_exec(db, "DELETE FROM … WHERE …", …) · sqlite3_changes(db)
cosa: `DELETE` toglie le righe che rispettano `WHERE`; `sqlite3_changes` dice quante. Senza `WHERE` svuota la tabella.
cerca: sqlite3_changes delete cancella rimuovi righe where eliminare sqlite3_exec
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.rust-elimina, dbcodice.go-elimina

```c prepara
static sqlite3 *apri_rubrica(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);"
        "INSERT INTO contatti (nome, telefono, citta) VALUES "
        "('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');",
        NULL, NULL, NULL);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri_rubrica();
sqlite3_exec(db, "DELETE FROM contatti WHERE citta = 'Roma'", NULL, NULL, NULL);
printf("eliminate: %d\n", sqlite3_changes(db));
sqlite3_close(db);
```

```uscita
eliminate: 1
```

## Fare più scritture tutto o niente {#c-transazione}
sintassi: sqlite3_exec(db, "BEGIN" | "COMMIT" | "ROLLBACK", NULL, NULL, NULL)
cosa: La transazione si apre con `BEGIN` e si chiude con `COMMIT` o `ROLLBACK`: se una scrittura fallisce, si annulla tutto.
cerca: BEGIN COMMIT ROLLBACK transazione atomica tutto o niente sqlite3_exec
concetto: dbcodice.transazione
livello: medio
vedi: c.db-sqlite-transazione, dbcodice.rust-transazione

Un `INSERT` che viola `UNIQUE` restituisce `SQLITE_CONSTRAINT`: è il segnale per fare `ROLLBACK`.

```c prepara
static sqlite3 *apri_rubrica(void) {
    sqlite3 *db;
    sqlite3_open(":memory:", &db);
    sqlite3_exec(db,
        "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);"
        "INSERT INTO contatti (nome, telefono, citta) VALUES "
        "('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');",
        NULL, NULL, NULL);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>
sqlite3 *db = apri_rubrica();
sqlite3_exec(db, "BEGIN", NULL, NULL, NULL);
sqlite3_exec(db, "INSERT INTO contatti (nome) VALUES ('Luca')", NULL, NULL, NULL);
if (sqlite3_exec(db, "INSERT INTO contatti (nome) VALUES ('Anna')", NULL, NULL, NULL) != SQLITE_OK) {
    sqlite3_exec(db, "ROLLBACK", NULL, NULL, NULL);
}
sqlite3_stmt *st;
sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM contatti", -1, &st, NULL);
sqlite3_step(st);
printf("contatti: %d\n", sqlite3_column_int(st, 0));
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
contatti: 3
```

## Gestire l’errore del database {#c-errore}
sintassi: sqlite3_errmsg(db) · sqlite3_extended_errcode(db) · sqlite3_errstr(codice)
cosa: Quasi ogni funzione restituisce un codice. In caso di errore `sqlite3_errmsg` dà il testo e `sqlite3_extended_errcode` il codice dettagliato, come `SQLITE_CONSTRAINT_UNIQUE`.
cerca: sqlite3_errmsg sqlite3_errstr sqlite3_extended_errcode SQLITE_CONSTRAINT errore codice messaggio controllare
concetto: dbcodice.errore
livello: medio
vedi: c.db-sqlite-errori, dbcodice.rust-errore

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db;
sqlite3_open(":memory:", &db);
sqlite3_exec(db, "CREATE TABLE contatti (nome TEXT NOT NULL UNIQUE)", NULL, NULL, NULL);
sqlite3_exec(db, "INSERT INTO contatti VALUES ('Anna')", NULL, NULL, NULL);
int esito = sqlite3_exec(db, "INSERT INTO contatti VALUES ('Anna')", NULL, NULL, NULL);
if (esito != SQLITE_OK) {
    printf("%d %d\n", esito, sqlite3_extended_errcode(db));
    printf("%s\n", sqlite3_errmsg(db));
}
sqlite3_close(db);
```

```uscita
19 2067
UNIQUE constraint failed: contatti.nome
```

## Chiudere statement e database {#c-chiudi}
sintassi: sqlite3_finalize(st) · sqlite3_close(db)
cosa: Ogni `prepare` va chiuso con `finalize`. `sqlite3_close` restituisce `SQLITE_BUSY` se resta qualche statement aperto: il database non si chiude.
cerca: sqlite3_finalize sqlite3_close sqlite3_close_v2 SQLITE_BUSY chiudere statement leak risorse rilasciare
concetto: dbcodice.chiudi
livello: medio
vedi: c.db-sqlite-apri-chiudi, dbcodice.rust-chiudi

`sqlite3_close_v2` chiude comunque appena l’ultimo statement viene finalizzato: comodo, ma non sostituisce la `finalize`.

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db;
sqlite3_stmt *st;
sqlite3_open(":memory:", &db);
sqlite3_prepare_v2(db, "SELECT 1", -1, &st, NULL);
printf("close con statement aperto: %d\n", sqlite3_close(db));
sqlite3_finalize(st);
printf("close dopo finalize: %d\n", sqlite3_close(db));
```

```uscita
close con statement aperto: 5
close dopo finalize: 0
```

## Chiudere il database da sola in C++ {#cpp-apri}
sintassi: std::unique_ptr<sqlite3, decltype(&sqlite3_close)> db(grezzo, sqlite3_close)
cosa: Un `unique_ptr` con `sqlite3_close` come deleter chiude il database da solo a fine blocco, anche se esce un’eccezione: niente `close` dimenticati.
cerca: unique_ptr deleter RAII sqlite3_close C++ chiusura automatica smart pointer sqlite3_open
concetto: dbcodice.connetti
livello: avanzato
vedi: dbcodice.c-apri, dbcodice.c-chiudi

Lo stesso schema vale per gli statement, con `sqlite3_finalize` come deleter.

```cpp
#include <sqlite3.h>
#include <iostream>
#include <memory>

sqlite3 *grezzo = nullptr;
if (sqlite3_open(":memory:", &grezzo) != SQLITE_OK) {
    std::cerr << sqlite3_errmsg(grezzo) << '\n';
    sqlite3_close(grezzo);
    return 1;
}
std::unique_ptr<sqlite3, decltype(&sqlite3_close)> db(grezzo, sqlite3_close);
sqlite3_exec(db.get(), "CREATE TABLE contatti (nome TEXT)", nullptr, nullptr, nullptr);
std::cout << "database aperto, si chiude da solo\n";
```

```uscita
database aperto, si chiude da solo
```

## Leggere le righe con statement RAII in C++ {#cpp-tutte}
sintassi: std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)> st(grezzo, sqlite3_finalize)
cosa: Con `unique_ptr` e `sqlite3_finalize` lo statement si libera da solo. Il ciclo `step` e le funzioni `column_*` restano quelli del C.
cerca: unique_ptr sqlite3_finalize sqlite3_stmt RAII C++ sqlite3_step leggere righe select ciclo
concetto: dbcodice.interroga
livello: avanzato
vedi: dbcodice.c-tutte, cpp.sqlite-leggi

```cpp
#include <sqlite3.h>
#include <iostream>
#include <memory>

sqlite3 *db = nullptr;
sqlite3_open(":memory:", &db);
sqlite3_exec(db, "CREATE TABLE contatti (nome TEXT); INSERT INTO contatti VALUES ('Anna'), ('Marco')", nullptr, nullptr, nullptr);
sqlite3_stmt *grezzo = nullptr;
sqlite3_prepare_v2(db, "SELECT nome FROM contatti ORDER BY nome", -1, &grezzo, nullptr);
std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)> st(grezzo, sqlite3_finalize);
while (sqlite3_step(st.get()) == SQLITE_ROW) {
    std::cout << reinterpret_cast<const char *>(sqlite3_column_text(st.get(), 0)) << '\n';
}
st.reset();
sqlite3_close(db);
```

```uscita
Anna
Marco
```
