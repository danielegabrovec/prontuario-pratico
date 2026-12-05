---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in C#, ognuna completa e da copiare in un file .cs.
---

## Ordinare una lista di contatti per cognome {#ordina-contatti-cognome}
tipo: ricetta
cosa: Ordina una lista di oggetti per cognome e, a parità di cognome, per nome, rispettando le regole dell’italiano e ignorando le maiuscole.
cerca: orderby thenby sort comparer cultura ordinare rubrica alfabetico cognome nome record
concetto: lista.ordina-per
livello: base
vedi: cs.linq-orderby, cs.lista-sort

### 1. Definire il tipo
cosa: Un `record` posizionale è sufficiente per tenere nome e cognome.

```csharp
record Contatto(string Nome, string Cognome);
```

### 2. Ordinare con OrderBy e ThenBy
cosa: `OrderBy` sceglie il primo criterio, `ThenBy` il secondo. Il comparatore con la cultura `it-IT` ordina anche le lettere accentate nel modo giusto.

```csharp
var it = CultureInfo.GetCultureInfo("it-IT");
var confronto = StringComparer.Create(it, ignoreCase: true);
var ordinati = contatti.OrderBy(c => c.Cognome, confronto).ThenBy(c => c.Nome, confronto);
```

### 3. Ordinare la lista stessa
cosa: `Sort` con un confronto modifica la lista sul posto, senza crearne una nuova.

```csharp
contatti.Sort((a, b) => confronto.Compare(a.Cognome, b.Cognome));
```

### Completo

```csharp
using System.Globalization;

var contatti = new List<Contatto>
{
    new("Marco", "Conti"),
    new("Anna", "Bianchi"),
    new("Giulia", "Amato"),
    new("Sara", "Bianchi"),
};

var it = CultureInfo.GetCultureInfo("it-IT");
var confronto = StringComparer.Create(it, ignoreCase: true);

var ordinati = contatti.OrderBy(c => c.Cognome, confronto).ThenBy(c => c.Nome, confronto);
foreach (var c in ordinati)
{
    Console.WriteLine($"{c.Cognome} {c.Nome}");
}

contatti.Sort((a, b) => confronto.Compare(b.Cognome, a.Cognome));
Console.WriteLine($"Ultimo in ordine alfabetico: {contatti[0].Cognome}");

record Contatto(string Nome, string Cognome);
```

```uscita
Amato Giulia
Bianchi Anna
Bianchi Sara
Conti Marco
Ultimo in ordine alfabetico: Conti
```

## Raggruppare e contare per città {#raggruppa-contare-citta}
tipo: ricetta
cosa: Raggruppa i contatti per città, conta quanti sono in ciascuna e mostra anche i nomi. Chi non ha la città finisce in un gruppo a parte.
cerca: groupby count raggruppare contare per categoria città null senza valore statistiche linq
concetto: lista.raggruppa
livello: medio
vedi: cs.linq-groupby, cs.conta-parole

### 1. Raggruppare con una chiave di riserva
cosa: `GroupBy` usa come chiave la città; l’operatore `??` dà un nome ai contatti che non ce l’hanno.

```csharp
var gruppi = contatti.GroupBy(c => c.Citta ?? "Sconosciuta");
```

### 2. Calcolare conteggio e nomi
cosa: `Select` trasforma ogni gruppo in una tupla con il nome della città, il numero di contatti e i nomi uniti da una virgola.

```csharp
var righe = gruppi.Select(g => (Citta: g.Key, Quanti: g.Count(), Nomi: string.Join(", ", g.Select(c => c.Nome))));
```

### 3. Ordinare il risultato
cosa: Prima le città con più contatti, poi in ordine alfabetico.

```csharp
var ordinate = righe.OrderByDescending(r => r.Quanti).ThenBy(r => r.Citta);
```

### Completo

```csharp
var contatti = new List<Contatto>
{
    new("Anna", "Roma"), new("Marco", "Milano"), new("Giulia", "Torino"),
    new("Luca", "Milano"), new("Davide", "Roma"), new("Sara", null),
};

var righe = contatti
    .GroupBy(c => c.Citta ?? "Sconosciuta")
    .Select(g => (Citta: g.Key, Quanti: g.Count(), Nomi: string.Join(", ", g.Select(c => c.Nome))))
    .OrderByDescending(r => r.Quanti)
    .ThenBy(r => r.Citta);

foreach (var r in righe)
{
    Console.WriteLine($"{r.Citta}: {r.Quanti} ({r.Nomi})");
}

record Contatto(string Nome, string? Citta);
```

