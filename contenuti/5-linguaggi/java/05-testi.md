---
argomento: testi
titolo: Testi (stringhe)
intro: String, StringBuilder, ricerca, divisione, formattazione e text block.
---

## Ricordare che String è immutabile {#testo-immutabile}
sintassi: String nuovo = testo.metodo()
cosa: Un oggetto `String` non cambia mai: ogni metodo come `toUpperCase` o `replace` restituisce un nuovo testo e lascia intatto l’originale. Salva il risultato in una variabile.
cerca: immutabile string non cambia nuovo oggetto risultato dimenticare assegnare
livello: base
vedi: java.testo-stringbuilder

Chiamare `nome.toUpperCase()` senza usare il risultato non fa niente.

```java
String nome = "anna";
String maiuscolo = nome.toUpperCase();
System.out.println(nome);
System.out.println(maiuscolo);
```

```uscita
anna
ANNA
```

## Unire due testi {#testo-concatena}
sintassi: a + b · a.concat(b)
cosa: Con `+` unisci testi, numeri e oggetti; `concat` accetta solo un altro testo. L’operazione procede da sinistra: dopo il primo testo, i numeri diventano testo.
cerca: concatenare unire stringhe più plus concat appendere testo numero
concetto: testo.concatena
livello: base
vedi: java.testo-stringbuilder, java.testo-format

```java
String nome = "Anna";
String cognome = "Bianchi";
System.out.println(nome + " " + cognome);
System.out.println(nome.concat(" ").concat(cognome));
System.out.println("Totale: " + 3 + 4);
System.out.println("Totale: " + (3 + 4));
```

```uscita
Anna Bianchi
Anna Bianchi
Totale: 34
Totale: 7
```

## Costruire un testo con StringBuilder {#testo-stringbuilder}
sintassi: new StringBuilder().append(valore)
cosa: Un `StringBuilder` è un testo modificabile: aggiungi pezzi con `append` senza creare un oggetto nuovo a ogni passo. Conviene dentro i cicli. Alla fine `toString()` dà la `String`.
cerca: stringbuilder append insert setlength costruire testo ciclo prestazioni stringbuffer
livello: base
vedi: java.testo-concatena

```java
var sb = new StringBuilder();
for (int i = 1; i <= 3; i++) {
    sb.append(i).append(", ");
}
sb.setLength(sb.length() - 2);
sb.insert(0, "[").append("]");
System.out.println(sb);
```

```uscita
[1, 2, 3]
```

## Contare i caratteri di un testo {#testo-lunghezza}
sintassi: testo.length()
cosa: Restituisce il numero di unità `char` del testo. Per i caratteri fuori dal piano base di Unicode (come le faccine) le unità sono due: `codePointCount` conta i caratteri veri.
cerca: lunghezza length size numero caratteri contare codepoint emoji
concetto: testo.lunghezza
livello: base

`length()` è un metodo: porta le parentesi, a differenza di `array.length`.

```java
System.out.println("Giulia".length());
String faccina = "\uD83D\uDE00";
System.out.println(faccina.length() + " " + faccina.codePointCount(0, faccina.length()));
```

```uscita
6
2 1
```

## Leggere un carattere per posizione {#testo-charat}
sintassi: testo.charAt(posizione)
cosa: Restituisce il `char` alla posizione indicata, a partire da 0. Con una posizione fuori dal testo lancia `StringIndexOutOfBoundsException`.
cerca: charat carattere indice posizione primo ultimo lettera accesso StringIndexOutOfBoundsException
concetto: testo.carattere
livello: base

L’ultimo carattere sta a `length() - 1`.

```java
String testo = "Anna";
System.out.println(testo.charAt(0));
System.out.println(testo.charAt(testo.length() - 1));
```

```uscita
A
a
```

## Estrarre una parte di un testo {#testo-substring}
sintassi: testo.substring(inizio, fine)
cosa: Restituisce i caratteri da `inizio` incluso a `fine` escluso. Con un solo argomento arriva fino in fondo.
cerca: substring sottostringa estrarre tagliare fetta parte testo slice
concetto: testo.sottostringa
livello: base

