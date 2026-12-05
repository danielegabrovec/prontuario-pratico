---
argomento: ricette
titolo: Ricette pronte
intro: Tre compiti che si cercano spesso in Swift, ognuno completo e da copiare in un file main.swift.
---

## Ordinare i contatti per cognome {#ordina-contatti}
tipo: ricetta
cosa: Ordina un array di struct per cognome e, a parità, per nome, confrontando due tuple con `sorted`.
cerca: sort sorted ordinare cognome rubrica struct tuple confronto closure
concetto: lista.ordina-per
livello: medio
vedi: kotlin.ordina-contatti, rust.vec-sort-by-key

### 1. Descrivere il contatto con una struct
cosa: Una `struct` è sufficiente per i dati; l’inizializzatore con i nomi dei campi si crea da solo.

```swift
struct Contatto {
    let nome: String
    let cognome: String
}
```

### 2. Ordinare con una closure
cosa: Le tuple si confrontano elemento per elemento: il nome conta solo quando i cognomi sono uguali. `sorted` restituisce un nuovo array.

```swift
let ordinati = contatti.sorted {
    ($0.cognome, $0.nome) < ($1.cognome, $1.nome)
}
```

### Completo

```swift
struct Contatto {
    let nome: String
    let cognome: String
}

let contatti = [
    Contatto(nome: "Marco", cognome: "Conti"),
    Contatto(nome: "Anna", cognome: "Bianchi"),
    Contatto(nome: "Giulia", cognome: "Amato"),
    Contatto(nome: "Luca", cognome: "Bianchi"),
]

let ordinati = contatti.sorted {
    ($0.cognome, $0.nome) < ($1.cognome, $1.nome)
}
for c in ordinati {
    print(c.cognome, c.nome)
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
cosa: Divide il testo in parole e conta quante volte compare ciascuna in un dizionario, con `default: 0`.
cerca: contare occorrenze frequenza parole dizionario default split sorted
concetto: mappa.conta
livello: medio
vedi: kotlin.conta-parole, rust.map-entry

### 1. Dividere in parole
cosa: `split(separator:)` restituisce una sequenza di `Substring`: ogni parola va convertita in `String`.

```swift
let parole = testo.split(separator: " ")
```

### 2. Contare con default
cosa: `conteggio[chiave, default: 0] += 1` crea la voce con zero se manca, poi incrementa.

```swift
var conteggio: [String: Int] = [:]
for parola in parole {
    conteggio[String(parola), default: 0] += 1
}
```

### 3. Stampare in ordine
cosa: Un dizionario non ha un ordine garantito: per stampare in modo stabile si ordinano le coppie.

```swift
for (parola, n) in conteggio.sorted(by: { $0.key < $1.key }) {
    print("\(parola): \(n)")
}
```

### Completo

```swift
let testo = "casa sole casa mare sole casa"
var conteggio: [String: Int] = [:]

for parola in testo.split(separator: " ") {
    conteggio[String(parola), default: 0] += 1
}

for (parola, n) in conteggio.sorted(by: { $0.key < $1.key }) {
    print("\(parola): \(n)")
}
```

```uscita
casa: 3
mare: 1
sole: 2
```

## Leggere un intero in sicurezza {#intero-sicuro}
tipo: ricetta
cosa: Converte un testo in `Int` senza errori: l’inizializzatore `Int(_:)` restituisce `nil` se il testo non è un numero, e `??` mette un valore di riserva.
cerca: parse numero intero int init conversione nil input valido optional
concetto: variabile.testo-in-numero
livello: base
vedi: kotlin.intero-sicuro, swift.valore-di-riserva

### 1. Convertire con Int(_:)
cosa: Il risultato è `Int?`: un numero oppure `nil`. Gli spazi attorno vanno tolti prima, con `trimmingCharacters` di Foundation.

```swift
func leggiIntero(_ testo: String) -> Int? {
    Int(testo.trimmingCharacters(in: .whitespaces))
}
```

### 2. Dare un valore di riserva
cosa: L’operatore `??` usa il valore a destra quando quello a sinistra è `nil`.

```swift
let numero = leggiIntero("abc") ?? 0
```

### Completo

```swift
import Foundation

func leggiIntero(_ testo: String) -> Int? {
    Int(testo.trimmingCharacters(in: .whitespaces))
}

for voce in ["42", " 7 ", "abc", ""] {
    let numero = leggiIntero(voce) ?? 0
    print("[\(voce)] -> \(numero)")
}
```

```uscita
[42] -> 42
[ 7 ] -> 7
[abc] -> 0
[] -> 0
```
