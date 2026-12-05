---
argomento: database
titolo: Database con SQLite
intro: L’API C di SQLite usata da C++ con RAII: unique_ptr chiude da solo connessione e istruzioni.
---

## Aprire un database SQLite con RAII {#sqlite-apri}
sintassi: sqlite3_open(percorso, &db) · std::unique_ptr<sqlite3, decltype(&sqlite3_close)>
cosa: SQLite è un database in un file (o in memoria con `:memory:`) usato tramite un’API in C. Un `unique_ptr` con `sqlite3_close` come deleter chiude la connessione da solo.
cerca: sqlite3_open sqlite3_close unique_ptr deleter connessione database file memoria raii
concetto: dbcodice.connetti
livello: medio
vedi: cpp.sqlite-esegui

Serve la libreria SQLite installata e si compila con `-lsqlite3`. Gli esempi seguenti riusano gli stessi alias `Db` e `Istruzione`.

```cpp
#include <memory>
#include <print>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;

int main() {
    sqlite3* grezzo = nullptr;
    if (sqlite3_open(":memory:", &grezzo) != SQLITE_OK) return 1;
    Db db(grezzo, sqlite3_close);
    std::println("database aperto");
}
```

```uscita
database aperto
```

## Eseguire un comando SQL senza risultato {#sqlite-esegui}
sintassi: sqlite3_exec(db, sql, nullptr, nullptr, &messaggio)
cosa: `sqlite3_exec` esegue uno o più comandi separati da `;`: comodo per creare tabelle e inserire dati fissi. Per valori che vengono dall’utente usa le istruzioni preparate.
cerca: sqlite3_exec create table insert comando sql esegui schema messaggio errore
livello: medio
vedi: cpp.sqlite-inserisci

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;
using Istruzione = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    char* errore = nullptr;
    int esito = sqlite3_exec(db.get(),
        "CREATE TABLE contatti(nome TEXT, citta TEXT);"
        "INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma');",
        nullptr, nullptr, &errore);
    if (esito != SQLITE_OK) { std::println("{}", errore); sqlite3_free(errore); }
    else std::println("comandi eseguiti");
}
```

```uscita
comandi eseguiti
```

## Inserire una riga con parametri {#sqlite-inserisci}
sintassi: sqlite3_prepare_v2 · sqlite3_bind_text(st, indice, valore, -1, SQLITE_TRANSIENT) · sqlite3_step
cosa: Un’istruzione preparata ha segnaposto `?` che riempi con `bind`: niente concatenazione di testo, quindi niente SQL injection. Un `unique_ptr` chiama `sqlite3_finalize` da solo.
cerca: prepare bind_text bind_int step finalize insert parametri segnaposto sql injection istruzione preparata
concetto: dbcodice.inserisci
livello: medio
vedi: cpp.sqlite-cerca

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;
using Istruzione = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    sqlite3_exec(db.get(), "CREATE TABLE contatti(nome TEXT, eta INT)", nullptr, nullptr, nullptr);
    sqlite3_stmt* grezza = nullptr;
    sqlite3_prepare_v2(db.get(), "INSERT INTO contatti VALUES (?, ?)", -1, &grezza, nullptr);
    Istruzione st(grezza, sqlite3_finalize);
    sqlite3_bind_text(st.get(), 1, "Marco Conti", -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(st.get(), 2, 41);
    sqlite3_step(st.get());
    std::println("righe inserite: {}", sqlite3_changes(db.get()));
}
```

```uscita
righe inserite: 1
```

## Leggere le righe di una query {#sqlite-leggi}
sintassi: while (sqlite3_step(st) == SQLITE_ROW) { sqlite3_column_text(st, colonna); }
cosa: `sqlite3_step` restituisce `SQLITE_ROW` finché ci sono righe e `SQLITE_DONE` alla fine. Le colonne si leggono per indice, a partire da 0, con `column_text`, `column_int`…
cerca: sqlite3_step sqlite3_column_text sqlite3_column_int select leggere righe ciclo risultato SQLITE_ROW
concetto: dbcodice.interroga
livello: medio
vedi: cpp.sqlite-cerca

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;
using Istruzione = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}

Istruzione prepara(sqlite3* db, const char* sql) {
    sqlite3_stmt* st = nullptr;
    sqlite3_prepare_v2(db, sql, -1, &st, nullptr);
    return Istruzione(st, sqlite3_finalize);
}

