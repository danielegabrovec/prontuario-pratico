---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Tipi numerici, arrotondamenti, Math, numeri casuali, formati e tutto il necessario per date, orari e durate.
---

## Scegliere il tipo numerico giusto {#tipi-numerici}
sintassi: int · long · double · decimal
cosa: `int` e `long` per i numeri interi, `double` per i calcoli scientifici, `decimal` per denaro e importi. `double` accumula piccoli errori binari; `decimal` no.
cerca: int long double decimal float precisione denaro limiti maxvalue 0.1 + 0.2
livello: base
vedi: cs.round-decimali

```csharp
Console.WriteLine(int.MaxValue);
Console.WriteLine(long.MaxValue);
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);
```

```uscita
2147483647
9223372036854775807
False
True
```

## Arrotondare a un numero di decimali {#round-decimali}
sintassi: Math.Round(valore, decimali)
cosa: Il secondo argomento sono le cifre decimali da tenere. Con `MidpointRounding.AwayFromZero` il valore a metà sale: 19,995 diventa 20,00.
cerca: round decimali arrotondare cifre centesimi midpoint banker's due decimali
concetto: numero.decimali
livello: base
vedi: cs.round

La cultura è fissata su quella invariante per avere sempre il punto decimale.

```csharp
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
double x = 2.34567;
Console.WriteLine(Math.Round(x, 2));
decimal prezzo = 19.995m;
Console.WriteLine(Math.Round(prezzo, 2, MidpointRounding.AwayFromZero));
```

```uscita
2.35
20.00
```

## Arrotondare al numero intero più vicino {#round}
sintassi: Math.Round(valore) · Math.Round(valore, MidpointRounding.AwayFromZero)
cosa: Di serie `Math.Round` arrotonda al pari più vicino: 2,5 diventa 2 e 3,5 diventa 4. Per l’arrotondamento scolastico serve `AwayFromZero`.
cerca: round arrotondamento bancario mezzo pari scolastico midpointrounding
concetto: numero.arrotonda
livello: base
vedi: cs.floor, cs.ceiling

```csharp
Console.WriteLine(Math.Round(2.5));
Console.WriteLine(Math.Round(3.5));
Console.WriteLine(Math.Round(2.5, MidpointRounding.AwayFromZero));
Console.WriteLine(Math.Round(2.4));
```

```uscita
2
4
3
2
```

## Arrotondare per difetto {#floor}
sintassi: Math.Floor(valore) · Math.Truncate(valore)
cosa: `Floor` va al primo intero più basso, anche per i negativi. `Truncate` taglia i decimali e va verso lo zero.
cerca: floor troncare giù difetto pavimento truncate negativi
concetto: numero.arrotonda-giu
livello: base

```csharp
Console.WriteLine(Math.Floor(2.9));
Console.WriteLine(Math.Floor(-2.5));
Console.WriteLine(Math.Truncate(-2.5));
```

```uscita
2
-3
-2
```

## Arrotondare per eccesso {#ceiling}
sintassi: Math.Ceiling(valore)
cosa: Va al primo intero più alto. Utile per contare le pagine o le scatole necessarie: 21 elementi in pagine da 10 sono 3 pagine.
cerca: ceiling arrotondare su eccesso soffitto pagine
concetto: numero.arrotonda-su
livello: base

```csharp
Console.WriteLine(Math.Ceiling(2.1));
Console.WriteLine(Math.Ceiling(-2.1));
Console.WriteLine(Math.Ceiling(21 / 10.0));
```

```uscita
3
-2
3
```

## Calcolare il valore assoluto {#abs}
sintassi: Math.Abs(numero)
cosa: Toglie il segno meno. Con `int.MinValue` lancia `OverflowException`, perché il positivo corrispondente non entra in un `int`.
cerca: abs assoluto modulo segno distanza
concetto: numero.assoluto
livello: base

```csharp
Console.WriteLine(Math.Abs(-7));
Console.WriteLine(Math.Abs(-2.5) == 2.5);
```

```uscita
7
True
```

## Trovare il minimo e il massimo {#min-max}
sintassi: Math.Min(a, b) · Math.Max(a, b) · elenco.Max()
cosa: `Math.Min` e `Math.Max` confrontano due valori. Per una collezione intera usa `Min()` e `Max()` di LINQ.
cerca: min max minimo massimo più grande più piccolo confrontare
concetto: numero.massimo
livello: base