```uscita
Milano: 2 (Marco, Luca)
Roma: 2 (Anna, Davide)
Sconosciuta: 1 (Sara)
Torino: 1 (Giulia)
```

## Leggere un numero dalla tastiera con TryParse {#leggi-numero-tryparse}
tipo: ricetta
cosa: Chiede un numero intero e lo richiede finché l’utente non scrive un valore valido, senza mai far terminare il programma con un’eccezione.
cerca: input tastiera readline int tryparse validare numero ripetere richiesta eccezione formatexception
concetto: avvio.leggi-input
livello: base
vedi: cs.tryparse-int, cs.console-readline

### 1. Leggere una riga
cosa: `Console.ReadLine` restituisce `null` se l’input è finito, per questo il tipo è `string?`.

```csharp
string? riga = Console.ReadLine();
```

### 2. Convertire con TryParse
cosa: `TryParse` restituisce `true` se il testo è un intero valido e scrive il numero in `valore`.

```csharp
if (int.TryParse(riga?.Trim(), out int valore))
{
    return valore;
}
```

### 3. Ripetere finché serve
cosa: Un ciclo `while` legge e riprova. Nel programma completo la lettura passa da una funzione, così l’esempio funziona anche senza tastiera.

```csharp
while (leggi() is string testo)
{
    // prova a convertire, altrimenti segnala l’errore
}
```

### Completo

```csharp
string[] risposte = { "abc", "", "4,5", "42" };
int prossima = 0;

// In un programma vero: Func<string?> leggi = Console.ReadLine;
Func<string?> leggi = () => prossima < risposte.Length ? risposte[prossima++] : null;

int? numero = LeggiIntero(leggi);
Console.WriteLine(numero is null ? "Nessun numero valido" : $"Hai scritto {numero}");

static int? LeggiIntero(Func<string?> leggi)
{
    while (leggi() is string testo)
    {
        if (int.TryParse(testo.Trim(), out int valore))
        {
            return valore;
        }
        Console.WriteLine($"«{testo}» non è un intero, riprova");
    }
    return null;
}
```

```uscita
«abc» non è un intero, riprova
«» non è un intero, riprova
«4,5» non è un intero, riprova
Hai scritto 42
```

## Formattare un importo in euro all’italiana {#formatta-euro}
tipo: ricetta
cosa: Scrive un importo come `1.234,56 €`, con punto per le migliaia e virgola per i decimali, indipendentemente dalle impostazioni del computer.
cerca: euro valuta currency formato importo cultura it-IT decimal migliaia separatore denaro prezzo
concetto: numero.formatta
livello: base
vedi: cs.formato-numeri

### 1. Scegliere la cultura
cosa: `CultureInfo.GetCultureInfo("it-IT")` contiene separatori e simbolo della valuta italiani. Non dipende dal computer in cui gira il programma.

```csharp
var it = CultureInfo.GetCultureInfo("it-IT");
```

### 2. Usare il formato C
cosa: `C` scrive il simbolo dell’euro e due decimali; `C0` toglie i decimali arrotondando.

```csharp
string testo = importo.ToString("C", it);
```

### 3. Impostare la cultura per tutto il programma
cosa: Con `CurrentCulture` l’interpolazione usa la stessa cultura senza ripeterla ogni volta.

```csharp
CultureInfo.CurrentCulture = it;
Console.WriteLine($"{importo:C}");
```

### Completo

```csharp
using System.Globalization;

var it = CultureInfo.GetCultureInfo("it-IT");
decimal importo = 1234.56m;

Console.WriteLine(importo.ToString("C", it));
Console.WriteLine(importo.ToString("C0", it));
Console.WriteLine((-5m).ToString("C", it));

decimal unitario = 9.9m;
int quantita = 3;
Console.WriteLine($"Totale: {(unitario * quantita).ToString("C", it)}");

CultureInfo.CurrentCulture = it;
Console.WriteLine($"{importo:C}");
```

