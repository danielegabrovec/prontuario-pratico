---
argomento: mongodb-driver
titolo: MongoDB da C#, Java, Go e Rust
intro: I driver ufficiali di MongoDB per C#, Java, Go e Rust: collegarsi, inserire documenti, cercare con filtri, aggiornare, aggregare e riconoscere i duplicati. I documenti sono JSON (BSON) senza schema fisso. L’indirizzo del server sta nella variabile d’ambiente MONGODB_URI, con il nome del database in fondo.
---

## Collegarsi a MongoDB e inserire documenti in C# {#cs-mongo-connetti}
sintassi: new MongoClient(uri).GetDatabase(nome).GetCollection<BsonDocument>("raccolta") · InsertOne · InsertMany
cosa: `MongoClient` si collega con un URI `mongodb://host/database`; da lui prendi il database e la raccolta (che nasce al primo inserimento). `InsertOne` e `InsertMany` salvano documenti `BsonDocument`.
cerca: MongoClient GetDatabase GetCollection BsonDocument InsertOne InsertMany CountDocuments URI MongoDB.Driver
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.cs-ado-apri, dbcodice.java-mongo-connetti

Database e raccolta non vanno creati: esistono dal primo documento. `MongoUrl.Create(uri).DatabaseName` legge il nome del database dall’URI, che arriva da una variabile d’ambiente e non dal sorgente.

```csharp
#:package MongoDB.Driver@3.14.1
#:property PublishAot=false

using MongoDB.Bson;
using MongoDB.Driver;

var uri = Environment.GetEnvironmentVariable("MONGODB_URI")!;
var database = new MongoClient(uri).GetDatabase(MongoUrl.Create(uri).DatabaseName);
var contatti = database.GetCollection<BsonDocument>("contatti");
contatti.InsertOne(new BsonDocument { { "nome", "Anna" }, { "citta", "Roma" } });
contatti.InsertMany([new BsonDocument("nome", "Marco"), new BsonDocument("nome", "Giulia")]);
Console.WriteLine(contatti.CountDocuments(FilterDefinition<BsonDocument>.Empty));
```

```uscita
3
```

## Cercare documenti con un filtro in C# {#cs-mongo-cerca}
sintassi: contatti.Find(c => c.Citta == "Milano").SortBy(c => c.Nome).Limit(n).ToList()
cosa: Con una classe C# al posto di `BsonDocument` il filtro si scrive con una lambda: `Find` la traduce in una query MongoDB. `SortBy`, `Limit` e `Project` completano la ricerca.
cerca: Find filtro lambda SortBy Limit Project Builders Filter Regex ToList classe POCO
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.cs-mongo-connetti, dbcodice.cs-ef-tutte

Il campo `Id` di tipo `ObjectId` diventa da solo `_id`; gli altri campi si salvano con il nome della proprietà, `Nome` con la maiuscola.

```csharp prepara
class Contatto
{
    public ObjectId Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

static class Rubrica
{
    public static IMongoCollection<Contatto> Carica()
    {
        var uri = Environment.GetEnvironmentVariable("MONGODB_URI")!;
        var database = new MongoClient(uri).GetDatabase(MongoUrl.Create(uri).DatabaseName);
        var contatti = database.GetCollection<Contatto>("contatti");
        contatti.InsertMany([
            new Contatto { Nome = "Anna", Citta = "Roma" },
            new Contatto { Nome = "Marco", Citta = "Milano" },
            new Contatto { Nome = "Giulia", Citta = "Torino" },
            new Contatto { Nome = "Luca", Citta = "Milano" },
        ]);
        return contatti;
    }
}
```

```csharp
#:package MongoDB.Driver@3.14.1
#:property PublishAot=false

using MongoDB.Bson;
using MongoDB.Driver;

var contatti = Rubrica.Carica();
var milano = contatti.Find(c => c.Citta == "Milano").SortBy(c => c.Nome).ToList();
var iniziali = contatti.Find(Builders<Contatto>.Filter.Regex(c => c.Nome, "^[AG]")).SortBy(c => c.Nome).Project(c => c.Nome).ToList();
Console.WriteLine(string.Join(", ", milano.Select(c => c.Nome)));
Console.WriteLine(string.Join(", ", iniziali));
```