```java
String nome = "Anna Bianchi";
System.out.println(nome.substring(0, 4));
System.out.println(nome.substring(5));
```

```uscita
Anna
Bianchi
```

## Trovare la posizione di un testo {#testo-indexof}
sintassi: testo.indexOf(cercato, da) · testo.lastIndexOf(cercato)
cosa: Restituisce la posizione della prima occorrenza, o `-1` se non c’è. `lastIndexOf` parte dalla fine; con il secondo argomento cerchi a partire da una posizione.
cerca: indexof lastindexof posizione trovare cercare occorrenza meno uno
concetto: testo.posizione
livello: base

```java
String testo = "banana";
System.out.println(testo.indexOf("an"));
System.out.println(testo.indexOf("an", 2));
System.out.println(testo.lastIndexOf("an"));
System.out.println(testo.indexOf("x"));
```

```uscita
1
3
3
-1
```

## Verificare se un testo ne contiene un altro {#testo-contains}
sintassi: testo.contains(cercato)
cosa: Restituisce `true` se il testo contiene la sequenza cercata. La ricerca distingue maiuscole e minuscole.
cerca: contains contiene include cercare sottostringa presente boolean
concetto: testo.contiene
livello: base

```java
String email = "anna@example.com";
System.out.println(email.contains("@"));
System.out.println(email.contains("EXAMPLE"));
```

```uscita
true
false
```

## Verificare come inizia un testo {#testo-startswith}
sintassi: testo.startsWith(prefisso)
cosa: Restituisce `true` se il testo comincia con il prefisso. Con un secondo argomento controlli da una posizione data.
cerca: startswith inizia con prefisso comincia
concetto: testo.inizia-con
livello: base

```java
String telefono = "333 000 0101";
System.out.println(telefono.startsWith("333"));
System.out.println(telefono.startsWith("000", 4));
```

```uscita
true
true
```

## Verificare come finisce un testo {#testo-endswith}
sintassi: testo.endsWith(suffisso)
cosa: Restituisce `true` se il testo termina con il suffisso. Utile per controllare un’estensione o un dominio.
cerca: endswith finisce con suffisso estensione termina dominio
concetto: testo.finisce-con
livello: base

```java
String file = "rubrica.csv";
System.out.println(file.endsWith(".csv"));
System.out.println(file.endsWith(".json"));
```

```uscita
true
false
```

## Sostituire una parte di un testo {#testo-replace}
sintassi: testo.replace(vecchio, nuovo)
cosa: Sostituisce tutte le occorrenze, non solo la prima. Per cercare con un’espressione regolare usa `replaceAll`; `replaceFirst` cambia solo la prima corrispondenza.
cerca: replace replaceall replacefirst sostituire cambiare tutte occorrenze regex
concetto: testo.sostituisci
livello: base

```java
String telefono = "333 000 0101";
System.out.println(telefono.replace(" ", "-"));
System.out.println(telefono.replaceAll("[0-9]", "#"));
System.out.println(telefono.replaceFirst("0", "9"));
```

```uscita
333-000-0101
### ### ####
333 900 0101
```

## Dividere un testo in parti {#testo-split}
sintassi: testo.split(separatore, limite)
cosa: Restituisce un array di testi. Il separatore è un’espressione regolare: per il punto serve `"\\."`. Gli elementi vuoti in fondo vengono scartati, a meno di passare `-1`.
cerca: split dividere separare tokenizzare csv virgola array regex
concetto: testo.dividi
livello: base

```java
import java.util.Arrays;

String riga = "Anna,Marco,,Luca,";
System.out.println(Arrays.toString(riga.split(",")));
System.out.println(Arrays.toString(riga.split(",", -1)));
```

```uscita
[Anna, Marco, , Luca]
[Anna, Marco, , Luca, ]
```

## Unire gli elementi con un separatore {#testo-join}
sintassi: String.join(separatore, elementi)
cosa: Mette in fila gli elementi di una lista o di più testi, con il separatore tra uno e l’altro. Non lascia separatori in coda.
cerca: join unire elenco lista separatore virgola concatenare collezione
concetto: testo.unisci-lista
livello: base

