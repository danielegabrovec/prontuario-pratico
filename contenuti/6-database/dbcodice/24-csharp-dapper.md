---
argomento: csharp-dapper
titolo: C# con Dapper
intro: Dapper aggiunge a ogni connessione ADO.NET i metodi Query, Execute e QueryMultiple: scrivi tu l’SQL, lui passa i parametri e trasforma le righe in oggetti. Funziona con SQLite, PostgreSQL e gli altri.
---

## Leggere righe in oggetti con Query {#cs-dapper-query}
sintassi: conn.Query<Tipo>(sql, new { parametro = valore })
cosa: `Query<T>` esegue il comando e trasforma ogni riga in un oggetto `T`, abbinando le colonne alle proprietà per nome. I parametri si passano in un oggetto anonimo.
cerca: Dapper Query mapping micro ORM oggetto anonimo parametri record riga select
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.cs-ado-oggetti, dbcodice.cs-ef-tutte

Dapper apre la connessione se è chiusa e la richiude alla fine. Con i `record` posizionali le colonne devono avere gli stessi tipi del costruttore: `long` per `INTEGER` di SQLite.

```csharp prepara
record Contatto(long Id, string Nome, string? Citta);
```

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
var contatti = conn.Query<Contatto>("SELECT id, nome, citta FROM contatti WHERE citta = @citta ORDER BY id", new { citta = "Roma" });
foreach (var c in contatti)
{
    Console.WriteLine(c);
}
```

```uscita
Contatto { Id = 1, Nome = Anna, Citta = Roma }
Contatto { Id = 8, Nome = Davide, Citta = Roma }
```

## Cercare con una lista di valori {#cs-dapper-lista-in}
sintassi: WHERE id IN @ids con new { ids = new[] { 1, 3 } }
cosa: Se un parametro è una lista, Dapper la trasforma in `(@ids1, @ids2, …)`: un segnaposto per ogni valore. Non devi costruire a mano il testo dell’`IN`.
cerca: IN lista parametro array IEnumerable espansione elenco id cerca più valori
concetto: dbcodice.lista-in
livello: base
vedi: dbcodice.sicurezza-lista-in, dbcodice.cs-pg-array

Con una lista vuota l’`IN` non trova niente: controlla prima di chiamare, per non mandare una query inutile.

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
var nomi = conn.Query<string>("SELECT nome FROM contatti WHERE id IN @ids ORDER BY id", new { ids = new[] { 1, 3, 6 } });
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Anna, Giulia, Paolo
```

## Leggere una sola riga {#cs-dapper-singolo}
sintassi: conn.QuerySingleOrDefault<T>(sql, parametri) · QueryFirst · QuerySingle
cosa: `QuerySingleOrDefault` dà l’oggetto o `null` se non c’è e lancia se le righe sono più di una. `QueryFirst` prende la prima senza controllare; `QuerySingle` lancia anche se non ce n’è nessuna.
cerca: QuerySingleOrDefault QueryFirstOrDefault QueryFirst QuerySingle una riga per id null non trovato
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.cs-ado-per-id, dbcodice.cs-dapper-query

Per una ricerca per chiave primaria usa `QuerySingleOrDefault`: se trova più righe c’è un errore nei dati e meglio saperlo.

```csharp prepara
record Contatto(long Id, string Nome, string? Citta);
```

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
const string sql = "SELECT id, nome, citta FROM contatti WHERE id = @id";
var giulia = conn.QuerySingleOrDefault<Contatto>(sql, new { id = 3 });
var nessuno = conn.QuerySingleOrDefault<Contatto>(sql, new { id = 99 });
Console.WriteLine(giulia);
Console.WriteLine(nessuno is null);
```

```uscita
Contatto { Id = 3, Nome = Giulia, Citta = Torino }
True
```

## Leggere un solo valore con ExecuteScalar {#cs-dapper-scalare}
sintassi: conn.ExecuteScalar<int>(sql, parametri)
cosa: `ExecuteScalar<T>` restituisce la prima colonna della prima riga già convertita nel tipo `T`: perfetto per `COUNT`, `SUM`, `MAX` e per un solo campo.
cerca: ExecuteScalar COUNT SUM MAX valore singolo scalare conteggio tipo generico
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.cs-ado-conta

Con `ExecuteScalar<int?>` un risultato `NULL` (per esempio `MAX` su una tabella vuota) diventa `null`.

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
int inCitta = conn.ExecuteScalar<int>("SELECT COUNT(*) FROM contatti WHERE citta = @citta", new { citta = "Roma" });
int? piuLunga = conn.ExecuteScalar<int?>("SELECT MAX(minuti) FROM chiamate");
Console.WriteLine($"{inCitta} a Roma, chiamata più lunga: {piuLunga} minuti");
```

