---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in Java, ognuna completa e da copiare.
---

## Ordinare i contatti per cognome {#ordina-contatti}
tipo: ricetta
cosa: Ordina una lista di record per cognome e, a parità, per nome, con `Comparator.comparing` e le regole di ordinamento dell’italiano.
cerca: sort ordinare comparator comparing thencomparing cognome rubrica collator record lista
concetto: lista.ordina-per
livello: base
vedi: java.lista-ordina-per

### 1. Descrivere il contatto con un record
cosa: Un `record` è sufficiente per i dati: nome e cognome.

```java
record Contatto(String nome, String cognome) {}
```

### 2. Costruire il comparatore
cosa: `Collator` confronta secondo la lingua (le lettere accentate non finiscono in fondo). `thenComparing` aggiunge il criterio per i pari.

```java
Collator it = Collator.getInstance(Locale.ITALY);
var ordine = Comparator.comparing(Contatto::cognome, it)
        .thenComparing(Contatto::nome, it);
```

### 3. Ordinare la lista
cosa: `sort` lavora sul posto, quindi la lista deve essere modificabile (`ArrayList`, non `List.of`).

```java
contatti.sort(ordine);
```

### Completo

```java
import java.text.Collator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

public class Voce {
    record Contatto(String nome, String cognome) {}

    public static void main(String[] args) {
        var contatti = new ArrayList<>(List.of(
                new Contatto("Marco", "Conti"),
                new Contatto("Anna", "Bianchi"),
                new Contatto("Giulia", "Amato"),
                new Contatto("Luca", "Bianchi")));

        Collator it = Collator.getInstance(Locale.ITALY);
        var ordine = Comparator.comparing(Contatto::cognome, it)
                .thenComparing(Contatto::nome, it);
        contatti.sort(ordine);

        for (Contatto c : contatti) {
            System.out.println(c.cognome() + " " + c.nome());
        }
    }
}
```

```uscita
Amato Giulia
Bianchi Anna
Bianchi Luca
Conti Marco
```

## Contare le parole di un testo {#conta-parole}
tipo: ricetta
cosa: Divide un testo in parole, ignora maiuscole e punteggiatura e conta quante volte compare ciascuna con una `TreeMap` e `merge`.
cerca: conta parole frequenza word count map merge split regex occorrenze testo
concetto: mappa.conta
livello: base
vedi: java.mappa-conta

### 1. Dividere in parole
cosa: L’espressione `[^\p{L}]+` separa su tutto ciò che non è una lettera, accentate comprese. Un testo che inizia con la punteggiatura produce una parola vuota in testa: la saltiamo.

```java
String[] parole = testo.toLowerCase(Locale.ROOT).split("[^\\p{L}]+");
```

### 2. Contare con merge
cosa: `merge` inserisce 1 alla prima occorrenza e poi somma. La `TreeMap` tiene le parole in ordine alfabetico.

```java
conteggio.merge(parola, 1, Integer::sum);
```

### Completo

```java
import java.util.Locale;
import java.util.TreeMap;

public class Voce {
    public static void main(String[] args) {
        String testo = "Il gatto e il cane, il gatto dorme. E il cane corre!";
        var conteggio = new TreeMap<String, Integer>();

        for (String parola : testo.toLowerCase(Locale.ROOT).split("[^\\p{L}]+")) {
            if (!parola.isEmpty()) {
                conteggio.merge(parola, 1, Integer::sum);
            }
        }

        conteggio.forEach((parola, volte) -> System.out.println(parola + ": " + volte));
    }
}
```

```uscita
cane: 2
corre: 1
dorme: 1
e: 2
gatto: 2
il: 4
```

## Togliere i doppioni mantenendo l’ordine {#togli-doppioni}
tipo: ricetta
cosa: Elimina i valori ripetuti da una lista di email, anche se scritti con maiuscole diverse, e conserva l’ordine di arrivo.
cerca: doppioni duplicati unici linkedhashset distinct email pulire lista set ordine
concetto: lista.unici
livello: base
vedi: java.lista-unici

