---
argomento: ricette
titolo: Ricette pronte
intro: Tre compiti che si cercano spesso in Kotlin, ognuno completo e da copiare.
---

## Ordinare i contatti per cognome {#ordina-contatti}
tipo: ricetta
cosa: Ordina una lista di `data class` per cognome e, a parità, per nome, con `sortedWith` e `compareBy`.
cerca: sort ordinare sortedwith compareby comparator cognome rubrica data class
concetto: lista.ordina-per
livello: base
vedi: java.lista-ordina-per

### 1. Descrivere il contatto con una data class
cosa: Una `data class` è sufficiente per i dati: nome e cognome.

```kotlin
data class Contatto(val nome: String, val cognome: String)
```

### 2. Costruire il comparatore
cosa: `compareBy` accetta più criteri: il secondo conta solo quando il primo è pari. Il confronto tra testi segue i codici dei caratteri, quindi le maiuscole precedono le minuscole.

```kotlin
val ordine = compareBy<Contatto>({ it.cognome }, { it.nome })
```

### 3. Ordinare la lista
cosa: `sortedWith` restituisce una nuova lista e lascia intatta l’originale.

```kotlin
val ordinati = contatti.sortedWith(ordine)
```

### Completo

```kotlin
data class Contatto(val nome: String, val cognome: String)

fun main() {
    val contatti = listOf(
        Contatto("Marco", "Conti"),
        Contatto("Anna", "Bianchi"),
        Contatto("Giulia", "Amato"),
        Contatto("Luca", "Bianchi"),
    )
    val ordine = compareBy<Contatto>({ it.cognome }, { it.nome })
    for (c in contatti.sortedWith(ordine)) {
        println("${c.cognome} ${c.nome}")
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
cosa: Divide il testo in parole e conta quante volte compare ciascuna, con `groupingBy` e `eachCount`.
cerca: contare occorrenze frequenza parole groupingby eachcount split mappa
concetto: mappa.conta
livello: medio
vedi: java.mappa-conta

### 1. Dividere in parole
cosa: `split(" ")` restituisce una lista di testi.

```kotlin
val parole = testo.split(" ")
```

### 2. Raggruppare e contare
cosa: `groupingBy { it }` raggruppa le parole uguali; `eachCount()` restituisce una mappa parola → quantità, nell’ordine della prima comparsa.

```kotlin
val conteggio = parole.groupingBy { it }.eachCount()
```

### Completo

```kotlin
fun main() {
    val testo = "casa sole casa mare sole casa"
    val conteggio = testo.split(" ").groupingBy { it }.eachCount()
    for ((parola, n) in conteggio) {
        println("$parola: $n")
    }
}
```

```uscita
casa: 3
sole: 2
mare: 1
```

## Leggere un intero in sicurezza {#intero-sicuro}
tipo: ricetta
cosa: Converte un testo in `Int` senza eccezioni: `toIntOrNull` restituisce `null` se il testo non è un numero, e `?:` mette un valore di riserva.
cerca: parse numero intero tointornull conversione errore input valido elvis
concetto: variabile.testo-in-numero
livello: base
vedi: kotlin.valore-di-riserva

### 1. Convertire con toIntOrNull
cosa: Il risultato è `Int?`: un numero oppure `null`.

```kotlin
fun leggiIntero(testo: String): Int? = testo.trim().toIntOrNull()
```

### 2. Dare un valore di riserva
cosa: L’operatore `?:` usa il valore a destra quando quello a sinistra è `null`.

```kotlin
val numero = leggiIntero("abc") ?: 0
```

### Completo

```kotlin
fun leggiIntero(testo: String): Int? = testo.trim().toIntOrNull()

fun main() {
    for (voce in listOf("42", " 7 ", "abc", "")) {
        val numero = leggiIntero(voce) ?: 0
        println("[$voce] -> $numero")
    }
}
```

```uscita
[42] -> 42
[ 7 ] -> 7
[abc] -> 0
[] -> 0
```