```uscita
Luca, Marco
Anna, Giulia
```

## Aggiornare, inserire se manca ed eliminare in C# {#cs-mongo-aggiorna}
sintassi: UpdateOne(filtro, Builders<T>.Update.Set(c => c.Campo, valore), new UpdateOptions { IsUpsert = true }) · DeleteMany(filtro)
cosa: `UpdateOne` modifica il primo documento che corrisponde; con `IsUpsert` lo crea se manca. `DeleteMany` elimina tutti quelli che corrispondono. I risultati dicono quanti documenti sono stati toccati.
cerca: UpdateOne UpdateMany DeleteOne DeleteMany Set IsUpsert ModifiedCount DeletedCount UpsertedId
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.cs-mongo-cerca, dbcodice.cs-ado-aggiorna

Con `Update.Set` cambi solo il campo indicato e gli altri restano come sono; con `ReplaceOne` invece sostituisci l’intero documento.

```csharp prepara
class Contatto
{
    public ObjectId Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

static class Rubrica
{
    public static IMongoCollection<Contatto> Carica()
    {
        var uri = Environment.GetEnvironmentVariable("MONGODB_URI")!;
        var database = new MongoClient(uri).GetDatabase(MongoUrl.Create(uri).DatabaseName);
        var contatti = database.GetCollection<Contatto>("contatti");
        contatti.InsertMany([
            new Contatto { Nome = "Anna", Citta = "Roma" },
            new Contatto { Nome = "Marco", Citta = "Milano" },
            new Contatto { Nome = "Giulia", Citta = "Torino" },
            new Contatto { Nome = "Luca", Citta = "Milano" },
        ]);
        return contatti;
    }
}
```

```csharp
#:package MongoDB.Driver@3.14.1
#:property PublishAot=false

using MongoDB.Bson;
using MongoDB.Driver;

var contatti = Rubrica.Carica();
var imposta = Builders<Contatto>.Update.Set(c => c.Citta, "Firenze");
var modificati = contatti.UpdateOne(c => c.Nome == "Anna", imposta).ModifiedCount;
var nuovo = contatti.UpdateOne(c => c.Nome == "Irene", imposta, new UpdateOptions { IsUpsert = true }).UpsertedId;
var eliminati = contatti.DeleteMany(c => c.Citta == "Milano").DeletedCount;
Console.WriteLine($"modificati {modificati}, inserito {nuovo != null}, eliminati {eliminati}");
```

```uscita
modificati 1, inserito True, eliminati 2
```

## Contare e raggruppare con Aggregate in C# {#cs-mongo-aggrega}
sintassi: contatti.Aggregate().Group(c => c.Campo, g => new { g.Key, N = g.Count() }).ToList()
cosa: `Aggregate` costruisce una pipeline: `Group` raggruppa per un campo e calcola `Count`, `Sum`, `Average`; `SortBy`, `Match` e `Project` si aggiungono in coda. Il lavoro lo fa il server.
cerca: Aggregate Group Match SortBy pipeline raggruppare conteggio Count Sum Average
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.cs-mongo-cerca, dbcodice.cs-ado-conta

Con `Match` all’inizio della pipeline filtri prima di raggruppare: meno documenti da elaborare e l’indice resta usabile.

```csharp prepara
class Contatto
{
    public ObjectId Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

static class Rubrica
{
    public static IMongoCollection<Contatto> Carica()
    {
        var uri = Environment.GetEnvironmentVariable("MONGODB_URI")!;
        var database = new MongoClient(uri).GetDatabase(MongoUrl.Create(uri).DatabaseName);
        var contatti = database.GetCollection<Contatto>("contatti");
        contatti.InsertMany([
            new Contatto { Nome = "Anna", Citta = "Roma" },
            new Contatto { Nome = "Marco", Citta = "Milano" },
            new Contatto { Nome = "Giulia", Citta = "Torino" },
            new Contatto { Nome = "Luca", Citta = "Milano" },
        ]);
        return contatti;
    }
}
```