```uscita
1.234,56 €
1.235 €
-5,00 €
Totale: 29,70 €
1.234,56 €
```

## Togliere i doppioni da una lista {#togli-doppioni}
tipo: ricetta
cosa: Elimina i valori ripetuti ignorando le maiuscole, mostra quali sono i doppioni e li segnala mentre scorre i dati.
cerca: distinct duplicati unici doppioni hashset rimuovere ripetuti email case insensitive
concetto: lista.unici
livello: base
vedi: cs.linq-distinct, cs.hashset-add

### 1. Tenere un solo esemplare
cosa: `Distinct` con un comparatore tiene la prima occorrenza di ogni valore, senza distinguere maiuscole e minuscole.

```csharp
var uniche = email.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
```

### 2. Trovare i doppioni
cosa: Raggruppando per valore e tenendo i gruppi con più di un elemento si ottengono i valori ripetuti.

```csharp
var doppioni = email.GroupBy(e => e, StringComparer.OrdinalIgnoreCase).Where(g => g.Count() > 1);
```

### 3. Segnalarli mentre si scorre
cosa: `HashSet.Add` restituisce `false` se il valore c’era già: è il modo più rapido per accorgersene.

```csharp
if (!visti.Add(indirizzo)) { /* doppione */ }
```

### Completo

```csharp
string[] email =
{
    "anna@example.com", "marco@example.com", "ANNA@example.com",
    "luca@example.com", "marco@example.com",
};

var uniche = email.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
Console.WriteLine(string.Join(", ", uniche));

var doppioni = email
    .GroupBy(e => e, StringComparer.OrdinalIgnoreCase)
    .Where(g => g.Count() > 1)
    .Select(g => g.Key);
Console.WriteLine(string.Join(", ", doppioni));

var visti = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
foreach (string indirizzo in email)
{
    if (!visti.Add(indirizzo))
    {
        Console.WriteLine($"Doppione: {indirizzo}");
    }
}
```

```uscita
anna@example.com, marco@example.com, luca@example.com
anna@example.com, marco@example.com
Doppione: ANNA@example.com
Doppione: marco@example.com
```

## Dividere e unire i testi {#dividi-unisci-testo}
tipo: ricetta
cosa: Spezza una riga di campi togliendo spazi e voci vuote, la ricompone con un altro separatore e trasforma ogni parola di una frase.
cerca: split join dividere unire csv separatore trim parole maiuscola capitalizzare riga campi
concetto: testo.dividi
livello: base
vedi: cs.split, cs.join

### 1. Dividere ripulendo
cosa: Le due opzioni insieme scartano le parti vuote e tolgono gli spazi attorno a ogni campo.

```csharp
string[] campi = riga.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
```

### 2. Unire con un altro separatore
cosa: `string.Join` mette il separatore solo tra un elemento e l’altro.

```csharp
Console.WriteLine(string.Join(" | ", campi));
```

### 3. Trasformare ogni parte
cosa: Si divide in parole, si cambia ognuna con `Select` e si riunisce il tutto.

```csharp
string titolo = string.Join(" ", frase.Split(' ').Select(p => char.ToUpper(p[0]) + p[1..]));
```

### Completo

```csharp
string riga = " Anna ; Bianchi ;Roma;; 333 000 0101 ";
string[] campi = riga.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
Console.WriteLine(campi.Length);
Console.WriteLine(string.Join(" | ", campi));

string frase = "il gatto dorme sul divano";
string[] parole = frase.Split(' ');
Console.WriteLine(string.Join(" ", parole.Select(p => char.ToUpper(p[0]) + p[1..])));
Console.WriteLine(string.Join(" ", Enumerable.Reverse(parole)));
```

```uscita
4
Anna | Bianchi | Roma | 333 000 0101
Il Gatto Dorme Sul Divano
divano sul dorme gatto il
```

## Usare un dizionario con valori predefiniti {#dizionario-predefiniti}
tipo: ricetta
cosa: Legge le impostazioni con un valore di riserva, aggiunge solo quelle mancanti e crea la lista di un gruppo alla prima occorrenza.
cerca: dictionary default getvalueordefault tryadd valore predefinito impostazioni configurazione gruppi lista
concetto: mappa.leggi-riserva
livello: medio
vedi: cs.getvalueordefault, cs.dizionario-scrivi

