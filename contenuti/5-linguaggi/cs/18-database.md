---
argomento: database
titolo: Database con SQLite e Dapper
intro: Microsoft.Data.Sqlite: connessione, comandi, parametri, lettura, transazioni; Dapper come scorciatoia.
---

## Aprire la connessione a un database SQLite {#db-connetti}
sintassi: new SqliteConnection("Data Source=file.db")
cosa: `SqliteConnection` rappresenta il database: si crea con la stringa di connessione, si apre con `Open()` e si chiude con `using`.
cerca: SqliteConnection Microsoft.Data.Sqlite connessione Open connection string Data Source memoria
concetto: dbcodice.connetti
livello: base
vedi: cs.db-comando, cs.db-transazione, dbcodice.cs-ado-apri

`Data Source=:memory:` crea un database temporaneo in memoria, comodo per i test; con un nome di file il database viene creato se non esiste.

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.db");
conn.Open();
Console.WriteLine(conn.State);
```

```uscita
Open
```

## Creare una tabella e inserire righe {#db-comando}
sintassi: cmd.CommandText = "…"; cmd.ExecuteNonQuery()
cosa: `ExecuteNonQuery` esegue istruzioni che non restituiscono righe (`CREATE`, `INSERT`, `UPDATE`, `DELETE`) e restituisce il numero di righe toccate.
cerca: SqliteCommand ExecuteNonQuery CREATE TABLE INSERT comando SQL righe modificate
concetto: dbcodice.inserisci
livello: base
vedi: cs.db-parametri, cs.db-lettore, dbcodice.cs-ado-crea-tabella

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
using var cmd = conn.CreateCommand();
cmd.CommandText = "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)";
cmd.ExecuteNonQuery();
cmd.CommandText = "INSERT INTO contatti (nome, citta) VALUES ('Anna', 'Roma'), ('Marco', 'Milano')";
Console.WriteLine(cmd.ExecuteNonQuery());
```

```uscita
2
```

