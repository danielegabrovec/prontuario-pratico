---
argomento: errori
titolo: Errori ed eccezioni
intro: try come espressione, throw e require, finally e use.
---

## Gestire un errore con try e catch {#try-catch}
sintassi: try { … } catch (e: Tipo) { … }
cosa: Il codice in `try` viene eseguito; se lancia un errore del tipo indicato, passa al `catch`. In Kotlin `try` è un’espressione: restituisce un valore.
cerca: try catch eccezione exception gestire errore numberformatexception espressione
concetto: errore.cattura
livello: base
vedi: kotlin.throw-require, java.eccezione-try-catch

Kotlin non ha eccezioni controllate: non devi dichiararle né catturarle per forza.

```kotlin
fun main() {
    val numero = try {
        "abc".toInt()
    } catch (e: NumberFormatException) {
        -1
    }
    println(numero)
}
```

```uscita
-1
```

## Lanciare un’eccezione {#throw-require}
sintassi: throw Eccezione("messaggio") · require(condizione) { messaggio }
cosa: `throw` lancia un errore. `require` controlla un argomento e lancia `IllegalArgumentException` se la condizione è falsa.
cerca: throw lanciare eccezione require check error illegalargumentexception illegalstateexception
concetto: errore.lancia
livello: medio
vedi: kotlin.try-catch, java.eccezione-lancia

`check` fa lo stesso per lo stato dell’oggetto e lancia `IllegalStateException`.

```kotlin
fun prelievo(saldo: Int, importo: Int): Int {
    require(importo > 0) { "importo non valido" }
    if (importo > saldo) throw IllegalStateException("saldo insufficiente")
    return saldo - importo
}

fun main() {
    try {
        prelievo(50, 80)
    } catch (e: IllegalStateException) {
        println(e.message)
    }
}
```

```uscita
saldo insufficiente
```

## Eseguire sempre una pulizia con finally {#finally}
sintassi: try { … } catch (…) { … } finally { … }
cosa: Il blocco `finally` gira sempre: dopo il `try` riuscito, dopo un `catch` o quando l’errore non è stato catturato.
cerca: finally pulizia cleanup sempre chiusura rilascio risorse
concetto: errore.finalmente
livello: medio
vedi: kotlin.use-risorsa, java.eccezione-finally

```kotlin
fun main() {
    try {
        println("lavoro")
        error("problema")
    } catch (e: IllegalStateException) {
        println("errore: ${e.message}")
    } finally {
        println("pulizia")
    }
}
```

```uscita
lavoro
errore: problema
pulizia
```

## Chiudere una risorsa in automatico con use {#use-risorsa}
sintassi: risorsa.use { r -> … }
cosa: `use` esegue il blocco e chiude la risorsa alla fine, anche in caso di errore. Funziona con file, flussi e ogni `Closeable` (Kotlin/JVM).
cerca: use closeable autocloseable file chiudere risorsa try with resources bufferedreader
concetto: errore.risorsa
livello: medio
vedi: kotlin.finally, java.eccezione-risorse

```kotlin
import java.io.File

fun main() {
    val file = File("note.txt")
    file.writeText("prima riga\nseconda riga")
    file.bufferedReader().use { lettore ->
        println(lettore.readLine())
    }
}
```

```uscita
prima riga
```
