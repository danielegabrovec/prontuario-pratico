---
argomento: funzioni
titolo: Funzioni
intro: Definire funzioni, parametri predefiniti e nominati, vararg e lambda.
---

## Definire una funzione {#funzione-definisci}
sintassi: fun nome(parametro: Tipo): Tipo { … } · fun nome(p: Tipo) = espressione
cosa: `fun` dichiara una funzione. Con un’espressione sola si scrive `= espressione` e il tipo del risultato si deduce.
cerca: fun funzione metodo return restituire parametri corpo espressione definire
concetto: funzione.definisci
livello: base
vedi: kotlin.parametri-predefiniti, java.metodo-statico

```kotlin
fun somma(a: Int, b: Int): Int {
    return a + b
}

fun doppio(n: Int) = n * 2

fun main() {
    println(somma(2, 3))
    println(doppio(4))
}
```

```uscita
5
8
```

## Dare un valore predefinito a un parametro {#parametri-predefiniti}
sintassi: fun nome(p: Tipo = valore)
cosa: Un parametro con valore predefinito si può omettere nella chiamata. Non servono più versioni della stessa funzione.
cerca: default predefinito parametro opzionale omettere sovraccarico overload
concetto: funzione.parametri-predefiniti
livello: base
vedi: kotlin.parametri-nominati

```kotlin
fun saluta(nome: String, saluto: String = "Ciao") = "$saluto, $nome"

fun main() {
    println(saluta("Anna"))
    println(saluta("Marco", "Buongiorno"))
}
```

```uscita
Ciao, Anna
Buongiorno, Marco
```

## Passare i parametri per nome {#parametri-nominati}
sintassi: funzione(nome = valore)
cosa: Scrivendo `nome = valore` si passano gli argomenti per nome, in qualsiasi ordine, e si saltano quelli predefiniti.
cerca: named arguments argomenti nominati nome parametro ordine etichetta keyword
concetto: funzione.parametri-nominati
livello: medio
vedi: kotlin.parametri-predefiniti

```kotlin
fun prenota(nome: String, persone: Int = 2, finestra: Boolean = false) =
    "$nome: $persone posti, finestra=$finestra"

fun main() {
    println(prenota("Giulia", finestra = true))
    println(prenota(persone = 4, nome = "Luca"))
}
```

```uscita
Giulia: 2 posti, finestra=true
Luca: 4 posti, finestra=false
```

## Accettare un numero variabile di argomenti {#vararg}
sintassi: fun nome(vararg valori: Tipo)
cosa: Con `vararg` la funzione riceve un numero qualsiasi di argomenti, visti dentro come un array. Per passare un array già pronto si usa `*`.
cerca: vararg variadic argomenti variabili spread operatore asterisco array
concetto: funzione.parametri-variabili
livello: medio

```kotlin
fun somma(vararg numeri: Int): Int = numeri.sum()

fun main() {
    println(somma(1, 2, 3))
    val altri = intArrayOf(4, 5)
    println(somma(*altri))
}
```

```uscita
6
9
```

## Scrivere una funzione anonima con una lambda {#lambda-base}
sintassi: { parametri -> corpo }
cosa: Una lambda è una funzione senza nome tra graffe. Si può salvare in una variabile e chiamare come una funzione.
cerca: lambda funzione anonima closure freccia it espressione
concetto: funzione.anonima
livello: base
vedi: kotlin.funzione-parametro, java.lambda-base

Con un solo parametro puoi ometterlo e usare `it`.

```kotlin
fun main() {
    val doppio = { n: Int -> n * 2 }
    println(doppio(5))
    val somma: (Int, Int) -> Int = { a, b -> a + b }
    println(somma(2, 3))
}
```

```uscita
10
5
```

## Passare una funzione come parametro {#funzione-parametro}
sintassi: fun nome(regola: (Tipo) -> Tipo)
cosa: Un parametro può avere un tipo funzione. Se la lambda è l’ultimo argomento, si scrive fuori dalle parentesi.
cerca: higher order funzione ordine superiore callback lambda parametro trailing
concetto: funzione.passa-funzione
livello: medio
vedi: kotlin.lambda-base, java.lambda-parametro

```kotlin
fun applica(valori: List<Int>, regola: (Int) -> Int): List<Int> {
    val risultato = mutableListOf<Int>()
    for (v in valori) risultato.add(regola(v))
    return risultato
}

fun main() {
    println(applica(listOf(1, 2, 3)) { it * 10 })
}
```

```uscita
[10, 20, 30]
```