```csharp
Console.WriteLine(Math.Min(3, 8));
Console.WriteLine(Math.Max(3, 8));
int[] voti = { 6, 9, 4, 8 };
Console.WriteLine(voti.Max());
```

```uscita
3
8
9
```

## Calcolare la radice quadrata {#sqrt}
sintassi: Math.Sqrt(numero)
cosa: Restituisce un `double`. Per un numero negativo il risultato non è un errore ma `NaN`, quindi controllalo con `double.IsNaN`.
cerca: sqrt radice quadrata square root nan
concetto: numero.radice
livello: base
vedi: cs.numero-valido

```csharp
Console.WriteLine(Math.Sqrt(16));
Console.WriteLine(double.IsNaN(Math.Sqrt(-1)));
```

```uscita
4
True
```

## Elevare un numero a potenza {#pow}
sintassi: Math.Pow(base, esponente)
cosa: Restituisce un `double`. Per esponenti interi piccoli puoi anche moltiplicare, ma `Pow` è più chiaro.
cerca: pow potenza esponente elevare quadrato cubo
concetto: numero.potenza
livello: base

```csharp
Console.WriteLine(Math.Pow(2, 10));
Console.WriteLine(Math.Pow(5, 2));
```

```uscita
1024
25
```

## Limitare un numero a un intervallo {#clamp}
sintassi: Math.Clamp(valore, minimo, massimo)
cosa: Se il valore esce dall’intervallo restituisce il limite più vicino. Utile per percentuali, volumi e posizioni.
cerca: clamp limitare intervallo minimo massimo bloccare range
concetto: numero.limita
livello: base

```csharp
Console.WriteLine(Math.Clamp(15, 0, 10));
Console.WriteLine(Math.Clamp(-3, 0, 10));
Console.WriteLine(Math.Clamp(7, 0, 10));
```

```uscita
10
0
7
```

## Verificare se un numero è pari {#numero-pari}
sintassi: n % 2 == 0 · int.IsEvenInteger(n)
cosa: Un intero è pari se il resto della divisione per 2 è zero. Per i negativi `n % 2 == 0` funziona ugualmente; evita `n % 2 == 1`, che sbaglia con `-3`.
cerca: pari dispari even odd resto modulo iseven
concetto: numero.pari-dispari
livello: base
vedi: cs.resto

```csharp
int n = 12;
Console.WriteLine(n % 2 == 0);
Console.WriteLine(int.IsEvenInteger(7));
Console.WriteLine(int.IsOddInteger(-3));
```

```uscita
True
False
True
```

## Generare un numero casuale {#random-intero}
sintassi: Random.Shared.Next(minimo, massimoEscluso)
cosa: `Random.Shared` è pronto all’uso e sicuro tra thread. Il massimo è escluso: `Next(1, 7)` simula un dado. `NextDouble()` dà un decimale tra 0 e 1.
cerca: random casuale dado intero intervallo shared next nextdouble
concetto: numero.casuale-intervallo
livello: base
vedi: cs.mescola-lista

Non usare `Random` per password e token: serve `RandomNumberGenerator`.

```csharp
int dado = Random.Shared.Next(1, 7);
Console.WriteLine(dado >= 1 && dado <= 6);
double frazione = Random.Shared.NextDouble();
Console.WriteLine(frazione < 1);
```

```uscita
True
True
```

## Formattare numeri e importi per la lingua {#formato-numeri}
sintassi: numero.ToString("C", cultura) · "N2" · "F0" · "P1"
cosa: `C` valuta, `N2` migliaia con due decimali, `F0` nessun decimale, `P1` percentuale. La cultura `it-IT` usa il punto per le migliaia e la virgola per i decimali.
cerca: currency euro valuta formato numero cultura it-IT separatore migliaia decimale format
concetto: numero.formatta
livello: base

```csharp
using System.Globalization;

var it = CultureInfo.GetCultureInfo("it-IT");
decimal importo = 1234.5m;
Console.WriteLine(importo.ToString("C", it));
Console.WriteLine(importo.ToString("N2", it));
Console.WriteLine(importo.ToString("F0", it));
Console.WriteLine(0.256.ToString("P1", it));
```

```uscita
1.234,50 €
1.234,50
1235
25,6%
```