```csharp
#:package MongoDB.Driver@3.14.1
#:property PublishAot=false

using MongoDB.Bson;
using MongoDB.Driver;

var contatti = Rubrica.Carica();
var perCitta = contatti.Aggregate()
    .Group(c => c.Citta, g => new { Citta = g.Key, Quanti = g.Count() })
    .SortBy(x => x.Citta)
    .ToList();
perCitta.ForEach(x => Console.WriteLine($"{x.Citta}: {x.Quanti}"));
```

```uscita
Milano: 2
Roma: 1
Torino: 1
```

## Impedire i doppioni con un indice univoco in C# {#cs-mongo-duplicato}
sintassi: contatti.Indexes.CreateOne(new CreateIndexModel<T>(chiavi, new CreateIndexOptions { Unique = true }))
cosa: Un indice `Unique` impedisce due documenti con lo stesso valore in quel campo: il secondo inserimento lancia `MongoWriteException`, con la categoria `DuplicateKey` (codice 11000).
cerca: Unique index CreateIndexModel MongoWriteException DuplicateKey 11000 E11000 duplicate key indice univoco
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.cs-ado-vincolo, dbcodice.java-mongo-duplicato

Senza l’indice univoco MongoDB accetta volentieri due documenti uguali: il vincolo va creato una volta, di solito all’avvio.

```csharp prepara
class Contatto
{
    public ObjectId Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

static class Rubrica
{
    public static IMongoCollection<Contatto> Carica()
    {
        var uri = Environment.GetEnvironmentVariable("MONGODB_URI")!;
        var database = new MongoClient(uri).GetDatabase(MongoUrl.Create(uri).DatabaseName);
        var contatti = database.GetCollection<Contatto>("contatti");
        contatti.InsertMany([
            new Contatto { Nome = "Anna", Citta = "Roma" },
            new Contatto { Nome = "Marco", Citta = "Milano" },
        ]);
        return contatti;
    }
}
```

```csharp
#:package MongoDB.Driver@3.14.1
#:property PublishAot=false

using MongoDB.Bson;
using MongoDB.Driver;

var contatti = Rubrica.Carica();
var chiavi = Builders<Contatto>.IndexKeys.Ascending(c => c.Nome);
contatti.Indexes.CreateOne(new CreateIndexModel<Contatto>(chiavi, new CreateIndexOptions { Unique = true }));
try { contatti.InsertOne(new Contatto { Nome = "Anna" }); }
catch (MongoWriteException e) when (e.WriteError.Category == ServerErrorCategory.DuplicateKey)
{
    Console.WriteLine("nome già presente");
}
```

```uscita
nome già presente
```

## Collegarsi a MongoDB e inserire documenti in Java {#java-mongo-connetti}
sintassi: MongoClients.create(uri).getDatabase(nome).getCollection("raccolta") · insertOne · insertMany
cosa: `MongoClients.create` si collega con un URI `mongodb://host/database`; da lui prendi il database e la raccolta (che nasce al primo inserimento). I documenti sono oggetti `Document`.
cerca: MongoClients create MongoClient getDatabase getCollection Document insertOne insertMany countDocuments
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.java-apri, dbcodice.cs-mongo-connetti

`ConnectionString.getDatabase()` legge il nome del database dall’URI. `MongoClient` va chiuso a fine programma (`try` con risorse): contiene il pool di connessioni.

```java
import com.mongodb.ConnectionString;
import com.mongodb.client.*;
import java.util.List;
import org.bson.Document;

ConnectionString uri = new ConnectionString(System.getenv("MONGODB_URI"));
try (MongoClient client = MongoClients.create(uri)) {
    MongoCollection<Document> contatti = client.getDatabase(uri.getDatabase()).getCollection("contatti");
    contatti.insertOne(new Document("nome", "Anna").append("citta", "Roma"));
    contatti.insertMany(List.of(new Document("nome", "Marco"), new Document("nome", "Giulia")));
    System.out.println(contatti.countDocuments());
}
```

```uscita
3
```

