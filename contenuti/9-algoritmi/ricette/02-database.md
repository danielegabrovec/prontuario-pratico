---
argomento: database
titolo: Database
intro: Lavorare con un database vero: CRUD completo in Python, C# e C, paginazione e ricerca, migrazioni, dati di prova, transazioni, PostgreSQL, backup e ricerca testuale.
---

## Python: CRUD completo con SQLite {#db-python-crud}
tipo: ricetta
cosa: Creare, leggere, aggiornare ed eliminare contatti con `sqlite3`: schema, query con parametri, righe per nome, transazioni con `with` e vincoli che rifiutano i doppioni.
cerca: sqlite3 crud insert select update delete Row lastrowid rowcount IntegrityError closing
livello: base
vedi: py.sqlite3-parametri, py.sqlite3-row, py.sqlite3-transazione, dbcodice.py-sqlite-transazione

`with conn:` conferma la transazione se il blocco finisce bene e la annulla se esce un’eccezione, ma **non** chiude la connessione: per quello serve `contextlib.closing`.

### 1. Aprire e preparare lo schema
cosa: `row_factory = sqlite3.Row` permette di leggere le colonne per nome; le chiavi esterne si accendono a ogni connessione.

```python
conn = sqlite3.connect(percorso)
conn.row_factory = sqlite3.Row
conn.execute("PRAGMA foreign_keys = ON")
conn.executescript(SCHEMA)
```

### 2. Creare
cosa: I `?` ricevono i valori dalla tupla: mai comporre l’SQL con le f-string. `lastrowid` è l’id appena dato.

```python
with conn:
    cur = conn.execute(
        "INSERT INTO contatti (nome, cognome, email, citta, gruppo_id) VALUES (?, ?, ?, ?, ?)",
        (nome, cognome, email, citta, gruppo_id),
    )
return cur.lastrowid
```

### 3. Leggere
cosa: `fetchone` dà una riga o `None`; `dict(riga)` la trasforma in un dizionario normale.

```python
riga = conn.execute("SELECT * FROM contatti WHERE id = ?", (id,)).fetchone()
return dict(riga) if riga else None
```

### 4. Aggiornare solo i campi permessi
cosa: I nomi delle colonne non possono essere parametri: si accettano solo quelli di un elenco fisso, i valori restano `?`.

```python
CAMPI = {"nome", "cognome", "email", "citta", "gruppo_id"}
if campi.keys() - CAMPI:
    raise ValueError("campi non ammessi")
assegnazioni = ", ".join(f"{k} = ?" for k in campi)
conn.execute(f"UPDATE contatti SET {assegnazioni} WHERE id = ?", (*campi.values(), id))
```

### 5. Eliminare e gestire i vincoli
cosa: `rowcount` dice quante righe sono state toccate; un `UNIQUE` violato arriva come `sqlite3.IntegrityError`.

```python
try:
    crea(conn, "Anna", "Rossi", "anna@example.com")
except sqlite3.IntegrityError as errore:
    print("Rifiutato:", errore)
```

### Completo

```python
import sqlite3
from contextlib import closing

SCHEMA = """
CREATE TABLE IF NOT EXISTS gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS contatti (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    cognome TEXT,
    email TEXT UNIQUE,
    citta TEXT,
    gruppo_id INTEGER REFERENCES gruppi (id)
);
"""
CAMPI = {"nome", "cognome", "email", "citta", "gruppo_id"}


def apri(percorso):
    conn = sqlite3.connect(percorso)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(SCHEMA)
    return conn


def crea(conn, nome, cognome, email=None, citta=None, gruppo_id=None):
    with conn:
        cur = conn.execute(
            "INSERT INTO contatti (nome, cognome, email, citta, gruppo_id) VALUES (?, ?, ?, ?, ?)",
            (nome, cognome, email, citta, gruppo_id),
        )
    return cur.lastrowid


def leggi(conn, id):
    riga = conn.execute("SELECT * FROM contatti WHERE id = ?", (id,)).fetchone()
    return dict(riga) if riga else None


def elenca(conn, citta=None):
    sql = """SELECT c.id, c.nome, c.cognome, c.citta, g.nome AS gruppo
             FROM contatti c LEFT JOIN gruppi g ON g.id = c.gruppo_id
             WHERE ? IS NULL OR c.citta = ?
             ORDER BY c.cognome"""
    return [dict(r) for r in conn.execute(sql, (citta, citta))]


def aggiorna(conn, id, **campi):
    sconosciuti = campi.keys() - CAMPI
    if sconosciuti:
        raise ValueError(f"campi non ammessi: {sorted(sconosciuti)}")
    assegnazioni = ", ".join(f"{k} = ?" for k in campi)
    with conn:
        cur = conn.execute(f"UPDATE contatti SET {assegnazioni} WHERE id = ?", (*campi.values(), id))
    return cur.rowcount


def elimina(conn, id):
    with conn:
        return conn.execute("DELETE FROM contatti WHERE id = ?", (id,)).rowcount


with closing(apri("rubrica.db")) as conn:
    with conn:
        conn.executemany(
            "INSERT OR IGNORE INTO gruppi (id, nome) VALUES (?, ?)",
            [(1, "Famiglia"), (2, "Amici"), (3, "Lavoro")],
        )
    anna = crea(conn, "Anna", "Bianchi", "anna@example.com", "Roma", 1)
    marco = crea(conn, "Marco", "Conti", "marco@example.com", "Milano", 3)
    crea(conn, "Luca", "Ferri", "luca@example.com", "Milano", 3)

    print("Letto:", leggi(conn, marco))
    print("A Milano:", [r["nome"] for r in elenca(conn, "Milano")])
    print("Aggiornati:", aggiorna(conn, marco, citta="Bologna", gruppo_id=2))
    try:
        crea(conn, "Anna", "Rossi", "anna@example.com")
    except sqlite3.IntegrityError as errore:
        print("Rifiutato:", errore)
    try:
        aggiorna(conn, anna, telefono="333 000 0101")
    except ValueError as errore:
        print("Rifiutato:", errore)
    print("Eliminati:", elimina(conn, anna), "poi", elimina(conn, anna))
    for r in elenca(conn):
        print(f"  {r['id']} {r['nome']} {r['cognome']}, {r['citta']} ({r['gruppo']})")
```

```uscita
Letto: {'id': 2, 'nome': 'Marco', 'cognome': 'Conti', 'email': 'marco@example.com', 'citta': 'Milano', 'gruppo_id': 3}
A Milano: ['Marco', 'Luca']
Aggiornati: 1
Rifiutato: UNIQUE constraint failed: contatti.email
Rifiutato: campi non ammessi: ['telefono']
Eliminati: 1 poi 0
  2 Marco Conti, Bologna (Amici)
  3 Luca Ferri, Milano (Lavoro)
```

## C#: CRUD completo con SQLite {#db-csharp-crud}
tipo: ricetta
cosa: Una classe `Contatti` che crea, legge, elenca, aggiorna ed elimina con `Microsoft.Data.Sqlite`: parametri, `RETURNING`, valori NULL, transazione per gli inserimenti in blocco.
cerca: Microsoft.Data.Sqlite SqliteConnection SqliteCommand ExecuteReader ExecuteScalar parametri DBNull record transazione
livello: base
vedi: cs.db-parametri, cs.db-lettore, cs.db-nullo, cs.db-transazione, dbcodice.cs-ado-transazione

Un `null` di C# non va bene come valore di un parametro: serve `DBNull.Value`. Il piccolo metodo `Valore` fa la conversione una volta per tutte.

### 1. Aprire e creare lo schema
cosa: La connessione si apre una volta e si chiude con `using`; lo schema usa `IF NOT EXISTS`, così si può rieseguire.

```csharp
using var conn = new SqliteConnection("Data Source=rubrica.db");
conn.Open();
```

### 2. Inserire e ricevere l’id
cosa: `RETURNING id` fa restituire all’`INSERT` il nuovo id, che `ExecuteScalar` legge come `long`.

```csharp
cmd.CommandText = "INSERT INTO contatti (nome, cognome, email, citta) VALUES ($nome, $cognome, $email, $citta) RETURNING id";
return (long)cmd.ExecuteScalar()!;
```

### 3. Passare i NULL
cosa: I campi facoltativi diventano `DBNull.Value` quando sono `null`.

```csharp
static object Valore(string? testo) => (object?)testo ?? DBNull.Value;
cmd.Parameters.AddWithValue("$citta", Valore(c.Citta));
```

### 4. Leggere le righe in record
cosa: Il lettore avanza con `Read()`; `IsDBNull` evita l’eccezione sulle colonne vuote.

```csharp
static Contatto DaRiga(SqliteDataReader r) => new(
    r.GetInt64(0), r.GetString(1), r.IsDBNull(2) ? null : r.GetString(2),
    r.IsDBNull(3) ? null : r.GetString(3), r.IsDBNull(4) ? null : r.GetString(4));
```