### 1. Normalizzare prima di confrontare
cosa: `Anna@example.com` e `anna@example.com` sono la stessa persona: porta tutto in minuscolo prima di inserire.

```java
String pulita = email.strip().toLowerCase(Locale.ROOT);
```

### 2. Usare un LinkedHashSet
cosa: Un insieme scarta i valori già presenti; `LinkedHashSet` mantiene l’ordine con cui li aggiungi. `add` restituisce `false` per i doppioni.

```java
var visti = new LinkedHashSet<String>();
visti.add(pulita);
```

### Completo

```java
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;

public class Voce {
    public static void main(String[] args) {
        var email = List.of("anna@example.com", "marco@example.com",
                "Anna@example.com", "luca@example.com", " marco@example.com ");

        var visti = new LinkedHashSet<String>();
        int scartate = 0;
        for (String e : email) {
            if (!visti.add(e.strip().toLowerCase(Locale.ROOT))) {
                scartate++;
            }
        }

        var senzaDoppioni = new ArrayList<>(visti);
        System.out.println(senzaDoppioni);
        System.out.println("Scartate: " + scartate);
    }
}
```

```uscita
[anna@example.com, marco@example.com, luca@example.com]
Scartate: 2
```

## Leggere un intero in sicurezza {#intero-sicuro}
tipo: ricetta
cosa: Converte un testo in `int` senza che il programma si fermi se l’utente scrive altro: restituisce un `OptionalInt` vuoto quando il testo non è valido.
cerca: parseint numberformatexception leggere numero input utente validare intero optionalint try catch
concetto: variabile.testo-in-numero
livello: base
vedi: java.testo-in-numero

### 1. Provare a convertire
cosa: `strip` toglie gli spazi, che `parseInt` non accetta. Un testo non valido o troppo grande lancia `NumberFormatException`.

```java
int valore = Integer.parseInt(testo.strip());
```

### 2. Restituire un risultato vuoto invece dell’errore
cosa: `OptionalInt.empty()` dice «niente» senza `null` e senza eccezioni per chi chiama.

```java
static OptionalInt leggiIntero(String testo) {
    try {
        return OptionalInt.of(Integer.parseInt(testo.strip()));
    } catch (NumberFormatException e) {
        return OptionalInt.empty();
    }
}
```

### Completo

```java
import java.util.OptionalInt;

public class Voce {
    static OptionalInt leggiIntero(String testo) {
        try {
            return OptionalInt.of(Integer.parseInt(testo.strip()));
        } catch (NumberFormatException e) {
            return OptionalInt.empty();
        }
    }

    public static void main(String[] args) {
        String[] prove = {"42", " 7 ", "abc", "", "99999999999"};
        for (String prova : prove) {
            OptionalInt numero = leggiIntero(prova);
            String esito = numero.isPresent() ? String.valueOf(numero.getAsInt()) : "non valido";
            System.out.println("[" + prova + "] -> " + esito);
        }
    }
}
```

```uscita
[42] -> 42
[ 7 ] -> 7
[abc] -> non valido
[] -> non valido
[99999999999] -> non valido
```

## Formattare un importo in euro {#ricetta-euro}
tipo: ricetta
cosa: Somma i prezzi con `BigDecimal`, aggiunge l’IVA arrotondando ai centesimi e scrive il totale come lo scrive un italiano: punto per le migliaia, virgola per i decimali, simbolo dell’euro.
cerca: euro valuta bigdecimal iva numberformat currency soldi totale formattare importo italiano
concetto: numero.formatta
livello: medio
vedi: java.numero-bigdecimal, java.numero-valuta

### 1. Sommare con BigDecimal
cosa: Crea ogni importo da un testo, mai da un `double`, e somma con `add`: i `BigDecimal` sono immutabili, salva il risultato.