## Cercare documenti con un filtro in Java {#java-mongo-cerca}
sintassi: contatti.find(Filters.eq("campo", valore)).sort(Sorts.ascending("campo")).limit(n)
cosa: `find` accetta un filtro costruito con `Filters` (`eq`, `gt`, `in`, `and`, `regex`). I metodi `sort`, `projection` e `limit` si concatenano e l’iterazione esegue la query.
cerca: find Filters eq gt in and regex Sorts Projections FindIterable sort limit
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.java-mongo-connetti, dbcodice.java-tutte

Per un solo documento: `find(filtro).first()` restituisce `null` se non c’è nessuna corrispondenza.

```java prepara
static MongoCollection<Document> carica() {
    ConnectionString uri = new ConnectionString(System.getenv("MONGODB_URI"));
    MongoCollection<Document> contatti = MongoClients.create(uri).getDatabase(uri.getDatabase()).getCollection("contatti");
    contatti.insertMany(List.of(
        new Document("nome", "Anna").append("citta", "Roma"),
        new Document("nome", "Marco").append("citta", "Milano"),
        new Document("nome", "Giulia").append("citta", "Torino"),
        new Document("nome", "Luca").append("citta", "Milano")));
    return contatti;
}
```

```java
import com.mongodb.ConnectionString;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import java.util.List;
import org.bson.Document;

MongoCollection<Document> contatti = carica();
for (Document d : contatti.find(Filters.eq("citta", "Milano")).sort(Sorts.ascending("nome")).projection(Projections.include("nome"))) {
    System.out.println(d.getString("nome"));
}
```

```uscita
Luca
Marco
```

## Aggiornare, inserire se manca ed eliminare in Java {#java-mongo-aggiorna}
sintassi: updateOne(filtro, Updates.set("campo", valore), new UpdateOptions().upsert(true)) · deleteMany(filtro)
cosa: `updateOne` modifica il primo documento che corrisponde; con `upsert(true)` lo crea se manca. `deleteMany` elimina tutti quelli che corrispondono. I risultati dicono quanti ne ha toccati.
cerca: updateOne updateMany deleteOne deleteMany Updates set upsert getModifiedCount getDeletedCount
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.java-mongo-cerca, dbcodice.java-aggiorna

Con `Updates.set` cambi solo il campo indicato; con `replaceOne` sostituisci l’intero documento.

```java prepara
static MongoCollection<Document> carica() {
    ConnectionString uri = new ConnectionString(System.getenv("MONGODB_URI"));
    MongoCollection<Document> contatti = MongoClients.create(uri).getDatabase(uri.getDatabase()).getCollection("contatti");
    contatti.insertMany(List.of(
        new Document("nome", "Anna").append("citta", "Roma"),
        new Document("nome", "Marco").append("citta", "Milano"),
        new Document("nome", "Giulia").append("citta", "Torino"),
        new Document("nome", "Luca").append("citta", "Milano")));
    return contatti;
}
```

```java
import com.mongodb.ConnectionString;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import java.util.List;
import org.bson.Document;

MongoCollection<Document> contatti = carica();
long modificati = contatti.updateOne(Filters.eq("nome", "Anna"), Updates.set("citta", "Firenze")).getModifiedCount();
var nuovo = contatti.updateOne(Filters.eq("nome", "Irene"), Updates.set("citta", "Genova"), new UpdateOptions().upsert(true));
long eliminati = contatti.deleteMany(Filters.eq("citta", "Milano")).getDeletedCount();
System.out.println("modificati " + modificati + ", inserito " + (nuovo.getUpsertedId() != null) + ", eliminati " + eliminati);
```

```uscita
modificati 1, inserito true, eliminati 2
```

## Contare e raggruppare con aggregate in Java {#java-mongo-aggrega}
sintassi: contatti.aggregate(List.of(Aggregates.group("$campo", Accumulators.sum("n", 1)), Aggregates.sort(…)))
cosa: `aggregate` esegue una pipeline di fasi: `Aggregates.group` raggruppa per un campo (con `$` davanti) e `Accumulators` calcola somme, medie, conteggi. `match` e `sort` si aggiungono in sequenza.
cerca: aggregate Aggregates group match sort project Accumulators sum avg pipeline raggruppare conteggio
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.java-mongo-cerca, dbcodice.java-conta