### 1. Leggere con una riserva
cosa: `GetValueOrDefault` non lancia eccezioni: se la chiave manca restituisce la riserva.

```csharp
string tema = impostazioni.GetValueOrDefault("tema", "chiaro");
```

### 2. Aggiungere solo se manca
cosa: `TryAdd` inserisce la voce solo se la chiave non esiste e restituisce `false` altrimenti.

```csharp
impostazioni.TryAdd("avvio", "auto");
```

### 3. Creare la lista alla prima occorrenza
cosa: Con `TryGetValue` si controlla se il gruppo esiste; se no, si crea la lista e la si registra.

```csharp
if (!gruppi.TryGetValue(gruppo, out var elenco))
{
    elenco = new List<string>();
    gruppi[gruppo] = elenco;
}
```

### Completo

```csharp
var impostazioni = new Dictionary<string, string>
{
    ["tema"] = "scuro",
    ["lingua"] = "it",
};

string tema = impostazioni.GetValueOrDefault("tema", "chiaro");
string corpo = impostazioni.GetValueOrDefault("dimensione", "12");
Console.WriteLine($"{tema} {corpo}");

impostazioni.TryAdd("lingua", "en");
impostazioni.TryAdd("avvio", "auto");
Console.WriteLine(string.Join(", ", impostazioni.Select(p => $"{p.Key}={p.Value}")));

var gruppi = new Dictionary<string, List<string>>();
var iscritti = new[] { ("Anna", "Famiglia"), ("Marco", "Lavoro"), ("Paolo", "Famiglia") };
foreach (var (nome, gruppo) in iscritti)
{
    if (!gruppi.TryGetValue(gruppo, out var elenco))
    {
        elenco = new List<string>();
        gruppi[gruppo] = elenco;
    }
    elenco.Add(nome);
}
foreach (var (gruppo, nomi) in gruppi)
{
    Console.WriteLine($"{gruppo}: {string.Join(", ", nomi)}");
}
```

```uscita
scuro 12
tema=scuro, lingua=it, avvio=auto
Famiglia: Anna, Paolo
Lavoro: Marco
```

## Contare le parole di un testo {#conta-parole-testo}
tipo: ricetta
cosa: Divide un testo in parole ignorando punteggiatura e maiuscole, conta quante volte compare ciascuna e mostra le più frequenti.
cerca: word count frequenza parole contare occorrenze dizionario istogramma testo punteggiatura
concetto: mappa.conta
livello: base
vedi: cs.conta-parole, cs.split

### 1. Dividere in parole
cosa: Si passano come separatori spazio e punteggiatura, e si scartano le parti vuote. `ToLowerInvariant` evita differenze tra «Il» e «il».

```csharp
string[] parole = testo.ToLowerInvariant().Split([' ', '.', ',', '!'], StringSplitOptions.RemoveEmptyEntries);
```

### 2. Contare con un dizionario
cosa: Per ogni parola si legge il conteggio attuale (zero se manca) e si aggiunge uno.

```csharp
conteggio[parola] = conteggio.GetValueOrDefault(parola) + 1;
```

### 3. Mostrare le più frequenti
cosa: Si ordina per conteggio decrescente, poi per parola, e si prendono i primi.

```csharp
var prime = conteggio.OrderByDescending(p => p.Value).ThenBy(p => p.Key).Take(3);
```

### Completo

```csharp
string testo = "Il gatto dorme. Il cane no! Il gatto sogna, il cane no.";
string[] parole = testo
    .ToLowerInvariant()
    .Split([' ', '.', ',', '!'], StringSplitOptions.RemoveEmptyEntries);

var conteggio = new Dictionary<string, int>();
foreach (string parola in parole)
{
    conteggio[parola] = conteggio.GetValueOrDefault(parola) + 1;
}

var prime = conteggio.OrderByDescending(p => p.Value).ThenBy(p => p.Key).Take(3);
foreach (var (parola, volte) in prime)
{
    Console.WriteLine($"{parola}: {volte}");
}
Console.WriteLine($"Parole totali: {parole.Length}, distinte: {conteggio.Count}");
```

