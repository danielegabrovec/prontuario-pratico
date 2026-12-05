---
argomento: asincronia
titolo: Coroutine e concorrenza
intro: Le coroutine di kotlinx.coroutines: funzioni suspend, launch, async e timeout.
---

## Scrivere una funzione sospendibile {#suspend-funzione}
sintassi: suspend fun nome(): Tipo
cosa: Una funzione `suspend` può fermarsi (per esempio con `delay`) senza bloccare il thread. Si chiama solo da una coroutine o da un’altra funzione `suspend`.
cerca: suspend coroutine delay runblocking async await sospendere kotlinx
concetto: asincrono.async-await
livello: medio
vedi: kotlin.launch-runblocking

Richiede la dipendenza `kotlinx-coroutines-core`. `suspend` da solo non avvia nessun thread.

```kotlin
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

suspend fun caricaNome(): String {
    delay(100)
    return "Anna"
}

fun main() = runBlocking {
    println("Caricamento...")
    println(caricaNome())
}
```

```uscita
Caricamento...
Anna
```

## Avviare una coroutine con launch {#launch-runblocking}
sintassi: runBlocking { launch { … } }
cosa: `launch` avvia una coroutine figlia che lavora in parallelo al resto. `runBlocking` aspetta che tutte le figlie finiscano.
cerca: launch runblocking coroutine avviare background thread leggero scope
concetto: asincrono.thread
livello: medio
vedi: kotlin.suspend-funzione, kotlin.async-await

```kotlin
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    launch {
        delay(100)
        println("secondo")
    }
    println("primo")
}
```

```uscita
primo
secondo
```

## Eseguire più compiti insieme con async {#async-await}
sintassi: async { … } · lista.awaitAll()
cosa: `async` avvia una coroutine che produce un risultato. Lanciandone più di una, i compiti procedono insieme e `awaitAll()` raccoglie i risultati.
cerca: async await awaitall deferred parallelo risultati attendere tutte
concetto: asincrono.attendi-tutte
livello: avanzato
vedi: kotlin.launch-runblocking

Tre compiti da 100 ms richiedono circa 100 ms in totale, non 300.

```kotlin
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val lavori = listOf(1, 2, 3).map { n ->
        async {
            delay(100)
            n * 10
        }
    }
    println(lavori.awaitAll())
}
```

```uscita
[10, 20, 30]
```

## Dare un tempo massimo a un’operazione {#with-timeout}
sintassi: withTimeout(millisecondi) { … }
cosa: `withTimeout` annulla il blocco se supera il tempo e lancia `TimeoutCancellationException`. `withTimeoutOrNull` restituisce `null` invece di lanciare.
cerca: timeout tempo massimo withtimeout withtimeoutornull annullare scadenza
concetto: asincrono.timeout
livello: avanzato
vedi: kotlin.async-await

```kotlin
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout

fun main() = runBlocking {
    try {
        withTimeout(200) {
            delay(1000)
        }
    } catch (e: TimeoutCancellationException) {
        println("tempo scaduto")
    }
}
```

```uscita
tempo scaduto
```
