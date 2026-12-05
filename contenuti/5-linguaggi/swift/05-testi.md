---
argomento: testi
titolo: Testi (stringhe)
intro: Interpolazione, testi su più righe, dividere, unire e sostituire.
---

## Inserire valori in un testo {#testo-interpola}
sintassi: "\(espressione)"
cosa: Dentro un testo tra virgolette, `\(…)` inserisce il valore di una variabile o il risultato di un’espressione. Non serve concatenare.
cerca: interpolazione string interpolation format concatenare variabile backslash
concetto: testo.interpola
livello: base
vedi: swift.stampa-print, kotlin.testo-interpola

```swift
let nome = "Anna"
let eta = 31
print("\(nome) ha \(eta) anni, tra un anno \(eta + 1)")
```

```uscita
Anna ha 31 anni, tra un anno 32
```

## Scrivere un testo su più righe {#testo-multiriga}
sintassi: """testo"""
cosa: Tre virgolette aprono un testo che può andare a capo. Il rientro delle righe viene tolto in base alla posizione delle virgolette di chiusura.
cerca: multiriga multiline string triple virgolette a capo rientro indentazione
concetto: testo.multiriga
livello: medio
vedi: kotlin.testo-multiriga

```swift
let lettera = """
    Ciao Anna,
    ci vediamo domani.
    """
print(lettera)
```

```uscita
Ciao Anna,
ci vediamo domani.
```

## Dividere un testo in parti {#testo-split}
sintassi: testo.split(separator: carattere)
cosa: Spezza il testo a ogni separatore. Restituisce una sequenza di `Substring`: per ottenere dei `String` si converte ogni parte.
cerca: split dividere separare spezzare virgola csv substring components
concetto: testo.dividi
livello: base
vedi: swift.testo-join, kotlin.testo-split

```swift
let parti = "Anna,Marco,Giulia".split(separator: ",").map { String($0) }
print(parti)
print(parti.count)
```

```uscita
["Anna", "Marco", "Giulia"]
3
```

## Unire gli elementi con un separatore {#testo-join}
sintassi: array.joined(separator: testo)
cosa: Trasforma un array di testi in un solo testo, mettendo il separatore tra un elemento e il prossimo.
cerca: joined join unire concatenare array separatore virgola
concetto: testo.unisci-lista
livello: base
vedi: swift.testo-split, kotlin.testo-join

```swift
let nomi = ["Anna", "Marco", "Giulia"]
print(nomi.joined(separator: ", "))
print(nomi.joined(separator: " | "))
```

```uscita
Anna, Marco, Giulia
Anna | Marco | Giulia
```

## Sostituire una parte di un testo {#testo-replace}
sintassi: testo.replacingOccurrences(of: vecchio, with: nuovo)
cosa: Restituisce un nuovo testo con tutte le occorrenze sostituite. Il metodo viene da Foundation.
cerca: replace sostituire cambiare occorrenze replacingoccurrences foundation replacing
concetto: testo.sostituisci
livello: base
vedi: kotlin.testo-replace

Da Swift 5.7 esiste anche `replacing(_:with:)`, che non richiede Foundation. I testi sono tipi valore: l’originale non cambia.

```swift
import Foundation

let frase = "casa dolce casa"
print(frase.replacingOccurrences(of: "casa", with: "tana"))
```

```uscita
tana dolce tana
```