## Riconoscere infinito e NaN {#numero-valido}
sintassi: double.IsNaN(x) · double.IsInfinity(x) · double.IsFinite(x)
cosa: Con i `double` dividere per zero dà infinito e `Math.Sqrt(-1)` dà `NaN`. Con gli interi invece `1 / 0` lancia `DivideByZeroException`.
cerca: nan infinity infinito divisione per zero isnan isfinite valido numero
concetto: numero.valido
livello: medio

```csharp
double a = 1.0 / 0;
double b = Math.Sqrt(-1);
Console.WriteLine(double.IsInfinity(a));
Console.WriteLine(double.IsNaN(b));
Console.WriteLine(double.IsFinite(2.5));
```

```uscita
True
True
True
```

## Ottenere la data e l’ora attuali {#data-adesso}
sintassi: DateTime.Now · DateTime.UtcNow · DateTimeOffset.Now
cosa: `Now` è l’ora del computer, `UtcNow` l’ora universale. Per salvare istanti nel tempo preferisci `UtcNow` o `DateTimeOffset`.
cerca: now utcnow data ora corrente adesso orologio datetimeoffset
concetto: data.adesso
livello: base
uscita: varia
vedi: cs.data-oggi

```csharp
DateTime adesso = DateTime.Now;
DateTime utc = DateTime.UtcNow;
Console.WriteLine(adesso.ToString("yyyy-MM-dd HH:mm"));
Console.WriteLine(utc.Kind);
```

## Ottenere solo la data di oggi {#data-oggi}
sintassi: DateOnly.FromDateTime(DateTime.Today) · TimeOnly.FromDateTime(DateTime.Now)
cosa: `DateOnly` contiene solo giorno, mese e anno; `TimeOnly` solo l’ora. Sono più chiari di `DateTime` quando l’altra metà non serve.
cerca: dateonly timeonly oggi today solo data solo ora
concetto: data.oggi
livello: base
uscita: varia

```csharp
DateOnly oggi = DateOnly.FromDateTime(DateTime.Today);
TimeOnly ora = TimeOnly.FromDateTime(DateTime.Now);
Console.WriteLine(oggi.ToString("yyyy-MM-dd"));
Console.WriteLine(ora.Hour < 24);
```

## Creare una data {#data-crea}
sintassi: new DateOnly(anno, mese, giorno) · new DateTime(anno, mese, giorno, ore, minuti, secondi)
cosa: I costruttori vogliono anno, mese e giorno in quest’ordine. Un valore impossibile, come il 31 febbraio, lancia `ArgumentOutOfRangeException`.
cerca: costruire creare data specifica dateonly datetime timeonly new
concetto: data.crea
livello: base

```csharp
var data = new DateOnly(2027, 5, 12);
var ora = new TimeOnly(14, 30);
var completa = new DateTime(2027, 5, 12, 14, 30, 0);
Console.WriteLine(data.ToString("yyyy-MM-dd"));
Console.WriteLine(ora.Hour + ":" + ora.Minute);
Console.WriteLine(completa.ToString("yyyy-MM-dd"));
```

```uscita
2027-05-12
14:30
2027-05-12
```

## Leggere una data da un testo {#data-leggi}
sintassi: DateOnly.ParseExact(testo, formato, cultura) · DateOnly.TryParse(testo, cultura, out data)
cosa: `ParseExact` accetta solo il formato indicato; `TryParse` restituisce `false` invece di lanciare un’eccezione. Vale anche per `DateTime`.
cerca: parse parseexact tryparse stringa in data convertire formato dd/MM/yyyy
concetto: data.leggi
livello: medio

```csharp
using System.Globalization;

var inv = CultureInfo.InvariantCulture;
DateOnly d1 = DateOnly.ParseExact("12/05/2027", "dd/MM/yyyy", inv);
Console.WriteLine(d1.ToString("yyyy-MM-dd"));
if (!DateOnly.TryParse("data errata", inv, out DateOnly d2))
{
    Console.WriteLine("data non valida");
}
```

```uscita
2027-05-12
data non valida
```

## Scrivere una data in un testo {#data-formatta}
sintassi: data.ToString(formato, cultura)
cosa: Con il formato personalizzato scegli tu l’aspetto (`dd/MM/yyyy`); con le lettere standard (`D`, `d`, `o`) lo sceglie la cultura. `o` dà il formato ISO.
cerca: format tostring dd/MM/yyyy data lunga mese italiano cultura it-IT iso 8601
concetto: data.formatta
livello: base

