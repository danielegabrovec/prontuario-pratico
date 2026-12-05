---
argomento: csharp-ado
titolo: C# con ADO.NET e SQLite (Microsoft.Data.Sqlite)
intro: Microsoft.Data.Sqlite: le dieci operazioni di base (connessione, comando, parametri con nome, lettore di righe) e poi oggetti, valori NULL, date, inserimenti a blocchi, pagine, upsert, JSON, FTS5, JOIN, vincoli, savepoint e repository.
---

## Aprire la connessione {#cs-ado-apri}
sintassi: new SqliteConnection("Data Source=percorso") · conn.Open()
cosa: `SqliteConnection` si crea con la stringa di connessione e si apre con `Open()`. Con `using var` si chiude da sola a fine blocco.
cerca: SqliteConnection Microsoft.Data.Sqlite Open connection string Data Source memoria connessione connettersi collegarsi
concetto: dbcodice.connetti
livello: base
vedi: cs.db-connetti, dbcodice.node-sqlite-apri, dbcodice.py-sqlite-apri

`Data Source=:memory:` crea un database temporaneo; con un nome di file il database viene creato se manca.

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Console.WriteLine(conn.State);
```

```uscita
Open
```

## Creare la tabella {#cs-ado-crea-tabella}
sintassi: cmd.CommandText = "CREATE TABLE …"; cmd.ExecuteNonQuery()
cosa: `ExecuteNonQuery` esegue i comandi che non restituiscono righe e dice quante righe ha toccato. `CREATE TABLE` ne tocca zero.
cerca: SqliteCommand CreateCommand ExecuteNonQuery CREATE TABLE schema if not exists ddl
concetto: dbcodice.crea-tabella
livello: base
vedi: cs.db-comando, dbcodice.node-sqlite-crea-tabella

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "CREATE TABLE IF NOT EXISTS contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)";
Console.WriteLine(cmd.ExecuteNonQuery());
```

```uscita
0
```

## Inserire una riga con parametri {#cs-ado-inserisci}
sintassi: cmd.Parameters.AddWithValue("@nome", valore) · INSERT … RETURNING id
cosa: I valori passano come parametri con nome (`@nome`), mai incollati nel testo SQL. `RETURNING id` con `ExecuteScalar` dà l’id nuovo.
cerca: Parameters AddWithValue ExecuteScalar RETURNING insert parametri id nuovo query parametrizzata sql injection
concetto: dbcodice.inserisci
livello: base
vedi: cs.db-parametri, dbcodice.node-sqlite-inserisci

`ExecuteScalar` restituisce un `object?`: per l’id fai il cast a `long`, il tipo intero di SQLite.

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "INSERT INTO contatti (nome, telefono) VALUES (@nome, @telefono) RETURNING id";
cmd.Parameters.AddWithValue("@nome", "Luca");
cmd.Parameters.AddWithValue("@telefono", "333 000 0104");
long id = (long)cmd.ExecuteScalar()!;
Console.WriteLine($"id nuovo: {id}");
```

```uscita
id nuovo: 4
```

## Leggere tutte le righe {#cs-ado-tutte}
sintassi: using var lettore = cmd.ExecuteReader(); while (lettore.Read()) { … }
cosa: `ExecuteReader` apre un cursore sui risultati; `Read()` passa alla riga successiva e `GetString(n)` legge la colonna in posizione `n`.
cerca: SqliteDataReader ExecuteReader Read GetString GetInt32 leggere righe select elenco cursore
concetto: dbcodice.interroga
livello: base
vedi: cs.db-lettore, dbcodice.node-sqlite-tutte

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT nome, citta FROM contatti ORDER BY nome";
using var lettore = cmd.ExecuteReader();
while (lettore.Read())
{
    Console.WriteLine($"{lettore.GetString(0)} ({lettore.GetString(1)})");
}
```

```uscita
Anna (Roma)
Giulia (Torino)
Marco (Milano)
```