### 5. Inserire in blocco in una transazione
cosa: I comandi creati da `conn` durante la transazione ne fanno parte; senza `Commit` vengono annullati.

```csharp
using var tx = conn.BeginTransaction();
foreach (var c in contatti) Crea(c);
tx.Commit();
```

### Completo

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.db");
conn.Open();
new SqliteCommand("""
    CREATE TABLE IF NOT EXISTS contatti (
        id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT,
        email TEXT UNIQUE, citta TEXT)
    """, conn).ExecuteNonQuery();

var rubrica = new Contatti(conn);
rubrica.CreaMolti([
    new(0, "Anna", "Bianchi", "anna@example.com", "Roma"),
    new(0, "Marco", "Conti", "marco@example.com", "Milano"),
    new(0, "Luca", "Ferri", "luca@example.com", "Milano"),
]);
var davide = rubrica.Crea(new(0, "Davide", "Marini", null, "Roma"));
Console.WriteLine($"Nuovo id: {davide}");
Console.WriteLine($"Id 2: {rubrica.Leggi(2)}");
Console.WriteLine($"A Milano: {string.Join(", ", rubrica.Elenca("Milano").Select(c => c.Nome))}");

var marco = rubrica.Leggi(2)!;
Console.WriteLine($"Aggiornati: {rubrica.Aggiorna(marco with { Citta = "Bologna" })}");
Console.WriteLine($"Eliminati: {rubrica.Elimina(1)}");
try
{
    rubrica.Crea(new(0, "Marco", "Rossi", "marco@example.com", null));
}
catch (SqliteException e) when (e.SqliteErrorCode == 19)
{
    Console.WriteLine("Email già usata");
}
foreach (var c in rubrica.Elenca())
    Console.WriteLine($"  {c.Id} {c.Nome} {c.Cognome} {c.Email ?? "(senza email)"} {c.Citta}");

record Contatto(long Id, string Nome, string? Cognome, string? Email, string? Citta);

class Contatti(SqliteConnection conn)
{
    const string Colonne = "id, nome, cognome, email, citta";

    public long Crea(Contatto c)
    {
        using var cmd = Comando("INSERT INTO contatti (nome, cognome, email, citta) VALUES ($nome, $cognome, $email, $citta) RETURNING id", c);
        return (long)cmd.ExecuteScalar()!;
    }

    public void CreaMolti(IEnumerable<Contatto> contatti)
    {
        using var tx = conn.BeginTransaction();
        foreach (var c in contatti) Crea(c);
        tx.Commit();
    }

    public Contatto? Leggi(long id) => Righe($"SELECT {Colonne} FROM contatti WHERE id = $id", ("$id", id)).FirstOrDefault();

    public List<Contatto> Elenca(string? citta = null) =>
        Righe($"SELECT {Colonne} FROM contatti WHERE $citta IS NULL OR citta = $citta ORDER BY cognome", ("$citta", Valore(citta)));

    public int Aggiorna(Contatto c)
    {
        using var cmd = Comando("UPDATE contatti SET nome = $nome, cognome = $cognome, email = $email, citta = $citta WHERE id = $id", c);
        return cmd.ExecuteNonQuery();
    }

    public int Elimina(long id)
    {
        using var cmd = new SqliteCommand("DELETE FROM contatti WHERE id = $id", conn);
        cmd.Parameters.AddWithValue("$id", id);
        return cmd.ExecuteNonQuery();
    }

    SqliteCommand Comando(string sql, Contatto c)
    {
        var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        cmd.Parameters.AddWithValue("$id", c.Id);
        cmd.Parameters.AddWithValue("$nome", c.Nome);
        cmd.Parameters.AddWithValue("$cognome", Valore(c.Cognome));
        cmd.Parameters.AddWithValue("$email", Valore(c.Email));
        cmd.Parameters.AddWithValue("$citta", Valore(c.Citta));
        return cmd;
    }

    List<Contatto> Righe(string sql, (string Nome, object Valore) parametro)
    {
        using var cmd = new SqliteCommand(sql, conn);
        cmd.Parameters.AddWithValue(parametro.Nome, parametro.Valore);
        using var r = cmd.ExecuteReader();
        var risultato = new List<Contatto>();
        while (r.Read()) risultato.Add(DaRiga(r));
        return risultato;
    }

    static object Valore(string? testo) => (object?)testo ?? DBNull.Value;

    static Contatto DaRiga(SqliteDataReader r) => new(
        r.GetInt64(0), r.GetString(1), r.IsDBNull(2) ? null : r.GetString(2),
        r.IsDBNull(3) ? null : r.GetString(3), r.IsDBNull(4) ? null : r.GetString(4));
}
```

```uscita
Nuovo id: 4
Id 2: Contatto { Id = 2, Nome = Marco, Cognome = Conti, Email = marco@example.com, Citta = Milano }
A Milano: Marco, Luca
Aggiornati: 1
Eliminati: 1
Email già usata
  2 Marco Conti marco@example.com Bologna
  3 Luca Ferri luca@example.com Milano
  4 Davide Marini (senza email) Roma
```

## C: CRUD con la libreria sqlite3 {#db-c-crud}
tipo: ricetta
cosa: Un programma C che crea la tabella, inserisce in una transazione, legge con filtro facoltativo, aggiorna ed elimina con istruzioni preparate e controlla gli errori.
cerca: sqlite3_open sqlite3_prepare_v2 sqlite3_bind_text sqlite3_step sqlite3_finalize sqlite3_changes crud c
livello: medio
vedi: c.db-sqlite-prepare-step, c.db-sqlite-bind, c.db-sqlite-transazione, dbcodice.c-transazione

Ogni `sqlite3_prepare_v2` riuscito vuole il suo `sqlite3_finalize`, anche quando qualcosa va storto dopo: altrimenti `sqlite3_close` restituisce `SQLITE_BUSY` e il file resta aperto.

### 1. Aprire il database
cosa: `sqlite3_open` crea il file se manca; anche se fallisce va chiamato `sqlite3_close`.

```c
sqlite3 *db;
if (sqlite3_open("rubrica.db", &db) != SQLITE_OK) {
    fprintf(stderr, "Apertura: %s\n", sqlite3_errmsg(db));
    sqlite3_close(db);
    return 1;
}
```

### 2. Eseguire comandi senza risultati
cosa: `sqlite3_exec` va bene per lo schema e per `BEGIN`/`COMMIT`; il messaggio d’errore va liberato con `sqlite3_free`.

```c
char *errore = NULL;
if (sqlite3_exec(db, sql, NULL, NULL, &errore) != SQLITE_OK) {
    fprintf(stderr, "SQL: %s\n", errore);
    sqlite3_free(errore);
}
```

### 3. Inserire con i parametri
cosa: `?1`, `?2` ricevono i valori con `sqlite3_bind_*`; un puntatore nullo diventa `NULL` con `sqlite3_bind_null`.

```c
sqlite3_bind_text(st, 1, nome, -1, SQLITE_STATIC);
if (citta) sqlite3_bind_text(st, 3, citta, -1, SQLITE_STATIC);
else sqlite3_bind_null(st, 3);
int rc = sqlite3_step(st);
```

### 4. Leggere le righe
cosa: `sqlite3_step` restituisce `SQLITE_ROW` finché ci sono righe; `sqlite3_column_text` dà `NULL` per le colonne vuote.

```c
while (sqlite3_step(st) == SQLITE_ROW) {
    const char *citta = (const char *)sqlite3_column_text(st, 3);
    printf("%s\n", citta ? citta : "-");
}
```

### 5. Contare le righe cambiate
cosa: Dopo un `UPDATE` o un `DELETE`, `sqlite3_changes` dice quante righe ha toccato.

```c
return sqlite3_step(st) == SQLITE_DONE ? sqlite3_changes(db) : -1;
```

### Completo

```c
#include <sqlite3.h>
#include <stdio.h>

static int esegui(sqlite3 *db, const char *sql) {
    char *errore = NULL;
    if (sqlite3_exec(db, sql, NULL, NULL, &errore) != SQLITE_OK) {
        fprintf(stderr, "SQL: %s\n", errore);
        sqlite3_free(errore);
        return 0;
    }
    return 1;
}

static sqlite3_stmt *prepara(sqlite3 *db, const char *sql) {
    sqlite3_stmt *st = NULL;
    if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) != SQLITE_OK)
        fprintf(stderr, "Prepara: %s\n", sqlite3_errmsg(db));
    return st;
}

static void testo_o_null(sqlite3_stmt *st, int indice, const char *valore) {
    if (valore) sqlite3_bind_text(st, indice, valore, -1, SQLITE_STATIC);
    else sqlite3_bind_null(st, indice);
}

