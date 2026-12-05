---
argomento: csharp-npgsql
titolo: C# con Npgsql (PostgreSQL)
intro: Il driver ufficiale per PostgreSQL: connessione, comandi con parametri, pool, COPY, array, jsonb, timeout e gli errori di PostgreSQL. La stringa di connessione sta in una variabile d’ambiente, mai nel codice.
---

## Collegarsi a PostgreSQL con Npgsql {#cs-pg-connetti}
sintassi: new NpgsqlConnection(stringaDiConnessione) · await conn.OpenAsync()
cosa: `NpgsqlConnection` apre la connessione a PostgreSQL con una stringa del tipo `Host=…;Username=…;Password=…;Database=…`. Con `await using` si chiude da sola a fine blocco.
cerca: NpgsqlConnection OpenAsync Npgsql connection string Host Username Password Database postgres connessione connettersi
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.cs-ado-apri, dbcodice.node-pg-apri

La stringa viene da una variabile d’ambiente (qui `PG_ADO`): password e indirizzo non vanno scritti nel sorgente.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
Console.WriteLine(conn.State);
Console.WriteLine($"PostgreSQL {conn.PostgreSqlVersion.Major}");
```

```uscita
Open
PostgreSQL 18
```

## Leggere righe con parametri {#cs-pg-leggi}
sintassi: new NpgsqlCommand(sql, conn) · cmd.Parameters.AddWithValue("nome", valore) · await cmd.ExecuteReaderAsync()
cosa: Il testo SQL contiene `@nome` e il valore si passa con `Parameters`: Npgsql lo manda a PostgreSQL separato dal comando. `ReadAsync` passa alla riga successiva.
cerca: NpgsqlCommand ExecuteReaderAsync ReadAsync GetString Parameters AddWithValue select parametri query parametrizzata sql injection
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.cs-ado-per-id, dbcodice.cs-pg-array, dbcodice.node-pg-tutte

In Npgsql il nome del parametro si scrive senza `@` in `AddWithValue`; si possono usare anche i segnaposto `$1`, `$2` in ordine.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
await using var cmd = new NpgsqlCommand("SELECT nome, citta FROM contatti WHERE citta = @citta ORDER BY id", conn);
cmd.Parameters.AddWithValue("citta", "Milano");
await using var lettore = await cmd.ExecuteReaderAsync();
while (await lettore.ReadAsync())
{
    Console.WriteLine($"{lettore.GetString(0)} ({lettore.GetString(1)})");
}
```

```uscita
Marco (Milano)
Luca (Milano)
```

## Inserire una riga e ottenere l’id {#cs-pg-inserisci}
sintassi: INSERT … RETURNING id · await cmd.ExecuteScalarAsync()
cosa: PostgreSQL non ha un «ultimo id inserito»: `RETURNING id` fa tornare l’id appena assegnato nella stessa istruzione, e `ExecuteScalarAsync` lo legge.
cerca: RETURNING ExecuteScalarAsync insert id generato identity serial sequenza nuova riga
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.cs-ado-inserisci, dbcodice.node-pg-inserisci

`RETURNING` funziona anche con `UPDATE` e `DELETE`, e può restituire più colonne.

```csharp prepara
static class Rubrica
{
    public static async Task<NpgsqlConnection> Apri()
    {
        var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
        await conn.OpenAsync();
        return conn;
    }
}
```

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = await Rubrica.Apri();
await using var cmd = new NpgsqlCommand("INSERT INTO contatti (nome, citta) VALUES (@nome, @citta) RETURNING id", conn);
cmd.Parameters.AddWithValue("nome", "Irene");
cmd.Parameters.AddWithValue("citta", "Genova");
Console.WriteLine($"id nuovo: {await cmd.ExecuteScalarAsync()}");
```

```uscita
id nuovo: 9
```

## Leggere date, booleani e valori NULL {#cs-pg-tipi}
sintassi: lettore.GetFieldValue<DateOnly>(n) · lettore.GetBoolean(n) · await lettore.IsDBNullAsync(n)
cosa: PostgreSQL ha tipi veri: `date` diventa `DateOnly`, `boolean` diventa `bool`. Una colonna `NULL` si controlla con `IsDBNullAsync` prima di leggerla.
cerca: GetFieldValue DateOnly GetBoolean IsDBNullAsync tipo date boolean timestamp NULL nullable
concetto: dbcodice.date
livello: medio
vedi: dbcodice.cs-ado-date, dbcodice.cs-ado-nullo

`timestamptz` si legge come `DateTime` in UTC o `DateTimeOffset`; `timestamp` senza fuso come `DateTime`.

```csharp prepara
static class Rubrica
{
    public static async Task<NpgsqlConnection> Apri()
    {
        var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
        await conn.OpenAsync();
        return conn;
    }
}
```

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = await Rubrica.Apri();
await using var cmd = new NpgsqlCommand("SELECT nome, nato, preferito FROM contatti WHERE id IN (1, 5) ORDER BY id", conn);
await using var lettore = await cmd.ExecuteReaderAsync();
while (await lettore.ReadAsync())
{
    var nato = await lettore.IsDBNullAsync(1) ? "?" : lettore.GetFieldValue<DateOnly>(1).ToString("yyyy-MM-dd");
    Console.WriteLine($"{lettore.GetString(0)} {nato} {lettore.GetBoolean(2)}");
}
```