## Leggere una riga per id {#cs-ado-per-id}
sintassi: cmd.Parameters.AddWithValue("@id", id) · lettore.Read()
cosa: Con il parametro `@id` il lettore trova una riga o nessuna: `Read()` restituisce `false` quando non c’è niente da leggere.
cerca: where id riga singola parametro @id Read non trovata ExecuteReader query parametrizzata
concetto: dbcodice.parametri
livello: base
vedi: cs.db-parametri, dbcodice.sicurezza-injection

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT nome, telefono FROM contatti WHERE id = @id";
var id = cmd.Parameters.Add("@id", SqliteType.Integer);
foreach (var numero in new[] { 2, 99 })
{
    id.Value = numero;
    using var lettore = cmd.ExecuteReader();
    Console.WriteLine(lettore.Read() ? lettore.GetString(0) : "non trovato");
}
```

```uscita
Marco
non trovato
```

## Aggiornare una riga {#cs-ado-aggiorna}
sintassi: cmd.CommandText = "UPDATE … WHERE id = @id"; int righe = cmd.ExecuteNonQuery()
cosa: `ExecuteNonQuery` restituisce il numero di righe modificate: se vale 0 l’id non esisteva.
cerca: update ExecuteNonQuery righe modificate set where aggiornare parametri
concetto: dbcodice.aggiorna
livello: base
vedi: cs.db-aggiorna, dbcodice.node-sqlite-aggiorna

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "UPDATE contatti SET citta = @citta WHERE id = @id";
cmd.Parameters.AddWithValue("@citta", "Napoli");
cmd.Parameters.AddWithValue("@id", 1);
Console.WriteLine($"modificate: {cmd.ExecuteNonQuery()}");
```

```uscita
modificate: 1
```

## Eliminare una riga {#cs-ado-elimina}
sintassi: cmd.CommandText = "DELETE FROM … WHERE id = @id"; cmd.ExecuteNonQuery()
cosa: `DELETE` toglie le righe che rispettano `WHERE` e `ExecuteNonQuery` dice quante. Senza `WHERE` svuota la tabella.
cerca: delete cancella rimuovi righe ExecuteNonQuery where eliminare
concetto: dbcodice.elimina
livello: base
vedi: cs.db-elimina, dbcodice.node-sqlite-elimina

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "DELETE FROM contatti WHERE id = @id";
cmd.Parameters.AddWithValue("@id", 2);
Console.WriteLine($"eliminate: {cmd.ExecuteNonQuery()}");
```

```uscita
eliminate: 1
```

## Fare più scritture tutto o niente {#cs-ado-transazione}
sintassi: using var tx = conn.BeginTransaction(); … tx.Commit()
cosa: Le scritture dentro la transazione valgono solo dopo `Commit()`. Se esci dal blocco senza chiamarlo, per esempio per un’eccezione, `Dispose` annulla tutto.
cerca: BeginTransaction Commit Rollback transazione atomica tutto o niente SqliteTransaction using
concetto: dbcodice.transazione
livello: medio
vedi: cs.db-transazione, dbcodice.node-sqlite-transazione

Qui il `Commit()` manca di proposito: il contatto «Luca» sparisce con la transazione. Usa `conn.CreateCommand()`: assegna da solo la transazione in corso al comando.

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using (var tx = conn.BeginTransaction())
{
    using var cmd = conn.CreateCommand();
    cmd.CommandText = "INSERT INTO contatti (nome) VALUES ('Luca')";
    cmd.ExecuteNonQuery();
    // niente tx.Commit(): all’uscita dal blocco la transazione viene annullata
}
var conta = new SqliteCommand("SELECT COUNT(*) FROM contatti", conn);
Console.WriteLine(conta.ExecuteScalar());
```

```uscita
3
```

## Gestire l’errore del database {#cs-ado-errore}
sintassi: catch (SqliteException e) { e.SqliteErrorCode, e.SqliteExtendedErrorCode }
cosa: Gli errori di SQLite sono `SqliteException`. `SqliteErrorCode` è il codice base (19 = vincolo violato), `SqliteExtendedErrorCode` il dettaglio.
cerca: SqliteException SqliteErrorCode SqliteExtendedErrorCode errore eccezione try catch vincolo constraint
concetto: dbcodice.errore
livello: base
vedi: dbcodice.node-sqlite-errore, dbcodice.py-sqlite-errore

```csharp prepara
static class Rubrica
{
    public static Microsoft.Data.Sqlite.SqliteConnection Apri()
    {
        var conn = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, telefono TEXT, citta TEXT);
            INSERT INTO contatti (nome, telefono, citta) VALUES
                ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
            """;
        cmd.ExecuteNonQuery();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
try
{
    using var cmd = new SqliteCommand("INSERT INTO contatti (nome) VALUES ('Anna')", conn);
    cmd.ExecuteNonQuery();
}
catch (SqliteException e)
{
    Console.WriteLine($"{e.SqliteErrorCode} {e.SqliteExtendedErrorCode}");
    Console.WriteLine(e.Message);
}
```