```java
BigDecimal totale = BigDecimal.ZERO;
for (BigDecimal prezzo : prezzi) {
    totale = totale.add(prezzo);
}
```

### 2. Aggiungere l’IVA e arrotondare
cosa: `setScale(2, RoundingMode.HALF_UP)` porta il risultato a due decimali, arrotondando a metà per eccesso.

```java
BigDecimal conIva = totale.multiply(new BigDecimal("1.22"))
        .setScale(2, RoundingMode.HALF_UP);
```

### 3. Scrivere il risultato
cosa: `NumberFormat.getCurrencyInstance(Locale.ITALY)` aggiunge simbolo e separatori. Tra numero e simbolo c’è uno spazio non separabile: qui lo sostituiamo con uno normale.

```java
String testo = euro.format(conIva).replace('\u00A0', ' ');
```

### Completo

```java
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

public class Voce {
    public static void main(String[] args) {
        var prezzi = List.of(new BigDecimal("19.99"), new BigDecimal("5.50"),
                new BigDecimal("1200.00"));

        BigDecimal totale = BigDecimal.ZERO;
        for (BigDecimal prezzo : prezzi) {
            totale = totale.add(prezzo);
        }
        BigDecimal conIva = totale.multiply(new BigDecimal("1.22"))
                .setScale(2, RoundingMode.HALF_UP);

        NumberFormat euro = NumberFormat.getCurrencyInstance(Locale.ITALY);
        System.out.println("Totale: " + euro.format(totale).replace('\u00A0', ' '));
        System.out.println("Con IVA: " + euro.format(conIva).replace('\u00A0', ' '));
    }
}
```

```uscita
Totale: 1.225,49 €
Con IVA: 1.495,10 €
```

## Dividere e unire un testo {#dividi-unisci}
tipo: ricetta
cosa: Spezza una riga di campi separati da virgola, tenendo anche i campi vuoti, e la riunisce con un altro separatore.
cerca: split join csv campi virgola punto-e-virgola separatore riga dividere unire
concetto: testo.dividi
livello: base
vedi: java.testo-split, java.testo-join

### 1. Dividere tenendo i campi vuoti
cosa: Con il limite `-1` `split` non scarta i campi vuoti finali, e la riga mantiene sempre lo stesso numero di colonne.

```java
String[] campi = riga.split(",", -1);
```

### 2. Rimettere insieme con un altro separatore
cosa: `String.join` accetta un array o una lista e non lascia il separatore in fondo.

```java
String unita = String.join(";", campi);
```

### Completo

```java
import java.util.Arrays;

public class Voce {
    public static void main(String[] args) {
        String riga = "Anna,Bianchi,anna@example.com,Roma,";

        String[] campi = riga.split(",", -1);
        System.out.println(campi.length + " campi");
        System.out.println(Arrays.toString(campi));

        String unita = String.join(";", campi);
        System.out.println(unita);
        System.out.println(campi[0] + " " + campi[1] + " (" + campi[3] + ")");
    }
}
```

```uscita
5 campi
[Anna, Bianchi, anna@example.com, Roma, ]
Anna;Bianchi;anna@example.com;Roma;
Anna Bianchi (Roma)
```

## Raggruppare i contatti per città {#raggruppa-citta}
tipo: ricetta
cosa: Costruisce una mappa città → nomi con `computeIfAbsent`, mettendo sotto una voce a parte chi non ha la città.
cerca: raggruppare group by mappa liste computeifabsent citta categoria treemap contatti
concetto: lista.raggruppa
livello: medio
vedi: java.mappa-compute-if-absent

### 1. Scegliere la chiave
cosa: Chi ha `null` come città va sotto un’etichetta, altrimenti la mappa avrebbe una chiave `null`.

```java
String chiave = c.citta() == null ? "Nessuna città" : c.citta();
```