static sqlite3_int64 crea(sqlite3 *db, const char *nome, const char *cognome, const char *citta) {
    sqlite3_stmt *st = prepara(db, "INSERT INTO contatti (nome, cognome, citta) VALUES (?1, ?2, ?3)");
    if (!st) return -1;
    sqlite3_bind_text(st, 1, nome, -1, SQLITE_STATIC);
    testo_o_null(st, 2, cognome);
    testo_o_null(st, 3, citta);
    int rc = sqlite3_step(st);
    sqlite3_finalize(st);
    return rc == SQLITE_DONE ? sqlite3_last_insert_rowid(db) : -1;
}

static void elenca(sqlite3 *db, const char *citta) {
    sqlite3_stmt *st = prepara(db,
        "SELECT id, nome, cognome, citta FROM contatti WHERE ?1 IS NULL OR citta = ?1 ORDER BY cognome");
    if (!st) return;
    testo_o_null(st, 1, citta);
    while (sqlite3_step(st) == SQLITE_ROW) {
        const char *c = (const char *)sqlite3_column_text(st, 3);
        printf("  %lld %s %s (%s)\n", (long long)sqlite3_column_int64(st, 0),
               (const char *)sqlite3_column_text(st, 1), (const char *)sqlite3_column_text(st, 2),
               c ? c : "-");
    }
    sqlite3_finalize(st);
}

static int sposta(sqlite3 *db, sqlite3_int64 id, const char *citta) {
    sqlite3_stmt *st = prepara(db, "UPDATE contatti SET citta = ?1 WHERE id = ?2");
    if (!st) return -1;
    testo_o_null(st, 1, citta);
    sqlite3_bind_int64(st, 2, id);
    int rc = sqlite3_step(st);
    sqlite3_finalize(st);
    return rc == SQLITE_DONE ? sqlite3_changes(db) : -1;
}

static int elimina(sqlite3 *db, sqlite3_int64 id) {
    sqlite3_stmt *st = prepara(db, "DELETE FROM contatti WHERE id = ?1");
    if (!st) return -1;
    sqlite3_bind_int64(st, 1, id);
    int rc = sqlite3_step(st);
    sqlite3_finalize(st);
    return rc == SQLITE_DONE ? sqlite3_changes(db) : -1;
}

int main(void) {
    sqlite3 *db;
    if (sqlite3_open("rubrica.db", &db) != SQLITE_OK) {
        fprintf(stderr, "Apertura: %s\n", sqlite3_errmsg(db));
        sqlite3_close(db);
        return 1;
    }
    esegui(db, "CREATE TABLE IF NOT EXISTS contatti ("
               "id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT)");

    esegui(db, "BEGIN");
    crea(db, "Anna", "Bianchi", "Roma");
    crea(db, "Marco", "Conti", "Milano");
    crea(db, "Sara", "Bruni", NULL);
    esegui(db, "COMMIT");
    sqlite3_int64 luca = crea(db, "Luca", "Ferri", "Milano");
    printf("Nuovo id: %lld\n", (long long)luca);

    printf("A Milano:\n");
    elenca(db, "Milano");
    printf("Spostati: %d\n", sposta(db, 2, "Bologna"));
    int prima = elimina(db, 1);   // due chiamate separate: in C l’ordine degli argomenti non è fissato
    int seconda = elimina(db, 1);
    printf("Eliminati: %d, poi %d\n", prima, seconda);
    printf("Tutti:\n");
    elenca(db, NULL);

    if (crea(db, NULL, "Senza nome", NULL) < 0)
        printf("Rifiutato: %s\n", sqlite3_errmsg(db));
    sqlite3_close(db);
    return 0;
}
```

```uscita
Nuovo id: 4
A Milano:
  2 Marco Conti (Milano)
  4 Luca Ferri (Milano)
Spostati: 1
Eliminati: 1, poi 0
Tutti:
  3 Sara Bruni (-)
  2 Marco Conti (Bologna)
  4 Luca Ferri (Milano)
Rifiutato: NOT NULL constraint failed: contatti.nome
```

## Node: paginare e cercare in SQLite {#db-paginazione-ricerca}
tipo: ricetta
cosa: Una ricerca con filtri facoltativi e pagine numerate (`LIMIT`/`OFFSET` più il totale) e la variante «carica altri» con il cursore, veloce anche su tabelle grandi.
cerca: paginazione limit offset keyset cursore pagine totale like filtro escape node:sqlite
livello: medio
vedi: sql.limit-offset, sql.where-like, node.sqlite-nominati, ricette.prestazioni-paginazione-cursore

`OFFSET 10000` fa leggere e scartare 10 000 righe: per gli elenchi lunghi da scorrere conviene ripartire dall’ultima riga vista (`WHERE (cognome, id) > (…)`), che con un indice su `(cognome, id)` resta veloce.

### 1. Un filtro con parti facoltative
cosa: `:citta IS NULL OR citta = :citta` lascia passare tutto quando il parametro manca: una sola query per tutti i casi.

```js
const FILTRO = `WHERE (nome || ' ' || cognome) LIKE :testo ESCAPE '\\'
  AND (:citta IS NULL OR citta = :citta)`
```

### 2. Proteggere i caratteri jolly
cosa: `%` e `_` scritti dall’utente vanno preceduti dal carattere di escape, altrimenti diventano jolly.

```js
const testoLike = (testo) => `%${testo.replace(/[\\%_]/g, '\\$&')}%`
```

### 3. Contare e prendere una pagina
cosa: Il totale serve per sapere quante pagine ci sono; l’ordine deve essere stabile, quindi si aggiunge l’id.

```js
const { totale } = conta.get(parametri)
const righe = pagina.all({ ...parametri, limite: perPagina, salta: (numero - 1) * perPagina })
```

### 4. Limitare i valori chiesti
cosa: Numero di pagina e dimensione arrivano dall’esterno: si portano dentro un intervallo sensato.

```js
const perPagina = Math.min(Math.max(1, Number(richiesta.perPagina) || 10), 50)
```

### 5. Paginare con il cursore
cosa: Si chiede «le prossime N dopo questa» confrontando la coppia ordinata `(cognome, id)`.

```js
const dopo = db.prepare(`SELECT id, nome, cognome FROM contatti
  WHERE (cognome, id) > (:cognome, :id) ORDER BY cognome, id LIMIT :limite`)
```

### Completo

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT NOT NULL, citta TEXT);
  CREATE INDEX contatti_cognome ON contatti (cognome, id)`)
const inserisci = db.prepare('INSERT INTO contatti (nome, cognome, citta) VALUES (?, ?, ?)')
for (const [nome, cognome, citta] of [
  ['Anna', 'Bianchi', 'Roma'], ['Marco', 'Conti', 'Milano'], ['Giulia', 'Amato', 'Torino'],
  ['Luca', 'Ferri', 'Milano'], ['Sara', 'Bruni', null], ['Paolo', 'Galli', 'Napoli'],
  ['Elena', 'Costa', 'Bologna'], ['Davide', 'Marini', 'Roma'],
]) inserisci.run(nome, cognome, citta)

const FILTRO = `WHERE (nome || ' ' || cognome) LIKE :testo ESCAPE '\\'
  AND (:citta IS NULL OR citta = :citta)`
const conta = db.prepare(`SELECT COUNT(*) AS totale FROM contatti ${FILTRO}`)
const pagina = db.prepare(`SELECT id, nome, cognome, citta FROM contatti ${FILTRO}
  ORDER BY cognome, id LIMIT :limite OFFSET :salta`)
const dopo = db.prepare(`SELECT id, nome, cognome FROM contatti
  WHERE (cognome, id) > (:cognome, :id) ORDER BY cognome, id LIMIT :limite`)
const primi = db.prepare('SELECT id, nome, cognome FROM contatti ORDER BY cognome, id LIMIT :limite')

const testoLike = (testo) => `%${testo.replace(/[\\%_]/g, '\\$&')}%`

function cerca(richiesta = {}) {
  const perPagina = Math.min(Math.max(1, Number(richiesta.perPagina) || 10), 50)
  const parametri = { testo: testoLike(richiesta.testo ?? ''), citta: richiesta.citta ?? null }
  const { totale } = conta.get(parametri)
  const pagine = Math.max(1, Math.ceil(totale / perPagina))
  const numero = Math.min(Math.max(1, Number(richiesta.pagina) || 1), pagine)
  const righe = pagina.all({ ...parametri, limite: perPagina, salta: (numero - 1) * perPagina })
  return { pagina: numero, pagine, totale, righe }
}

function caricaAltri(ultimo, limite = 4) {
  return ultimo ? dopo.all({ cognome: ultimo.cognome, id: ultimo.id, limite }) : primi.all({ limite })
}

const nomi = (righe) => righe.map((r) => `${r.nome} ${r.cognome}`).join(', ')
const mostra = ({ pagina, pagine, totale, righe }) =>
  console.log(`Pagina ${pagina}/${pagine} (${totale}): ${nomi(righe) || 'nessuno'}`)