```java
import java.util.List;

var nomi = List.of("Anna", "Marco", "Giulia");
System.out.println(String.join(", ", nomi));
System.out.println(String.join("-", "a", "b", "c"));
```

```uscita
Anna, Marco, Giulia
a-b-c
```

## Convertire in maiuscolo {#testo-maiuscolo}
sintassi: testo.toUpperCase(Locale.ROOT)
cosa: Restituisce il testo in maiuscolo. Senza argomento usa la lingua del computer: con il turco, per esempio, la `i` si trasforma in modo diverso. Passa `Locale.ROOT` per un risultato prevedibile.
cerca: touppercase maiuscolo upper case lettere grandi locale turco
concetto: testo.maiuscolo
livello: base

```java
import java.util.Locale;

String nome = "Giulia Amato";
System.out.println(nome.toUpperCase(Locale.ROOT));
```

```uscita
GIULIA AMATO
```

## Convertire in minuscolo {#testo-minuscolo}
sintassi: testo.toLowerCase(Locale.ROOT)
cosa: Restituisce il testo in minuscolo. Per confrontare senza badare alle maiuscole è meglio `equalsIgnoreCase`.
cerca: tolowercase minuscolo lower case lettere piccole locale
concetto: testo.minuscolo
livello: base
vedi: java.testo-ignora-maiuscole

```java
import java.util.Locale;

String email = "Anna.BIANCHI@Example.com";
System.out.println(email.toLowerCase(Locale.ROOT));
```

```uscita
anna.bianchi@example.com
```

## Togliere gli spazi ai bordi {#testo-strip}
sintassi: testo.strip() · stripLeading() · stripTrailing()
cosa: Toglie gli spazi all’inizio e alla fine, anche quelli Unicode. `trim()` fa lo stesso solo con gli spazi ASCII ed è più vecchio.
cerca: strip trim spazi bordi pulire stripleading striptrailing whitespace
concetto: testo.rimuovi-spazi
livello: base
da: Java 11

```java
String testo = "  ciao  ";
System.out.println("[" + testo.strip() + "]");
System.out.println("[" + testo.stripLeading() + "]");
System.out.println("[" + testo.stripTrailing() + "]");
```

```uscita
[ciao]
[ciao  ]
[  ciao]
```

## Verificare se un testo è vuoto {#testo-vuoto}
sintassi: testo.isEmpty() · testo.isBlank()
cosa: `isEmpty` è vero solo se la lunghezza è zero. `isBlank` è vero anche se il testo contiene solo spazi. Nessuno dei due funziona su `null`.
cerca: isempty isblank vuoto spazi bianchi null controllo stringa vuota
concetto: testo.vuoto
livello: base
da: Java 11

```java
System.out.println("".isEmpty());
System.out.println("   ".isEmpty());
System.out.println("   ".isBlank());
```

```uscita
true
false
true
```

## Ripetere un testo {#testo-repeat}
sintassi: testo.repeat(volte)
cosa: Restituisce il testo ripetuto più volte di seguito. Con `0` dà il testo vuoto. Comodo per righe di separazione e rientri.
cerca: repeat ripetere moltiplicare trattini separatore riga linea
livello: base
da: Java 11

```java
System.out.println("ab".repeat(3));
System.out.println("-".repeat(12));
```

```uscita
ababab
------------
```

## Confrontare ignorando maiuscole e minuscole {#testo-ignora-maiuscole}
sintassi: testo.equalsIgnoreCase(altro)
cosa: Confronta due testi senza distinguere maiuscole e minuscole. Restituisce `false` se l’altro è `null`, senza errori.
cerca: equalsignorecase confrontare case insensitive maiuscole minuscole uguali
livello: base
vedi: java.op-equals

```java
String scelta = "SI";
System.out.println(scelta.equalsIgnoreCase("si"));
System.out.println("Anna".equalsIgnoreCase("Anne"));
```

```uscita
true
false
```