### 2. Creare la lista al primo incontro
cosa: `computeIfAbsent` crea la lista vuota se la chiave manca e restituisce sempre la lista, così aggiungi nella stessa riga.

```java
gruppi.computeIfAbsent(chiave, k -> new ArrayList<>()).add(c.nome());
```

### Completo

```java
import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;

public class Voce {
    record Contatto(String nome, String citta) {}

    public static void main(String[] args) {
        var contatti = List.of(
                new Contatto("Anna", "Roma"), new Contatto("Marco", "Milano"),
                new Contatto("Giulia", "Torino"), new Contatto("Luca", "Milano"),
                new Contatto("Sara", null), new Contatto("Davide", "Roma"));

        var gruppi = new TreeMap<String, List<String>>();
        for (Contatto c : contatti) {
            String chiave = c.citta() == null ? "Nessuna città" : c.citta();
            gruppi.computeIfAbsent(chiave, k -> new ArrayList<>()).add(c.nome());
        }

        gruppi.forEach((citta, nomi) -> System.out.println(citta + ": " + String.join(", ", nomi)));
    }
}
```

```uscita
Milano: Marco, Luca
Nessuna città: Sara
Roma: Anna, Davide
Torino: Giulia
```

## Calcolare l’età da una data di nascita {#eta-da-nascita}
tipo: ricetta
cosa: Calcola gli anni compiuti con `Period.between`, tenendo conto del compleanno. La data di riferimento è un parametro, così il metodo si prova senza dipendere dall’orologio.
cerca: età anni compleanno nascita period localdate calcolare età persona java.time
concetto: data.eta
livello: base
vedi: java.data-eta

### 1. Scrivere il metodo
cosa: `Period.between(nascita, riferimento).getYears()` conta solo gli anni interi trascorsi.

```java
static int eta(LocalDate nascita, LocalDate riferimento) {
    return Period.between(nascita, riferimento).getYears();
}
```

### 2. Usare la data di oggi
cosa: Nel programma vero passa `LocalDate.now()` come secondo argomento.

```java
int anni = eta(nascita, LocalDate.now());
```

### Completo

```java
import java.time.LocalDate;
import java.time.Period;

public class Voce {
    static int eta(LocalDate nascita, LocalDate riferimento) {
        return Period.between(nascita, riferimento).getYears();
    }

    public static void main(String[] args) {
        LocalDate riferimento = LocalDate.of(2027, 5, 3);
        System.out.println("Anna: " + eta(LocalDate.of(1990, 5, 12), riferimento));
        System.out.println("Giulia: " + eta(LocalDate.of(1998, 2, 21), riferimento));
        System.out.println("Paolo: " + eta(LocalDate.of(1965, 12, 1), riferimento));
    }
}
```

```uscita
Anna: 36
Giulia: 29
Paolo: 61
```

## Leggere un file di testo riga per riga {#leggi-file-righe}
tipo: ricetta
cosa: Scrive un file temporaneo, lo rilegge con `Files.readAllLines`, salta le righe vuote e numera le altre. Alla fine cancella il file.
cerca: leggere file righe files.readalllines path testo txt riga per riga temporaneo nio
concetto: file.leggi-righe
livello: base

### 1. Indicare il file
cosa: `Path` descrive il percorso. Qui creiamo un file temporaneo per avere un esempio che funziona ovunque.

```java
Path file = Files.createTempFile("rubrica", ".txt");
```

### 2. Leggere tutte le righe
cosa: `readAllLines` restituisce una `List<String>` leggendo in UTF-8. Per file molto grandi usa `Files.lines` o `BufferedReader`. Se il file manca lancia `IOException`.

```java
List<String> righe = Files.readAllLines(file);
```

### Completo

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

