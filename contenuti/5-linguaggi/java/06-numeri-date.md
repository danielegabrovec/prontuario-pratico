---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Math, arrotondamenti, BigDecimal, numeri casuali, formati italiani e il pacchetto java.time.
---

## Arrotondare al numero intero più vicino {#numero-arrotonda}
sintassi: Math.round(numero)
cosa: Restituisce l’intero più vicino, con i casi a metà arrotondati verso l’alto (`2.5` diventa `3`, `-2.5` diventa `-2`). Con un `double` il risultato è un `long`.
cerca: round arrotondare intero più vicino math.round metà long rint
concetto: numero.arrotonda
livello: base
vedi: java.numero-decimali

```java
System.out.println(Math.round(2.4));
System.out.println(Math.round(2.5));
System.out.println(Math.round(-2.5));
```

```uscita
2
3
-2
```

## Arrotondare per difetto {#numero-floor}
sintassi: Math.floor(numero)
cosa: Restituisce il numero intero più grande che non supera il valore. Con i negativi scende ancora: `-2.5` diventa `-3.0`. Il risultato è un `double`.
cerca: floor arrotondare per difetto giù troncare intero inferiore
concetto: numero.arrotonda-giu
livello: base

```java
System.out.println(Math.floor(2.7));
System.out.println(Math.floor(-2.5));
System.out.println((int) Math.floor(9.99));
```

```uscita
2.0
-3.0
9
```

## Arrotondare per eccesso {#numero-ceil}
sintassi: Math.ceil(numero)
cosa: Restituisce il numero intero più piccolo che non è minore del valore. Serve, per esempio, per contare le pagine: 21 elementi con 10 per pagina fanno 3 pagine.
cerca: ceil ceiling arrotondare per eccesso su pagine superiore
concetto: numero.arrotonda-su
livello: base

```java
System.out.println(Math.ceil(2.1));
System.out.println(Math.ceil(-2.5));
int pagine = (int) Math.ceil(21 / 10.0);
System.out.println(pagine);
```

```uscita
3.0
-2.0
3
```

## Arrotondare a un numero di decimali {#numero-decimali}
sintassi: String.format(Locale.ITALY, "%.2f", numero)
cosa: `%.2f` produce un testo con due decimali, arrotondato per eccesso a metà. Se ti serve ancora un numero usa `Math.round(x * 100) / 100.0` oppure `BigDecimal`.
cerca: decimali arrotondare due cifre %.2f setscale virgola formato
concetto: numero.decimali
livello: base
vedi: java.numero-bigdecimal

```java
import java.util.Locale;

double pi = 3.14159;
System.out.println(String.format(Locale.ITALY, "%.2f", pi));
System.out.println(Math.round(pi * 100) / 100.0);
```

```uscita
3,14
3.14
```

## Calcolare il valore assoluto {#numero-abs}
sintassi: Math.abs(numero)
cosa: Toglie il segno meno. Con `Integer.MIN_VALUE` restituisce ancora un numero negativo, perché il positivo non ci sta in un `int`.
cerca: abs assoluto valore assoluto segno negativo modulo
concetto: numero.assoluto
livello: base

```java
System.out.println(Math.abs(-7));
System.out.println(Math.abs(-3.5));
```

```uscita
7
3.5
```

## Trovare il più grande o il più piccolo {#numero-max-min}
sintassi: Math.max(a, b) · Math.min(a, b)
cosa: Confrontano due valori. Per più valori si annidano le chiamate, oppure si usa `Collections.max` su una lista.
cerca: max min massimo minimo più grande più piccolo confrontare
concetto: numero.massimo
livello: base

```java
System.out.println(Math.max(3, 9));
System.out.println(Math.min(3, 9));
System.out.println(Math.max(Math.max(4, 8), 6));
```

```uscita
9
3
8
```

## Calcolare la radice quadrata {#numero-sqrt}
sintassi: Math.sqrt(numero)
cosa: Restituisce la radice quadrata come `double`. Con un numero negativo il risultato è `NaN`, senza errori. `Math.cbrt` calcola la radice cubica.
cerca: sqrt radice quadrata cbrt radice cubica nan
concetto: numero.radice
livello: base

