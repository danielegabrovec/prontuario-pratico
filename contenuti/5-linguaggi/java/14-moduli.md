---
argomento: moduli
titolo: Pacchetti, import e moduli
intro: package e import, classpath, module-info.java, JAR eseguibili; Maven e Gradle stanno nel loro catalogo.
---

## Importare un intero pacchetto {#modulo-importa-tutto}
sintassi: import java.util.*;
cosa: L’asterisco importa tutte le classi del pacchetto, ma non quelle dei suoi sottopacchetti.
cerca: import asterisco wildcard pacchetto java.util tutte le classi
concetto: modulo.importa
livello: base
vedi: java.modulo-importa-classe

`import java.util.*` non importa `java.util.concurrent`: sono pacchetti diversi.

```java
import java.util.*;

List<String> nomi = new ArrayList<>(List.of("Luca", "Anna"));
Collections.sort(nomi);
Set<String> unici = new TreeSet<>(nomi);
System.out.println(nomi + " " + unici.size());
```

```uscita
[Anna, Luca] 2
```

## Importare una sola classe {#modulo-importa-classe}
sintassi: import java.util.List;
cosa: Importa una classe sola: il codice resta leggibile e si vede da dove arriva ogni nome.
cerca: import singolo classe pacchetto nome semplice nome qualificato
concetto: modulo.importa-nome
livello: base
vedi: java.modulo-importa-tutto, java.modulo-nome-completo

Gli import vanno dopo `package` e prima della prima classe.

```java
import java.time.LocalDate;
import java.util.List;

List<LocalDate> date = List.of(LocalDate.of(2026, 3, 8));
System.out.println(date.get(0).getDayOfWeek());
```

```uscita
SUNDAY
```

## Importare membri statici {#modulo-importa-statico}
sintassi: import static java.lang.Math.max;
cosa: `import static` porta in scope metodi e costanti statici, che usi senza il nome della classe.
cerca: import static Math metodi statici costanti PI senza prefisso
concetto: modulo.importa-nome
livello: medio
vedi: java.modulo-importa-classe

Non abusarne: con troppi `import static` non si capisce più da quale classe viene un metodo.

```java
import static java.lang.Math.max;
import static java.lang.Math.sqrt;

System.out.println(max(3, 8));
System.out.println(sqrt(81));
```

```uscita
8
9.0
```

## Usare il nome completo di una classe {#modulo-nome-completo}
sintassi: java.sql.Date
cosa: Scrivendo il nome qualificato non serve l’import: è la via d’uscita quando due classi hanno lo stesso nome.
cerca: nome qualificato fully qualified conflitto stesso nome Date alias import
concetto: modulo.alias
livello: medio
vedi: java.modulo-importa-classe

Java non ha alias di import come `as` in Python: con un conflitto importi una classe e l’altra la scrivi per intero.

```java
import java.util.Date;

Date adesso = new Date(0);
java.sql.Date giorno = new java.sql.Date(0);
System.out.println(adesso.getClass().getName());
System.out.println(giorno.getClass().getName());
```

```uscita
java.util.Date
java.sql.Date
```

## Usare java.lang senza import {#modulo-java-lang}
sintassi: String, Math, Integer, System
cosa: Il pacchetto `java.lang` è importato da solo: stringhe, `Math`, `Integer`, `System` e le eccezioni più comuni non richiedono `import`.
cerca: java.lang implicito automatico Object String Math System Thread senza import
livello: base
vedi: java.modulo-importa-classe

```java
String testo = "prontuario";
int lunghezza = testo.length();
System.out.println(Math.max(lunghezza, 3));
System.out.println(Integer.toBinaryString(10));
```

```uscita
10
1010
```

## Dichiarare il pacchetto di un file {#modulo-package}
sintassi: package com.example.rubrica;
cosa: `package` è la prima riga del file: indica il pacchetto della classe, che per convenzione ricalca il dominio al contrario.
cerca: package pacchetto dichiarazione dominio inverso namespace nome completo getPackageName
concetto: modulo.pacchetto
livello: base
vedi: java.modulo-cartelle
prova: compila