```uscita
il: 4
cane: 2
gatto: 2
Parole totali: 12, distinte: 6
```

## Calcolare quanto manca al prossimo compleanno {#giorni-al-compleanno}
tipo: ricetta
cosa: Dalla data di nascita calcola la data del prossimo compleanno, i giorni che mancano, gli anni che si compiono e il giorno della settimana.
cerca: compleanno birthday giorni mancanti dateonly età prossimo anniversario daynumber differenza date
concetto: data.differenza
livello: medio
vedi: cs.data-differenza, cs.eta

### 1. Costruire il compleanno di quest’anno
cosa: Si prende mese e giorno della nascita e l’anno di oggi. Per chi è nato il 29 febbraio serve un controllo in più con `DateTime.DaysInMonth`.

```csharp
var prossimo = new DateOnly(oggi.Year, nascita.Month, nascita.Day);
```

### 2. Passare all’anno dopo se è già passato
cosa: Se la data è precedente a oggi, il prossimo compleanno cade l’anno successivo.

```csharp
if (prossimo < oggi)
{
    prossimo = prossimo.AddYears(1);
}
```

### 3. Contare i giorni
cosa: `DayNumber` numera i giorni in sequenza: la differenza è il numero di giorni che mancano.

```csharp
int giorni = prossimo.DayNumber - oggi.DayNumber;
```

### Completo

```csharp
using System.Globalization;

var nascita = new DateOnly(1990, 5, 12);
var oggi = new DateOnly(2027, 3, 1); // in un programma vero: DateOnly.FromDateTime(DateTime.Today)

var prossimo = new DateOnly(oggi.Year, nascita.Month, nascita.Day);
if (prossimo < oggi)
{
    prossimo = prossimo.AddYears(1);
}

int giorni = prossimo.DayNumber - oggi.DayNumber;
int anni = prossimo.Year - nascita.Year;
var it = CultureInfo.GetCultureInfo("it-IT");

Console.WriteLine($"Prossimo compleanno: {prossimo:yyyy-MM-dd}");
Console.WriteLine($"Mancano {giorni} giorni, compirà {anni} anni");
Console.WriteLine($"Giorno: {prossimo.ToString("dddd", it)}");
```

```uscita
Prossimo compleanno: 2027-05-12
Mancano 72 giorni, compirà 37 anni
Giorno: mercoledì
```

## Cercare i contatti per testo parziale {#cerca-contatti}
tipo: ricetta
cosa: Filtra una lista cercando un testo in nome, cognome o città senza distinguere maiuscole e minuscole, come fa una casella di ricerca.
cerca: ricerca filtro contains where case insensitive testo parziale casella like
concetto: lista.filtra
livello: base
vedi: cs.contains, cs.linq-where

### 1. Preparare il testo cercato
cosa: `Trim` toglie gli spazi attorno alla ricerca; con testo vuoto conviene restituire tutta la lista.

```csharp
string ricerca = "  ma ".Trim();
```

### 2. Confrontare senza badare alle maiuscole
cosa: `Contains` con `StringComparison.OrdinalIgnoreCase` cerca il testo in qualunque posizione.

```csharp
bool trovato = c.Nome.Contains(ricerca, StringComparison.OrdinalIgnoreCase);
```

### 3. Cercare in più campi
cosa: Si combinano più confronti con `||` dentro un solo `Where`.

```csharp
var trovati = contatti.Where(c => Contiene(c.Nome) || Contiene(c.Cognome) || Contiene(c.Citta));
```

### Completo

```csharp
var contatti = new List<Contatto>
{
    new("Anna", "Bianchi", "Roma"), new("Marco", "Conti", "Milano"),
    new("Giulia", "Amato", "Torino"), new("Luca", "Ferri", "Milano"),
    new("Davide", "Marini", "Roma"),
};

string ricerca = "  MA ".Trim();
bool Contiene(string campo) => campo.Contains(ricerca, StringComparison.OrdinalIgnoreCase);

var trovati = contatti
    .Where(c => Contiene(c.Nome) || Contiene(c.Cognome) || Contiene(c.Citta))
    .OrderBy(c => c.Cognome)
    .ToList();

Console.WriteLine($"Trovati {trovati.Count} contatti per «{ricerca}»");
foreach (var c in trovati)
{
    Console.WriteLine($"{c.Nome} {c.Cognome} - {c.Citta}");
}

record Contatto(string Nome, string Cognome, string Citta);
```