mostra(cerca({ perPagina: 3 }))
mostra(cerca({ perPagina: 3, pagina: 3 }))
mostra(cerca({ perPagina: 3, pagina: 99 }))
mostra(cerca({ citta: 'Roma', perPagina: 2 }))
mostra(cerca({ testo: 'co' }))
mostra(cerca({ testo: '%' }))

let ultimo = null
for (let giro = 1; giro <= 3; giro++) {
  const blocco = caricaAltri(ultimo)
  if (!blocco.length) break
  console.log(`Blocco ${giro}: ${nomi(blocco)}`)
  ultimo = blocco.at(-1)
}
```

```uscita
Pagina 1/3 (8): Giulia Amato, Anna Bianchi, Sara Bruni
Pagina 3/3 (8): Paolo Galli, Davide Marini
Pagina 3/3 (8): Paolo Galli, Davide Marini
Pagina 1/1 (2): Anna Bianchi, Davide Marini
Pagina 1/1 (2): Marco Conti, Elena Costa
Pagina 1/1 (0): nessuno
Blocco 1: Giulia Amato, Anna Bianchi, Sara Bruni, Marco Conti
Blocco 2: Elena Costa, Luca Ferri, Paolo Galli, Davide Marini
```

## Python: migrazioni versionate con un registro {#db-python-migrazioni}
tipo: ricetta
cosa: Cambiare lo schema di un database già in uso: elenco numerato di migrazioni, tabella che ricorda quelle fatte, migrazioni di dati in Python, tutto o niente per ognuna.
cerca: migration schema versione alter table drop column registro autocommit rollback evoluzione
livello: medio
vedi: dbcodice.sicurezza-migrazioni, py.sqlite3-transazione, sqlite.pragma-user-version

Una migrazione già applicata da qualcuno non si modifica più: se serve correggerla, se ne aggiunge una nuova. Il registro con nome e data dice anche *quando* lo schema è cambiato.

### 1. Elencare le migrazioni
cosa: Ognuna ha un numero, un nome e i passi: testi SQL oppure funzioni Python per spostare i dati.

```python
MIGRAZIONI = [
    (1, "crea contatti", ["CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome_completo TEXT NOT NULL)"]),
    (2, "aggiungi email", ["ALTER TABLE contatti ADD COLUMN email TEXT"]),
    (3, "dividi nome e cognome", [dividi_nome, "ALTER TABLE contatti DROP COLUMN nome_completo"]),
]
```

### 2. Tenere il registro delle migrazioni fatte
cosa: Una tabella con il numero di ogni migrazione applicata e la data.

```python
conn.execute("""CREATE TABLE IF NOT EXISTS migrazioni (
    versione INTEGER PRIMARY KEY, nome TEXT NOT NULL,
    applicata TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)""")
fatte = {v for (v,) in conn.execute("SELECT versione FROM migrazioni")}
```

### 3. Scrivere una migrazione di dati
cosa: Quando i dati vanno trasformati, una funzione legge le righe e le riscrive nella nuova forma.

```python
def dividi_nome(conn):
    conn.execute("ALTER TABLE contatti ADD COLUMN nome TEXT")
    conn.execute("ALTER TABLE contatti ADD COLUMN cognome TEXT")
    for id, completo in conn.execute("SELECT id, nome_completo FROM contatti").fetchall():
        nome, _, cognome = completo.partition(" ")
        conn.execute("UPDATE contatti SET nome = ?, cognome = ? WHERE id = ?", (nome, cognome, id))
```

### 4. Applicare tutto o niente
cosa: Con `autocommit=False` anche `ALTER TABLE` sta dentro la transazione: un errore a metà annulla l’intera migrazione.

```python
try:
    for passo in passi:
        passo(conn) if callable(passo) else conn.execute(passo)
    conn.execute("INSERT INTO migrazioni (versione, nome) VALUES (?, ?)", (versione, nome))
    conn.commit()
except Exception:
    conn.rollback()
    raise
```

### Completo

```python
import sqlite3
from contextlib import closing


def dividi_nome(conn):
    conn.execute("ALTER TABLE contatti ADD COLUMN nome TEXT")
    conn.execute("ALTER TABLE contatti ADD COLUMN cognome TEXT")
    for id, completo in conn.execute("SELECT id, nome_completo FROM contatti").fetchall():
        nome, _, cognome = completo.partition(" ")
        conn.execute("UPDATE contatti SET nome = ?, cognome = ? WHERE id = ?", (nome, cognome, id))


MIGRAZIONI = [
    (1, "crea contatti", ["CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome_completo TEXT NOT NULL)"]),
    (2, "aggiungi email", ["ALTER TABLE contatti ADD COLUMN email TEXT"]),
    (3, "dividi nome e cognome", [dividi_nome, "ALTER TABLE contatti DROP COLUMN nome_completo"]),
]


def migra(conn, migrazioni):
    conn.execute("""CREATE TABLE IF NOT EXISTS migrazioni (
        versione INTEGER PRIMARY KEY, nome TEXT NOT NULL,
        applicata TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)""")
    conn.commit()
    fatte = {v for (v,) in conn.execute("SELECT versione FROM migrazioni")}
    for versione, nome, passi in sorted(migrazioni, key=lambda m: m[0]):
        if versione in fatte:
            continue
        try:
            for passo in passi:
                passo(conn) if callable(passo) else conn.execute(passo)
            conn.execute("INSERT INTO migrazioni (versione, nome) VALUES (?, ?)", (versione, nome))
            conn.commit()
            print(f"  applicata {versione}: {nome}")
        except Exception as errore:
            conn.rollback()
            print(f"  fallita {versione}: {nome} ({errore}), annullata")
            raise


def stato(conn):
    versioni = [v for (v,) in conn.execute("SELECT versione FROM migrazioni ORDER BY versione")]
    colonne = [r[1] for r in conn.execute("PRAGMA table_info(contatti)")]
    return f"versioni {versioni}, colonne {colonne}"


with closing(sqlite3.connect("rubrica.db", autocommit=False)) as conn:
    print("Vecchia versione dell'app:")
    migra(conn, MIGRAZIONI[:2])
    conn.executemany(
        "INSERT INTO contatti (nome_completo, email) VALUES (?, ?)",
        [("Anna Bianchi", "anna@example.com"), ("Marco Conti", None)],
    )
    conn.commit()
    print(stato(conn))

    print("App aggiornata:")
    migra(conn, MIGRAZIONI)
    print(stato(conn))
    print(conn.execute("SELECT nome, cognome, email FROM contatti ORDER BY id").fetchall())

    print("Di nuovo, non cambia niente:")
    migra(conn, MIGRAZIONI)

    print("Una migrazione sbagliata:")
    rotta = (4, "aggiungi telefono", [
        "ALTER TABLE contatti ADD COLUMN telefono TEXT",
        "UPDATE contatti SET telefono = numero_che_non_esiste",
    ])
    try:
        migra(conn, MIGRAZIONI + [rotta])
    except sqlite3.OperationalError:
        pass
    print(stato(conn))
```

```uscita
Vecchia versione dell'app:
  applicata 1: crea contatti
  applicata 2: aggiungi email
versioni [1, 2], colonne ['id', 'nome_completo', 'email']
App aggiornata:
  applicata 3: dividi nome e cognome
versioni [1, 2, 3], colonne ['id', 'email', 'nome', 'cognome']
[('Anna', 'Bianchi', 'anna@example.com'), ('Marco', 'Conti', None)]
Di nuovo, non cambia niente:
Una migrazione sbagliata:
  fallita 4: aggiungi telefono (no such column: numero_che_non_esiste), annullata
versioni [1, 2, 3], colonne ['id', 'email', 'nome', 'cognome']
```

## Node: riempire il database con dati di prova {#db-seed}
tipo: ricetta
cosa: Uno script di seed che si può lanciare quante volte vuoi: dati fissi inseriti una volta sola, dati generati sempre uguali grazie a un seme, blocco in produzione.
cerca: seed fixture dati finti popolare sviluppo upsert on conflict casuale seme idempotente
livello: base
vedi: sqlite.upsert-ignora, node.sqlite-transazione-funzione, algoritmi.casuale-generatore-seme

Dati generati con `Math.random()` cambiano a ogni giro e rendono i bug difficili da riprodurre: con un generatore a seme ottieni sempre gli stessi «casuali».

### 1. Non toccare mai la produzione
cosa: Il seed cancella e riscrive: si ferma subito se l’ambiente è quello vero.

```js
if (process.env.NODE_ENV === 'production') throw new Error('Il seed non gira in produzione')
```

### 2. Dati fissi senza doppioni
cosa: `ON CONFLICT DO NOTHING` salta le righe già presenti: lanciato due volte, il seed non duplica niente.

```js
const gruppo = db.prepare('INSERT INTO gruppi (id, nome) VALUES (?, ?) ON CONFLICT DO NOTHING')
```

### 3. Un generatore con seme
cosa: Un generatore lineare congruenziale: stesso seme, stessa sequenza a ogni esecuzione.

```js
function generatore(seme) {
  return () => (seme = (seme * 16807) % 2147483647) / 2147483647
}
```

### 4. Rigenerare i dati derivati in una transazione
cosa: Le chiamate di prova si cancellano e si ricreano insieme: o tutte nuove o tutte vecchie.

```js
db.exec('BEGIN')
db.exec('DELETE FROM chiamate')
for (let i = 0; i < 200; i++) chiamata.run(intero(1, 8), giorno(), intero(1, 30))
db.exec('COMMIT')
```

### Completo

```js
import { DatabaseSync } from 'node:sqlite'