Nei risultati il campo di raggruppamento si chiama `_id`.

```java prepara
static MongoCollection<Document> carica() {
    ConnectionString uri = new ConnectionString(System.getenv("MONGODB_URI"));
    MongoCollection<Document> contatti = MongoClients.create(uri).getDatabase(uri.getDatabase()).getCollection("contatti");
    contatti.insertMany(List.of(
        new Document("nome", "Anna").append("citta", "Roma"),
        new Document("nome", "Marco").append("citta", "Milano"),
        new Document("nome", "Giulia").append("citta", "Torino"),
        new Document("nome", "Luca").append("citta", "Milano")));
    return contatti;
}
```

```java
import com.mongodb.ConnectionString;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import java.util.List;
import org.bson.Document;

MongoCollection<Document> contatti = carica();
var pipeline = List.of(Aggregates.group("$citta", Accumulators.sum("n", 1)), Aggregates.sort(Sorts.ascending("_id")));
for (Document d : contatti.aggregate(pipeline)) {
    System.out.println(d.getString("_id") + ": " + d.getInteger("n"));
}
```

```uscita
Milano: 2
Roma: 1
Torino: 1
```

## Impedire i doppioni con un indice univoco in Java {#java-mongo-duplicato}
sintassi: contatti.createIndex(Indexes.ascending("campo"), new IndexOptions().unique(true)) · catch (MongoWriteException e)
cosa: Un indice `unique` impedisce due documenti con lo stesso valore in quel campo: il secondo inserimento lancia `MongoWriteException`, con la categoria `DUPLICATE_KEY` (codice 11000).
cerca: unique index createIndex IndexOptions MongoWriteException ErrorCategory DUPLICATE_KEY 11000 E11000
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.java-vincolo, dbcodice.cs-mongo-duplicato

Il vincolo si crea una volta, di solito all’avvio: senza indice MongoDB accetta documenti uguali.

```java prepara
static MongoCollection<Document> carica() {
    ConnectionString uri = new ConnectionString(System.getenv("MONGODB_URI"));
    MongoCollection<Document> contatti = MongoClients.create(uri).getDatabase(uri.getDatabase()).getCollection("contatti");
    contatti.insertMany(List.of(
        new Document("nome", "Anna").append("citta", "Roma"),
        new Document("nome", "Marco").append("citta", "Milano")));
    return contatti;
}
```

```java
import com.mongodb.ConnectionString;
import com.mongodb.MongoWriteException;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import java.util.List;
import org.bson.Document;

MongoCollection<Document> contatti = carica();
contatti.createIndex(Indexes.ascending("nome"), new IndexOptions().unique(true));
try {
    contatti.insertOne(new Document("nome", "Anna"));
} catch (MongoWriteException e) {
    System.out.println(e.getError().getCategory());
}
```

```uscita
DUPLICATE_KEY
```

## Collegarsi a MongoDB e inserire un documento in Go {#go-mongo-connetti}
sintassi: mongo.Connect(options.Client().ApplyURI(uri)) · client.Database(nome).Collection("raccolta") · col.InsertOne(ctx, documento)
cosa: `mongo.Connect` crea il client dall’URI (nel driver v2 non vuole il `context`); da lui prendi database e raccolta, che nasce al primo inserimento. `InsertOne` salva anche una semplice `map`.
cerca: mongo.Connect options.Client ApplyURI Database Collection InsertOne map Disconnect CountDocuments driver v2
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.go-apri, dbcodice.cs-mongo-connetti

Il nome del database è l’ultima parte dell’URI (`path.Base`). Un documento può essere una `map[string]any`, una `bson.M` o una `struct` con i tag `bson:"…"`.