```uscita
19 2067
SQLite Error 19: 'UNIQUE constraint failed: contatti.nome'.
```

## Chiudere la connessione {#cs-ado-chiudi}
sintassi: conn.Close() · using var conn = …
cosa: `using var` chiama `Dispose` a fine blocco e chiude la connessione, anche se esce un’eccezione. `Close()` serve per chiudere prima.
cerca: Close Dispose using chiudere connessione rilasciare ConnectionState Closed
concetto: dbcodice.chiudi
livello: base
vedi: dbcodice.node-sqlite-chiudi, dbcodice.py-sqlite-chiudi

Con un database in memoria, chiudere la connessione cancella i dati: con un file restano.

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Console.WriteLine(conn.State);
conn.Close();
Console.WriteLine(conn.State);
```

```uscita
Open
Closed
```

## Trasformare le righe in oggetti {#cs-ado-oggetti}
sintassi: while (lettore.Read()) lista.Add(new Tipo(lettore.GetInt64(0), …))
cosa: Il lettore dà valori sciolti: dentro il ciclo costruisci un `record` per ogni riga e raccogli tutto in una `List`, così il resto del programma non vede il database.
cerca: mapping record classe DTO List ExecuteReader riga oggetto GetInt64 modello dominio
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.cs-ado-tutte, dbcodice.node-sqlite-oggetti

`GetInt64` è il tipo giusto per le colonne `INTEGER` di SQLite, che sono sempre a 64 bit.

```csharp prepara
record Contatto(long Id, string Nome, string? Citta);
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT id, nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id";
using var lettore = cmd.ExecuteReader();
var contatti = new List<Contatto>();
while (lettore.Read())
{
    contatti.Add(new(lettore.GetInt64(0), lettore.GetString(1), lettore.IsDBNull(2) ? null : lettore.GetString(2)));
}
contatti.ForEach(Console.WriteLine);
```

```uscita
Contatto { Id = 1, Nome = Anna, Citta = Roma }
Contatto { Id = 5, Nome = Sara, Citta =  }
```

## Leggere una colonna che può essere NULL {#cs-ado-nullo}
sintassi: lettore.IsDBNull(n) ? null : lettore.GetString(n)
cosa: Una colonna senza valore è `NULL` nel database. `IsDBNull(n)` lo controlla prima di leggere, perché `GetString` su un `NULL` lancia un’eccezione.
cerca: IsDBNull DBNull valore mancante vuoto InvalidCastException nullable string? colonna facoltativa
concetto: dbcodice.valore-nullo
livello: base
vedi: dbcodice.cs-ado-oggetti

Sara non ha la città e Davide non ha l’email: sono i due casi della rubrica.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT nome, citta, email FROM contatti WHERE id IN (5, 8) ORDER BY id";
using var lettore = cmd.ExecuteReader();
while (lettore.Read())
{
    string? citta = lettore.IsDBNull(1) ? null : lettore.GetString(1);
    string? email = lettore.IsDBNull(2) ? null : lettore.GetString(2);
    Console.WriteLine($"{lettore.GetString(0)}: {citta ?? "senza città"}, {email ?? "senza email"}");
}
```

```uscita
Sara: senza città, sara@example.com
Davide: Roma, senza email
```

## Salvare e leggere le date {#cs-ado-date}
sintassi: cmd.Parameters.AddWithValue("@d", new DateOnly(…)) · lettore.GetFieldValue<DateOnly>(n)
cosa: SQLite non ha un tipo data: Microsoft.Data.Sqlite salva `DateOnly` come testo `aaaa-mm-gg` e lo rilegge con `GetFieldValue<DateOnly>`.
cerca: DateOnly DateTime data nascita GetFieldValue GetDateTime testo ISO 8601 giorno settimana
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-sqlite-date