if (process.env.NODE_ENV === 'production') throw new Error('Il seed non gira in produzione')

const db = new DatabaseSync('sviluppo.db')
db.exec(`
  CREATE TABLE IF NOT EXISTS gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  CREATE TABLE IF NOT EXISTS contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT,
    citta TEXT, gruppo_id INTEGER REFERENCES gruppi (id));
  CREATE TABLE IF NOT EXISTS chiamate (id INTEGER PRIMARY KEY,
    contatto_id INTEGER NOT NULL REFERENCES contatti (id), giorno TEXT NOT NULL, minuti INTEGER NOT NULL);
`)

const GRUPPI = [[1, 'Famiglia'], [2, 'Amici'], [3, 'Lavoro']]
const CONTATTI = [
  [1, 'Anna', 'Bianchi', 'Roma', 1], [2, 'Marco', 'Conti', 'Milano', 3],
  [3, 'Giulia', 'Amato', 'Torino', 2], [4, 'Luca', 'Ferri', 'Milano', 3],
  [5, 'Sara', 'Bruni', null, 2], [6, 'Paolo', 'Galli', 'Napoli', 1],
  [7, 'Elena', 'Costa', 'Bologna', 2], [8, 'Davide', 'Marini', 'Roma', null],
]

function generatore(seme) {
  return () => (seme = (seme * 16807) % 2147483647) / 2147483647
}

function seed({ seme = 42, chiamate = 200 } = {}) {
  const casuale = generatore(seme)
  const intero = (min, max) => min + Math.floor(casuale() * (max - min + 1))
  const giorno = () => `2027-${String(intero(1, 12)).padStart(2, '0')}-${String(intero(1, 28)).padStart(2, '0')}`

  const gruppo = db.prepare('INSERT INTO gruppi (id, nome) VALUES (?, ?) ON CONFLICT DO NOTHING')
  const contatto = db.prepare(`INSERT INTO contatti (id, nome, cognome, citta, gruppo_id)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`)
  const chiamata = db.prepare('INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (?, ?, ?)')

  db.exec('BEGIN')
  try {
    for (const riga of GRUPPI) gruppo.run(...riga)
    for (const riga of CONTATTI) contatto.run(...riga)
    db.exec('DELETE FROM chiamate')
    for (let i = 0; i < chiamate; i++) chiamata.run(intero(1, CONTATTI.length), giorno(), intero(1, 30))
    db.exec('COMMIT')
  } catch (errore) {
    db.exec('ROLLBACK')
    throw errore
  }
}

const conteggi = () => db.prepare(`SELECT
  (SELECT COUNT(*) FROM gruppi) AS gruppi,
  (SELECT COUNT(*) FROM contatti) AS contatti,
  (SELECT COUNT(*) FROM chiamate) AS chiamate,
  (SELECT SUM(minuti) FROM chiamate) AS minuti`).get()

seed()
console.log('Primo giro:  ', { ...conteggi() })
seed()
console.log('Secondo giro:', { ...conteggi() })

const classifica = db.prepare(`SELECT c.nome, SUM(ch.minuti) AS minuti FROM chiamate ch
  JOIN contatti c ON c.id = ch.contatto_id GROUP BY c.id ORDER BY minuti DESC, c.nome LIMIT 3`).all()
console.log('Chi parla di più:', classifica.map((r) => `${r.nome} ${r.minuti}`).join(', '))
db.close()
```

```uscita
Primo giro:   { gruppi: 3, contatti: 8, chiamate: 200, minuti: 2953 }
Secondo giro: { gruppi: 3, contatti: 8, chiamate: 200, minuti: 2953 }
Chi parla di più: Marco 537, Giulia 433, Davide 403
```

## Python: trasferire un importo in una transazione {#db-trasferimento}
tipo: ricetta
cosa: Spostare denaro fra due conti senza mai perderne: addebito con controllo del saldo, accredito, movimento registrato, tutto annullato se un passo fallisce.
cerca: transazione atomica commit rollback saldo conto bonifico check vincolo integrità centesimi
livello: medio
vedi: sql.transazione-trasferimento, sql.vincolo-check, py.sqlite3-transazione

Gli importi si tengono in **centesimi interi**: con i numeri decimali `0.1 + 0.2` non fa `0.3` e i conti non tornano.

### 1. Mettere i vincoli nello schema
cosa: `CHECK (saldo >= 0)` è l’ultima difesa: anche un errore nel codice non può portare un saldo sotto zero.

```python
conn.executescript("""
CREATE TABLE conti (id INTEGER PRIMARY KEY, titolare TEXT NOT NULL,
                    saldo INTEGER NOT NULL CHECK (saldo >= 0));
CREATE TABLE movimenti (id INTEGER PRIMARY KEY, da INTEGER NOT NULL REFERENCES conti (id),
                        a INTEGER NOT NULL REFERENCES conti (id), centesimi INTEGER NOT NULL);
""")
```

### 2. Addebitare solo se il saldo è sufficiente
cosa: La condizione sta nell’`UPDATE`: controllo e modifica avvengono insieme, senza spazio per un’altra operazione in mezzo.

```python
cur = conn.execute(
    "UPDATE conti SET saldo = saldo - ? WHERE id = ? AND saldo >= ?",
    (centesimi, da, centesimi),
)
if cur.rowcount == 0:
    raise SaldoInsufficiente(f"conto {da}: saldo insufficiente o conto inesistente")
```

### 3. Accreditare e registrare
cosa: Se il conto di arrivo non esiste si solleva un’eccezione: l’addebito già fatto viene annullato.

```python
cur = conn.execute("UPDATE conti SET saldo = saldo + ? WHERE id = ?", (centesimi, a))
if cur.rowcount == 0:
    raise LookupError(f"conto {a} inesistente")
conn.execute("INSERT INTO movimenti (da, a, centesimi) VALUES (?, ?, ?)", (da, a, centesimi))
```

### 4. Racchiudere tutto in `with conn`
cosa: All’uscita normale fa `COMMIT`, con un’eccezione fa `ROLLBACK` e la rilancia.

```python
with conn:
    addebita(conn, da, centesimi)
    accredita(conn, a, centesimi)
```

### Completo

```python
import sqlite3


class SaldoInsufficiente(Exception):
    pass


def euro(centesimi):
    return f"{centesimi // 100},{centesimi % 100:02d} €"


def trasferisci(conn, da, a, centesimi):
    if centesimi <= 0 or da == a:
        raise ValueError("trasferimento non valido")
    with conn:
        cur = conn.execute(
            "UPDATE conti SET saldo = saldo - ? WHERE id = ? AND saldo >= ?",
            (centesimi, da, centesimi),
        )
        if cur.rowcount == 0:
            raise SaldoInsufficiente(f"conto {da}: saldo insufficiente o conto inesistente")
        cur = conn.execute("UPDATE conti SET saldo = saldo + ? WHERE id = ?", (centesimi, a))
        if cur.rowcount == 0:
            raise LookupError(f"conto {a} inesistente")
        conn.execute("INSERT INTO movimenti (da, a, centesimi) VALUES (?, ?, ?)", (da, a, centesimi))


def saldi(conn):
    righe = conn.execute("SELECT titolare, saldo FROM conti ORDER BY id").fetchall()
    totale = sum(s for _, s in righe)
    return ", ".join(f"{t} {euro(s)}" for t, s in righe) + f" (totale {euro(totale)})"


conn = sqlite3.connect(":memory:")
conn.execute("PRAGMA foreign_keys = ON")
conn.executescript("""
CREATE TABLE conti (id INTEGER PRIMARY KEY, titolare TEXT NOT NULL,
                    saldo INTEGER NOT NULL CHECK (saldo >= 0));
CREATE TABLE movimenti (id INTEGER PRIMARY KEY, da INTEGER NOT NULL REFERENCES conti (id),
                        a INTEGER NOT NULL REFERENCES conti (id), centesimi INTEGER NOT NULL);
INSERT INTO conti (id, titolare, saldo) VALUES (1, 'Anna', 10000), (2, 'Marco', 2050);
""")
print("All'inizio:", saldi(conn))

trasferisci(conn, 1, 2, 3025)
print("Anna dà 30,25 € a Marco:", saldi(conn))