```csharp
using System.Globalization;

var it = CultureInfo.GetCultureInfo("it-IT");
var data = new DateTime(2027, 5, 12, 14, 30, 0);
Console.WriteLine(data.ToString("dd/MM/yyyy", it));
Console.WriteLine(data.ToString("dddd d MMMM yyyy", it));
Console.WriteLine(data.ToString("o", CultureInfo.InvariantCulture));
```

```uscita
12/05/2027
mercoledì 12 maggio 2027
2027-05-12T14:30:00.0000000
```

## Aggiungere giorni a una data {#data-aggiungi}
sintassi: data.AddDays(n) · AddMonths(n) · AddYears(n)
cosa: Le date sono immutabili: ogni `Add…` restituisce una data nuova. `AddMonths` si ferma all’ultimo giorno del mese se il giorno non esiste.
cerca: adddays addmonths aggiungere giorni sommare sottrarre data futura
concetto: data.aggiungi
livello: base

```csharp
var data = new DateOnly(2027, 1, 31);
Console.WriteLine(data.AddDays(10).ToString("yyyy-MM-dd"));
Console.WriteLine(data.AddMonths(1).ToString("yyyy-MM-dd"));
Console.WriteLine(data.AddDays(-31).ToString("yyyy-MM-dd"));
```

```uscita
2027-02-10
2027-02-28
2026-12-31
```

## Contare i giorni tra due date {#data-differenza}
sintassi: (fine - inizio).TotalDays · fine.DayNumber - inizio.DayNumber
cosa: Sottraendo due `DateTime` ottieni un `TimeSpan`. Con `DateOnly` usa `DayNumber`: la sottrazione diretta non è definita.
cerca: differenza giorni timespan totaldays tra due date intervallo daynumber
concetto: data.differenza
livello: base
vedi: cs.timespan

```csharp
var inizio = new DateTime(2027, 1, 1);
var fine = new DateTime(2027, 3, 15);
TimeSpan diff = fine - inizio;
Console.WriteLine(diff.Days);
Console.WriteLine(new DateOnly(2027, 3, 15).DayNumber - new DateOnly(2027, 1, 1).DayNumber);
```

```uscita
73
73
```

## Confrontare due date {#data-confronta}
sintassi: a < b · a == b · a.CompareTo(b)
cosa: Le date si confrontano con gli operatori normali. `CompareTo` restituisce un numero negativo, zero o positivo, utile per ordinare.
cerca: confrontare date prima dopo uguale compareto maggiore minore
concetto: data.confronta
livello: base

```csharp
var a = new DateOnly(2027, 5, 1);
var b = new DateOnly(2027, 6, 1);
Console.WriteLine(a < b);
Console.WriteLine(a == b);
Console.WriteLine(a.CompareTo(b));
```

```uscita
True
False
-1
```

## Sapere che giorno della settimana è {#giorno-settimana}
sintassi: data.DayOfWeek · data.ToString("dddd", cultura)
cosa: `DayOfWeek` è un enum in inglese che parte da domenica (`Sunday` = 0). Per il nome nella tua lingua formatta con `dddd` e la cultura.
cerca: dayofweek lunedì giorno settimana nome giorno weekday
concetto: data.giorno-settimana
livello: base

```csharp
using System.Globalization;

var data = new DateOnly(2027, 5, 12);
Console.WriteLine(data.DayOfWeek);
Console.WriteLine(data.ToString("dddd", CultureInfo.GetCultureInfo("it-IT")));
```

```uscita
Wednesday
mercoledì
```

## Convertire da e verso un timestamp Unix {#timestamp-unix}
sintassi: DateTimeOffset.FromUnixTimeSeconds(s) · istante.ToUnixTimeSeconds()
cosa: Il timestamp Unix conta i secondi dal 1 gennaio 1970 UTC. `DateTimeOffset` converte nei due sensi, anche in millisecondi.
cerca: unix timestamp epoch secondi millisecondi 1970 fromunixtimeseconds
concetto: data.timestamp
livello: medio

```csharp
using System.Globalization;

var istante = DateTimeOffset.FromUnixTimeSeconds(1_800_000_000);
Console.WriteLine(istante.ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture));
Console.WriteLine(DateTimeOffset.UnixEpoch.ToUnixTimeSeconds());
```

```uscita
2027-01-15 08:00
0
```