```java
System.out.println(Math.sqrt(16));
System.out.println(Math.sqrt(2));
System.out.println(Math.cbrt(27));
```

```uscita
4.0
1.4142135623730951
3.0
```

## Elevare un numero a potenza {#numero-pow}
sintassi: Math.pow(base, esponente)
cosa: Restituisce `base` elevata a `esponente` come `double`. Per un risultato intero converti con `(int)` o `(long)`. Non c’è un operatore `^` per le potenze: in Java è lo XOR.
cerca: pow potenza elevare esponente quadrato cubo operatore
concetto: numero.potenza
livello: base

```java
System.out.println(Math.pow(2, 10));
System.out.println((int) Math.pow(5, 3));
System.out.println(Math.pow(10, -2));
```

```uscita
1024.0
125
0.01
```

## Limitare un numero a un intervallo {#numero-clamp}
sintassi: Math.clamp(valore, minimo, massimo)
cosa: Se il valore è fuori dall’intervallo restituisce il limite più vicino, altrimenti il valore stesso.
cerca: clamp limitare intervallo minimo massimo contenere range forzare
concetto: numero.limita
livello: base
da: Java 21

Prima di Java 21 si scriveva `Math.max(min, Math.min(max, valore))`.

```java
System.out.println(Math.clamp(15, 0, 10));
System.out.println(Math.clamp(-5, 0, 10));
System.out.println(Math.clamp(7.5, 0.0, 10.0));
```

```uscita
10
0
7.5
```

## Calcolare la media di un elenco {#numero-media}
sintassi: (double) somma / elementi.length
cosa: La media è la somma divisa per quanti sono. Con due interi la divisione è intera e perde i decimali: converti prima uno dei due in `double`.
cerca: media average somma divisione voti array calcolare mean divisione intera
concetto: numero.media
livello: base
vedi: java.op-divisione-intera, java.stream-average

Con un array di numeri puoi anche scrivere `Arrays.stream(voti).average().orElse(0)`.

```java
int[] voti = {7, 8, 6, 9};
int somma = 0;
for (int voto : voti) {
    somma += voto;
}
double media = (double) somma / voti.length;
System.out.println(media);
System.out.println(somma / voti.length);
```

```uscita
7.5
7
```

## Generare un numero casuale {#numero-casuale}
sintassi: Math.random() · new Random(seme).nextInt(limite)
cosa: `Math.random()` dà un `double` da 0 incluso a 1 escluso. Un `Random` con lo stesso seme produce sempre la stessa sequenza: utile nei test.
cerca: random casuale math.random seme seed sequenza ripetibile
concetto: numero.casuale
livello: base
uscita: varia
vedi: java.numero-casuale-intervallo

```java
import java.util.Random;

System.out.println(Math.random());
Random fisso = new Random(42);
System.out.println(fisso.nextInt(100));
```

## Generare un intero casuale in un intervallo {#numero-casuale-intervallo}
sintassi: ThreadLocalRandom.current().nextInt(minimo, massimoEscluso)
cosa: Restituisce un intero da `minimo` incluso a `massimo` escluso. Per un dado a sei facce: `nextInt(1, 7)`. È sicuro da usare con più thread.
cerca: random intero intervallo dado threadlocalrandom nextint tra a e b
concetto: numero.casuale-intervallo
livello: base
uscita: varia
vedi: java.numero-casuale

```java
import java.util.concurrent.ThreadLocalRandom;

int dado = ThreadLocalRandom.current().nextInt(1, 7);
System.out.println("Dado: " + dado);
```

## Verificare se un testo è un numero {#numero-valido}
sintassi: try { Integer.parseInt(testo) } catch (NumberFormatException e)
cosa: Non esiste un metodo che risponda sì o no: provi a convertire e catturi `NumberFormatException`. Mettilo in un metodo `eIntero` per riusarlo.
cerca: isnumeric numero valido parseint numberformatexception controllare testo numerico
concetto: numero.valido
livello: base
vedi: java.intero-sicuro

```java
public class Voce {
    static boolean eIntero(String testo) {
        try {
            Integer.parseInt(testo);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    public static void main(String[] args) {
        System.out.println(eIntero("42") + " " + eIntero("4x2") + " " + eIntero(""));
    }
}
```