Il nome del pacchetto deve coincidere con le cartelle: `com/example/rubrica/Rubrica.java`.

```java
package com.example.rubrica;

public class Rubrica {
    public static void main(String[] args) {
        System.out.println(Rubrica.class.getPackageName());
        System.out.println(Rubrica.class.getName());
    }
}
```

## Organizzare e compilare i sorgenti per cartelle {#modulo-cartelle}
sintassi: javac -d out $(find src -name "*.java")
cosa: Le cartelle dei sorgenti rispecchiano i pacchetti; `-d out` crea i `.class` nelle stesse cartelle sotto `out/`.
cerca: javac -d struttura cartelle src out compilare pacchetti find sourcepath
concetto: modulo.pacchetto
livello: medio
vedi: java.modulo-classpath, java.modulo-jar
prova: fermo

Per un progetto vero usa Maven o Gradle: costruiscono e scaricano le dipendenze al posto tuo.

```bash
# src/com/example/rubrica/Rubrica.java  ->  package com.example.rubrica;
javac -d out src/com/example/rubrica/Rubrica.java
java -cp out com.example.rubrica.Rubrica
```

## Indicare il classpath {#modulo-classpath}
sintassi: java -cp out:lib/* com.example.Principale
cosa: Il classpath è l’elenco di cartelle e JAR dove la JVM cerca le classi; i percorsi si separano con `:` su Linux e macOS, `;` su Windows.
cerca: classpath -cp -classpath lib jar dipendenze separatore ClassNotFoundException
livello: medio
vedi: java.modulo-cartelle, java.modulo-jar
prova: fermo

Un `ClassNotFoundException` quasi sempre significa che manca un JAR o una cartella nel classpath.

```bash
javac -cp "lib/*" -d out src/com/example/Principale.java
java -cp "out:lib/*" com.example.Principale
# su Windows: java -cp "out;lib/*" com.example.Principale
```

## Descrivere un modulo con module-info.java {#modulo-info}
sintassi: module nome { requires altro; exports pacchetto; }
cosa: `module-info.java` dichiara il nome del modulo, da quali moduli dipende (`requires`) e quali pacchetti mostra (`exports`).
cerca: module-info JPMS modulo piattaforma requires exports encapsulation java 9
concetto: modulo.esporta
livello: avanzato
vedi: java.modulo-jar
prova: fermo

I moduli servono ai progetti grandi e alle librerie; per programmi piccoli il classpath è sufficiente.

```java
module com.example.rubrica {
    requires java.net.http;
    exports com.example.rubrica;
}
```

## Creare un JAR eseguibile {#modulo-jar}
sintassi: jar --create --file app.jar --main-class Classe -C out .
cosa: `jar` impacchetta i `.class` in un solo file; con `--main-class` lo avvii con `java -jar`.
cerca: jar archivio eseguibile manifest Main-Class java -jar impacchettare distribuire
livello: medio
vedi: java.modulo-classpath
prova: fermo

Il JAR non contiene le dipendenze: o le metti in `Class-Path` nel manifest o crei un «fat JAR» con Maven o Gradle.

```bash
javac -d out src/com/example/rubrica/Rubrica.java
jar --create --file rubrica.jar --main-class com.example.rubrica.Rubrica -C out .
java -jar rubrica.jar
```

## Caricare una classe dal nome {#modulo-carica-classe}
sintassi: Class.forName("java.util.ArrayList")
cosa: `Class.forName` carica una classe a runtime partendo dal suo nome completo, utile per plugin e driver.
cerca: Class.forName reflection caricamento dinamico classloader plugin getDeclaredConstructor
concetto: modulo.importa-dinamico
livello: avanzato
vedi: java.modulo-classpath

Se la classe non esiste lancia `ClassNotFoundException`: è un’eccezione controllata.

```java
Class<?> tipo = Class.forName("java.util.ArrayList");
Object lista = tipo.getDeclaredConstructor().newInstance();
System.out.println(tipo.getSimpleName() + " " + lista);
```

```uscita
ArrayList []
```
