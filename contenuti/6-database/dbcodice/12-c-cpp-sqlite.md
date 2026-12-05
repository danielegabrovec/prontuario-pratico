---
argomento: c-cpp-sqlite
titolo: C e C++ con SQLite
intro: L’API C di SQLite (sqlite3.h): niente server, una libreria da collegare con -lsqlite3. Qui ogni funzione restituisce un codice, da controllare. Dopo le operazioni di base: NULL, struct, blocchi, pagine, upsert, parametri con nome, vincoli, JSON e le tecniche C++ (RAII, eccezioni).
---

## Aprire il database {#c-apri}
sintassi: sqlite3_open(percorso, &db) · sqlite3_close(db)
cosa: `sqlite3_open` apre il file, o lo crea se manca; con `":memory:"` il database vive solo in memoria. Restituisce `SQLITE_OK` se va bene.
cerca: sqlite3_open sqlite3_close sqlite3.h database file connessione connettersi collegarsi memory apri lsqlite3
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
cerca: sqlite3_prepare_v2 sqlite3_bind_text sqlite3_step sqlite3_finalize last_insert_rowid insert parametri query parametrizzata sql injection
concetto: dbcodice.inserisci
livello: base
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
cerca: sqlite3_bind_int sqlite3_step SQLITE_ROW SQLITE_DONE where id riga singola non trovata query parametrizzata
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
livello: base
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
livello: base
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

## Chiudere il database in automatico in C++ {#cpp-apri}
sintassi: std::unique_ptr<sqlite3, decltype(&sqlite3_close)> db(grezzo, sqlite3_close)
cosa: Un `unique_ptr` con `sqlite3_close` come deleter chiude il database da solo a fine blocco, anche se esce un’eccezione: niente `close` dimenticati.
cerca: unique_ptr deleter RAII sqlite3_close C++ chiusura automatica smart pointer sqlite3_open
concetto: dbcodice.chiudi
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

## Leggere una colonna che può essere NULL {#c-nullo}
sintassi: sqlite3_column_text(st, n) == NULL · sqlite3_column_type(st, n) == SQLITE_NULL
cosa: Per una colonna senza valore `sqlite3_column_text` restituisce un puntatore `NULL`, che non va stampato né copiato. Controllalo prima, oppure chiedi il tipo con `sqlite3_column_type`.
cerca: sqlite3_column_type SQLITE_NULL puntatore NULL valore mancante column_text colonna facoltativa
concetto: dbcodice.valore-nullo
livello: base
vedi: dbcodice.c-tutte, dbcodice.cpp-tutte