```uscita
Trovati 4 contatti per «MA»
Giulia Amato - Torino
Anna Bianchi - Roma
Marco Conti - Milano
Davide Marini - Roma
```

## Leggere un CSV in una lista di oggetti {#csv-in-oggetti}
tipo: ricetta
cosa: Trasforma un testo CSV semplice, con intestazione e valori senza virgolette, in una lista di record pronta per LINQ.
cerca: csv parse righe colonne split record oggetti tabella virgole intestazione
concetto: formato.csv-leggi
livello: medio
vedi: cs.split, cs.raw-string

### 1. Dividere in righe
cosa: Si divide su `\n` togliendo righe vuote e spazi, così funzionano anche gli a capo di Windows.

```csharp
var righe = csv.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
```

### 2. Saltare l’intestazione e dividere i campi
cosa: `Skip(1)` scarta la prima riga; ogni riga si divide sulla virgola.

```csharp
var campi = righe.Skip(1).Select(riga => riga.Split(','));
```

### 3. Creare i record
cosa: Ogni array di campi diventa un `Contatto`; il testo `si` diventa `true`.

```csharp
var contatti = campi.Select(c => new Contatto(c[0], c[1], c[2], c[3] == "si")).ToList();
```

### Completo

```csharp
string csv = """
    nome,cognome,citta,preferito
    Anna,Bianchi,Roma,si
    Marco,Conti,Milano,no
    Giulia,Amato,Torino,si
    """;

var contatti = csv
    .Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    .Skip(1)
    .Select(riga => riga.Split(','))
    .Select(c => new Contatto(c[0], c[1], c[2], c[3] == "si"))
    .ToList();

Console.WriteLine($"Letti {contatti.Count} contatti");
foreach (var c in contatti.Where(c => c.Preferito))
{
    Console.WriteLine($"{c.Nome} {c.Cognome} ({c.Citta})");
}

record Contatto(string Nome, string Cognome, string Citta, bool Preferito);
```

```uscita
Letti 3 contatti
Anna Bianchi (Roma)
Giulia Amato (Torino)
```

## Salvare e rileggere oggetti in JSON {#json-salva-rileggi}
tipo: ricetta
cosa: Trasforma una lista di record in JSON leggibile con nomi in camelCase, lo scrive su file e lo rilegge riottenendo gli oggetti.
cerca: json serialize deserialize system.text.json file salvare rileggere jsonserializer writeindented camelcase
concetto: json.in-tipo
livello: medio
vedi: cs.file-json, cs.direttiva-property

### 1. Impostare le opzioni
cosa: `WriteIndented` rende il testo leggibile; `CamelCase` scrive `nome` al posto di `Nome`.

```csharp
var opzioni = new JsonSerializerOptions { WriteIndented = true, PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
```

### 2. Serializzare e scrivere
cosa: `Serialize` produce il testo JSON; `File.WriteAllText` lo salva.

```csharp
string json = JsonSerializer.Serialize(contatti, opzioni);
File.WriteAllText("rubrica.json", json);
```

### 3. Leggere e deserializzare
cosa: `Deserialize<T>` ricostruisce la lista. Il risultato può essere `null`: controllalo.

```csharp
var riletti = JsonSerializer.Deserialize<List<Contatto>>(File.ReadAllText("rubrica.json"), opzioni);
```

### Completo

```csharp
#:property PublishAot=false
using System.Text.Json;

var contatti = new List<Contatto>
{
    new("Anna", "Bianchi", true),
    new("Marco", "Conti", false),
};

var opzioni = new JsonSerializerOptions
{
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
};
string json = JsonSerializer.Serialize(contatti, opzioni);
Console.WriteLine(json);

File.WriteAllText("rubrica.json", json);
var riletti = JsonSerializer.Deserialize<List<Contatto>>(File.ReadAllText("rubrica.json"), opzioni);
Console.WriteLine(riletti?.Count);
Console.WriteLine(riletti?[0].Nome);

record Contatto(string Nome, string Cognome, bool Preferito);
```