```uscita
Anna 1990-05-12 True
Sara ? False
```

## Condividere le connessioni con NpgsqlDataSource {#cs-pg-data-source}
sintassi: NpgsqlDataSource.Create(stringa) · origine.CreateCommand(sql) · origine.OpenConnectionAsync()
cosa: `NpgsqlDataSource` gestisce il pool: lo crei una volta sola per tutto il programma e ogni operazione prende da lì una connessione, che torna al pool a fine uso.
cerca: NpgsqlDataSource pool connessioni Maximum Pool Size AddNpgsqlDataSource singleton OpenConnectionAsync
concetto: dbcodice.pool
livello: medio
vedi: dbcodice.node-pg-pool, dbcodice.cs-ef-pool

Il pool si regola nella stringa: `Maximum Pool Size=20;Minimum Pool Size=2`. Con ASP.NET Core usa `AddNpgsqlDataSource` per registrarlo nei servizi.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var origine = NpgsqlDataSource.Create(Environment.GetEnvironmentVariable("PG_ADO")!);
await using var cmd = origine.CreateCommand("SELECT count(*) FROM contatti");
Console.WriteLine($"contatti: {await cmd.ExecuteScalarAsync()}");
await using var conn = await origine.OpenConnectionAsync();
Console.WriteLine(conn.State);
```

```uscita
contatti: 8
Open
```

## Inserire molte righe con COPY binario {#cs-pg-blocchi}
sintassi: await using var copia = await conn.BeginBinaryImportAsync("COPY t (c1, c2) FROM STDIN (FORMAT BINARY)")
cosa: `COPY` carica migliaia di righe in un solo flusso, molto più veloce di tanti `INSERT`. `WriteRowAsync` scrive una riga con un valore per colonna; `CompleteAsync` conferma.
cerca: BeginBinaryImportAsync COPY FROM STDIN bulk insert caricamento massivo WriteRowAsync CompleteAsync
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.cs-ado-blocchi, dbcodice.node-pg-blocchi

Se non chiami `CompleteAsync` l’import viene annullato alla chiusura. Il tipo di `WriteAsync` deve combaciare con la colonna: `int` per `integer`, `DateOnly` per `date`.

```csharp prepara
static class Rubrica
{
    public static async Task<NpgsqlConnection> Apri()
    {
        var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
        await conn.OpenAsync();
        return conn;
    }
}
```

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = await Rubrica.Apri();
await using (var copia = await conn.BeginBinaryImportAsync("COPY chiamate (contatto_id, giorno, minuti) FROM STDIN (FORMAT BINARY)"))
{
    for (int i = 1; i <= 1000; i++)
    {
        await copia.WriteRowAsync(CancellationToken.None, 5, new DateOnly(2027, 8, 1), i);
    }
    await copia.CompleteAsync();
}
await using var cmd = new NpgsqlCommand("SELECT count(*) FROM chiamate WHERE contatto_id = 5", conn);
Console.WriteLine(await cmd.ExecuteScalarAsync());
```

```uscita
1000
```

## Mandare più comandi in un solo viaggio {#cs-pg-batch}
sintassi: var batch = new NpgsqlBatch(conn) { BatchCommands = { new(sql), new(sql) } }
cosa: `NpgsqlBatch` spedisce più comandi insieme: un solo scambio con il server invece di uno per comando. Ogni comando può avere i suoi parametri.
cerca: NpgsqlBatch BatchCommands ExecuteNonQueryAsync più comandi pipeline round trip viaggio
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.cs-pg-blocchi