`sqlite3_column_int` su un `NULL` restituisce 0: per distinguerlo da uno zero vero serve `sqlite3_column_type`.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri();
sqlite3_stmt *st = prepara(db, "SELECT nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id");
while (sqlite3_step(st) == SQLITE_ROW) {
    const char *nome = (const char *)sqlite3_column_text(st, 0);
    const unsigned char *citta = sqlite3_column_text(st, 1);
    printf("%s: %s\n", nome, citta ? (const char *)citta : "senza città");
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
Anna: Roma
Sara: senza città
```

## Copiare le righe in struct {#c-oggetti}
sintassi: Contatto c = { .id = sqlite3_column_int(st, 0) }; snprintf(c.nome, sizeof c.nome, "%s", sqlite3_column_text(st, 1))
cosa: I valori letti con `sqlite3_column_*` si copiano in una `struct` del programma. Il testo va copiato: il puntatore che restituisce vale solo fino al `step` successivo.
cerca: struct typedef snprintf copiare testo sqlite3_column_text riga oggetto buffer mapping
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.c-tutte, dbcodice.node-sqlite-oggetti

Con `snprintf` e la dimensione del buffer un testo troppo lungo viene troncato invece di sovrascrivere la memoria.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

typedef struct { int id; char nome[32]; } Contatto;

sqlite3 *db = apri();
sqlite3_stmt *st = prepara(db, "SELECT id, nome FROM contatti ORDER BY id LIMIT 3");
while (sqlite3_step(st) == SQLITE_ROW) {
    Contatto c = { .id = sqlite3_column_int(st, 0) };
    snprintf(c.nome, sizeof c.nome, "%s", sqlite3_column_text(st, 1));
    printf("%d %s\n", c.id, c.nome);
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
1 Anna
2 Marco
3 Giulia
```

## Inserire molte righe in un colpo solo {#c-blocchi}
sintassi: BEGIN · sqlite3_bind_int(st, 1, v) · sqlite3_step(st) · sqlite3_reset(st) · COMMIT
cosa: Dentro una transazione prepari il comando una volta e per ogni riga fai `bind`, `step` e `reset`: SQLite compila il testo una volta e scrive su disco una volta sola, al `COMMIT`.
cerca: bulk insert batch inserimento massivo transazione BEGIN COMMIT sqlite3_reset prepared riuso
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.c-transazione, dbcodice.node-sqlite-blocchi

Senza `BEGIN` ogni `step` è una transazione a sé, con una scrittura su disco: con migliaia di righe è lentissimo.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri();
sqlite3_exec(db, "BEGIN", NULL, NULL, NULL);
sqlite3_stmt *st = prepara(db, "INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', ?)");
for (int i = 1; i <= 1000; i++) {
    sqlite3_bind_int(st, 1, i);
    sqlite3_step(st);
    sqlite3_reset(st);
}
sqlite3_finalize(st);
sqlite3_exec(db, "COMMIT", NULL, NULL, NULL);
printf("righe scritte: %d\n", sqlite3_total_changes(db));
sqlite3_close(db);
```

```uscita
righe scritte: 1000
```

## Leggere i risultati a pagine {#c-pagina}
sintassi: SELECT … ORDER BY … LIMIT ? OFFSET ? · sqlite3_bind_int(st, 1, dimensione)
cosa: `LIMIT` dice quante righe e `OFFSET` quante saltarne: i due valori si legano con `sqlite3_bind_int`. Il salto è `(pagina - 1) * dimensione`; senza `ORDER BY` le pagine non sono stabili.
cerca: LIMIT OFFSET paginazione pagina dimensione salta righe elenco lungo sqlite3_bind_int
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina

Con tabelle grandi `OFFSET` rallenta man mano che il salto cresce: riparti dall’ultimo `id` letto.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

int pagina = 2, dimensione = 3;
sqlite3 *db = apri();
sqlite3_stmt *st = prepara(db, "SELECT nome FROM contatti ORDER BY nome LIMIT ? OFFSET ?");
sqlite3_bind_int(st, 1, dimensione);
sqlite3_bind_int(st, 2, (pagina - 1) * dimensione);
while (sqlite3_step(st) == SQLITE_ROW) {
    printf("%s\n", (const char *)sqlite3_column_text(st, 0));
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
Giulia
Luca
Marco
```

## Inserire oppure aggiornare {#c-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET c = excluded.c
cosa: Se la riga con quella chiave esiste la aggiorna, altrimenti la inserisce: un solo comando. `sqlite3_changes` dice quante righe ha toccato l’ultimo comando.
cerca: upsert ON CONFLICT DO UPDATE excluded merge INSERT OR REPLACE sqlite3_changes duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert

`INSERT OR REPLACE` invece cancella e ricrea la riga, perdendo le colonne non indicate.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri();
sqlite3_stmt *st = prepara(db, "INSERT INTO contatti (id, nome, telefono) VALUES (?, 'Nuovo', '333 999 0000') "
                               "ON CONFLICT (id) DO UPDATE SET telefono = excluded.telefono");
for (int id = 1; id <= 9; id += 8) {
    sqlite3_bind_int(st, 1, id);
    sqlite3_step(st);
    printf("id %d: %d riga\n", id, sqlite3_changes(db));
    sqlite3_reset(st);
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
id 1: 1 riga
id 9: 1 riga
```

## Passare i parametri con il nome {#c-nomi}
sintassi: sqlite3_bind_parameter_index(st, ":nome") · sqlite3_bind_text(st, indice, valore, -1, SQLITE_STATIC)
cosa: Nel testo SQL i segnaposto possono avere un nome (`:citta`, `@citta`). `sqlite3_bind_parameter_index` ne trova la posizione, da passare a `bind`: l’ordine dei valori non conta più.
cerca: sqlite3_bind_parameter_index parametri con nome :nome @nome bind_text SQLITE_STATIC SQLITE_TRANSIENT
concetto: dbcodice.parametri
livello: medio
vedi: dbcodice.c-per-id, dbcodice.node-mysql-nomi

`SQLITE_STATIC` va bene solo se la stringa vive fino alla `finalize`, come un letterale; per testo che cambia usa `SQLITE_TRANSIENT`.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri();
sqlite3_stmt *st = prepara(db, "SELECT nome FROM contatti WHERE citta = :citta AND id > :minimo ORDER BY id");
sqlite3_bind_text(st, sqlite3_bind_parameter_index(st, ":citta"), "Milano", -1, SQLITE_STATIC);
sqlite3_bind_int(st, sqlite3_bind_parameter_index(st, ":minimo"), 2);
while (sqlite3_step(st) == SQLITE_ROW) {
    printf("%s\n", (const char *)sqlite3_column_text(st, 0));
}
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
Luca
```

## Riconoscere il vincolo violato {#c-vincolo}
sintassi: switch (sqlite3_extended_errcode(db)) { case SQLITE_CONSTRAINT_UNIQUE: … }
cosa: Se un comando fallisce per un vincolo, `sqlite3_extended_errcode` dice quale: `SQLITE_CONSTRAINT_UNIQUE`, `…_FOREIGNKEY`, `…_NOTNULL`. Così rispondi in modo diverso a ogni caso.
cerca: sqlite3_extended_errcode SQLITE_CONSTRAINT_UNIQUE FOREIGNKEY NOTNULL 2067 errore vincolo switch
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.c-errore, dbcodice.node-sqlite-vincolo

Confronta le costanti, non il testo di `sqlite3_errmsg`: il messaggio può cambiare con la versione.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri();
sqlite3_exec(db, "INSERT INTO gruppi (nome) VALUES ('Amici')", NULL, NULL, NULL);
switch (sqlite3_extended_errcode(db)) {
    case SQLITE_CONSTRAINT_UNIQUE: puts("nome già presente"); break;
    case SQLITE_CONSTRAINT_FOREIGNKEY: puts("riferimento inesistente"); break;
    case SQLITE_CONSTRAINT_NOTNULL: puts("valore obbligatorio"); break;
    default: puts(sqlite3_errmsg(db));
}
sqlite3_close(db);
```

```uscita
nome già presente
```

## Salvare e interrogare una colonna JSON {#c-json}
sintassi: json_extract(colonna, '$.chiave')
cosa: SQLite salva il JSON come testo e lo interroga con `json_extract`, usabile in `WHERE` e `ORDER BY`. Da C il documento passa come una normale stringa.
cerca: json_extract JSON colonna testo documento campo percorso $.chiave json_each
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json

Il testo JSON si scrive con le virgolette `\"` dentro una stringa C: per documenti lunghi conviene leggerli da un file.

```c prepara
#include <sqlite3.h>
#include <stdio.h>

static sqlite3 *apri(void) {
    sqlite3 *db = NULL;
    sqlite3_open("rubrica.sqlite", &db);
    return db;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK) {
        fprintf(stderr, "%s\n", sqlite3_errmsg(db));
    }
    return st;
}
```

```c
#include <sqlite3.h>
#include <stdio.h>

sqlite3 *db = apri();
sqlite3_exec(db, "CREATE TABLE eventi (dati TEXT);"
                 "INSERT INTO eventi VALUES ('{\"tipo\":\"riunione\",\"ore\":2}'), ('{\"tipo\":\"pranzo\",\"ore\":1}')", NULL, NULL, NULL);
sqlite3_stmt *st = prepara(db, "SELECT json_extract(dati, '$.tipo') FROM eventi WHERE json_extract(dati, '$.ore') >= ?");
sqlite3_bind_int(st, 1, 2);
sqlite3_step(st);
printf("%s\n", (const char *)sqlite3_column_text(st, 0));
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
riunione
```

## Trasformare i codici di errore in eccezioni in C++ {#cpp-eccezioni}
sintassi: if (sqlite3_exec(…) != SQLITE_OK) throw std::runtime_error(sqlite3_errmsg(db))
cosa: In C++ un piccolo helper trasforma ogni codice diverso da `SQLITE_OK` in un’eccezione con il messaggio di SQLite: il resto del codice non controlla più i codici e gestisce tutto in un `catch`.
cerca: runtime_error throw catch eccezione sqlite3_errmsg errore C++ wrapper exec lambda controllare codice
concetto: dbcodice.errore
livello: medio
vedi: dbcodice.c-errore, dbcodice.cpp-apri

Un’eccezione può saltare una `sqlite3_close`: per questo conviene tenere `db` in un `unique_ptr`, come nella voce sulla chiusura automatica.

```cpp
#include <sqlite3.h>
#include <iostream>
#include <stdexcept>
sqlite3 *db = nullptr;
sqlite3_open(":memory:", &db);
auto esegui = [&](const char *sql) {
    if (sqlite3_exec(db, sql, nullptr, nullptr, nullptr) != SQLITE_OK) throw std::runtime_error(sqlite3_errmsg(db));
};
try {
    esegui("SELECT * FROM tabella_inesistente");
} catch (const std::exception &e) {
    std::cout << "errore: " << e.what() << '\n';
}
sqlite3_close(db);
```

```uscita
errore: no such table: tabella_inesistente
```

## Fare una transazione che si annulla da sola in C++ {#cpp-transazione}
sintassi: struct Transazione { ~Transazione() { if (!confermata) ROLLBACK } }
cosa: Una piccola classe apre la transazione nel costruttore e la annulla nel distruttore se non è stata confermata: un’uscita anticipata o un’eccezione non lasciano mai la transazione aperta (RAII).
cerca: RAII destructor distruttore transazione rollback automatico BEGIN COMMIT classe eccezione scope
concetto: dbcodice.transazione
livello: avanzato
vedi: dbcodice.c-transazione, dbcodice.cpp-apri

Segui lo stesso schema per `sqlite3_stmt` (con `finalize` nel distruttore): niente risorse dimenticate.

```cpp prepara
#include <sqlite3.h>

struct Transazione {
    sqlite3 *db;
    bool confermata = false;

    explicit Transazione(sqlite3 *d) : db(d) { sqlite3_exec(db, "BEGIN", nullptr, nullptr, nullptr); }

    void conferma() {
        sqlite3_exec(db, "COMMIT", nullptr, nullptr, nullptr);
        confermata = true;
    }

    ~Transazione() {
        if (!confermata) sqlite3_exec(db, "ROLLBACK", nullptr, nullptr, nullptr);
    }
};
```

```cpp
#include <sqlite3.h>
#include <iostream>
sqlite3 *db = nullptr;
sqlite3_open(":memory:", &db);
sqlite3_exec(db, "CREATE TABLE gruppi (nome TEXT)", nullptr, nullptr, nullptr);
{
    Transazione t(db);
    sqlite3_exec(db, "INSERT INTO gruppi VALUES ('Sport')", nullptr, nullptr, nullptr);
}
sqlite3_stmt *st = nullptr;
sqlite3_prepare_v2(db, "SELECT COUNT(*) FROM gruppi", -1, &st, nullptr);
sqlite3_step(st);
std::cout << "gruppi: " << sqlite3_column_int(st, 0) << '\n';
sqlite3_finalize(st);
sqlite3_close(db);
```

```uscita
gruppi: 0
```