```uscita
true false false
```

## Scrivere un numero in binario o in esadecimale {#numero-basi}
sintassi: Integer.toBinaryString(n) · Integer.toHexString(n) · Integer.parseInt(testo, base)
cosa: Converte un intero in un testo in base 2 o 16. Con `parseInt` e la base come secondo argomento fai il percorso inverso.
cerca: binario esadecimale base 2 16 tobinarystring tohexstring radix ottale conversione
livello: medio

```java
System.out.println(Integer.toBinaryString(10));
System.out.println(Integer.toHexString(255));
System.out.println(Integer.parseInt("ff", 16));
System.out.println(Integer.parseInt("1010", 2));
```

```uscita
1010
ff
255
10
```

## Accorgersi di un overflow tra interi {#numero-overflow}
sintassi: Math.addExact(a, b) · Math.multiplyExact(a, b)
cosa: Con gli operatori normali un `int` che supera il massimo riparte dal minimo, senza errori. I metodi `…Exact` lanciano invece `ArithmeticException`.
cerca: overflow addexact multiplyexact intero massimo riavvolge eccezione integer overflow
livello: medio

```java
int massimo = Integer.MAX_VALUE;
System.out.println(massimo + 1);
try {
    Math.addExact(massimo, 1);
} catch (ArithmeticException e) {
    System.out.println(e.getMessage());
}
```

```uscita
-2147483648
integer overflow
```

## Capire perché 0.1 + 0.2 non fa 0.3 {#numero-precisione}
sintassi: double · new BigDecimal("0.1")
cosa: I `double` sono binari e non rappresentano esattamente molti decimali. Per confrontarli usa una tolleranza; per i soldi usa `BigDecimal` creato da un testo.
cerca: precisione double float 0.1 0.2 errore arrotondamento epsilon decimali binari
livello: base
vedi: java.numero-bigdecimal

```java
import java.math.BigDecimal;

System.out.println(0.1 + 0.2);
System.out.println(Math.abs(0.1 + 0.2 - 0.3) < 1e-9);
System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2")));
```

```uscita
0.30000000000000004
true
0.3
```

## Calcolare importi con BigDecimal {#numero-bigdecimal}
sintassi: new BigDecimal("19.99").multiply(…).setScale(2, RoundingMode.HALF_UP)
cosa: `BigDecimal` calcola in modo esatto. Crealo da un testo, non da un `double`, e fissa i decimali con `setScale` e una modalità di arrotondamento. Sono oggetti immutabili: salva il risultato.
cerca: bigdecimal soldi denaro importo prezzo iva setscale roundingmode half_up precisione
livello: base
vedi: java.numero-precisione, java.ricetta-euro

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

var prezzo = new BigDecimal("19.99");
var conIva = prezzo.multiply(BigDecimal.valueOf(3)).multiply(new BigDecimal("1.22"));
System.out.println(conIva);
System.out.println(conIva.setScale(2, RoundingMode.HALF_UP));
```

```uscita
73.1634
73.16
```

## Dividere e confrontare BigDecimal {#numero-bigdecimal-dividi}
sintassi: a.divide(b, scala, RoundingMode) · a.compareTo(b)
cosa: `divide` senza scala lancia un’eccezione se il risultato non è esatto: indica sempre le cifre e l’arrotondamento. Per confrontare usa `compareTo`: `equals` considera diverse `2.0` e `2.00`.
cerca: bigdecimal divide compareto equals scala divisione non terminante confronto
livello: medio

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

var dieci = new BigDecimal("10");
System.out.println(dieci.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP));
var a = new BigDecimal("2.0");
var b = new BigDecimal("2.00");
System.out.println(a.equals(b) + " " + (a.compareTo(b) == 0));
```

```uscita
3.33
false true
```

## Formattare un numero secondo la lingua {#numero-formatta}
sintassi: NumberFormat.getInstance(Locale.ITALY).format(numero)
cosa: `NumberFormat` usa i separatori della lingua scelta: in italiano il punto per le migliaia e la virgola per i decimali. `getPercentInstance` scrive le percentuali.
cerca: numberformat locale migliaia separatore virgola punto percentuale formattare numero italiano
concetto: numero.formatta
livello: base
vedi: java.testo-format, java.numero-valuta