`ExecuteNonQueryAsync` restituisce il totale delle righe toccate da tutti i comandi.

```csharp prepara
static class Rubrica
{
    public static async Task<NpgsqlConnection> Apri()
    {
        var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
        await conn.OpenAsync();
        return conn;
    }
}
```

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = await Rubrica.Apri();
await using var batch = new NpgsqlBatch(conn)
{
    BatchCommands =
    {
        new("INSERT INTO gruppi (nome) VALUES ('Sport')"),
        new("INSERT INTO gruppi (nome) VALUES ('Studio')"),
    },
};
Console.WriteLine($"righe scritte: {await batch.ExecuteNonQueryAsync()}");
```

```uscita
righe scritte: 2
```

## Cercare con una lista di valori usando un array {#cs-pg-array}
sintassi: WHERE id = ANY(@ids) · cmd.Parameters.AddWithValue("ids", new[] { 1, 3 })
cosa: Npgsql passa un array di C# come array di PostgreSQL: `= ANY(@ids)` sostituisce la lista `IN (…)` con un solo parametro, qualunque sia il numero di elementi.
cerca: ANY array parametro lista IN int[] tipo array PostgreSQL elenco id cerca
concetto: dbcodice.lista-in
livello: medio
vedi: dbcodice.sicurezza-lista-in

Non c’è bisogno di costruire a mano i segnaposto `$1, $2, $3…` come negli altri database.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
await using var cmd = new NpgsqlCommand("SELECT nome FROM contatti WHERE id = ANY(@ids) ORDER BY id", conn);
cmd.Parameters.AddWithValue("ids", new[] { 1, 3, 6 });
await using var lettore = await cmd.ExecuteReaderAsync();
while (await lettore.ReadAsync())
{
    Console.WriteLine(lettore.GetString(0));
}
```

```uscita
Anna
Giulia
Paolo
```

## Salvare e interrogare una colonna jsonb {#cs-pg-jsonb}
sintassi: new NpgsqlParameter("dati", NpgsqlDbType.Jsonb) { Value = json } · dati ->> 'chiave' · dati @> '{…}'
cosa: `jsonb` salva il JSON in forma binaria e lo indicizza. Il parametro va dichiarato `NpgsqlDbType.Jsonb`; `->>` estrae un campo come testo e `@>` cerca i documenti che lo contengono.
cerca: jsonb NpgsqlDbType.Jsonb json colonna operatore ->> @> contiene documento JSON PostgreSQL
concetto: dbcodice.json
livello: medio
vedi: dbcodice.cs-ado-json, dbcodice.node-pg-json

Con `System.Text.Json` puoi passare un oggetto serializzato; nel database resta comunque un `jsonb`.

```csharp
#:package Npgsql@10.0.4

using Npgsql;
using NpgsqlTypes;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
await using var crea = new NpgsqlCommand("CREATE TEMP TABLE eventi (dati jsonb)", conn);
await crea.ExecuteNonQueryAsync();
await using var ins = new NpgsqlCommand("INSERT INTO eventi VALUES (@dati)", conn);
ins.Parameters.Add(new NpgsqlParameter("dati", NpgsqlDbType.Jsonb) { Value = """{"tipo":"riunione","ore":2}""" });
await ins.ExecuteNonQueryAsync();
await using var cerca = new NpgsqlCommand("""SELECT dati ->> 'tipo' FROM eventi WHERE dati @> '{"ore":2}'""", conn);
Console.WriteLine(await cerca.ExecuteScalarAsync());
```

```uscita
riunione
```

## Fare più scritture tutto o niente {#cs-pg-transazione}
sintassi: await using var tx = await conn.BeginTransactionAsync() · await tx.CommitAsync() · await tx.RollbackAsync()
cosa: La transazione raggruppa più comandi: se arrivi a `CommitAsync` vengono salvati tutti, altrimenti, per un errore o una uscita anticipata, PostgreSQL li annulla tutti.
cerca: BeginTransactionAsync CommitAsync RollbackAsync transazione atomica tutto o niente isolamento annullare
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.cs-ado-transazione, dbcodice.node-pg-transazione

Se il codice esce prima del `Commit` (anche per un’eccezione) il `Dispose` della transazione fa il rollback.