```go prepara
var ctx = context.Background()

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"path"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

uri := os.Getenv("MONGODB_URI")
client := must(mongo.Connect(options.Client().ApplyURI(uri)))
defer client.Disconnect(ctx)
col := client.Database(path.Base(uri)).Collection("contatti")
must(col.InsertOne(ctx, map[string]any{"nome": "Anna", "citta": "Roma"}))
fmt.Println(must(col.CountDocuments(ctx, map[string]any{})))
```

```uscita
1
```

## Cercare documenti con un filtro in Go {#go-mongo-cerca}
sintassi: col.Find(ctx, bson.M{"campo": valore}, options.Find().SetSort(…).SetLimit(n)) · cursore.All(ctx, &risultati)
cosa: `Find` restituisce un cursore: `All` lo svuota in una slice di `struct`, abbinando i campi con i tag `bson:"nome"`. Ordine, limite e proiezione si passano come opzioni.
cerca: Find cursor All Next Decode FindOne options.Find SetSort SetLimit bson tag
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.go-mongo-connetti, dbcodice.go-tutte

Con un filtro vuoto `bson.M{}` trovi tutto. Per un solo documento usa `FindOne(…).Decode(&valore)`: restituisce `mongo.ErrNoDocuments` se manca.

```go prepara
type Contatto struct {
	Nome  string `bson:"nome"`
	Citta string `bson:"citta"`
}

var ctx = context.Background()

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}

func carica() *mongo.Collection {
	uri := os.Getenv("MONGODB_URI")
	client := must(mongo.Connect(options.Client().ApplyURI(uri)))
	col := client.Database(path.Base(uri)).Collection("contatti")
	must(col.InsertMany(ctx, []bson.M{
		{"nome": "Anna", "citta": "Roma"},
		{"nome": "Marco", "citta": "Milano"},
		{"nome": "Giulia", "citta": "Torino"},
		{"nome": "Luca", "citta": "Milano"},
	}))
	return col
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"path"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

col := carica()
cursore := must(col.Find(ctx, bson.M{"citta": "Milano"}, options.Find().SetSort(bson.M{"nome": 1})))
var trovati []Contatto
controlla(cursore.All(ctx, &trovati))
fmt.Println(trovati)
```

```uscita
[{Luca Milano} {Marco Milano}]
```

## Aggiornare, inserire se manca ed eliminare in Go {#go-mongo-aggiorna}
sintassi: col.UpdateOne(ctx, filtro, bson.M{"$set": campi}, options.UpdateOne().SetUpsert(true)) · col.DeleteMany(ctx, filtro)
cosa: `UpdateOne` modifica il primo documento che corrisponde, con `$set` per i campi da cambiare; con `SetUpsert(true)` lo crea se manca. `DeleteMany` elimina tutti quelli che corrispondono.
cerca: UpdateOne UpdateMany DeleteOne DeleteMany $set SetUpsert ModifiedCount DeletedCount UpsertedID
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.go-mongo-cerca, dbcodice.go-aggiorna

Senza l’operatore `$set` il documento di aggiornamento è un errore: per sostituire tutto il documento si usa `ReplaceOne`.

```go prepara
var ctx = context.Background()

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func carica() *mongo.Collection {
	uri := os.Getenv("MONGODB_URI")
	client := must(mongo.Connect(options.Client().ApplyURI(uri)))
	col := client.Database(path.Base(uri)).Collection("contatti")
	must(col.InsertMany(ctx, []bson.M{
		{"nome": "Anna", "citta": "Roma"},
		{"nome": "Marco", "citta": "Milano"},
		{"nome": "Giulia", "citta": "Torino"},
		{"nome": "Luca", "citta": "Milano"},
	}))
	return col
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"path"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

col := carica()
modificato := must(col.UpdateOne(ctx, bson.M{"nome": "Anna"}, bson.M{"$set": bson.M{"citta": "Firenze"}}))
nuovo := must(col.UpdateOne(ctx, bson.M{"nome": "Irene"}, bson.M{"$set": bson.M{"citta": "Genova"}}, options.UpdateOne().SetUpsert(true)))
eliminati := must(col.DeleteMany(ctx, bson.M{"citta": "Milano"}))
fmt.Println("modificati", modificato.ModifiedCount, "inserito", nuovo.UpsertedID != nil, "eliminati", eliminati.DeletedCount)
```

