---
argomento: collezioni
titolo: Liste, mappe e insiemi
intro: Le collezioni di base, con la distinzione tra sola lettura e modificabili.
---

## Creare una lista {#lista-crea}
sintassi: listOf(a, b, c) · mutableListOf(a, b, c)
cosa: `listOf` crea una lista di sola lettura, `mutableListOf` una lista modificabile. Si legge con `[posizione]` e `size`.
cerca: list lista array creare listof mutablelistof elementi indice size
concetto: lista.crea
livello: base
vedi: kotlin.lista-aggiungi, java.lista-crea

```kotlin
fun main() {
    val nomi = listOf("Anna", "Marco", "Giulia")
    println(nomi)
    println(nomi[1])
    println(nomi.size)
}
```

```uscita
[Anna, Marco, Giulia]
Marco
3
```

## Aggiungere in fondo a una lista {#lista-aggiungi}
sintassi: lista.add(elemento) · lista += elemento
cosa: Su una lista modificabile, `add` e l’operatore `+=` aggiungono in fondo. Una lista di sola lettura non ha `add`.
cerca: add aggiungere append push fondo lista mutable plusassign
concetto: lista.aggiungi-fondo
livello: base
vedi: kotlin.lista-crea, java.lista-aggiungi

```kotlin
fun main() {
    val nomi = mutableListOf("Anna", "Marco")
    nomi.add("Giulia")
    nomi += "Luca"
    println(nomi)
}
```

```uscita
[Anna, Marco, Giulia, Luca]
```

## Tenere solo gli elementi che servono {#lista-filtra}
sintassi: lista.filter { condizione }
cosa: Restituisce una nuova lista con gli elementi per cui la condizione è vera. L’originale non cambia.
cerca: filter filtrare selezionare where condizione lambda it
concetto: lista.filtra
livello: base
vedi: kotlin.lista-trasforma

```kotlin
fun main() {
    val voti = listOf(18, 30, 24, 27, 21)
    println(voti.filter { it >= 24 })
}
```

```uscita
[30, 24, 27]
```

## Trasformare ogni elemento {#lista-trasforma}
sintassi: lista.map { trasformazione }
cosa: Applica la trasformazione a ogni elemento e restituisce la lista dei risultati, lunga come l’originale.
cerca: map trasformare select convertire elementi lambda it
concetto: lista.trasforma
livello: base
vedi: kotlin.lista-filtra

```kotlin
fun main() {
    val nomi = listOf("anna", "marco")
    println(nomi.map { it.uppercase() })
    println(nomi.map { it.length })
}
```

```uscita
[ANNA, MARCO]
[4, 5]
```

## Creare una mappa {#mappa-crea}
sintassi: mapOf(chiave to valore) · mutableMapOf(chiave to valore)
cosa: `to` costruisce una coppia chiave-valore. `mapOf` crea una mappa di sola lettura, `mutableMapOf` una modificabile con `mappa[chiave] = valore`.
cerca: map mappa dizionario dictionary mapof coppia to chiave valore
concetto: mappa.crea
livello: base
vedi: kotlin.mappa-leggi-riserva, java.mappa-crea

```kotlin
fun main() {
    val eta = mapOf("Anna" to 31, "Marco" to 28)
    println(eta)
    val modificabile = mutableMapOf("Anna" to 31)
    modificabile["Luca"] = 45
    println(modificabile)
}
```

```uscita
{Anna=31, Marco=28}
{Anna=31, Luca=45}
```

## Leggere dalla mappa con un valore di riserva {#mappa-leggi-riserva}
sintassi: mappa[chiave] ?: riserva · mappa.getOrElse(chiave) { riserva }
cosa: `mappa[chiave]` restituisce `null` se la chiave manca; `?:` o `getOrElse` forniscono un valore di riserva.
cerca: get getordefault chiave mancante default riserva null elvis
concetto: mappa.leggi-riserva
livello: base
vedi: kotlin.mappa-crea, java.mappa-get-or-default

```kotlin
fun main() {
    val eta = mapOf("Anna" to 31)
    println(eta["Anna"])
    println(eta["Luca"] ?: 0)
    println(eta.getOrElse("Sara") { -1 })
}
```

```uscita
31
0
-1
```

## Raggruppare gli elementi per criterio {#lista-raggruppa}
sintassi: lista.groupBy { chiave }
cosa: Restituisce una mappa in cui ogni chiave calcolata punta alla lista degli elementi che l’hanno prodotta.
cerca: groupby raggruppare gruppi chiave categoria partizione mappa liste
concetto: lista.raggruppa
livello: medio
vedi: kotlin.mappa-crea, java.mappa-compute-if-absent

```kotlin
fun main() {
    val nomi = listOf("Anna", "Ada", "Marco", "Maria", "Luca")
    val perIniziale = nomi.groupBy { it.first() }
    println(perIniziale)
}
```

```uscita
{A=[Anna, Ada], M=[Marco, Maria], L=[Luca]}
```

## Creare un insieme senza doppioni {#insieme-crea}
sintassi: setOf(a, b, c) · mutableSetOf(a, b, c)
cosa: Un insieme tiene ogni valore una volta sola. Si controlla l’appartenenza con `in` o `contains`.
cerca: set insieme unici doppioni distinct setof contains appartenenza
concetto: insieme.crea
livello: base
vedi: kotlin.lista-crea, java.insieme-crea

Per togliere i doppioni da una lista esiste anche `distinct()`.

```kotlin
fun main() {
    val codici = setOf("A1", "B2", "A1")
    println(codici)
    println("B2" in codici)
}
```

```uscita
[A1, B2]
true
```