for da, a, importo in [(2, 1, 99999), (1, 99, 500), (1, 1, 100)]:
    try:
        trasferisci(conn, da, a, importo)
    except (SaldoInsufficiente, LookupError, ValueError) as errore:
        print(f"Rifiutato ({type(errore).__name__}): {errore}")

print("Dopo i rifiuti:", saldi(conn))
print("Movimenti registrati:", conn.execute("SELECT COUNT(*) FROM movimenti").fetchone()[0])
conn.close()
```

```uscita
All'inizio: Anna 100,00 €, Marco 20,50 € (totale 120,50 €)
Anna dà 30,25 € a Marco: Anna 69,75 €, Marco 50,75 € (totale 120,50 €)
Rifiutato (SaldoInsufficiente): conto 2: saldo insufficiente o conto inesistente
Rifiutato (LookupError): conto 99 inesistente
Rifiutato (ValueError): trasferimento non valido
Dopo i rifiuti: Anna 69,75 €, Marco 50,75 € (totale 120,50 €)
Movimenti registrati: 1
```

## SQL: riepilogo di contatti e chiamate per gruppo {#db-sql-report}
tipo: ricetta
cosa: Una sola query che produce un report: quanti contatti, chiamate e minuti per gruppo, compresi i contatti senza gruppo e quelli che non hanno mai chiamato.
cerca: report join group by count sum coalesce cte with aggregare statistiche
livello: base
vedi: sql.join-sinistro-conta, sql.agg-group-by, sql.coalesce-valore-predefinito

Funziona uguale in SQLite e PostgreSQL. Si costruisce a strati: prima i numeri per contatto, poi la somma per gruppo; così un `JOIN` non moltiplica le righe e i conteggi restano giusti.

### 1. Contare per contatto, anche chi non ha chiamato
cosa: `LEFT JOIN` tiene i contatti senza chiamate; `COUNT(ch.id)` conta solo le chiamate vere, non le righe vuote.

```sql
SELECT c.id, c.gruppo_id, COUNT(ch.id) AS chiamate, COALESCE(SUM(ch.minuti), 0) AS minuti
FROM contatti c
LEFT JOIN chiamate ch ON ch.contatto_id = c.id
GROUP BY c.id, c.gruppo_id;
```

### 2. Dare un nome al passaggio intermedio
cosa: `WITH` trasforma la query del passo 1 in una tabella temporanea da usare nella query finale.

```sql
WITH per_contatto AS (
  SELECT c.id, c.gruppo_id, COUNT(ch.id) AS chiamate, COALESCE(SUM(ch.minuti), 0) AS minuti
  FROM contatti c LEFT JOIN chiamate ch ON ch.contatto_id = c.id
  GROUP BY c.id, c.gruppo_id
)
SELECT * FROM per_contatto;
```

### 3. Sommare per gruppo
cosa: Il secondo `LEFT JOIN` tiene anche i contatti senza gruppo, che `COALESCE` mostra con un’etichetta.

```sql
SELECT COALESCE(g.nome, '(senza gruppo)') AS gruppo, COUNT(*) AS contatti, SUM(p.minuti) AS minuti
FROM per_contatto p
LEFT JOIN gruppi g ON g.id = p.gruppo_id
GROUP BY g.nome;
```

### 4. Ordinare il risultato
cosa: Prima i gruppi con più minuti; il nome rompe i pareggi, così l’ordine è sempre lo stesso.

```sql
ORDER BY minuti DESC, gruppo;
```

### Completo

```sql
WITH per_contatto AS (
  SELECT c.id, c.gruppo_id,
         COUNT(ch.id) AS chiamate,
         COALESCE(SUM(ch.minuti), 0) AS minuti
  FROM contatti c
  LEFT JOIN chiamate ch ON ch.contatto_id = c.id
  GROUP BY c.id, c.gruppo_id
)
SELECT COALESCE(g.nome, '(senza gruppo)') AS gruppo,
       COUNT(*) AS contatti,
       SUM(p.chiamate) AS chiamate,
       SUM(p.minuti) AS minuti,
       MAX(p.minuti) AS record
FROM per_contatto p
LEFT JOIN gruppi g ON g.id = p.gruppo_id
GROUP BY g.nome
ORDER BY minuti DESC, gruppo;
```

```uscita
gruppo         | contatti | chiamate | minuti | record
Lavoro         | 2        | 3        | 31     | 22
Amici          | 3        | 1        | 25     | 25
Famiglia       | 2        | 3        | 22     | 19
(senza gruppo) | 1        | 0        | 0      | 0
```

## Node: interrogare PostgreSQL con pg {#db-postgres-node}
tipo: ricetta
cosa: Un pool di connessioni, query con parametri `$1`, `RETURNING`, transazioni sullo stesso client, codici d’errore di PostgreSQL e chiusura pulita.
cerca: postgresql pg Pool client query parametri returning transazione 23505 bigint any
livello: medio
vedi: dbcodice.node-pg-pool, dbcodice.node-pg-transazione, dbcodice.node-pg-any

`COUNT(*)` in PostgreSQL è un `bigint` e `pg` lo restituisce come **stringa** per non perdere cifre: converti con `::int` nella query o con `Number()` nel codice.

### 1. Creare il pool
cosa: Senza opzioni `pg` legge `PGHOST`, `PGUSER`, `PGDATABASE`… dall’ambiente; il pool riusa le connessioni fra una query e l’altra.

```js
import pg from 'pg'

const pool = new pg.Pool({ max: 5 })
```

### 2. Fare una query con i parametri
cosa: I valori viaggiano separati dall’SQL nei segnaposto `$1`, `$2`; il risultato è in `rows`.

```js
const { rows } = await pool.query(
  'SELECT nome, cognome FROM contatti WHERE citta = $1 ORDER BY cognome',
  ['Milano'],
)
```

### 3. Passare una lista
cosa: Con `= ANY($1)` un array JavaScript diventa un array PostgreSQL: niente `IN (…)` costruito a mano.

```js
await client.query('UPDATE contatti SET gruppo_id = $1 WHERE id = ANY($2) RETURNING nome', [id, [5, 7]])
```

### 4. Transazione su un solo client
cosa: `BEGIN`, le query e `COMMIT` devono passare dalla stessa connessione: si prende con `pool.connect()` e si restituisce con `release()`.

```js
const client = await pool.connect()
try {
  await client.query('BEGIN')
  const risultato = await lavoro(client)
  await client.query('COMMIT')
  return risultato
} catch (errore) {
  await client.query('ROLLBACK')
  throw errore
} finally {
  client.release()
}
```

### 5. Riconoscere gli errori e chiudere
cosa: `errore.code` contiene il codice SQLSTATE (`23505` = valore doppio); `pool.end()` chiude tutto e lascia finire il programma.

```js
if (errore.code === '23505') console.log('Esiste già')
await pool.end()
```

### Completo

```js
import pg from 'pg'

const pool = new pg.Pool({ max: 5 })

async function inTransazione(lavoro) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const risultato = await lavoro(client)
    await client.query('COMMIT')
    return risultato
  } catch (errore) {
    await client.query('ROLLBACK')
    throw errore
  } finally {
    client.release()
  }
}

const { rows: milano } = await pool.query(
  'SELECT nome, cognome FROM contatti WHERE citta = $1 ORDER BY cognome',
  ['Milano'],
)
console.log('A Milano:', milano.map((r) => `${r.nome} ${r.cognome}`).join(', '))

const { rows: [conteggio] } = await pool.query('SELECT COUNT(*) AS n, COUNT(*)::int AS m FROM contatti')
console.log('COUNT:', typeof conteggio.n, conteggio.n, '|', typeof conteggio.m, conteggio.m)

// Nuovo gruppo e due contatti spostati: tutto o niente
const spostati = await inTransazione(async (client) => {
  const { rows: [gruppo] } = await client.query('INSERT INTO gruppi (nome) VALUES ($1) RETURNING id', ['Palestra'])
  const { rows } = await client.query(
    'UPDATE contatti SET gruppo_id = $1 WHERE id = ANY($2) RETURNING nome',
    [gruppo.id, [5, 7]],
  )
  return rows.map((r) => r.nome)
})
console.log('Nel gruppo Palestra:', spostati.join(', '))

// Il secondo INSERT viola UNIQUE: anche il primo viene annullato
try {
  await inTransazione(async (client) => {
    await client.query('INSERT INTO gruppi (nome) VALUES ($1)', ['Calcetto'])
    await client.query('INSERT INTO gruppi (nome) VALUES ($1)', ['Amici'])
  })
} catch (errore) {
  console.log('Annullata:', errore.code, errore.constraint)
}

const { rows: gruppi } = await pool.query(`SELECT g.nome, COUNT(c.id)::int AS quanti
  FROM gruppi g LEFT JOIN contatti c ON c.gruppo_id = g.id GROUP BY g.id ORDER BY g.id`)