```uscita
modificati 1 inserito true eliminati 2
```

## Contare e raggruppare con Aggregate in Go {#go-mongo-aggrega}
sintassi: col.Aggregate(ctx, []bson.M{{"$group": …}, {"$sort": …}}) · cursore.All(ctx, &risultati)
cosa: `Aggregate` esegue una pipeline di fasi, ognuna una mappa con il suo operatore: `$group` raggruppa per un campo (con `$` davanti), `$sort` ordina, `$match` filtra. Il lavoro lo fa il server.
cerca: Aggregate pipeline $group $match $sort $sum $avg raggruppare conteggio cursore
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.go-mongo-cerca, dbcodice.go-conta

Nei risultati il campo di raggruppamento si chiama `_id`.

```go prepara
var ctx = context.Background()

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func controlla(err error) {
	if err != nil {
		panic(err)
	}
}

func carica() *mongo.Collection {
	uri := os.Getenv("MONGODB_URI")
	client := must(mongo.Connect(options.Client().ApplyURI(uri)))
	col := client.Database(path.Base(uri)).Collection("contatti")
	must(col.InsertMany(ctx, []bson.M{
		{"nome": "Anna", "citta": "Roma"},
		{"nome": "Marco", "citta": "Milano"},
		{"nome": "Giulia", "citta": "Torino"},
		{"nome": "Luca", "citta": "Milano"},
	}))
	return col
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"path"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

col := carica()
cursore := must(col.Aggregate(ctx, []bson.M{{"$group": bson.M{"_id": "$citta", "n": bson.M{"$sum": 1}}}, {"$sort": bson.M{"_id": 1}}}))
var righe []struct{ ID string `bson:"_id"`; N int `bson:"n"` }
controlla(cursore.All(ctx, &righe))
fmt.Println(righe)
```

```uscita
[{Milano 2} {Roma 1} {Torino 1}]
```

## Impedire i doppioni con un indice univoco in Go {#go-mongo-duplicato}
sintassi: col.Indexes().CreateOne(ctx, mongo.IndexModel{Keys: …, Options: options.Index().SetUnique(true)}) · mongo.IsDuplicateKeyError(err)
cosa: Un indice `unique` impedisce due documenti con lo stesso valore in quel campo: il secondo inserimento restituisce un errore che `mongo.IsDuplicateKeyError` riconosce (codice 11000).
cerca: IsDuplicateKeyError unique index IndexModel SetUnique WriteException 11000 E11000 duplicate key
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.go-vincolo, dbcodice.cs-mongo-duplicato

Il vincolo si crea una volta, di solito all’avvio: senza indice MongoDB accetta documenti uguali.

```go prepara
var ctx = context.Background()

func must[T any](valore T, err error) T {
	if err != nil {
		panic(err)
	}
	return valore
}

func carica() *mongo.Collection {
	uri := os.Getenv("MONGODB_URI")
	client := must(mongo.Connect(options.Client().ApplyURI(uri)))
	col := client.Database(path.Base(uri)).Collection("contatti")
	must(col.InsertMany(ctx, []bson.M{
		{"nome": "Anna", "citta": "Roma"},
		{"nome": "Marco", "citta": "Milano"},
	}))
	return col
}
```

```go
import (
	"context"
	"fmt"
	"os"
	"path"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

col := carica()
must(col.Indexes().CreateOne(ctx, mongo.IndexModel{Keys: bson.M{"nome": 1}, Options: options.Index().SetUnique(true)}))
_, err := col.InsertOne(ctx, bson.M{"nome": "Anna"})
fmt.Println(mongo.IsDuplicateKeyError(err))
```

```uscita
true
```

## Collegarsi a MongoDB e inserire documenti in Rust {#rust-mongo-connetti}
sintassi: Client::with_uri_str(uri).await? · client.default_database() · collezione.insert_one(doc! { … }).await?
cosa: `Client::with_uri_str` crea il client dall’URI; `default_database()` dà il database scritto nell’URI (un `Option`). La raccolta nasce al primo inserimento; `doc!` costruisce i documenti.
cerca: mongodb crate Client with_uri_str default_database insert_one insert_many doc! tokio connettersi collegarsi
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.cs-mongo-connetti, dbcodice.rust-sqlx-connetti