public class Voce {
    public static void main(String[] args) throws Exception {
        Path file = Files.createTempFile("rubrica", ".txt");
        Files.writeString(file, "Anna Bianchi\nMarco Conti\n\nGiulia Amato\n");

        List<String> righe = Files.readAllLines(file);
        int numero = 0;
        for (String riga : righe) {
            if (riga.isBlank()) {
                continue;
            }
            numero++;
            System.out.println(numero + ". " + riga);
        }

        Files.delete(file);
    }
}
```

```uscita
1. Anna Bianchi
2. Marco Conti
3. Giulia Amato
```

## Trovare minimo, massimo e media di un array {#min-max-media}
tipo: ricetta
cosa: Percorre un array di durate una sola volta per trovare minimo e massimo, poi calcola la media e la scrive con due decimali all’italiana.
cerca: minimo massimo media array statistiche durate somma ciclo format decimali
concetto: numero.media
livello: base

### 1. Partire dal primo elemento
cosa: Inizializza minimo e massimo con il primo elemento, non con zero: con numeri tutti positivi lo zero darebbe un minimo sbagliato.

```java
int minimo = durate[0];
int massimo = durate[0];
```

### 2. Aggiornare in un solo giro
cosa: `Math.min` e `Math.max` aggiornano gli estremi, mentre `somma` accumula il totale (un `long` evita l’overflow).

```java
for (int d : durate) {
    minimo = Math.min(minimo, d);
    massimo = Math.max(massimo, d);
    somma += d;
}
```

### Completo

```java
import java.util.Locale;

public class Voce {
    public static void main(String[] args) {
        int[] durate = {12, 4, 7, 25, 3, 18, 9};

        int minimo = durate[0];
        int massimo = durate[0];
        long somma = 0;
        for (int d : durate) {
            minimo = Math.min(minimo, d);
            massimo = Math.max(massimo, d);
            somma += d;
        }
        double media = (double) somma / durate.length;

        System.out.println("Minimo: " + minimo);
        System.out.println("Massimo: " + massimo);
        System.out.println(String.format(Locale.ITALY, "Media: %.2f", media));
    }
}
```

```uscita
Minimo: 3
Massimo: 25
Media: 11,14
```

## Verificare se un testo è palindromo {#palindromo}
tipo: ricetta
cosa: Toglie spazi, punteggiatura e maiuscole e confronta il testo con il suo rovescio, ottenuto con `StringBuilder.reverse`.
cerca: palindromo invertire testo stringa reverse stringbuilder simmetrico frase
concetto: testo.inverti
livello: base
vedi: java.testo-inverti

### 1. Tenere solo le lettere
cosa: `replaceAll("[^\\p{L}]", "")` elimina tutto ciò che non è una lettera; poi porta in minuscolo.

```java
String pulito = testo.replaceAll("[^\\p{L}]", "").toLowerCase(Locale.ROOT);
```

### 2. Confrontare con il rovescio
cosa: `equals` confronta il contenuto; non usare `==`.

```java
String rovescio = new StringBuilder(pulito).reverse().toString();
return pulito.equals(rovescio);
```

### Completo

```java
import java.util.Locale;

public class Voce {
    static boolean palindromo(String testo) {
        String pulito = testo.replaceAll("[^\\p{L}]", "").toLowerCase(Locale.ROOT);
        String rovescio = new StringBuilder(pulito).reverse().toString();
        return pulito.equals(rovescio);
    }

    public static void main(String[] args) {
        System.out.println(palindromo("Anna"));
        System.out.println(palindromo("I topi non avevano nipoti"));
        System.out.println(palindromo("Marco"));
    }
}
```

```uscita
true
true
false
```

## Cercare un contatto per nome {#cerca-contatto}
tipo: ricetta
cosa: Scorre una lista di record e restituisce il primo contatto con quel nome, senza distinguere maiuscole e minuscole, dentro un `Optional` che può essere vuoto.
cerca: cercare trovare contatto nome lista ciclo optional equalsignorecase primo elemento ricerca lineare
concetto: lista.trova
livello: base

### 1. Cercare con un ciclo
cosa: Appena trovi la corrispondenza restituisci subito: il ciclo si ferma.

```java
for (Contatto c : contatti) {
    if (c.nome().equalsIgnoreCase(nome)) {
        return Optional.of(c);
    }
}
```

### 2. Gestire il caso «non trovato»
cosa: Se il ciclo finisce senza risultato restituisci `Optional.empty()`; chi chiama sceglie cosa fare con `orElse` o `ifPresentOrElse`.

```java
return Optional.empty();
```

### Completo

```java
import java.util.List;
import java.util.Optional;

