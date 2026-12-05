---
argomento: csv-cs
titolo: CSV in C# (CsvHelper)
intro: CsvHelper legge e scrive CSV mappando le righe su classi. Si aggiunge con `#:package CsvHelper@33.1.0` (o `dotnet add package CsvHelper`). Per i tipi anonimi e dynamic serve PublishAot=false.
---

## Leggere un CSV in una lista di oggetti {#cs-csvhelper-leggi}
sintassi: new CsvReader(lettore, CultureInfo.InvariantCulture).GetRecords<T>()
cosa: `GetRecords<T>` crea un oggetto per riga. Le proprietà si collegano alle colonne con `[Name("colonna")]`; le colonne senza proprietà vengono ignorate.
cerca: csvhelper CsvReader GetRecords oggetti classe Name attributo leggere csv lista
concetto: foglio.csv-leggi-record
livello: base
vedi: cs.csv-in-oggetti

Il nome della colonna è confrontato in modo esatto: `Nome` non trova `nome`. Per questo si usa `[Name]`.

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration.Attributes;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
var contatti = csv.GetRecords<Contatto>().ToList();
Console.WriteLine($"{contatti.Count} {contatti[0].Nome} {contatti[0].Nato:yyyy-MM-dd}");

class Contatto { [Name("nome")] public string Nome { get; set; } = ""; [Name("nato")] public DateTime? Nato { get; set; } }
```

```uscita
8 Anna 1990-05-12
```

## Leggere un CSV senza scrivere una classe {#cs-csvhelper-dynamic}
sintassi: csv.GetRecords<dynamic>()
cosa: Con `dynamic` ogni riga è un oggetto le cui proprietà sono i nomi delle colonne: comodo per script e controlli veloci, ma senza controllo dei tipi.
cerca: csvhelper dynamic ExpandoObject GetRecords senza classe veloce script
concetto: foglio.csv-leggi-record
livello: base

I valori sono sempre testi. Serve `#:property PublishAot=false`.

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
foreach (var riga in csv.GetRecords<dynamic>().Where(r => r.citta == "Milano"))
    Console.WriteLine(riga.nome);
```

```uscita
Marco
Luca
```

## Leggere un CSV di Excel italiano {#cs-csvhelper-excel-leggi}
sintassi: new CsvConfiguration(new CultureInfo("it-IT")) { Delimiter = ";" }
cosa: La cultura `it-IT` interpreta date e numeri all’italiana (`12/05/1990`, `1,5`); `Delimiter` indica il punto e virgola. Il BOM all’inizio viene riconosciuto da `StreamReader`.
cerca: csvhelper excel italiano it-IT delimiter punto e virgola bom cultura decimali
concetto: foglio.csv-excel-leggi
livello: base
vedi: excel.trappole-separatore

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;

var config = new CsvConfiguration(new CultureInfo("it-IT")) { Delimiter = ";" };
using var csv = new CsvReader(new StreamReader("rubrica-excel.csv"), config);
var righe = csv.GetRecords<dynamic>().ToList();
Console.WriteLine($"{righe.Count} {righe[0].nome} {righe[0].nato}");
```

```uscita
8 Anna 12/05/1990
```

## Convertire booleani e date con gli attributi {#cs-csvhelper-tipi}
sintassi: [BooleanTrueValues("vero")] · [BooleanFalseValues("falso")] · [Format("yyyy-MM-dd")]
cosa: Gli attributi dicono a CsvHelper quali testi valgono vero e falso e con quale formato leggere le date. Una data vuota in un campo `DateTime?` diventa `null`.
cerca: csvhelper BooleanTrueValues BooleanFalseValues Format date booleano conversione tipi attributi nullable
concetto: foglio.csv-tipi
livello: medio

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration.Attributes;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
Console.WriteLine(csv.GetRecords<Contatto>().Count(c => c.Preferito && c.Nato is not null));