Il driver è asincrono e gira su `tokio`. Il client si crea una volta sola e si clona (costa poco) dove serve.

```rust
use mongodb::bson::{doc, Document};
use mongodb::Client;

let uri = std::env::var("MONGODB_URI")?;
let client = Client::with_uri_str(&uri).await?;
let database = client.default_database().expect("manca il database nell'URI");
let contatti = database.collection::<Document>("contatti");
contatti.insert_one(doc! { "nome": "Anna", "citta": "Roma" }).await?;
contatti.insert_many([doc! { "nome": "Marco" }, doc! { "nome": "Giulia" }]).await?;
println!("{}", contatti.count_documents(doc! {}).await?);
```

## Cercare documenti con un filtro in Rust {#rust-mongo-cerca}
sintassi: collezione.find(doc! { "campo": valore }).sort(doc! { "campo": 1 }).await? · cursore.advance().await?
cosa: `find` restituisce un cursore: `advance` passa al documento successivo e `deserialize_current` lo trasforma in una `struct` con `serde`. Ordine e limite si aggiungono in catena prima di `await`.
cerca: mongodb find cursor advance deserialize_current serde Deserialize struct sort limit filtro doc!
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.rust-mongo-connetti, dbcodice.go-mongo-cerca

I campi mancanti nel documento vanno in `Option<T>` nella `struct`; senza, `serde` dà un errore alla lettura.

```rust
use mongodb::bson::{doc, Document};
use mongodb::Client;
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct Contatto { nome: String, citta: Option<String> }

let client = Client::with_uri_str(&std::env::var("MONGODB_URI")?).await?;
let database = client.default_database().expect("manca il database nell'URI");
database.collection::<Document>("contatti")
    .insert_many([doc! { "nome": "Marco", "citta": "Milano" }, doc! { "nome": "Luca", "citta": "Milano" }, doc! { "nome": "Anna" }]).await?;
let mut cursore = database.collection::<Contatto>("contatti").find(doc! { "citta": "Milano" }).sort(doc! { "nome": 1 }).await?;
while cursore.advance().await? {
    println!("{:?}", cursore.deserialize_current()?);
}
```

## Aggiornare, inserire se manca ed eliminare in Rust {#rust-mongo-aggiorna}
sintassi: update_one(filtro, doc! { "$set": { … } }).upsert(true).await? · delete_many(filtro).await?
cosa: `update_one` modifica il primo documento che corrisponde; con `.upsert(true)` lo crea se manca. `delete_many` elimina tutti quelli che corrispondono. I risultati dicono quanti ne ha toccati.
cerca: update_one delete_many $set upsert modified_count deleted_count upserted_id mongodb crate modificare eliminare
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.rust-mongo-cerca, dbcodice.rust-aggiorna

Senza l’operatore `$set` il driver rifiuta il comando: per sostituire tutto il documento si usa `replace_one`.

```rust
use mongodb::bson::{doc, Document};
use mongodb::Client;

let client = Client::with_uri_str(&std::env::var("MONGODB_URI")?).await?;
let database = client.default_database().expect("manca il database nell'URI");
let contatti = database.collection::<Document>("contatti");
contatti.insert_many([doc! { "nome": "Anna", "citta": "Roma" }, doc! { "nome": "Luca", "citta": "Milano" }]).await?;
let modificati = contatti.update_one(doc! { "nome": "Anna" }, doc! { "$set": { "citta": "Firenze" } }).await?.modified_count;
let nuovo = contatti.update_one(doc! { "nome": "Irene" }, doc! { "$set": { "citta": "Genova" } }).upsert(true).await?;
let eliminati = contatti.delete_many(doc! { "citta": "Milano" }).await?.deleted_count;
println!("modificati {modificati}, inserito {}, eliminati {eliminati}", nuovo.upserted_id.is_some());
```