public class Voce {
    record Contatto(String nome, String cognome, String telefono) {}

    static Optional<Contatto> cerca(List<Contatto> contatti, String nome) {
        for (Contatto c : contatti) {
            if (c.nome().equalsIgnoreCase(nome)) {
                return Optional.of(c);
            }
        }
        return Optional.empty();
    }

    public static void main(String[] args) {
        var contatti = List.of(
                new Contatto("Anna", "Bianchi", "333 000 0101"),
                new Contatto("Giulia", "Amato", "333 000 0103"));

        cerca(contatti, "giulia").ifPresentOrElse(
                c -> System.out.println(c.nome() + " " + c.cognome() + ": " + c.telefono()),
                () -> System.out.println("Non trovato"));
        cerca(contatti, "Sara").ifPresentOrElse(
                c -> System.out.println(c.nome()),
                () -> System.out.println("Sara: non trovato"));
    }
}
```

```uscita
Giulia Amato: 333 000 0103
Sara: non trovato
```

## Trasformare un titolo in slug {#slug-titolo}
tipo: ricetta
cosa: Trasforma un titolo in un testo adatto a un indirizzo web: senza accenti, in minuscolo, con i trattini al posto di spazi e punteggiatura.
cerca: slug url titolo permalink normalizer accenti trattini minuscolo indirizzo seo
concetto: testo.slug
livello: medio
vedi: java.testo-senza-accenti

### 1. Togliere gli accenti
cosa: `Normalizer` scompone le lettere accentate; poi `\p{M}` elimina gli accenti.

```java
String base = Normalizer.normalize(titolo, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
```

### 2. Sostituire tutto ciò che non è lettera o cifra
cosa: Ogni gruppo di caratteri diversi da `a-z` e `0-9` diventa un solo trattino; poi si tolgono quelli ai bordi.

```java
String slug = base.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-");
slug = slug.replaceAll("^-+|-+$", "");
```

### Completo

```java
import java.text.Normalizer;
import java.util.Locale;

public class Voce {
    static String slug(String titolo) {
        String base = Normalizer.normalize(titolo, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        String slug = base.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-");
        return slug.replaceAll("^-+|-+$", "");
    }

    public static void main(String[] args) {
        System.out.println(slug("Perché Java è così diffuso?"));
        System.out.println(slug("  Guida rapida: liste & mappe!  "));
    }
}
```

```uscita
perche-java-e-cosi-diffuso
guida-rapida-liste-mappe
```

## Stampare una tabella allineata {#tabella-rubrica}
tipo: ricetta
cosa: Stampa la rubrica in colonne con la stessa larghezza usando `printf`, con un’intestazione e una riga di trattini.
cerca: tabella colonne allineare printf larghezza intestazione rubrica formato console stampa
livello: base
vedi: java.testo-riempi

### 1. Definire il formato della riga
cosa: `%-8s` allinea a sinistra in 8 caratteri; `%n` va a capo. Usa lo stesso formato per intestazione e righe.

```java
String formato = "%-8s %-8s %-13s%n";
```

### 2. Stampare intestazione, linea e righe
cosa: `"-".repeat(31)` disegna la linea. Poi un ciclo passa a `printf` i campi di ogni contatto.

```java
System.out.printf(formato, "Nome", "Cognome", "Telefono");
System.out.println("-".repeat(31));
```

### Completo

```java
public class Voce {
    record Contatto(String nome, String cognome, String telefono) {}

    public static void main(String[] args) {
        var contatti = java.util.List.of(
                new Contatto("Anna", "Bianchi", "333 000 0101"),
                new Contatto("Marco", "Conti", "333 000 0102"),
                new Contatto("Giulia", "Amato", "333 000 0103"));

        String formato = "%-8s %-8s %-13s%n";
        System.out.printf(formato, "Nome", "Cognome", "Telefono");
        System.out.println("-".repeat(31));
        for (Contatto c : contatti) {
            System.out.printf(formato, c.nome(), c.cognome(), c.telefono());
        }
    }
}
```

```uscita
Nome     Cognome  Telefono
-------------------------------
Anna     Bianchi  333 000 0101
Marco    Conti    333 000 0102
Giulia   Amato    333 000 0103
```

## Trovare i numeri primi con il crivello {#crivello-primi}
tipo: ricetta
cosa: Il crivello di Eratostene segna i multipli di ogni numero primo trovato: i numeri che restano non segnati sono primi.
cerca: primi crivello eratostene sieve numeri primi algoritmo boolean array
livello: medio

### 1. Segnare tutti come possibili primi
cosa: Un array di `boolean` lungo `limite + 1`: ogni posizione vale `true` finché non scopriamo che il numero ha un divisore. Lo `0` e l’`1` non sono primi.

```java
boolean[] primo = new boolean[limite + 1];
Arrays.fill(primo, true);
primo[0] = false;
primo[1] = false;
```

### 2. Cancellare i multipli
cosa: Per ogni `n` ancora primo, parti da `n * n` e cancella un multiplo ogni `n`. Ci si ferma quando `n * n` supera il limite.

```java
for (int n = 2; n * n <= limite; n++) {
    if (primo[n]) {
        for (int m = n * n; m <= limite; m += n) primo[m] = false;
    }
}
```

### Completo

```java
import java.util.ArrayList;
import java.util.Arrays;

public class Voce {
    public static void main(String[] args) {
        int limite = 50;
        boolean[] primo = new boolean[limite + 1];
        Arrays.fill(primo, true);
        primo[0] = false;
        primo[1] = false;

        for (int n = 2; n * n <= limite; n++) {
            if (primo[n]) {
                for (int m = n * n; m <= limite; m += n) {
                    primo[m] = false;
                }
            }
        }

        var primi = new ArrayList<Integer>();
        for (int n = 2; n <= limite; n++) {
            if (primo[n]) {
                primi.add(n);
            }
        }
        System.out.println(primi);
    }
}
```

```uscita
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
```

## Scrivere la data e l’ora di oggi in italiano {#data-di-oggi}
tipo: ricetta
cosa: Legge la data e l’ora del computer e le scrive con il giorno della settimana e il mese in lettere, usando un `DateTimeFormatter` con `Locale.ITALY`.
cerca: data ora oggi adesso italiano formatter localdatetime now giorno settimana mese lettere
uscita: varia
livello: base
vedi: java.data-formatta

### 1. Leggere l’ora attuale
cosa: `LocalDateTime.now()` usa il fuso orario del computer.

```java
LocalDateTime adesso = LocalDateTime.now();
```

### 2. Formattare con la lingua
cosa: `EEEE` è il giorno della settimana, `MMMM` il mese in lettere. Senza `Locale.ITALY` i nomi dipendono dal computer.

```java
var formato = DateTimeFormatter.ofPattern("EEEE d MMMM yyyy, HH:mm", Locale.ITALY);
```

### Completo

```java
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

public class Voce {
    public static void main(String[] args) {
        LocalDateTime adesso = LocalDateTime.now();
        var formato = DateTimeFormatter.ofPattern("EEEE d MMMM yyyy, HH:mm", Locale.ITALY);
        System.out.println("Oggi è " + adesso.format(formato));
    }
}
```