```uscita
[
  {
    "nome": "Anna",
    "cognome": "Bianchi",
    "preferito": true
  },
  {
    "nome": "Marco",
    "cognome": "Conti",
    "preferito": false
  }
]
2
Anna
```

## Controllare la forma di un indirizzo email {#valida-email}
tipo: ricetta
cosa: Verifica con un’espressione regolare che un indirizzo abbia una parte locale, una chiocciola e un dominio con almeno un punto.
cerca: email regex validare indirizzo mail espressione regolare isMatch controllo formato
concetto: regex.corrisponde
livello: base

L’espressione controlla solo la forma: per sapere se l’indirizzo esiste davvero devi mandargli un messaggio.

### 1. Scrivere il modello
cosa: Il modello accetta qualsiasi carattere tranne chiocciola e spazi, una chiocciola, e un dominio con un punto.

```csharp
var modello = new Regex(@"^[^@\s]+@[^@\s]+\.[^@\s]+$");
```

### 2. Verificare con IsMatch
cosa: `IsMatch` restituisce `true` se l’intero testo corrisponde al modello.

```csharp
bool valido = modello.IsMatch("anna@example.com");
```

### Completo

```csharp
using System.Text.RegularExpressions;

string[] indirizzi =
{
    "anna@example.com", "marco.conti@example.co.uk",
    "sara@", "@example.com", "luca example.com",
};
var modello = new Regex(@"^[^@\s]+@[^@\s]+\.[^@\s]+$");

foreach (string indirizzo in indirizzi)
{
    string esito = modello.IsMatch(indirizzo) ? "valido" : "non valido";
    Console.WriteLine($"{indirizzo}: {esito}");
}
```

```uscita
anna@example.com: valido
marco.conti@example.co.uk: valido
sara@: non valido
@example.com: non valido
luca example.com: non valido
```

## Estrarre i numeri da un testo con una regex {#estrai-numeri-regex}
tipo: ricetta
cosa: Trova tutti i numeri di un testo, estrae i gruppi di una frase con un modello preciso e somma gli importi come `decimal`.
cerca: regex matches match gruppi numeri estrarre prezzi quantità groups capture
concetto: regex.trova-tutti
livello: medio
vedi: cs.formato-numeri

### 1. Trovare tutti i numeri
cosa: `Matches` restituisce tutte le corrispondenze del modello; `\d+(?:,\d+)?` accetta anche i decimali con la virgola.

```csharp
var numeri = Regex.Matches(testo, @"\d+(?:,\d+)?").Select(m => m.Value);
```

### 2. Estrarre i gruppi
cosa: Le parentesi tonde creano gruppi: `Groups[1]` è il primo, `Groups[2]` il secondo.

```csharp
var righe = Regex.Matches(testo, @"(\d+) \w+ a (\d+,\d+) euro");
```

### 3. Convertire e sommare
cosa: Per i prezzi con la virgola serve la cultura italiana, altrimenti `decimal.Parse` leggerebbe una cifra sbagliata.

```csharp
totale += int.Parse(m.Groups[1].Value) * decimal.Parse(m.Groups[2].Value, it);
```

### Completo

```csharp
using System.Globalization;
using System.Text.RegularExpressions;

string testo = "Ordine 1042: 3 penne a 1,50 euro e 12 quaderni a 2,30 euro";
var it = CultureInfo.GetCultureInfo("it-IT");

var numeri = Regex.Matches(testo, @"\d+(?:,\d+)?").Select(m => m.Value);
Console.WriteLine(string.Join(" | ", numeri));

decimal totale = 0;
foreach (Match m in Regex.Matches(testo, @"(\d+) \w+ a (\d+,\d+) euro"))
{
    Console.WriteLine($"{m.Groups[1].Value} pezzi a {m.Groups[2].Value}");
    totale += int.Parse(m.Groups[1].Value) * decimal.Parse(m.Groups[2].Value, it);
}
Console.WriteLine(totale.ToString("C", it));
```

```uscita
1042 | 3 | 1,50 | 12 | 2,30
3 pezzi a 1,50
12 pezzi a 2,30
32,10 €
```

