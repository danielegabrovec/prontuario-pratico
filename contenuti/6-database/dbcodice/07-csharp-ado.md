---
argomento: csharp-ado
titolo: C# con ADO.NET e SQLite
intro: Le dieci operazioni di base con Microsoft.Data.Sqlite: connessione, comando, parametri con nome e lettore di righe.
---

## Aprire la connessione {#cs-ado-apri}
sintassi: new SqliteConnection("Data Source=percorso") · conn.Open()
cosa: `SqliteConnection` si crea con la stringa di connessione e si apre con `Open()`. Con `using var` si chiude da sola a fine blocco.
cerca: SqliteConnection Microsoft.Data.Sqlite Open connection string Data Source memoria connessione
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
cerca: Parameters AddWithValue ExecuteScalar RETURNING insert parametri scrivere riga nuova id nuovo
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
cerca: where id riga singola parametro @id Read false non trovata ExecuteReader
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
