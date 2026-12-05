---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: var e let, optional, if let, accesso sicuro e valore di riserva.
---

## Dichiarare una variabile {#variabile-var}
sintassi: var nome: Tipo = valore
cosa: `var` crea una variabile che si può riassegnare. Il tipo si può omettere: il compilatore lo deduce dal valore.
cerca: var dichiarare variabile riassegnare tipo inferito inferenza int double
concetto: variabile.dichiara
livello: base
vedi: swift.costante-let

```swift
var punti = 10
punti += 5
var prezzo: Double = 2.5
prezzo *= 2
print(punti, prezzo)
```

```uscita
15 5.0
```

## Dichiarare una costante {#costante-let}
sintassi: let nome = valore
cosa: `let` crea un valore che non si può riassegnare: provarci è un errore di compilazione. In Swift si preferisce `let` e si usa `var` solo se serve.
cerca: let costante immutabile sola lettura final riassegnare
concetto: variabile.costante
livello: base
vedi: swift.variabile-var

Un `let` che punta a un’istanza di classe consente comunque di modificare le sue proprietà `var`.

```swift
let iva = 22
let nome = "Anna"
print("\(nome) paga con IVA al \(iva)%")
```

```uscita
Anna paga con IVA al 22%
```

## Rappresentare un valore che manca {#valore-opzionale}
sintassi: var nome: Tipo? = nil
cosa: Un tipo con il punto interrogativo (`String?`) è un optional: contiene un valore oppure `nil`. Un tipo senza `?` non può essere `nil`.
cerca: optional nil nullable nullo assenza valore mancante interrogativo
concetto: variabile.nullo
livello: base
vedi: swift.se-let, swift.accesso-opzionale, swift.valore-di-riserva

```swift
var telefono: String? = "333 000 0101"
print(telefono == nil)
telefono = nil
print(telefono == nil)
```

```uscita
false
true
```

## Controllare se un valore manca {#se-let}
sintassi: if let nome = optional { … }
cosa: `if let` apre il blocco solo se l’optional contiene un valore, e lo rende disponibile come costante normale dentro il blocco.
cerca: if let unwrap optional binding scartare controllare nil guard
concetto: variabile.controlla-nullo
livello: base
vedi: swift.guard-uscita, swift.valore-opzionale

Da Swift 5.7 puoi scrivere `if let testo` quando il nome è lo stesso.

```swift
let testo: String? = "42"
if let valore = testo {
    print("Valore: \(valore)")
} else {
    print("Manca")
}
```

```uscita
Valore: 42
```

## Accedere a un valore che può mancare {#accesso-opzionale}
sintassi: optional?.membro
cosa: L’optional chaining `?.` legge il membro solo se c’è un valore; altrimenti l’intera espressione vale `nil`, senza errori.
cerca: optional chaining nil nullable safe call accesso sicuro catena
concetto: variabile.accesso-sicuro
livello: base
vedi: swift.valore-di-riserva

Il risultato è sempre un optional.

```swift
func lunghezza(_ email: String?) -> Int? {
    email?.count
}

print(lunghezza("anna@example.com") as Any)
print(lunghezza(nil) as Any)
```

```uscita
Optional(16)
nil
```

## Usare un valore di riserva {#valore-di-riserva}
sintassi: optional ?? riserva
cosa: L’operatore `??` (nil-coalescing) usa il valore di destra quando l’optional di sinistra è `nil`; altrimenti restituisce il valore scartato.
cerca: nil coalescing doppio punto interrogativo default predefinito riserva fallback
concetto: variabile.valore-riserva
livello: base
vedi: swift.accesso-opzionale

```swift
func etichetta(_ nome: String?) -> String {
    nome ?? "Sconosciuto"
}

print(etichetta("Marco"))
print(etichetta(nil))
```

```uscita
Marco
Sconosciuto
```
