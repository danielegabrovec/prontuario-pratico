---
argomento: avvio
titolo: Avvio, struttura del programma ed esecuzione
intro: La funzione main, la stampa, l’input, gli argomenti e il comando per compilare.
---

## Scrivere il programma minimo {#programma-minimo}
sintassi: fun main() { … }
cosa: Il programma parte dalla funzione `main`, che può stare da sola nel file: Kotlin non richiede una classe.
cerca: main hello world entry point funzione top-level punto ingresso
concetto: avvio.punto-ingresso
livello: base
vedi: kotlin.argomenti-main, kotlin.compila-esegui

Il file `Main.kt` compila in una classe chiamata `MainKt`.

```kotlin
fun main() {
    println("Programma avviato")
}
```

```uscita
Programma avviato
```

## Stampare un messaggio {#stampa-println}
sintassi: println(valore) · print(valore)
cosa: `println` scrive il valore e va a capo; `print` scrive senza andare a capo. Accettano qualsiasi tipo.
cerca: print stampare output console stdout a capo scrivere video
concetto: avvio.ciao-mondo
livello: base
vedi: kotlin.testo-interpola

```kotlin
fun main() {
    print("Ciao ")
    println("da Kotlin")
}
```

```uscita
Ciao da Kotlin
```

## Leggere una riga dalla tastiera {#leggi-riga}
sintassi: readln() · readlnOrNull()
cosa: `readln()` legge una riga e lancia un errore se l’input è finito; `readlnOrNull()` restituisce `null` in quel caso.
cerca: input tastiera stdin readline leggere riga console eof
concetto: avvio.leggi-input
uscita: varia
livello: base
vedi: kotlin.valore-di-riserva

```kotlin
fun main() {
    print("Come ti chiami? ")
    val nome = readlnOrNull() ?: "Ospite"
    println("Ciao $nome")
}
```

## Leggere gli argomenti del programma {#argomenti-main}
sintassi: fun main(args: Array<String>)
cosa: Con il parametro `args` il programma riceve gli argomenti scritti dopo il nome nella riga di comando.
cerca: args argv riga comando parametri programma command line
concetto: avvio.argomenti
uscita: varia
livello: base
vedi: kotlin.programma-minimo

A differenza di altri linguaggi, `args` non contiene il nome del programma.

```kotlin
fun main(args: Array<String>) {
    println("Argomenti: ${args.size}")
    for (arg in args) println(arg)
}
```

## Compilare ed eseguire da terminale {#compila-esegui}
sintassi: kotlinc File.kt -include-runtime -d nome.jar
cosa: `kotlinc` compila il file in un JAR che contiene anche la libreria di Kotlin; `java -jar` lo esegue.
cerca: kotlinc compilare jar jvm eseguire terminale comando java gradle
concetto: avvio.eseguire
livello: medio
vedi: kotlin.programma-minimo

Serve un JDK installato. Nei progetti veri si usa Gradle al posto di `kotlinc`.

```bash
kotlinc Main.kt -include-runtime -d main.jar
java -jar main.jar
```