```java
import java.text.NumberFormat;
import java.util.Locale;

var it = Locale.ITALY;
System.out.println(NumberFormat.getInstance(it).format(1234567.891));
System.out.println(NumberFormat.getPercentInstance(it).format(0.25));
```

```uscita
1.234.567,891
25%
```

## Scrivere un importo in euro {#numero-valuta}
sintassi: NumberFormat.getCurrencyInstance(Locale.ITALY).format(importo)
cosa: Aggiunge il simbolo della valuta, i separatori italiani e due decimali. Tra il numero e il simbolo c’è uno spazio non separabile (`\u00A0`), non uno spazio normale.
cerca: valuta euro currency importo soldi formattare prezzo simbolo €
concetto: numero.formatta
livello: base
vedi: java.numero-bigdecimal

Per confrontare il testo o salvarlo in un file sostituisci lo spazio non separabile con uno normale, come nell’esempio.

```java
import java.text.NumberFormat;
import java.util.Locale;

var euro = NumberFormat.getCurrencyInstance(Locale.ITALY);
String importo = euro.format(1234.5);
System.out.println(importo.replace('\u00A0', ' '));
System.out.println(importo.indexOf('\u00A0') > 0);
```

```uscita
1.234,50 €
true
```

## Ottenere la data di oggi {#data-oggi}
sintassi: LocalDate.now()
cosa: Restituisce la data di oggi, senza ora, nel fuso del computer. Il testo di default è nel formato ISO `2027-05-03`.
cerca: oggi today localdate now data corrente giorno attuale
concetto: data.oggi
livello: base
uscita: varia
vedi: java.data-adesso

```java
import java.time.LocalDate;

LocalDate oggi = LocalDate.now();
System.out.println(oggi);
```

## Ottenere la data e l’ora attuali {#data-adesso}
sintassi: LocalDateTime.now()
cosa: Restituisce data e ora locali, senza fuso. Per un istante universale usa `Instant.now()`, per un orario con fuso `ZonedDateTime.now()`.
cerca: adesso now ora corrente localdatetime instant zoneddatetime orario attuale
concetto: data.adesso
livello: base
uscita: varia

```java
import java.time.LocalDateTime;

System.out.println(LocalDateTime.now());
```

## Creare una data {#data-crea}
sintassi: LocalDate.of(anno, mese, giorno)
cosa: Crea una data dai suoi pezzi. I mesi vanno da 1 a 12, non da 0. Una data impossibile, come il 31 aprile, lancia `DateTimeException`.
cerca: creare data of localdate anno mese giorno costruire localdatetime
concetto: data.crea
livello: base
vedi: java.data-formatta

```java
import java.time.LocalDate;
import java.time.LocalDateTime;

LocalDate giorno = LocalDate.of(2027, 5, 3);
LocalDateTime inizio = LocalDateTime.of(2027, 5, 3, 14, 30);
System.out.println(giorno);
System.out.println(inizio);
```

```uscita
2027-05-03
2027-05-03T14:30
```

## Leggere una data da un testo {#data-leggi}
sintassi: LocalDate.parse(testo, formato)
cosa: Senza formato accetta solo il formato ISO `2027-05-03`. Per `03/05/2027` serve un `DateTimeFormatter` con il modello `dd/MM/yyyy`. Un testo non valido lancia `DateTimeParseException`.
cerca: parse leggere data testo stringa datetimeformatter dd/MM/yyyy iso convertire
concetto: data.leggi
livello: base

```java
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

LocalDate iso = LocalDate.parse("2027-05-03");
var formato = DateTimeFormatter.ofPattern("dd/MM/yyyy");
LocalDate italiana = LocalDate.parse("03/05/2027", formato);
System.out.println(iso.equals(italiana));
```

```uscita
true
```

## Scrivere una data in un testo {#data-formatta}
sintassi: data.format(DateTimeFormatter.ofPattern(modello, Locale))
cosa: Il modello usa lettere: `dd` giorno, `MM` mese in numero, `MMMM` mese in lettere, `yyyy` anno, `EEEE` giorno della settimana, `HH:mm` ora e minuti. Passa `Locale.ITALY` per i nomi in italiano.
cerca: format formattare data testo datetimeformatter pattern dd/MM/yyyy mese giorno settimana italiano
concetto: data.formatta
livello: base

