---
argomento: condizioni
titolo: Condizioni
intro: if come espressione e when nelle sue tre forme.
---

## Scegliere un valore con if … else {#if-espressione}
sintassi: val x = if (condizione) a else b
cosa: In Kotlin `if` è un’espressione: restituisce un valore, quindi sostituisce l’operatore ternario.
cerca: if else ternario condizione espressione scegliere due strade
concetto: condizione.se-altrimenti
livello: base
vedi: kotlin.when-valore

Kotlin non ha l’operatore `? :`.

```kotlin
fun main() {
    val eta = 17
    val categoria = if (eta >= 18) "adulto" else "minorenne"
    println(categoria)
}
```

```uscita
minorenne
```

## Scegliere in base a un valore con when {#when-valore}
sintassi: when (valore) { caso -> risultato; else -> … }
cosa: `when` confronta il valore con più casi: costanti, elenchi separati da virgola, intervalli con `in`. Non c’è `break`.
cerca: when switch case intervallo range scegliere valore else
concetto: condizione.switch
livello: base
vedi: kotlin.when-condizioni, kotlin.when-tipo

Usato come espressione, `when` deve coprire tutti i casi: di solito serve `else`.

```kotlin
fun main() {
    val giorno = 3
    val nome = when (giorno) {
        1 -> "inizio settimana"
        2, 3 -> "metà settimana"
        in 4..5 -> "quasi weekend"
        else -> "altro"
    }
    println(nome)
}
```

```uscita
metà settimana
```

## Scegliere tra più condizioni con when {#when-condizioni}
sintassi: when { condizione -> risultato; else -> … }
cosa: Senza argomento, `when` valuta le condizioni in ordine e usa la prima vera. Sostituisce una catena di `else if`.
cerca: when else if catena condizioni multiple soglie voto
concetto: condizione.catena
livello: base
vedi: kotlin.if-espressione

```kotlin
fun main() {
    val voto = 24
    val giudizio = when {
        voto >= 28 -> "ottimo"
        voto >= 24 -> "buono"
        voto >= 18 -> "sufficiente"
        else -> "insufficiente"
    }
    println(giudizio)
}
```

```uscita
buono
```

## Scegliere in base al tipo del valore {#when-tipo}
sintassi: when (valore) { is Tipo -> … }
cosa: Con `is` il caso verifica il tipo, e dentro il ramo il valore è già di quel tipo (smart cast): niente conversioni.
cerca: is tipo smart cast instanceof pattern matching any sealed
concetto: condizione.pattern-matching
livello: medio
vedi: kotlin.when-valore, java.switch-pattern

```kotlin
fun descrivi(valore: Any): String = when (valore) {
    is Int -> "intero: ${valore + 1}"
    is String -> "testo di ${valore.length} lettere"
    else -> "altro"
}

fun main() {
    println(descrivi(41))
    println(descrivi("Anna"))
    println(descrivi(2.5))
}
```

```uscita
intero: 42
testo di 4 lettere
altro
```
