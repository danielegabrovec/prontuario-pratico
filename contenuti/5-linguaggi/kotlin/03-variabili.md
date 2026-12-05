---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: var e val, tipi nullable, accesso sicuro e valore di riserva.
---

## Dichiarare una variabile {#variabile-var}
sintassi: var nome: Tipo = valore
cosa: `var` crea una variabile che si può riassegnare. Il tipo si può omettere: il compilatore lo deduce dal valore.
cerca: var dichiarare variabile riassegnare tipo inferito inferenza int double
concetto: variabile.dichiara
livello: base
vedi: kotlin.costante-val

```kotlin
fun main() {
    var punti = 10
    punti += 5
    var prezzo: Double = 2.5
    prezzo *= 2
    println("$punti $prezzo")
}
```

```uscita
15 5.0
```

## Dichiarare una costante {#costante-val}
sintassi: val nome = valore · const val NOME = valore
cosa: `val` crea un riferimento che non si può riassegnare. `const val` è per le costanti note alla compilazione, a livello di file o dentro un `object`, mai dentro una funzione.
cerca: val const costante final immutabile sola lettura riassegnare
concetto: variabile.costante
livello: base
vedi: kotlin.variabile-var

`val` non rende immutabile l’oggetto a cui punta: una lista modificabile resta modificabile.

```kotlin
const val IVA = 22

fun main() {
    val nome = "Anna"
    println("$nome paga con IVA al $IVA%")
}
```

```uscita
Anna paga con IVA al 22%
```

## Rappresentare un valore che manca {#valore-nullo}
sintassi: var nome: Tipo? = null
cosa: Un tipo con il punto interrogativo (`String?`) può contenere `null`. Un tipo senza `?` non può: il compilatore lo rifiuta.
cerca: null nullable nullo assenza valore mancante interrogativo npe nullpointerexception
concetto: variabile.nullo
livello: base
vedi: kotlin.accesso-sicuro, kotlin.valore-di-riserva

```kotlin
fun main() {
    var telefono: String? = "333 000 0101"
    println(telefono)
    telefono = null
    println(telefono)
}
```

```uscita
333 000 0101
null
```

## Accedere a un valore che può mancare {#accesso-sicuro}
sintassi: valore?.membro
cosa: L’operatore `?.` legge il membro solo se il valore non è `null`; altrimenti l’intera espressione vale `null`, senza errori.
cerca: safe call chiamata sicura null nullable optional chaining npe
concetto: variabile.accesso-sicuro
livello: base
vedi: kotlin.valore-di-riserva

```kotlin
fun lunghezza(email: String?): Int? = email?.length

fun main() {
    println(lunghezza("anna@example.com"))
    println(lunghezza(null))
}
```

```uscita
16
null
```

## Usare un valore di riserva {#valore-di-riserva}
sintassi: valore ?: riserva
cosa: L’operatore `?:` (detto Elvis) usa il valore di destra quando quello di sinistra è `null`.
cerca: elvis default predefinito riserva null alternativa fallback
concetto: variabile.valore-riserva
livello: base
vedi: kotlin.accesso-sicuro

A destra puoi scrivere anche `return` o `throw`, per uscire subito.

```kotlin
fun etichetta(nome: String?): String = nome ?: "Sconosciuto"

fun main() {
    println(etichetta("Marco"))
    println(etichetta(null))
}
```

```uscita
Marco
Sconosciuto
```