const char* testo(sqlite3_stmt* st, int colonna) {
    return reinterpret_cast<const char*>(sqlite3_column_text(st, colonna));
}
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    sqlite3_exec(db.get(), "CREATE TABLE contatti(nome TEXT, citta TEXT);"
        "INSERT INTO contatti VALUES ('Marco Conti', 'Milano'), ('Anna Bianchi', 'Roma');",
        nullptr, nullptr, nullptr);
    auto st = prepara(db.get(), "SELECT nome, citta FROM contatti ORDER BY nome");
    while (sqlite3_step(st.get()) == SQLITE_ROW)
        std::println("{} - {}", testo(st.get(), 0), testo(st.get(), 1));
}
```

```uscita
Anna Bianchi - Roma
Marco Conti - Milano
```

## Cercare con un parametro {#sqlite-cerca}
sintassi: SELECT … WHERE colonna = ? · sqlite3_bind_text(st, 1, valore, -1, SQLITE_TRANSIENT)
cosa: Lega il valore da cercare al segnaposto prima di `step`. Per riusare l’istruzione con un altro valore chiama `sqlite3_reset` e poi di nuovo `bind`.
cerca: where parametro bind select cercare filtrare sqlite3_reset segnaposto query preparata
concetto: dbcodice.parametri
livello: medio
vedi: cpp.sqlite-leggi

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;
using Istruzione = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}

Istruzione prepara(sqlite3* db, const char* sql) {
    sqlite3_stmt* st = nullptr;
    sqlite3_prepare_v2(db, sql, -1, &st, nullptr);
    return Istruzione(st, sqlite3_finalize);
}
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    sqlite3_exec(db.get(), "CREATE TABLE contatti(nome TEXT, eta INT);"
        "INSERT INTO contatti VALUES ('Anna Bianchi', 34), ('Marco Conti', 41);",
        nullptr, nullptr, nullptr);
    auto st = prepara(db.get(), "SELECT eta FROM contatti WHERE nome = ?");
    sqlite3_bind_text(st.get(), 1, "Marco Conti", -1, SQLITE_TRANSIENT);
    if (sqlite3_step(st.get()) == SQLITE_ROW)
        std::println("eta: {}", sqlite3_column_int(st.get(), 0));
}
```

```uscita
eta: 41
```

## Aggiornare righe e sapere quante {#sqlite-aggiorna}
sintassi: UPDATE … SET … WHERE … · sqlite3_changes(db)
cosa: `sqlite3_changes` restituisce quante righe ha toccato l’ultimo `INSERT`, `UPDATE` o `DELETE`. Con `DELETE` e senza `WHERE` cancelli tutta la tabella.
cerca: update delete sqlite3_changes righe modificate aggiornare eliminare conteggio where
concetto: dbcodice.aggiorna
livello: medio
vedi: cpp.sqlite-inserisci

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    sqlite3_exec(db.get(), "CREATE TABLE contatti(nome TEXT, eta INT);"
        "INSERT INTO contatti VALUES ('Anna', 34), ('Marco', 41), ('Luca', 29);",
        nullptr, nullptr, nullptr);
    sqlite3_exec(db.get(), "UPDATE contatti SET eta = eta + 1 WHERE eta > 30",
        nullptr, nullptr, nullptr);
    std::println("righe aggiornate: {}", sqlite3_changes(db.get()));
}
```

```uscita
righe aggiornate: 2
```

## Fare più scritture tutto o niente {#sqlite-transazione}
sintassi: BEGIN · COMMIT · ROLLBACK
cosa: Dentro `BEGIN … COMMIT` le scritture diventano visibili tutte insieme; con `ROLLBACK` le annulli. Servono per operazioni legate tra loro, come un trasferimento tra due conti.
cerca: transazione begin commit rollback atomica tutto o niente trasferimento sqlite consistenza
concetto: dbcodice.transazione
livello: medio
vedi: cpp.sqlite-errore

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;
using Istruzione = std::unique_ptr<sqlite3_stmt, decltype(&sqlite3_finalize)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}

Istruzione prepara(sqlite3* db, const char* sql) {
    sqlite3_stmt* st = nullptr;
    sqlite3_prepare_v2(db, sql, -1, &st, nullptr);
    return Istruzione(st, sqlite3_finalize);
}

void esegui(sqlite3* db, const char* sql) { sqlite3_exec(db, sql, nullptr, nullptr, nullptr); }
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    esegui(db.get(), "CREATE TABLE conti(nome TEXT, saldo INT)");
    esegui(db.get(), "INSERT INTO conti VALUES ('Anna', 100), ('Marco', 50)");
    esegui(db.get(), "BEGIN");
    esegui(db.get(), "UPDATE conti SET saldo = saldo - 30 WHERE nome = 'Anna'");
    esegui(db.get(), "UPDATE conti SET saldo = saldo + 30 WHERE nome = 'Marco'");
    esegui(db.get(), "COMMIT");
    auto st = prepara(db.get(), "SELECT saldo FROM conti ORDER BY nome");
    while (sqlite3_step(st.get()) == SQLITE_ROW)
        std::println("{}", sqlite3_column_int(st.get(), 0));
}
```

```uscita
70
80
```

## Controllare gli errori di SQLite {#sqlite-errore}
sintassi: if (sqlite3_exec(…) != SQLITE_OK) { sqlite3_errmsg(db); }
cosa: Le funzioni dell’API C non lanciano eccezioni: restituiscono un codice. `SQLITE_OK` è il successo e `sqlite3_errmsg(db)` dà il testo dell’ultimo errore.
cerca: sqlite3_errmsg SQLITE_OK codice errore sintassi sql controllo risultato exec messaggio
livello: medio
vedi: cpp.sqlite-transazione

```cpp prepara
#include <memory>
#include <sqlite3.h>

using Db = std::unique_ptr<sqlite3, decltype(&sqlite3_close)>;

Db apri(const char* percorso) {
    sqlite3* db = nullptr;
    sqlite3_open(percorso, &db);
    return Db(db, sqlite3_close);
}
```

```cpp
#include <print>

int main() {
    Db db = apri(":memory:");
    int esito = sqlite3_exec(db.get(), "SELEC * FROM contatti", nullptr, nullptr, nullptr);
    if (esito != SQLITE_OK) std::println("errore: {}", sqlite3_errmsg(db.get()));
}
```

```uscita
errore: near "SELEC": syntax error
```