## Dividere una lista in pagine {#paginare-lista}
tipo: ricetta
cosa: Calcola quante pagine servono e mostra gli elementi di ogni pagina, con `Skip` e `Take` oppure con `Chunk`.
cerca: paginazione pagine skip take chunk dividere gruppi offset limit
concetto: lista.pagina
livello: medio
vedi: cs.linq-skip-take

### 1. Contare le pagine
cosa: Il numero di pagine si arrotonda per eccesso: 8 elementi in pagine da 3 sono 3 pagine.

```csharp
int pagine = (int)Math.Ceiling(nomi.Count / (double)PerPagina);
```

### 2. Prendere una pagina
cosa: `Skip` salta gli elementi delle pagine precedenti, `Take` prende quelli della pagina.

```csharp
var elementi = nomi.Skip((pagina - 1) * PerPagina).Take(PerPagina);
```

### 3. Dividere tutto in una volta
cosa: `Chunk` produce direttamente gruppi della stessa dimensione; l’ultimo può essere più corto.

```csharp
var gruppi = nomi.Chunk(PerPagina);
```

### Completo

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia", "Luca", "Sara", "Paolo", "Elena", "Davide" };
const int PerPagina = 3;
int pagine = (int)Math.Ceiling(nomi.Count / (double)PerPagina);

for (int pagina = 1; pagina <= pagine; pagina++)
{
    var elementi = nomi.Skip((pagina - 1) * PerPagina).Take(PerPagina);
    Console.WriteLine($"Pagina {pagina}/{pagine}: {string.Join(", ", elementi)}");
}

var dimensioni = nomi.Chunk(PerPagina).Select(g => g.Length);
Console.WriteLine($"Dimensioni dei gruppi: {string.Join(",", dimensioni)}");
```

```uscita
Pagina 1/3: Anna, Marco, Giulia
Pagina 2/3: Luca, Sara, Paolo
Pagina 3/3: Elena, Davide
Dimensioni dei gruppi: 3,3,2
```

## Calcolare il totale di un carrello con decimal {#carrello-totale}
tipo: ricetta
cosa: Somma le righe di un carrello, applica uno sconto del 10 per cento sopra i 50 euro, calcola l’IVA al 22 per cento e arrotonda ogni importo ai centesimi.
cerca: carrello totale iva sconto decimal denaro arrotondamento fattura imponibile calcolo prezzi
livello: medio
vedi: cs.tipi-numerici, cs.round-decimali

### 1. Sommare le righe
cosa: Si usa `decimal`, mai `double`, per i soldi: non ha errori di rappresentazione. `Sum` moltiplica prezzo e quantità di ogni riga.

```csharp
decimal imponibile = righe.Sum(r => r.Prezzo * r.Quantita);
```

### 2. Applicare sconto e IVA
cosa: Ogni importo si arrotonda a due decimali subito dopo il calcolo, così il totale corrisponde alla somma delle voci stampate.

```csharp
decimal sconto = imponibile > 50m ? Math.Round(imponibile * 0.10m, 2) : 0m;
decimal iva = Math.Round((imponibile - sconto) * 0.22m, 2);
```

### 3. Scrivere gli importi in euro
cosa: Con la cultura `it-IT` il formato `C` scrive l’importo all’italiana.

```csharp
CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("it-IT");
Console.WriteLine($"Totale: {totale:C}");
```

### Completo

```csharp
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("it-IT");

var righe = new List<Riga>
{
    new("Penna", 1.20m, 10),
    new("Quaderno", 2.50m, 4),
    new("Zaino", 39.90m, 1),
};

decimal imponibile = righe.Sum(r => r.Prezzo * r.Quantita);
decimal sconto = imponibile > 50m ? Math.Round(imponibile * 0.10m, 2) : 0m;
decimal iva = Math.Round((imponibile - sconto) * 0.22m, 2);
decimal totale = imponibile - sconto + iva;

Console.WriteLine($"Imponibile: {imponibile:C}");
Console.WriteLine($"Sconto: {sconto:C}");
Console.WriteLine($"IVA: {iva:C}");
Console.WriteLine($"Totale: {totale:C}");

record Riga(string Nome, decimal Prezzo, int Quantita);
```

```uscita
Imponibile: 61,90 €
Sconto: 6,19 €
IVA: 12,26 €
Totale: 67,97 €
```