```java
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

LocalDate giorno = LocalDate.of(2027, 5, 3);
System.out.println(giorno.format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
System.out.println(giorno.format(DateTimeFormatter.ofPattern("EEEE d MMMM yyyy", Locale.ITALY)));
```

```uscita
03/05/2027
lunedì 3 maggio 2027
```

## Aggiungere giorni, mesi o anni a una data {#data-aggiungi}
sintassi: data.plusDays(n) · plusMonths(n) · plusYears(n) · minusDays(n)
cosa: Le date di `java.time` sono immutabili: ogni metodo restituisce una data nuova. A fine mese `plusMonths` si ferma all’ultimo giorno valido.
cerca: plusdays plusmonths aggiungere giorni mesi anni sommare sottrarre minusdays data futura
concetto: data.aggiungi
livello: base

```java
import java.time.LocalDate;

LocalDate giorno = LocalDate.of(2027, 5, 3);
System.out.println(giorno.plusDays(30));
System.out.println(giorno.plusMonths(1));
System.out.println(LocalDate.of(2027, 1, 31).plusMonths(1));
```

```uscita
2027-06-02
2027-06-03
2027-02-28
```

## Contare i giorni tra due date {#data-differenza}
sintassi: ChronoUnit.DAYS.between(inizio, fine) · Period.between(inizio, fine)
cosa: `ChronoUnit.DAYS.between` dà il totale dei giorni; `Period.between` scompone in anni, mesi e giorni. Se la seconda data è precedente il risultato è negativo.
cerca: differenza giorni tra date chronounit period between quanti giorni distanza intervallo
concetto: data.differenza
livello: base

```java
import java.time.LocalDate;
import java.time.Period;
import java.time.temporal.ChronoUnit;

var da = LocalDate.of(2027, 5, 3);
var a = LocalDate.of(2027, 7, 2);
System.out.println(ChronoUnit.DAYS.between(da, a));
Period periodo = Period.between(da, a);
System.out.println(periodo.getMonths() + " mese e " + periodo.getDays() + " giorni");
```

```uscita
60
1 mese e 29 giorni
```

## Confrontare due date {#data-confronta}
sintassi: a.isBefore(b) · a.isAfter(b) · a.isEqual(b)
cosa: Rispondono con un `boolean`. Per ordinare date usa `compareTo`, che le mette dalla più vecchia alla più recente.
cerca: confrontare date prima dopo isbefore isafter isequal compareto precedente successiva
concetto: data.confronta
livello: base

```java
import java.time.LocalDate;

var a = LocalDate.of(2027, 5, 3);
var b = LocalDate.of(2027, 6, 10);
System.out.println(a.isBefore(b));
System.out.println(a.isAfter(b));
System.out.println(a.isEqual(LocalDate.parse("2027-05-03")));
```

```uscita
true
false
true
```

## Sapere che giorno della settimana è {#data-giorno-settimana}
sintassi: data.getDayOfWeek()
cosa: Restituisce un valore dell’enum `DayOfWeek` (`MONDAY`, …). Con `getDisplayName` e `Locale.ITALY` ottieni il nome in italiano.
cerca: giorno settimana dayofweek lunedì domenica weekday nome giorno getdisplayname
concetto: data.giorno-settimana
livello: base

```java
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.Locale;

var giorno = LocalDate.of(2027, 5, 3);
System.out.println(giorno.getDayOfWeek());
System.out.println(giorno.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ITALY));
```

```uscita
MONDAY
lunedì
```

## Calcolare l’età da una data di nascita {#data-eta}
sintassi: Period.between(nascita, oggi).getYears()
cosa: `Period.between` tiene conto del compleanno, che sia già passato o no. Passa la data di riferimento come parametro: il metodo si prova meglio.
cerca: età anni compleanno nascita period calcolare età persona
concetto: data.eta
livello: base

Con `LocalDate.now()` al posto di `riferimento` ottieni l’età di oggi.