console.log('Gruppi:', gruppi.map((g) => `${g.nome} ${g.quanti}`).join(', '))

await pool.end()
```

```uscita
A Milano: Marco Conti, Luca Ferri
COUNT: string 8 | number 8
Nel gruppo Palestra: Sara, Elena
Annullata: 23505 gruppi_nome_key
Gruppi: Famiglia 2, Amici 1, Lavoro 2, Palestra 2
```

## Node: separare SQL e logica con un repository {#db-repository}
tipo: ricetta
cosa: Tutto l’SQL in una classe `RepositoryContatti`, le regole in un servizio che non sa niente di SQL; nei test lo stesso servizio gira con un repository in memoria.
cerca: repository pattern dao servizio separazione livelli test finto mapping snake_case node:sqlite
livello: medio
vedi: node.sqlite-run, node.sqlite-tipi

Il repository traduce anche le differenze di forma: `gruppo_id` diventa `gruppoId`, l’intero 0/1 di SQLite diventa `false`/`true`. Il resto del programma vede solo oggetti JavaScript normali.

### 1. Mettere le query in una classe
cosa: Le istruzioni si preparano una volta nel costruttore e restano private.

```js
class RepositoryContatti {
  #q
  constructor(db) {
    this.#q = {
      perId: db.prepare('SELECT * FROM contatti WHERE id = ?'),
      cambia: db.prepare('UPDATE contatti SET citta = :citta, preferito = :preferito WHERE id = :id'),
    }
  }
}
```

### 2. Convertire le righe in oggetti del programma
cosa: Una funzione sola sistema nomi e tipi in uscita; un’altra fa il viaggio opposto in entrata.

```js
const daRiga = (r) => ({ id: r.id, nome: r.nome, citta: r.citta, gruppoId: r.gruppo_id, preferito: r.preferito === 1 })
const versoRiga = (c) => ({ id: c.id, citta: c.citta, preferito: c.preferito ? 1 : 0 })
```

### 3. Scrivere le regole nel servizio
cosa: Il servizio riceve il repository da fuori e usa solo i suoi metodi.

```js
trasloca(id, citta) {
  const contatto = this.repo.perId(id)
  if (!contatto) throw new Error(`Contatto ${id} inesistente`)
  if (!citta.trim()) throw new Error('La città non può essere vuota')
  this.repo.salva({ ...contatto, citta: citta.trim() })
}
```

### 4. Provare il servizio senza database
cosa: Per i test serve solo un repository in memoria con gli stessi metodi: veloce e senza file.

```js
class RepositoryInMemoria {
  constructor(contatti) { this.dati = new Map(contatti.map((c) => [c.id, { ...c }])) }
  perId(id) { return this.dati.get(id) ?? null }
  salva(c) { this.dati.set(c.id, { ...c }) }
}
```

### Completo

```js
import { DatabaseSync } from 'node:sqlite'

const daRiga = (r) => ({ id: r.id, nome: r.nome, citta: r.citta, gruppoId: r.gruppo_id, preferito: r.preferito === 1 })
const versoRiga = (c) => ({ id: c.id, citta: c.citta, preferito: c.preferito ? 1 : 0 })