## Misurare il tempo di esecuzione {#stopwatch}
sintassi: var cronometro = Stopwatch.StartNew(); … cronometro.Elapsed
cosa: `Stopwatch` misura con precisione migliore di `DateTime.Now`. Leggi `ElapsedMilliseconds` o `Elapsed` dopo `Stop()`.
cerca: stopwatch cronometro tempo esecuzione benchmark millisecondi durata
concetto: data.misura-tempo
livello: medio

```csharp
using System.Diagnostics;

var cronometro = Stopwatch.StartNew();
Thread.Sleep(60);
cronometro.Stop();
Console.WriteLine(cronometro.ElapsedMilliseconds >= 50);
```

```uscita
True
```

## Fermare il programma per un po’ {#pausa}
sintassi: Thread.Sleep(millisecondi) · await Task.Delay(millisecondi)
cosa: `Thread.Sleep` blocca il thread corrente. `Task.Delay` con `await` aspetta senza bloccare, ed è la scelta giusta nel codice asincrono.
cerca: sleep delay attendere pausa ritardo aspettare millisecondi
concetto: data.pausa
livello: base

```csharp
Console.WriteLine("Attendo...");
Thread.Sleep(100);
await Task.Delay(TimeSpan.FromMilliseconds(100));
Console.WriteLine("Fatto");
```

```uscita
Attendo...
Fatto
```

## Calcolare l’età da una data di nascita {#eta}
sintassi: oggi.Year - nascita.Year, meno uno se il compleanno non è passato
cosa: La differenza degli anni sbaglia di uno prima del compleanno. Si corregge confrontando la data di oggi con il compleanno dell’anno in corso.
cerca: età anni compleanno data di nascita calcolare age
concetto: data.eta
livello: medio

```csharp
var nascita = new DateOnly(1990, 5, 12);
var oggi = new DateOnly(2027, 5, 11);
int eta = oggi.Year - nascita.Year;
if (oggi < nascita.AddYears(eta))
{
    eta--;
}
Console.WriteLine(eta);
```

```uscita
36
```

## Mostrare un orario in un altro fuso {#fuso-orario}
sintassi: TimeZoneInfo.ConvertTimeFromUtc(utc, fuso)
cosa: `FindSystemTimeZoneById` trova il fuso, anche con gli identificatori IANA come `Europe/Rome`. La conversione tiene conto dell’ora legale.
cerca: timezone fuso orario utc europe/rome ora legale converttime timezoneinfo
concetto: data.fuso-orario
livello: avanzato

```csharp
using System.Globalization;

var utc = new DateTime(2027, 7, 1, 12, 0, 0, DateTimeKind.Utc);
TimeZoneInfo roma = TimeZoneInfo.FindSystemTimeZoneById("Europe/Rome");
DateTime locale = TimeZoneInfo.ConvertTimeFromUtc(utc, roma);
Console.WriteLine(locale.ToString("HH:mm", CultureInfo.InvariantCulture));
```

```uscita
14:00
```

## Sapere quanti giorni ha un mese {#giorni-nel-mese}
sintassi: DateTime.DaysInMonth(anno, mese)
cosa: Tiene conto degli anni bisestili. Per l’ultimo giorno del mese è sufficiente usare il risultato come numero del giorno.
cerca: daysinmonth ultimo giorno mese bisestile febbraio anno bisestile isleapyear
concetto: data.ultimo-giorno-mese
livello: base

```csharp
Console.WriteLine(DateTime.DaysInMonth(2027, 2));
Console.WriteLine(DateTime.DaysInMonth(2028, 2));
Console.WriteLine(DateTime.IsLeapYear(2028));
```

```uscita
28
29
True
```

## Rappresentare una durata con TimeSpan {#timespan}
sintassi: TimeSpan.FromMinutes(n) · durata.TotalMinutes
cosa: `TimeSpan` è un intervallo di tempo. Le proprietà `Hours` e `Minutes` danno la parte del componente, `TotalMinutes` la durata intera in minuti.
cerca: timespan durata intervallo ore minuti secondi totalhours frommilliseconds
livello: base
vedi: cs.data-differenza

```csharp
var durata = TimeSpan.FromMinutes(135);
Console.WriteLine(durata);
Console.WriteLine(durata.Hours);
Console.WriteLine(durata.TotalMinutes);
Console.WriteLine(TimeSpan.FromSeconds(3661).ToString(@"hh\:mm\:ss"));
```

```uscita
02:15:00
2
135
01:01:01
```