## Leggere le righe di una query {#db-lettore}
sintassi: using var reader = cmd.ExecuteReader(); while (reader.Read()) { … }
cosa: `ExecuteReader` apre un cursore sui risultati; `Read()` passa alla riga successiva e i metodi `GetString(n)`, `GetInt32(n)` leggono le colonne per posizione.
cerca: SqliteDataReader ExecuteReader Read GetString leggere righe SELECT risultati cursore
concetto: dbcodice.interroga
livello: base
vedi: cs.db-nullo, cs.db-valore-singolo, dbcodice.cs-ado-tutte

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT, citta TEXT)");
Esegui("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
using var reader = new SqliteCommand("SELECT nome, citta FROM contatti", conn).ExecuteReader();
while (reader.Read())
    Console.WriteLine($"{reader.GetString(0)} - {reader.GetString(1)}");

void Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteNonQuery();
```

```uscita
Anna - Roma
Marco - Milano
```

## Leggere un solo valore con ExecuteScalar {#db-valore-singolo}
sintassi: cmd.ExecuteScalar()
cosa: Restituisce la prima colonna della prima riga come `object?`: perfetto per `COUNT`, `MAX` e `SUM`. Con `COUNT(*)` il tipo è `long`.
cerca: ExecuteScalar COUNT valore singolo conteggio aggregato MAX SUM scalare
livello: base
vedi: cs.db-lettore

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT, citta TEXT)");
Esegui("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
long totale = (long)Esegui("SELECT COUNT(*) FROM contatti")!;
Console.WriteLine(totale);

object? Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteScalar();
```

```uscita
2
```

## Passare i valori con i parametri {#db-parametri}
sintassi: cmd.Parameters.AddWithValue("$nome", valore)
cosa: I parametri separano il testo SQL dai valori: evitano la SQL injection e gestiscono apici e tipi da soli.
cerca: Parameters AddWithValue parametri SQL injection sicurezza query parametrizzata placeholder
concetto: dbcodice.parametri
livello: base
vedi: cs.db-lettore, cs.db-aggiorna, dbcodice.cs-ado-per-id

Non costruire mai la query concatenando testo dell’utente nella stringa SQL.

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT, citta TEXT)");
Esegui("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
using var cmd = new SqliteCommand("SELECT nome FROM contatti WHERE citta = $citta", conn);
cmd.Parameters.AddWithValue("$citta", "Milano");
Console.WriteLine(cmd.ExecuteScalar());

void Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteNonQuery();
```

```uscita
Marco
```

## Gestire i valori NULL {#db-nullo}
sintassi: reader.IsDBNull(indice)
cosa: Una colonna `NULL` fa lanciare un’eccezione a `GetString`: controlla prima con `IsDBNull` e scegli un valore di riserva.
cerca: IsDBNull NULL valore mancante colonna nulla DBNull GetString InvalidCastException
livello: medio
vedi: cs.db-lettore

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT, citta TEXT)");
Esegui("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Sara', NULL)");
using var reader = new SqliteCommand("SELECT nome, citta FROM contatti", conn).ExecuteReader();
while (reader.Read())
    Console.WriteLine($"{reader.GetString(0)}: {(reader.IsDBNull(1) ? "(nessuna)" : reader.GetString(1))}");

void Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteNonQuery();
```

```uscita
Anna: Roma
Sara: (nessuna)
```

## Modificare righe con UPDATE {#db-aggiorna}
sintassi: UPDATE tabella SET colonna = $valore WHERE …
cosa: `ExecuteNonQuery` restituisce quante righe l’`UPDATE` ha cambiato: se è 0, il `WHERE` non ha trovato niente.
cerca: UPDATE aggiornare modificare righe ExecuteNonQuery righe interessate SET WHERE
concetto: dbcodice.aggiorna
livello: base
vedi: cs.db-parametri, cs.db-elimina, dbcodice.cs-ado-aggiorna

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT, citta TEXT)");
Esegui("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
using var cmd = new SqliteCommand("UPDATE contatti SET citta = $citta WHERE nome = $nome", conn);
cmd.Parameters.AddWithValue("$citta", "Torino");
cmd.Parameters.AddWithValue("$nome", "Anna");
Console.WriteLine(cmd.ExecuteNonQuery());

void Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteNonQuery();
```

```uscita
1
```

## Eliminare righe con DELETE {#db-elimina}
sintassi: DELETE FROM tabella WHERE …
cosa: Anche per `DELETE` `ExecuteNonQuery` dice quante righe sono state tolte; senza `WHERE` svuota la tabella.
cerca: DELETE eliminare cancellare righe ExecuteNonQuery rimuovere record WHERE
concetto: dbcodice.elimina
livello: base
vedi: cs.db-aggiorna, dbcodice.cs-ado-elimina

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT, citta TEXT)");
Esegui("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
Console.WriteLine(Esegui("DELETE FROM contatti WHERE citta = 'Roma'"));

int Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteNonQuery();
```

```uscita
1
```

## Eseguire più comandi in una transazione {#db-transazione}
sintassi: using var tx = conn.BeginTransaction(); … tx.Commit();
cosa: Una transazione rende un gruppo di comandi atomico: `Commit` li conferma tutti, `Rollback` li annulla. Ogni comando riceve la transazione come terzo argomento.
cerca: BeginTransaction Commit Rollback transazione atomica SqliteTransaction annullare
concetto: dbcodice.transazione
livello: medio
vedi: cs.db-comando, dbcodice.cs-ado-transazione

```csharp
#:package Microsoft.Data.Sqlite@10.0.0

using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
Esegui("CREATE TABLE contatti (nome TEXT NOT NULL)");
using var tx = conn.BeginTransaction();
new SqliteCommand("INSERT INTO contatti VALUES ('Anna')", conn, tx).ExecuteNonQuery();
tx.Rollback();
Console.WriteLine(Esegui("SELECT COUNT(*) FROM contatti"));

object? Esegui(string sql) => new SqliteCommand(sql, conn).ExecuteScalar();
```

```uscita
0
```

## Mappare le righe in oggetti con Dapper {#db-dapper}
sintassi: conn.Query<T>(sql, parametri)
cosa: Dapper aggiunge a `IDbConnection` metodi come `Query<T>` e `Execute`: mappa le colonne sulle proprietà e riempie i parametri da un oggetto anonimo.
cerca: Dapper Query Execute micro ORM mappare oggetti record parametri anonimi NuGet
livello: medio
vedi: cs.db-lettore, cs.db-parametri

Con un database in memoria apri tu la connessione, altrimenti Dapper la chiude dopo ogni comando e perde i dati. Nelle app a file singolo serve `PublishAot=false`, perché usa la generazione di codice.

```csharp
#:property PublishAot=false
#:package Microsoft.Data.Sqlite@10.0.0
#:package Dapper@2.1.66

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=:memory:");
conn.Open();
conn.Execute("CREATE TABLE contatti (nome TEXT, citta TEXT)");
conn.Execute("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
var romani = conn.Query<Contatto>("SELECT nome, citta FROM contatti WHERE citta = @citta", new { citta = "Roma" });
foreach (var c in romani) Console.WriteLine(c);

record Contatto(string Nome, string Citta);
```

```uscita
Contatto { Nome = Anna, Citta = Roma }
```