Il testo ISO si ordina e si confronta come una data vera, anche con `ORDER BY` e `BETWEEN`.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var scrivi = conn.CreateCommand();
scrivi.CommandText = "UPDATE contatti SET nato = @nato WHERE id = 5";
scrivi.Parameters.AddWithValue("@nato", new DateOnly(1996, 3, 9));
scrivi.ExecuteNonQuery();
using var leggi = conn.CreateCommand();
leggi.CommandText = "SELECT nato FROM contatti WHERE id = 5";
using var lettore = leggi.ExecuteReader();
lettore.Read();
Console.WriteLine($"{lettore.GetString(0)} {lettore.GetFieldValue<DateOnly>(0).DayOfWeek}");
```

```uscita
1996-03-09 Saturday
```

## Inserire molte righe in un colpo solo {#cs-ado-blocchi}
sintassi: var p = cmd.Parameters.Add("@x", SqliteType.Integer); for (…) { p.Value = …; cmd.ExecuteNonQuery(); }
cosa: Dentro una transazione riusi lo stesso comando e cambi solo il valore del parametro: il testo SQL si compila una volta e SQLite scrive su disco una volta sola.
cerca: bulk insert batch inserimento massivo migliaia righe BeginTransaction Commit parametro riuso
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.cs-ado-transazione, dbcodice.node-sqlite-blocchi

Senza transazione ogni `INSERT` è una scrittura separata: con migliaia di righe la differenza è di ordini di grandezza.

```csharp prepara
static class Rubrica
{
    public static SqliteConnection Apri()
    {
        var conn = new SqliteConnection("Data Source=rubrica.sqlite");
        conn.Open();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var tx = conn.BeginTransaction();
using var cmd = conn.CreateCommand();
cmd.CommandText = "INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', @minuti)";
var minuti = cmd.Parameters.Add("@minuti", SqliteType.Integer);
for (int i = 1; i <= 1000; i++) { minuti.Value = i; cmd.ExecuteNonQuery(); }
cmd.Parameters.Clear();
cmd.CommandText = "SELECT COUNT(*) FROM chiamate WHERE contatto_id = 5";
Console.WriteLine(cmd.ExecuteScalar());
tx.Commit();
```

```uscita
1000
```

## Leggere i risultati a pagine {#cs-ado-pagina}
sintassi: SELECT … ORDER BY … LIMIT @dimensione OFFSET @salto
cosa: `LIMIT` dice quante righe, `OFFSET` quante saltarne. Il salto si calcola come `(pagina - 1) * dimensione`; senza `ORDER BY` le pagine non sono stabili.
cerca: LIMIT OFFSET paginazione pagina dimensione salta righe Skip Take elenco lungo
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina

Con tabelle grandi `OFFSET` rallenta man mano che il salto cresce: in quel caso riparti dall’ultimo `id` letto.

```csharp prepara
static class Rubrica
{
    public static SqliteConnection Apri()
    {
        var conn = new SqliteConnection("Data Source=rubrica.sqlite");
        conn.Open();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

int pagina = 2, dimensione = 3;
using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT nome FROM contatti ORDER BY nome LIMIT @dimensione OFFSET @salto";
cmd.Parameters.AddWithValue("@dimensione", dimensione);
cmd.Parameters.AddWithValue("@salto", (pagina - 1) * dimensione);
using var lettore = cmd.ExecuteReader();
while (lettore.Read())
{
    Console.WriteLine(lettore.GetString(0));
}
```

```uscita
Giulia
Luca
Marco
```

## Inserire oppure aggiornare {#cs-ado-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET c = excluded.c
cosa: Se la riga esiste già (stessa chiave) la aggiorna, altrimenti la inserisce: un solo comando, senza controllare prima con una `SELECT`.
cerca: upsert ON CONFLICT DO UPDATE excluded merge INSERT OR REPLACE duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert

`excluded` è la riga che si tentava di inserire. `INSERT OR REPLACE` invece cancella e ricrea la riga, perdendo le colonne non indicate.

```csharp prepara
static class Rubrica
{
    public static SqliteConnection Apri()
    {
        var conn = new SqliteConnection("Data Source=rubrica.sqlite");
        conn.Open();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
using var cmd = conn.CreateCommand();
cmd.CommandText = "INSERT INTO contatti (id, nome, telefono) VALUES (@id, 'Nuovo', '333 999 0000') ON CONFLICT (id) DO UPDATE SET telefono = excluded.telefono";
cmd.Parameters.AddWithValue("@id", 1);
cmd.ExecuteNonQuery();
cmd.Parameters["@id"].Value = 9;
cmd.ExecuteNonQuery();
cmd.Parameters.Clear();
cmd.CommandText = "SELECT nome || ' ' || telefono FROM contatti WHERE id IN (1, 9) ORDER BY id";
using var lettore = cmd.ExecuteReader();
while (lettore.Read()) Console.WriteLine(lettore.GetString(0));
```

```uscita
Anna 333 999 0000
Nuovo 333 999 0000
```

## Salvare e interrogare una colonna JSON {#cs-ado-json}
sintassi: json_extract(colonna, '$.chiave') · colonna ->> '$.chiave'
cosa: SQLite salva il JSON come testo e lo interroga con le funzioni `json_*`: `json_extract` estrae un campo e lo rende utilizzabile in `WHERE` e `ORDER BY`.
cerca: json_extract JSON colonna testo documento campo percorso $.chiave json_each json_valid
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json

Il percorso `$.chiave` cerca nell’oggetto radice; `$.lista[0]` il primo elemento di un array.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = """
    CREATE TABLE eventi (id INTEGER PRIMARY KEY, dati TEXT NOT NULL);
    INSERT INTO eventi (dati) VALUES ('{"tipo":"riunione","ore":2}'), ('{"tipo":"pranzo","ore":1}')
    """;
cmd.ExecuteNonQuery();
cmd.CommandText = "SELECT json_extract(dati, '$.tipo') FROM eventi WHERE json_extract(dati, '$.ore') >= @ore";
cmd.Parameters.AddWithValue("@ore", 2);
Console.WriteLine(cmd.ExecuteScalar());
```

```uscita
riunione
```

## Cercare nel testo con FTS5 {#cs-ado-fts}
sintassi: CREATE VIRTUAL TABLE t USING fts5(colonne) · SELECT … FROM t WHERE t MATCH @cerca ORDER BY rank
cosa: Una tabella virtuale FTS5 indicizza le parole: `MATCH` trova i documenti che le contengono e `ORDER BY rank` mette in cima i più pertinenti.
cerca: FTS5 full text search MATCH rank ricerca testuale indice virtuale parole bm25
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.node-sqlite-fts

La ricerca ignora maiuscole e minuscole; con `parola*` trovi tutte le parole che iniziano così.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = """
    CREATE VIRTUAL TABLE note USING fts5(titolo, testo);
    INSERT INTO note VALUES ('Spesa', 'comprare pane e latte'), ('Riunione', 'preparare il bilancio')
    """;
cmd.ExecuteNonQuery();
cmd.CommandText = "SELECT titolo FROM note WHERE note MATCH @cerca ORDER BY rank";
cmd.Parameters.AddWithValue("@cerca", "latte");
Console.WriteLine(cmd.ExecuteScalar());
```

```uscita
Spesa
```

## Contare e raggruppare nel database {#cs-ado-conta}
sintassi: SELECT colonna, COUNT(*) FROM t GROUP BY colonna HAVING COUNT(*) > n
cosa: Contare nel database è molto più veloce che leggere tutte le righe e contarle in C#. `GROUP BY` raggruppa, `HAVING` filtra i gruppi.
cerca: COUNT GROUP BY HAVING aggregazione somma raggruppare statistiche conteggio per città
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-sqlite-conta

`COUNT(*)` conta le righe, `COUNT(colonna)` solo quelle con la colonna non `NULL`.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT citta, COUNT(*) FROM contatti GROUP BY citta HAVING COUNT(*) > 1 ORDER BY citta";
using var lettore = cmd.ExecuteReader();
while (lettore.Read())
{
    Console.WriteLine($"{lettore.GetString(0)}: {lettore.GetInt64(1)}");
}
```

```uscita
Milano: 2
Roma: 2
```

## Leggere dati di due tabelle con un JOIN {#cs-ado-join}
sintassi: SELECT … FROM a LEFT JOIN b ON b.id = a.b_id
cosa: `JOIN` unisce le righe di due tabelle in una sola query. Con `LEFT JOIN` i contatti senza gruppo restano nell’elenco, con le colonne del gruppo a `NULL`.
cerca: JOIN LEFT JOIN INNER JOIN unire tabelle chiave esterna gruppo_id relazione
concetto: dbcodice.relazione
livello: base
vedi: dbcodice.node-sqlite-join

Con un `INNER JOIN` Davide, che non ha gruppo, sparirebbe dal risultato.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "SELECT c.nome, g.nome FROM contatti c LEFT JOIN gruppi g ON g.id = c.gruppo_id WHERE c.id IN (1, 8) ORDER BY c.id";
using var lettore = cmd.ExecuteReader();
while (lettore.Read())
{
    Console.WriteLine($"{lettore.GetString(0)} - {(lettore.IsDBNull(1) ? "nessun gruppo" : lettore.GetString(1))}");
}
```

```uscita
Anna - Famiglia
Davide - nessun gruppo
```

## Riconoscere il vincolo violato {#cs-ado-vincolo}
sintassi: catch (SqliteException e) when (e.SqliteExtendedErrorCode == 2067)
cosa: `SqliteException` porta il codice di SQLite: 19 per qualunque vincolo, 2067 per `UNIQUE`, 787 per una chiave esterna, 1299 per `NOT NULL`. Così il programma risponde in modo diverso a ogni caso.
cerca: SqliteException SqliteErrorCode SqliteExtendedErrorCode UNIQUE constraint failed 2067 787 NOT NULL doppione
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.cs-ado-errore, dbcodice.node-sqlite-vincolo

Controllare il codice è più robusto che cercare una frase nel messaggio, che può cambiare con la versione.

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "INSERT INTO gruppi (nome) VALUES ('Amici')";
try { cmd.ExecuteNonQuery(); }
catch (SqliteException e) when (e.SqliteExtendedErrorCode == 2067)
{
    Console.WriteLine($"doppione ({e.SqliteErrorCode}/{e.SqliteExtendedErrorCode})");
}
```

```uscita
doppione (19/2067)
```

## Annullare solo una parte con SAVEPOINT {#cs-ado-savepoint}
sintassi: SAVEPOINT nome · ROLLBACK TO nome · RELEASE nome
cosa: Dentro una transazione un `SAVEPOINT` segna un punto di ritorno: `ROLLBACK TO` annulla solo ciò che è venuto dopo, il resto si conferma con `Commit`.
cerca: SAVEPOINT ROLLBACK TO RELEASE transazione annidata parziale annullare punto di ritorno
concetto: dbcodice.savepoint
livello: avanzato
vedi: dbcodice.cs-ado-transazione, dbcodice.node-sqlite-savepoint

Dopo `ROLLBACK TO` il savepoint resta aperto: chiudilo con `RELEASE`.

```csharp prepara
static class Rubrica
{
    public static SqliteConnection Apri()
    {
        var conn = new SqliteConnection("Data Source=rubrica.sqlite");
        conn.Open();
        return conn;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = Rubrica.Apri();
object? Esegui(string sql) { using var c = conn.CreateCommand(); c.CommandText = sql; return c.ExecuteScalar(); }
using var tx = conn.BeginTransaction();
Esegui("INSERT INTO gruppi (nome) VALUES ('Sport')");
Esegui("SAVEPOINT prova");
Esegui("INSERT INTO gruppi (nome) VALUES ('Scarto')");
Esegui("ROLLBACK TO prova");
Esegui("RELEASE prova");
tx.Commit();
Console.WriteLine(Esegui("SELECT group_concat(nome) FROM gruppi"));
```

```uscita
Famiglia,Amici,Lavoro,Sport
```

## Incapsulare l’accesso ai dati in un repository {#cs-ado-repository}
sintassi: class ContattiRepository(SqliteConnection conn) { public Contatto? Trova(long id) … }
cosa: Una classe sola contiene tutto l’SQL di una tabella e restituisce oggetti del programma: il resto del codice non scrive più SQL e si può cambiare database in un punto.
cerca: repository pattern DAO accesso ai dati classe incapsulare layer persistenza costruttore primario
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.cs-ado-oggetti, dbcodice.node-sqlite-repository

La connessione arriva dal costruttore: la apre e la chiude chi crea il repository, non il repository.

```csharp prepara
record Contatto(long Id, string Nome, string? Citta);

class ContattiRepository(SqliteConnection conn)
{
    const string Colonne = "SELECT id, nome, citta FROM contatti ";

    static Contatto Mappa(SqliteDataReader r) =>
        new(r.GetInt64(0), r.GetString(1), r.IsDBNull(2) ? null : r.GetString(2));

    public Contatto? Trova(long id)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = Colonne + "WHERE id = @id";
        cmd.Parameters.AddWithValue("@id", id);
        using var lettore = cmd.ExecuteReader();
        return lettore.Read() ? Mappa(lettore) : null;
    }

    public List<Contatto> PerCitta(string citta)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = Colonne + "WHERE citta = @citta ORDER BY id";
        cmd.Parameters.AddWithValue("@citta", citta);
        using var lettore = cmd.ExecuteReader();
        var elenco = new List<Contatto>();
        while (lettore.Read()) elenco.Add(Mappa(lettore));
        return elenco;
    }
}
```

```csharp
#:package Microsoft.Data.Sqlite@10.0.15

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
var repo = new ContattiRepository(conn);
Console.WriteLine(repo.Trova(3));
Console.WriteLine(repo.Trova(99) is null);
Console.WriteLine(string.Join(", ", repo.PerCitta("Roma").Select(c => c.Nome)));
```

```uscita
Contatto { Id = 3, Nome = Giulia, Citta = Torino }
True
Anna, Davide
```