## Confrontare due testi in ordine alfabetico {#testo-compareto}
sintassi: a.compareTo(b) · a.compareToIgnoreCase(b)
cosa: Restituisce un numero negativo se `a` viene prima di `b`, zero se sono uguali, positivo se viene dopo. L’ordine è quello dei codici Unicode: le maiuscole precedono le minuscole.
cerca: compareto ordine alfabetico confrontare ordinare comparator collator lessicografico
livello: medio
vedi: java.ordina-contatti

Per le lettere accentate in italiano esiste `java.text.Collator`.

```java
System.out.println("Anna".compareTo("Marco") < 0);
System.out.println("anna".compareTo("Marco") < 0);
System.out.println("anna".compareToIgnoreCase("Marco") < 0);
```

```uscita
true
false
true
```

## Formattare un testo con String.format {#testo-format}
sintassi: String.format(Locale, formato, valori…)
cosa: Compone un testo con segnaposto `%s`, `%d`, `%f` e opzioni di larghezza e decimali. Con `Locale.ITALY` il decimale è la virgola e `%,d` mette il punto delle migliaia.
cerca: format formattare segnaposto printf interpolazione decimali migliaia locale
concetto: testo.interpola
livello: base
vedi: java.testo-formatted, java.testo-riempi

```java
import java.util.Locale;

String riga = String.format(Locale.ITALY, "%s: %d chiamate, %.1f minuti", "Anna", 3, 12.5);
System.out.println(riga);
System.out.println(String.format(Locale.ITALY, "%,.2f", 1234567.891));
```

```uscita
Anna: 3 chiamate, 12,5 minuti
1.234.567,89
```

## Inserire valori con formatted {#testo-formatted}
sintassi: "formato".formatted(valori…)
cosa: Come `String.format`, ma chiamato sul formato stesso. Si legge meglio con i text block e in fondo a una catena.
cerca: formatted format segnaposto interpolazione string template
livello: medio
da: Java 15
vedi: java.testo-format

```java
String messaggio = "%s ha %d anni".formatted("Marco", 41);
System.out.println(messaggio);
```

```uscita
Marco ha 41 anni
```

## Scrivere un testo su più righe {#testo-text-block}
sintassi: """ … """
cosa: Un text block si apre con tre virgolette e un a capo, e si chiude con tre virgolette. Il rientro comune viene tolto (conta la posizione della chiusura) e le virgolette interne non vanno protette.
cerca: text block multilinea tre virgolette più righe json html sql stringa lunga
concetto: testo.multiriga
livello: base
da: Java 15

```java
String json = """
        {
          "nome": "Anna"
        }
        """;
System.out.print(json);
```

```uscita
{
  "nome": "Anna"
}
```

## Dividere un testo in righe {#testo-lines}
sintassi: testo.lines()
cosa: Restituisce le righe del testo come flusso di `String`, qualunque sia il tipo di a capo. Con `toList()` ottieni una lista.
cerca: lines righe a capo split newline dividere righe csv riga per riga
concetto: testo.righe
livello: medio
da: Java 11

```java
String testo = "uno\ndue\ntre";
System.out.println(testo.lines().count());
System.out.println(testo.lines().toList());
```

```uscita
3
[uno, due, tre]
```

## Scorrere i caratteri di un testo {#testo-scorri}
sintassi: for (char c : testo.toCharArray())
cosa: `toCharArray()` crea un array di `char` che puoi scorrere con il `for` esteso. Non puoi scorrere direttamente una `String`.
cerca: tocharray scorrere caratteri ciclo lettere for each char array
livello: base

```java
for (char c : "ciao".toCharArray()) {
    System.out.print(c + "-");
}
System.out.println();
```

```uscita
c-i-a-o-
```

## Contare quante volte compare un carattere {#testo-conta-carattere}
sintassi: testo.chars().filter(c -> c == 'a').count()
cosa: `chars()` produce un flusso dei codici dei caratteri; filtri quelli che ti interessano e li conti. Il risultato è un `long`.
cerca: contare occorrenze carattere lettera vocali chars filter count frequenza
concetto: testo.conta-occorrenze
livello: medio

```java
String nome = "Marco Conti";
long conteggio = nome.chars().filter(c -> c == 'o').count();
long vocali = nome.chars().filter(c -> "aeiouAEIOU".indexOf(c) >= 0).count();
System.out.println(conteggio + " " + vocali);
```