```uscita
2 a Roma, chiamata più lunga: 25 minuti
```

## Inserire, aggiornare ed eliminare con Execute {#cs-dapper-execute}
sintassi: conn.Execute(sql, parametri) · conn.ExecuteScalar<int>("INSERT … RETURNING id", parametri)
cosa: `Execute` esegue `INSERT`, `UPDATE` e `DELETE` e restituisce il numero di righe toccate. Per avere l’id nuovo usa `RETURNING id` con `ExecuteScalar`.
cerca: Execute INSERT UPDATE DELETE righe toccate RETURNING id scrivere modificare eliminare Dapper
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.cs-ado-inserisci, dbcodice.cs-ado-aggiorna, dbcodice.cs-ado-elimina

Il valore di ritorno di `Execute` vale 0 se nessuna riga corrisponde al `WHERE`: è il modo di accorgersi che l’id non esisteva.

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
int id = conn.ExecuteScalar<int>("INSERT INTO contatti (nome, citta) VALUES (@nome, @citta) RETURNING id", new { nome = "Irene", citta = "Genova" });
int aggiornate = conn.Execute("UPDATE contatti SET citta = @citta WHERE id = @id", new { citta = "Savona", id });
int eliminate = conn.Execute("DELETE FROM contatti WHERE id = @id", new { id });
Console.WriteLine($"id {id}: aggiornate {aggiornate}, eliminate {eliminate}");
```

```uscita
id 9: aggiornate 1, eliminate 1
```

## Inserire molte righe con una lista {#cs-dapper-blocchi}
sintassi: conn.Execute(sql, elenco, transazione)
cosa: Se il secondo argomento è una lista, Dapper esegue il comando una volta per elemento. Dentro una transazione è molto più veloce, perché il disco si scrive una volta sola.
cerca: Execute IEnumerable lista bulk insert batch inserimento massivo più righe transazione
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.cs-ado-blocchi, dbcodice.cs-dapper-execute

Dapper non usa un vero «insert multiplo»: spedisce un comando per riga. Per volumi grandi serve `COPY` o l’import in blocco del database.

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using var tx = conn.BeginTransaction();
var chiamate = Enumerable.Range(1, 500).Select(i => new { minuti = i });
int scritte = conn.Execute("INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', @minuti)", chiamate, tx);
tx.Commit();
Console.WriteLine($"scritte: {scritte}");
```

```uscita
scritte: 500
```

## Riempire un oggetto con i dati di una JOIN {#cs-dapper-multimappa}
sintassi: conn.Query<A, B, A>(sql, (a, b) => { a.B = b; return a; }, splitOn: "id")
cosa: Con più tipi generici Dapper divide ogni riga in più oggetti nel punto indicato da `splitOn` (la colonna dove inizia il secondo) e una funzione li compone in uno solo.
cerca: multi mapping splitOn JOIN Query<A,B,A> oggetto annidato relazione figlio padre composizione
concetto: dbcodice.relazione
livello: avanzato
vedi: dbcodice.cs-ado-join, dbcodice.cs-ef-include

Se la colonna di divisione non si chiama `Id`, indicala in `splitOn`; con più oggetti separa i nomi con una virgola.