```csharp prepara
static class Rubrica
{
    public static async Task<NpgsqlConnection> Apri()
    {
        var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
        await conn.OpenAsync();
        return conn;
    }
}
```

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = await Rubrica.Apri();
await using (var tx = await conn.BeginTransactionAsync())
{
    await using var cmd = new NpgsqlCommand("INSERT INTO gruppi (nome) VALUES ('Sport')", conn, tx);
    await cmd.ExecuteNonQueryAsync();
    await tx.RollbackAsync();
}
await using var conta = new NpgsqlCommand("SELECT count(*) FROM gruppi", conn);
Console.WriteLine($"gruppi: {await conta.ExecuteScalarAsync()}");
```

```uscita
gruppi: 3
```

## Riconoscere l’errore di PostgreSQL {#cs-pg-vincolo}
sintassi: catch (PostgresException e) when (e.SqlState == PostgresErrorCodes.UniqueViolation)
cosa: `PostgresException` porta il codice standard `SqlState` (23505 per `UNIQUE`, 23503 per chiave esterna, 23502 per `NOT NULL`) e il nome del vincolo violato.
cerca: PostgresException SqlState ConstraintName 23505 UniqueViolation duplicate key errore vincolo
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.cs-ado-vincolo, dbcodice.node-pg-errore

`ConstraintName` e `TableName` permettono di dare all’utente un messaggio preciso senza leggere il testo dell’errore.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
await using var cmd = new NpgsqlCommand("INSERT INTO gruppi (nome) VALUES ('Amici')", conn);
try { await cmd.ExecuteNonQueryAsync(); }
catch (PostgresException e) when (e.SqlState == PostgresErrorCodes.UniqueViolation)
{
    Console.WriteLine($"{e.SqlState} su {e.ConstraintName}");
}
```

```uscita
23505 su gruppi_nome_key
```

## Inserire oppure aggiornare {#cs-pg-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET … RETURNING id
cosa: `ON CONFLICT` decide cosa fare se la riga c’è già. Con `DO UPDATE … RETURNING id` ottieni l’id sia che la riga sia nuova sia che esistesse, senza una seconda query.
cerca: ON CONFLICT DO UPDATE DO NOTHING upsert excluded RETURNING merge id esistente
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.cs-ado-upsert, dbcodice.node-pg-upsert

`DO NOTHING` ignora il conflitto ma `RETURNING` non restituisce nulla: per avere sempre l’id serve `DO UPDATE`. La sequenza avanza anche quando c’è un conflitto, quindi gli id possono avere dei buchi.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
await using var cmd = new NpgsqlCommand("INSERT INTO gruppi (nome) VALUES (@nome) ON CONFLICT (nome) DO UPDATE SET nome = excluded.nome RETURNING id", conn);
var nome = cmd.Parameters.Add("nome", NpgsqlTypes.NpgsqlDbType.Text);
foreach (var gruppo in new[] { "Amici", "Sport" })
{
    nome.Value = gruppo;
    Console.WriteLine($"{gruppo}: id {await cmd.ExecuteScalarAsync()}");
}
```

```uscita
Amici: id 2
Sport: id 5
```

## Dare un tempo massimo a un comando in Npgsql {#cs-pg-timeout}
sintassi: new NpgsqlCommand(sql, conn) { CommandTimeout = secondi } · Timeout=secondi nella stringa
cosa: `CommandTimeout` dice quanti secondi aspettare il risultato di un comando (30 di default). Scaduto il tempo Npgsql annulla la query sul server e lancia un’eccezione con dentro una `TimeoutException`.
cerca: CommandTimeout timeout query lenta TimeoutException NpgsqlException pg_sleep tempo massimo interrompere annullare
concetto: dbcodice.timeout
livello: medio
vedi: dbcodice.node-pg-timeout, dbcodice.java-timeout

Con `CommandTimeout = 0` il comando aspetta senza limite: da evitare. Per fissare il valore per tutti i comandi usa `Command Timeout=5` nella stringa di connessione.

```csharp
#:package Npgsql@10.0.4

using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
await conn.OpenAsync();
await using var cmd = new NpgsqlCommand("SELECT pg_sleep(3)", conn) { CommandTimeout = 1 };
try { await cmd.ExecuteNonQueryAsync(); }
catch (NpgsqlException e)
{
    Console.WriteLine(e.InnerException is TimeoutException ? "tempo scaduto" : e.Message);
}
```