```uscita
2 4
```

## Invertire un testo {#testo-inverti}
sintassi: new StringBuilder(testo).reverse().toString()
cosa: `String` non ha un metodo per invertire: si passa da `StringBuilder`, che ha `reverse()`.
cerca: reverse invertire rovesciare stringa palindromo contrario
concetto: testo.inverti
livello: base

```java
String testo = "Anna Bianchi";
String inverso = new StringBuilder(testo).reverse().toString();
System.out.println(inverso);
```

```uscita
ihcnaiB annA
```

## Allineare e riempire un testo {#testo-riempi}
sintassi: String.format("%-10s|%10s|%05d", …)
cosa: Nel formato, un numero dopo `%` è la larghezza minima. Il segno `-` allinea a sinistra, lo `0` riempie di zeri. Utile per stampare tabelle.
cerca: padding allineare riempire larghezza colonna tabella zeri %-10s pad
concetto: testo.riempi
livello: base
vedi: java.testo-format

```java
System.out.println(String.format("%-8s|%8s|%05d", "Anna", "Marco", 42));
System.out.println(String.format("%-8s|%8s|%05d", "Luca", "Sara", 7));
```

```uscita
Anna    |   Marco|00042
Luca    |    Sara|00007
```

## Mettere la prima lettera maiuscola {#testo-iniziale-maiuscola}
sintassi: Character.toUpperCase(testo.charAt(0)) + testo.substring(1)
cosa: Java non ha un metodo pronto: prendi il primo carattere, lo porti in maiuscolo e riattacchi il resto. Controlla prima che il testo non sia vuoto.
cerca: capitalize iniziale maiuscola prima lettera titolo nome proprio
concetto: testo.iniziale-maiuscola
livello: base

```java
String nome = "elena";
String bello = Character.toUpperCase(nome.charAt(0)) + nome.substring(1);
System.out.println(bello);
```

```uscita
Elena
```

## Convertire un testo in byte e viceversa {#testo-byte}
sintassi: testo.getBytes(StandardCharsets.UTF_8) · new String(byte, charset)
cosa: Passa sempre la codifica in modo esplicito. In UTF-8 una lettera accentata occupa due byte, quindi i byte sono più dei caratteri.
cerca: getbytes byte utf-8 codifica charset standardcharsets decodificare array
concetto: testo.codifica
livello: medio

```java
import java.nio.charset.StandardCharsets;

String testo = "perché";
byte[] byteUtf8 = testo.getBytes(StandardCharsets.UTF_8);
System.out.println(testo.length() + " " + byteUtf8.length);
System.out.println(new String(byteUtf8, StandardCharsets.UTF_8));
```

```uscita
6 7
perché
```

## Scrivere a capo, tabulazioni e virgolette {#testo-escape}
sintassi: \n \t \" \\ \u00e8
cosa: Dentro un testo la barra rovesciata introduce un carattere speciale: `\n` va a capo, `\t` è la tabulazione, `\"` una virgoletta, `\\` una barra, `\u00e8` un carattere Unicode.
cerca: escape sequenze a capo tab virgolette barra rovesciata unicode caratteri speciali
livello: base

```java
System.out.println("Riga 1\nRiga 2");
System.out.println("Nome:\tAnna");
System.out.println("Disse \"ciao\" in C:\\dati");
System.out.println("caff\u00e8");
```

```uscita
Riga 1
Riga 2
Nome:	Anna
Disse "ciao" in C:\dati
caffè
```

## Togliere gli accenti da un testo {#testo-senza-accenti}
sintassi: Normalizer.normalize(testo, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
cosa: Scompone ogni lettera accentata in lettera più accento (`NFD`) e poi elimina gli accenti con l’espressione `\p{M}`. Utile per ricerche e per creare slug.
cerca: accenti normalizer nfd diacritici senza accenti ricerca slug unicode
concetto: testo.senza-accenti
livello: avanzato

```java
import java.text.Normalizer;

String testo = "perché è già così";
String senza = Normalizer.normalize(testo, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
System.out.println(senza);
```

```uscita
perche e gia cosi
```
