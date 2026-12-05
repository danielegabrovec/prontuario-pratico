---
argomento: testi
titolo: Testi (stringhe)
intro: Interpolazione, testi su più righe, dividere, unire e sostituire.
---

## Inserire valori in un testo {#testo-interpola}
sintassi: "$variabile" · "${espressione}"
cosa: Dentro un testo tra virgolette, `$nome` inserisce una variabile e `${…}` calcola un’espressione. Non serve concatenare.
cerca: interpolazione template string format concatenare variabile dollaro
concetto: testo.interpola
livello: base
vedi: kotlin.testo-join

```kotlin
fun main() {
    val nome = "Anna"
    val eta = 31
    println("$nome ha $eta anni, tra un anno ${eta + 1}")
}
```

```uscita
Anna ha 31 anni, tra un anno 32
```

## Scrivere un testo su più righe {#testo-multiriga}
sintassi: """testo""".trimIndent()
cosa: Tre virgolette aprono un testo che può andare a capo. `trimIndent()` toglie il rientro comune e la prima e l’ultima riga vuote.
cerca: multiriga raw string triple virgolette trimindent trimmargin a capo
concetto: testo.multiriga
livello: medio

```kotlin
fun main() {
    val lettera = """
        Ciao Anna,
        ci vediamo domani.
    """.trimIndent()
    println(lettera)
}
```

```uscita
Ciao Anna,
ci vediamo domani.
```

## Dividere un testo in parti {#testo-split}
sintassi: testo.split(separatore)
cosa: Spezza il testo a ogni separatore e restituisce una lista di testi.
cerca: split dividere separare spezzare virgola csv tokenize lista
concetto: testo.dividi
livello: base
vedi: kotlin.testo-join, java.testo-split

```kotlin
fun main() {
    val parti = "Anna,Marco,Giulia".split(",")
    println(parti)
    println(parti.size)
}
```

```uscita
[Anna, Marco, Giulia]
3
```

## Unire gli elementi con un separatore {#testo-join}
sintassi: lista.joinToString(separatore, prefisso, suffisso)
cosa: Trasforma una lista in un solo testo, mettendo il separatore tra un elemento e il prossimo.
cerca: join joinToString unire concatenare lista separatore virgola prefix postfix
concetto: testo.unisci-lista
livello: base
vedi: kotlin.testo-split, java.testo-join

```kotlin
fun main() {
    val nomi = listOf("Anna", "Marco", "Giulia")
    println(nomi.joinToString(", "))
    println(nomi.joinToString(separator = " | ", prefix = "[", postfix = "]"))
}
```

```uscita
Anna, Marco, Giulia
[Anna | Marco | Giulia]
```

## Sostituire una parte di un testo {#testo-replace}
sintassi: testo.replace(vecchio, nuovo)
cosa: Restituisce un nuovo testo con tutte le occorrenze sostituite. `replaceFirst` cambia solo la prima.
cerca: replace sostituire cambiare occorrenze replacefirst regex ignorecase
concetto: testo.sostituisci
livello: base
vedi: java.testo-replace

I testi sono immutabili: l’originale non cambia.

```kotlin
fun main() {
    val frase = "casa dolce casa"
    println(frase.replace("casa", "tana"))
    println(frase.replaceFirst("casa", "villa"))
}
```

```uscita
tana dolce tana
villa dolce casa
```