class Contatto
{
    [Name("preferito"), BooleanTrueValues("vero"), BooleanFalseValues("falso")] public bool Preferito { get; set; }
    [Name("nato"), Format("yyyy-MM-dd")] public DateTime? Nato { get; set; }
}
```

```uscita
3
```

## Scrivere una lista di oggetti in un CSV {#cs-csvhelper-scrivi}
sintassi: new CsvWriter(scrittore, CultureInfo.InvariantCulture).WriteRecords(elenco)
cosa: `WriteRecords` scrive l’intestazione con i nomi delle proprietà e una riga per oggetto. `[Name]` rinomina la colonna e `[Format]` decide come scrivere le date.
cerca: csvhelper CsvWriter WriteRecords scrivere csv oggetti lista esportare Name Format
concetto: foglio.csv-scrivi-record
livello: base

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration.Attributes;

var contatti = new List<Contatto> { new() { Nome = "Anna", Nato = new DateTime(1990, 5, 12) }, new() { Nome = "Marco" } };
using (var csv = new CsvWriter(new StreamWriter("nomi.csv"), CultureInfo.InvariantCulture))
    csv.WriteRecords(contatti);
Console.Write(File.ReadAllText("nomi.csv"));

class Contatto { [Name("nome")] public string Nome { get; set; } = ""; [Name("nato"), Format("yyyy-MM-dd")] public DateTime? Nato { get; set; } }
```

```uscita
nome,nato
Anna,1990-05-12
Marco,
```

## Scrivere un CSV per Excel italiano {#cs-csvhelper-excel-scrivi}
sintassi: new StreamWriter(file, false, new UTF8Encoding(true)) · Delimiter = ";"
cosa: `UTF8Encoding(true)` scrive il BOM e la cultura `it-IT` scrive i decimali con la virgola; il punto e virgola evita che la virgola decimale si confonda con il separatore.
cerca: csvhelper excel italiano scrivere bom UTF8Encoding punto e virgola decimali virgola culture
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.trappole-bom

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using System.Text;
using CsvHelper;
using CsvHelper.Configuration;

var config = new CsvConfiguration(new CultureInfo("it-IT")) { Delimiter = ";" };
using (var csv = new CsvWriter(new StreamWriter("prezzi.csv", false, new UTF8Encoding(true)), config))
    csv.WriteRecords(new[] { new { Nome = "Caffe", Prezzo = 1.2m }, new { Nome = "Te", Prezzo = 0.9m } });
Console.WriteLine(Convert.ToHexString(File.ReadAllBytes("prezzi.csv")[..3]));
Console.WriteLine(File.ReadAllLines("prezzi.csv")[1]);
```

```uscita
EFBBBF
Caffe;1,2
```

## Mappare le colonne con una ClassMap {#cs-csvhelper-classmap}
sintassi: class MappaX : ClassMap<X> · csv.Context.RegisterClassMap<MappaX>()
cosa: Una `ClassMap` descrive il collegamento colonne-proprietà senza sporcare la classe con gli attributi: nomi, valori predefiniti per i campi vuoti, colonne da ignorare.
cerca: csvhelper ClassMap Map Name Default Ignore RegisterClassMap mappatura colonne
livello: medio

La classe resta pulita e puoi avere più mappe per lo stesso tipo.

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
csv.Context.RegisterClassMap<MappaContatto>();
Console.WriteLine(csv.GetRecords<Contatto>().First(c => c.Nome == "Sara").Citta);
class Contatto { public string Nome { get; set; } = ""; public string Citta { get; set; } = ""; }
class MappaContatto : ClassMap<Contatto>
{
    public MappaContatto() { Map(m => m.Nome).Name("nome"); Map(m => m.Citta).Name("citta").Default("sconosciuta"); }
}
```

```uscita
sconosciuta
```

## Leggere un CSV riga per riga con GetField {#cs-csvhelper-manuale}
sintassi: csv.Read() · csv.ReadHeader() · csv.GetField<T>("colonna")
cosa: Il ciclo `while (csv.Read())` scorre le righe; `GetField<int>("id")` legge e converte una colonna per nome (o per posizione). Prima della prima riga serve `Read` e `ReadHeader`.
cerca: csvhelper Read ReadHeader GetField riga per riga manuale ciclo while colonna indice
concetto: foglio.csv-leggi
livello: medio

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
csv.Read();
csv.ReadHeader();
var somma = 0;
while (csv.Read())
    somma += csv.GetField<int>("id");