```java
import java.time.LocalDate;
import java.time.Period;

var nascita = LocalDate.of(1990, 5, 12);
var riferimento = LocalDate.of(2027, 5, 3);
System.out.println(Period.between(nascita, riferimento).getYears());
```

```uscita
36
```

## Sapere quanti giorni ha un mese {#data-giorni-mese}
sintassi: data.lengthOfMonth() · data.isLeapYear()
cosa: `lengthOfMonth` restituisce 28, 29, 30 o 31 secondo mese e anno bisestile. `withDayOfMonth(data.lengthOfMonth())` porta all’ultimo giorno del mese.
cerca: giorni nel mese lengthofmonth bisestile ultimo giorno del mese isleapyear febbraio
concetto: data.ultimo-giorno-mese
livello: base

```java
import java.time.LocalDate;

var febbraio = LocalDate.of(2028, 2, 10);
System.out.println(febbraio.lengthOfMonth());
System.out.println(febbraio.isLeapYear());
System.out.println(febbraio.withDayOfMonth(febbraio.lengthOfMonth()));
```

```uscita
29
true
2028-02-29
```

## Calcolare una durata in ore e minuti {#data-durata}
sintassi: Duration.ofMinutes(n) · Duration.between(inizio, fine)
cosa: `Duration` misura un intervallo di tempo in ore, minuti e secondi. I metodi `toHoursPart` e `toMinutesPart` danno le parti da usare in un orario.
cerca: duration durata ore minuti secondi intervallo tempo between toMinutesPart
livello: medio

```java
import java.time.Duration;
import java.time.LocalTime;

var durata = Duration.ofMinutes(135);
System.out.println(durata.toHours() + " ore e " + durata.toMinutesPart() + " minuti");
var fine = LocalTime.of(10, 0).plus(durata);
System.out.println(fine);
```

```uscita
2 ore e 15 minuti
12:15
```

## Ottenere un timestamp Unix {#data-timestamp}
sintassi: Instant.now().getEpochSecond() · Instant.ofEpochSecond(n)
cosa: `Instant` è un punto sulla linea del tempo in UTC. `getEpochSecond` conta i secondi dal 1970, `toEpochMilli` i millisecondi. `ofEpochSecond` fa il percorso inverso.
cerca: timestamp unix epoch instant secondi millisecondi 1970 utc epochmilli
concetto: data.timestamp
livello: medio

```java
import java.time.Instant;

Instant zero = Instant.ofEpochSecond(0);
System.out.println(zero);
System.out.println(Instant.parse("2027-05-03T10:00:00Z").getEpochSecond());
```

```uscita
1970-01-01T00:00:00Z
1809338400
```

## Mostrare un orario in un altro fuso {#data-fuso-orario}
sintassi: zdt.withZoneSameInstant(ZoneId.of("America/New_York"))
cosa: `ZonedDateTime` unisce data, ora e fuso. `withZoneSameInstant` mostra lo stesso istante con l’orario di un’altra zona, tenendo conto dell’ora legale.
cerca: fuso orario timezone zoneddatetime zoneid europe/rome conversione ora legale
concetto: data.fuso-orario
livello: avanzato

```java
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

var roma = ZonedDateTime.of(2027, 5, 3, 12, 0, 0, 0, ZoneId.of("Europe/Rome"));
var newYork = roma.withZoneSameInstant(ZoneId.of("America/New_York"));
System.out.println(newYork.format(DateTimeFormatter.ofPattern("HH:mm")));
```

```uscita
06:00
```

## Misurare il tempo di esecuzione {#data-misura-tempo}
sintassi: System.nanoTime()
cosa: `System.nanoTime()` è un orologio per misurare intervalli: non indica l’ora del giorno. Sottrai l’inizio dalla fine e dividi per un milione per i millisecondi.
cerca: misurare tempo esecuzione nanotime durata benchmark cronometro currenttimemillis performance
concetto: data.misura-tempo
livello: base
uscita: varia

```java
long inizio = System.nanoTime();
long somma = 0;
for (int i = 0; i < 1_000_000; i++) {
    somma += i;
}
long millisecondi = (System.nanoTime() - inizio) / 1_000_000;
System.out.println(somma + " in " + millisecondi + " ms");
```