```csharp prepara
record Gruppo(long Id, string Nome);

class ContattoConGruppo
{
    public long Id { get; set; }
    public string Nome { get; set; } = "";
    public Gruppo? Gruppo { get; set; }
}
```

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
var elenco = conn.Query<ContattoConGruppo, Gruppo, ContattoConGruppo>(
    "SELECT c.id, c.nome, g.id, g.nome FROM contatti c JOIN gruppi g ON g.id = c.gruppo_id WHERE c.id <= 2 ORDER BY c.id",
    (contatto, gruppo) => { contatto.Gruppo = gruppo; return contatto; },
    splitOn: "id");
foreach (var c in elenco) Console.WriteLine($"{c.Nome} - {c.Gruppo!.Nome}");
```

```uscita
Anna - Famiglia
Marco - Lavoro
```

## Fare più scritture tutto o niente {#cs-dapper-transazione}
sintassi: conn.Execute(sql, parametri, transaction: tx)
cosa: Apri tu la connessione, inizia la transazione e passala a ogni comando di Dapper. Con `Commit` si conferma, con `Rollback` (o senza `Commit`) si annulla tutto.
cerca: BeginTransaction Commit Rollback transazione IDbTransaction parametro transaction atomica
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.cs-ado-transazione

Se dimentichi di passare `tx` a un comando, quel comando lancia un errore: la connessione ha una transazione aperta e il comando no.

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
conn.Open();
using (var tx = conn.BeginTransaction())
{
    conn.Execute("INSERT INTO gruppi (nome) VALUES (@nome)", new { nome = "Sport" }, tx);
    tx.Rollback();
}
Console.WriteLine(conn.ExecuteScalar<int>("SELECT COUNT(*) FROM gruppi"));
```

```uscita
3
```

## Abbinare colonne con underscore alle proprietà {#cs-dapper-colonne}
sintassi: DefaultTypeMap.MatchNamesWithUnderscores = true
cosa: Le colonne `gruppo_id` non trovano da sole la proprietà `GruppoId`. Questa impostazione globale toglie gli underscore nel confronto dei nomi, senza dover scrivere `AS GruppoId` in ogni query.
cerca: MatchNamesWithUnderscores snake_case PascalCase nomi colonne proprietà alias AS mapping underscore
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.cs-dapper-query

L’impostazione vale per tutto il programma: mettila una volta all’avvio. Per un solo caso scrivi l’alias nell’SQL.

```csharp prepara
class Contatto
{
    public long Id { get; set; }
    public string Nome { get; set; } = "";
    public long? GruppoId { get; set; }
}
```

```csharp
#:package Dapper@2.1.100
#:package Microsoft.Data.Sqlite@10.0.15
#:property PublishAot=false

using Dapper;
using Microsoft.Data.Sqlite;

DefaultTypeMap.MatchNamesWithUnderscores = true;
using var conn = new SqliteConnection("Data Source=rubrica.sqlite");
var c = conn.QuerySingle<Contatto>("SELECT id, nome, gruppo_id FROM contatti WHERE id = 2");
Console.WriteLine($"{c.Nome}, gruppo {c.GruppoId}");
```

```uscita
Marco, gruppo 3
```

## Usare Dapper con PostgreSQL {#cs-dapper-postgres}
sintassi: await conn.QueryAsync<T>(sql, parametri) con una NpgsqlConnection
cosa: Dapper non sa niente del database: gli serve una connessione ADO.NET qualunque. Con Npgsql le liste diventano array e i metodi `…Async` non bloccano il thread.
cerca: Dapper Npgsql QueryAsync PostgreSQL async array ANY parametri connessione
concetto: dbcodice.interroga
livello: medio
vedi: dbcodice.cs-pg-array, dbcodice.cs-dapper-lista-in

Su PostgreSQL scrivi `= ANY(@gruppi)` e passa un array; l’espansione `IN @lista` di Dapper serve per gli altri database.

```csharp
#:package Dapper@2.1.100
#:package Npgsql@10.0.4
#:property PublishAot=false

using Dapper;
using Npgsql;

await using var conn = new NpgsqlConnection(Environment.GetEnvironmentVariable("PG_ADO"));
var nomi = await conn.QueryAsync<string>(
    "SELECT nome FROM contatti WHERE gruppo_id = ANY(@gruppi) ORDER BY id",
    new { gruppi = new[] { 1, 2 } });
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Anna, Giulia, Sara, Paolo, Elena
```