Console.WriteLine(somma);
```

```uscita
36
```

## Leggere un CSV con colonne mancanti {#cs-csvhelper-mancanti}
sintassi: new CsvConfiguration(cultura) { HeaderValidated = null, MissingFieldFound = null }
cosa: Se la classe ha una proprietà senza colonna, CsvHelper lancia `HeaderValidationException`. Impostando `HeaderValidated` e `MissingFieldFound` a `null` la proprietà resta al suo valore predefinito.
cerca: csvhelper HeaderValidationException MissingFieldFound HeaderValidated colonna mancante errore proprietà
livello: medio

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using CsvHelper.Configuration.Attributes;

var config = new CsvConfiguration(CultureInfo.InvariantCulture) { HeaderValidated = null, MissingFieldFound = null };
using var csv = new CsvReader(new StreamReader("rubrica.csv"), config);
var contatti = csv.GetRecords<Contatto>().ToList();
Console.WriteLine(contatti[0].Indirizzo is null);

class Contatto { [Name("nome")] public string Nome { get; set; } = ""; [Name("indirizzo")] public string? Indirizzo { get; set; } }
```

```uscita
True
```

## Leggere un CSV grande in modo asincrono {#cs-csvhelper-flusso}
sintassi: await foreach (var riga in csv.GetRecordsAsync<T>())
cosa: `GetRecords` e `GetRecordsAsync` restituiscono le righe man mano che le leggono: con `foreach` non carichi il file in memoria, a patto di non chiamare `ToList`.
cerca: csvhelper GetRecordsAsync await foreach IAsyncEnumerable file grande memoria streaming asincrono
concetto: foglio.csv-flusso
livello: avanzato

```csharp
#:package CsvHelper@33.1.0
#:property PublishAot=false

using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration.Attributes;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
var romani = 0;
await foreach (var riga in csv.GetRecordsAsync<Contatto>())
    if (riga.Citta == "Roma") romani++;
Console.WriteLine(romani);

class Contatto { [Name("citta")] public string Citta { get; set; } = ""; }
```

```uscita
2
```

## Leggere un CSV semplice senza librerie {#cs-csv-a-mano}
sintassi: File.ReadAllLines(percorso).Skip(1).Select(r => r.Split(','))
cosa: Per file senza virgolette e senza a capo nei campi, `ReadAllLines` e `Split` sono sufficienti. Con campi tra virgolette, `Split` sbaglia: usa CsvHelper.
cerca: csv a mano Split ReadAllLines senza libreria parse semplice righe linq
concetto: foglio.csv-leggi
livello: base

```csharp
var righe = File.ReadAllLines("rubrica.csv").Skip(1).Select(r => r.Split(',')).ToList();
Console.WriteLine(righe.Count + " " + righe[0][1] + " " + righe[7][5]);
```

```uscita
8 Anna Roma
```

## Scrivere un CSV a mano con le virgolette giuste {#cs-csv-scrivi-a-mano}
sintassi: campo con , " o a capo → tra virgolette, con " raddoppiate
cosa: Un campo che contiene separatore, virgolette o a capo va racchiuso tra virgolette e le virgolette interne si raddoppiano. Per i casi semplici serve solo una piccola funzione locale.
cerca: csv scrivere a mano escape virgolette raddoppiate string.Join WriteAllLines rfc 4180
concetto: foglio.csv-scrivi
livello: medio
vedi: node.file-csv-scrivi

```csharp
static string Campo(string v) => v.IndexOfAny([',', '"', '\n']) >= 0 ? $"\"{v.Replace("\"", "\"\"")}\"" : v;

var righe = new[] { new[] { "nome", "nota" }, new[] { "Anna", "dice \"ciao\", poi esce" }, new[] { "Marco", "ok" } };
File.WriteAllLines("note.csv", righe.Select(r => string.Join(',', r.Select(Campo))));
Console.Write(File.ReadAllText("note.csv"));
```

```uscita
nome,nota
Anna,"dice ""ciao"", poi esce"
Marco,ok
```