class RepositoryContatti {
  #q
  constructor(db) {
    this.#q = {
      perId: db.prepare('SELECT * FROM contatti WHERE id = ?'),
      preferiti: db.prepare('SELECT * FROM contatti WHERE preferito = 1 ORDER BY nome'),
      cambia: db.prepare('UPDATE contatti SET citta = :citta, preferito = :preferito WHERE id = :id'),
    }
  }
  perId(id) {
    const riga = this.#q.perId.get(id)
    return riga ? daRiga(riga) : null
  }
  preferiti() { return this.#q.preferiti.all().map(daRiga) }
  salva(contatto) { this.#q.cambia.run(versoRiga(contatto)) }
}

class RepositoryInMemoria {
  constructor(contatti) { this.dati = new Map(contatti.map((c) => [c.id, { ...c }])) }
  perId(id) { return this.dati.has(id) ? { ...this.dati.get(id) } : null }
  preferiti() { return [...this.dati.values()].filter((c) => c.preferito).sort((a, b) => a.nome.localeCompare(b.nome)) }
  salva(contatto) { this.dati.set(contatto.id, { ...contatto }) }
}

class ServizioRubrica {
  constructor(repo, { massimoPreferiti = 3 } = {}) {
    this.repo = repo
    this.massimoPreferiti = massimoPreferiti
  }
  #trova(id) {
    const contatto = this.repo.perId(id)
    if (!contatto) throw new Error(`Contatto ${id} inesistente`)
    return contatto
  }
  trasloca(id, citta) {
    if (!citta?.trim()) throw new Error('La città non può essere vuota')
    this.repo.salva({ ...this.#trova(id), citta: citta.trim() })
  }
  aggiungiPreferito(id) {
    const contatto = this.#trova(id)
    if (contatto.preferito) return
    if (this.repo.preferiti().length >= this.massimoPreferiti) throw new Error('Troppi preferiti')
    this.repo.salva({ ...contatto, preferito: true })
  }
  elencoPreferiti() { return this.repo.preferiti().map((c) => c.nome).join(', ') }
}

function prova(nome, servizio) {
  servizio.trasloca(2, ' Bologna ')
  servizio.aggiungiPreferito(4)
  for (const azione of [() => servizio.aggiungiPreferito(2), () => servizio.trasloca(99, 'Roma'), () => servizio.trasloca(1, '')]) {
    try { azione() } catch (errore) { console.log(`  ${nome}: ${errore.message}`) }
  }
  console.log(`  ${nome}: preferiti ${servizio.elencoPreferiti()}; Marco a ${servizio.repo.perId(2).citta}`)
}

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT,
  gruppo_id INTEGER, preferito INTEGER NOT NULL DEFAULT 0);
  INSERT INTO contatti VALUES (1, 'Anna', 'Roma', 1, 1), (2, 'Marco', 'Milano', 3, 0),
    (3, 'Giulia', 'Torino', 2, 1), (4, 'Luca', 'Milano', 3, 0)`)
const dati = [
  { id: 1, nome: 'Anna', citta: 'Roma', gruppoId: 1, preferito: true },
  { id: 2, nome: 'Marco', citta: 'Milano', gruppoId: 3, preferito: false },
  { id: 3, nome: 'Giulia', citta: 'Torino', gruppoId: 2, preferito: true },
  { id: 4, nome: 'Luca', citta: 'Milano', gruppoId: 3, preferito: false },
]

console.log('Con SQLite:')
prova('sqlite', new ServizioRubrica(new RepositoryContatti(db)))
console.log('In memoria, come in un test:')
prova('memoria', new ServizioRubrica(new RepositoryInMemoria(dati)))
console.log('Riga vera:', { ...db.prepare('SELECT * FROM contatti WHERE id = 4').get() })
```

```uscita
Con SQLite:
  sqlite: Troppi preferiti
  sqlite: Contatto 99 inesistente
  sqlite: La città non può essere vuota
  sqlite: preferiti Anna, Giulia, Luca; Marco a Bologna
In memoria, come in un test:
  memoria: Troppi preferiti
  memoria: Contatto 99 inesistente
  memoria: La città non può essere vuota
  memoria: preferiti Anna, Giulia, Luca; Marco a Bologna
Riga vera: { id: 4, nome: 'Luca', citta: 'Milano', gruppo_id: 3, preferito: 1 }
```

## Python: fare il backup di un database SQLite {#db-python-backup}
tipo: ricetta
cosa: Copiare un database mentre è aperto con `Connection.backup`, controllare la copia, tenere solo gli ultimi N backup e ripristinare.
cerca: backup copia sicurezza sqlite3 integrity_check vacuum into ripristino rotazione restore
livello: base
vedi: sqlite.backup-database, sqlite.pragma-integrity-check

Copiare il file `.db` con `shutil.copy` mentre un programma scrive può dare una copia rovinata; `backup` legge le pagine in modo coerente anche con il database in uso.

### 1. Copiare con l’API di backup
cosa: `sorgente.backup(destinazione)` copia tutte le pagine; `pages` e `progress` permettono di farlo a pezzi e mostrare l’avanzamento.

```python
with closing(sqlite3.connect(destinazione)) as copia:
    sorgente.backup(copia, pages=1, progress=avanzamento)
```

### 2. Verificare la copia
cosa: `PRAGMA integrity_check` restituisce `ok` se il file è sano.

```python
esito = copia.execute("PRAGMA integrity_check").fetchone()[0]
if esito != "ok":
    raise RuntimeError(f"backup rovinato: {esito}")
```

### 3. Tenere solo gli ultimi backup
cosa: I nomi numerati con zeri davanti si ordinano bene; si cancellano i più vecchi oltre il limite.

```python
for vecchio in sorted(cartella.glob("rubrica-*.db"))[:-tieni]:
    vecchio.unlink()
```

### 4. Ripristinare
cosa: Lo stesso metodo al contrario: dal backup verso il database in uso.

```python
with closing(sqlite3.connect(ultimo)) as copia:
    copia.backup(conn)
```

### Completo

```python
import sqlite3
from contextlib import closing
from pathlib import Path


def fai_backup(sorgente, cartella: Path, tieni=3) -> Path:
    cartella.mkdir(exist_ok=True)
    esistenti = sorted(cartella.glob("rubrica-*.db"))
    numero = int(esistenti[-1].stem.split("-")[1]) + 1 if esistenti else 1
    destinazione = cartella / f"rubrica-{numero:03d}.db"
    pagine = []
    with closing(sqlite3.connect(destinazione)) as copia:
        sorgente.backup(copia, pages=1, progress=lambda stato, mancanti, totale: pagine.append(totale))
        esito = copia.execute("PRAGMA integrity_check").fetchone()[0]
        if esito != "ok":
            raise RuntimeError(f"backup rovinato: {esito}")
    for vecchio in sorted(cartella.glob("rubrica-*.db"))[:-tieni]:
        vecchio.unlink()
    print(f"  {destinazione.name}: {pagine[-1]} pagine")
    return destinazione


def ripristina(conn, backup: Path):
    with closing(sqlite3.connect(backup)) as copia:
        copia.backup(conn)


def conta(conn):
    return conn.execute("SELECT COUNT(*) FROM contatti").fetchone()[0]


cartella = Path("backup")
with closing(sqlite3.connect("rubrica.db")) as conn:
    with conn:
        conn.execute("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, note TEXT)")
        conn.executemany(
            "INSERT INTO contatti (nome, note) VALUES (?, ?)",
            [(n, "x" * 2000) for n in ["Anna", "Marco", "Giulia", "Luca"]],
        )

    print("Backup:")
    for giro in range(5):
        with conn:
            conn.execute("INSERT INTO contatti (nome) VALUES (?)", (f"Prova {giro}",))
        fai_backup(conn, cartella)
    print("Rimasti:", [p.name for p in sorted(cartella.glob("*.db"))])

    with conn:
        conn.execute("DELETE FROM contatti")
    print("Dopo l'errore:", conta(conn), "contatti")
    ripristina(conn, sorted(cartella.glob("*.db"))[-1])
    print("Dopo il ripristino:", conta(conn), "contatti")
```

```uscita
Backup:
  rubrica-001.db: 4 pagine
  rubrica-002.db: 4 pagine
  rubrica-003.db: 4 pagine
  rubrica-004.db: 5 pagine
  rubrica-005.db: 5 pagine
Rimasti: ['rubrica-003.db', 'rubrica-004.db', 'rubrica-005.db']
Dopo l'errore: 0 contatti
Dopo il ripristino: 9 contatti
```

## Node: cercare nel testo con FTS5 {#db-fts-ricerca}
tipo: ricetta
cosa: Una ricerca a parole chiave sulle note della rubrica: indice FTS5 tenuto allineato dai trigger, accenti ignorati, prefissi, risultati ordinati per pertinenza ed evidenziati.
cerca: full-text fts5 match bm25 highlight snippet trigger prefisso accenti pertinenza
livello: avanzato
vedi: sqlite.fts5-crea, sqlite.fts5-match, sqlite.fts5-evidenzia, sqlite.fts5-contenuto-esterno

Il testo scritto dall’utente non va passato così com’è a `MATCH`: virgolette, `-` o `OR` hanno un significato nella sintassi FTS5. Mettere ogni parola fra virgolette lo rende sicuro.

### 1. Creare l’indice sopra la tabella
cosa: `content='note'` non duplica il testo: l’indice punta alle righe della tabella; `remove_diacritics` fa trovare «caffè» cercando «caffe».

```js
db.exec(`CREATE VIRTUAL TABLE note_fts USING fts5(titolo, testo,
  content='note', content_rowid='id', tokenize='unicode61 remove_diacritics 2')`)
```

### 2. Tenerlo allineato con i trigger
cosa: A ogni inserimento, modifica o cancellazione nella tabella, i trigger aggiornano l’indice.

```js
db.exec(`CREATE TRIGGER note_ai AFTER INSERT ON note BEGIN
  INSERT INTO note_fts (rowid, titolo, testo) VALUES (new.id, new.titolo, new.testo);
END`)
```

### 3. Rendere sicura la ricerca
cosa: Ogni parola diventa una frase fra virgolette; l’ultima ha `*`, così trova anche le parole che iniziano così.

```js
const parole = testo.split(/\s+/).filter(Boolean).map((p) => `"${p.replaceAll('"', '""')}"`)
if (!parole.length) return []
return ricerca.all({ q: `${parole.join(' ')}*`, limite })
```

### 4. Ordinare ed evidenziare
cosa: `bm25` dà un punteggio (più basso è meglio) e qui pesa il titolo 10 volte il testo; `snippet` estrae il pezzo con le parole trovate.

```sql
SELECT n.id, highlight(note_fts, 0, '[', ']') AS titolo, snippet(note_fts, 1, '[', ']', '…', 6) AS estratto
FROM note_fts JOIN note n ON n.id = note_fts.rowid
WHERE note_fts MATCH :q ORDER BY bm25(note_fts, 10.0, 1.0), n.id
```

### Completo

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE note (id INTEGER PRIMARY KEY, titolo TEXT NOT NULL, testo TEXT NOT NULL);
  CREATE VIRTUAL TABLE note_fts USING fts5(titolo, testo,
    content='note', content_rowid='id', tokenize='unicode61 remove_diacritics 2');
  CREATE TRIGGER note_ai AFTER INSERT ON note BEGIN
    INSERT INTO note_fts (rowid, titolo, testo) VALUES (new.id, new.titolo, new.testo);
  END;
  CREATE TRIGGER note_ad AFTER DELETE ON note BEGIN
    INSERT INTO note_fts (note_fts, rowid, titolo, testo) VALUES ('delete', old.id, old.titolo, old.testo);
  END;
  CREATE TRIGGER note_au AFTER UPDATE ON note BEGIN
    INSERT INTO note_fts (note_fts, rowid, titolo, testo) VALUES ('delete', old.id, old.titolo, old.testo);
    INSERT INTO note_fts (rowid, titolo, testo) VALUES (new.id, new.titolo, new.testo);
  END;
`)

const aggiungi = db.prepare('INSERT INTO note (titolo, testo) VALUES (?, ?)')
for (const [titolo, testo] of [
  ['Cena da Anna', 'Venerdì sera a Roma, portare il dolce e il caffè.'],
  ['Riunione con Marco', 'Preparare il preventivo per il cliente di Milano prima della riunione.'],
  ['Compleanno di Giulia', 'Regalo: un libro di cucina. Chiedere a Elena se partecipa.'],
  ['Caffè con Luca', 'Lunedì in centro a Milano, parlare del nuovo progetto.'],
]) aggiungi.run(titolo, testo)

const ricerca = db.prepare(`
  SELECT n.id,
         highlight(note_fts, 0, '[', ']') AS titolo,
         snippet(note_fts, 1, '[', ']', '…', 6) AS estratto
  FROM note_fts JOIN note n ON n.id = note_fts.rowid
  WHERE note_fts MATCH :q
  ORDER BY bm25(note_fts, 10.0, 1.0), n.id
  LIMIT :limite`)

function cerca(testo, limite = 5) {
  const parole = testo.split(/\s+/).filter(Boolean).map((p) => `"${p.replaceAll('"', '""')}"`)
  if (!parole.length) return []
  return ricerca.all({ q: `${parole.join(' ')}*`, limite })
}

function mostra(testo) {
  const trovate = cerca(testo)
  console.log(`«${testo}»: ${trovate.length} risultati`)
  for (const r of trovate) console.log(`  ${r.id}. ${r.titolo} - ${r.estratto}`)
}

mostra('caffe')
mostra('milano riun')
mostra('regal')
mostra('"OR -')

db.prepare('UPDATE note SET testo = ? WHERE id = 3').run('Regalo: una sciarpa. Elena porta la torta.')
db.prepare('DELETE FROM note WHERE id = 1').run()
mostra('cucina')
mostra('caffe')
```

```uscita
«caffe»: 2 risultati
  4. [Caffè] con Luca - Lunedì in centro a Milano, parlare…
  1. Cena da Anna - …portare il dolce e il [caffè].
«milano riun»: 1 risultati
  2. [Riunione] con Marco - …cliente di [Milano] prima della [riunione].
«regal»: 1 risultati
  3. Compleanno di Giulia - [Regalo]: un libro di cucina. Chiedere…
«"OR -»: 0 risultati
«cucina»: 0 risultati
«caffe»: 1 risultati
  4. [Caffè] con Luca - Lunedì in centro a Milano, parlare…
```
