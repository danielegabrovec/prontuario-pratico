---
argomento: oggetti
titolo: Oggetti, classi e strutture
intro: struct e class, ereditarietà, enum ed extension.
---

## Definire una struct {#struct-base}
sintassi: struct Nome { var campo: Tipo }
cosa: Una `struct` è un tipo valore: assegnarla o passarla ne crea una copia. L’inizializzatore con i nomi dei campi si crea da solo.
cerca: struct struttura tipo valore copia memberwise init dati record
concetto: oggetto.struttura-dati
livello: base
vedi: swift.classe-base, kotlin.data-class

Le struct sono la scelta predefinita in Swift: si usa una classe solo quando serve l’identità condivisa.

```swift
struct Persona {
    var nome: String
    var eta: Int
}

let a = Persona(nome: "Marco Conti", eta: 28)
var b = a
b.eta = 29
print(a.eta, b.eta)
```

```uscita
28 29
```

## Definire una classe {#classe-base}
sintassi: class Nome { init(…) { … } }
cosa: Una `class` è un tipo riferimento: due variabili possono puntare alla stessa istanza. Le proprietà devono avere un valore alla fine di `init`.
cerca: class classe init costruttore riferimento istanza oggetto self proprietà
concetto: oggetto.classe
livello: base
vedi: swift.struct-base, kotlin.classe-base

```swift
class Contatto {
    let nome: String
    var telefono: String
    init(nome: String, telefono: String) {
        self.nome = nome
        self.telefono = telefono
    }
    func scheda() -> String { "\(nome): \(telefono)" }
}

let c = Contatto(nome: "Anna Bianchi", telefono: "333 000 0101")
c.telefono = "333 000 0199"
print(c.scheda())
```

```uscita
Anna Bianchi: 333 000 0199
```

## Estendere una classe {#classe-eredita}
sintassi: class Figlia: Base { override func f() { … } }
cosa: Una classe eredita da un’altra scrivendo `: Base`. Per ridefinire un metodo serve `override`; per impedire l’estensione si usa `final`.
cerca: ereditarietà inheritance override super classe base figlia final polimorfismo
concetto: oggetto.eredita
livello: medio
vedi: swift.classe-base, kotlin.classe-eredita

```swift
class Animale {
    let nome: String
    init(nome: String) { self.nome = nome }
    func verso() -> String { "..." }
}

class Cane: Animale {
    override func verso() -> String { "Bau" }
}

let a: Animale = Cane(nome: "Rex")
print("\(a.nome): \(a.verso())")
```

```uscita
Rex: Bau
```

## Definire un elenco di valori fissi con enum {#enum-base}
sintassi: enum Nome { case a, b, c }
cosa: Un `enum` elenca i valori ammessi. Con `CaseIterable`, `allCases` li restituisce tutti.
cerca: enum enumerazione casi valori fissi caseiterable allcases costanti
concetto: variabile.enumerazione
livello: base
vedi: swift.switch-pattern, kotlin.enum-class

I casi di un enum possono anche portare dei dati.

```swift
enum Gruppo: CaseIterable {
    case famiglia, amici, lavoro
}

let g = Gruppo.amici
print(g)
print(Gruppo.allCases.count)
```

```uscita
amici
3
```

## Aggiungere un metodo a un tipo esistente {#extension-tipo}
sintassi: extension Tipo { … }
cosa: Un’`extension` aggiunge proprietà calcolate e metodi a un tipo già esistente, anche della libreria standard, senza modificarlo.
cerca: extension estensione aggiungere metodo tipo esistente proprietà calcolata
concetto: oggetto.estensione
livello: avanzato
vedi: swift.struct-base, kotlin.funzione-estensione

Un’estensione non può aggiungere proprietà memorizzate.

```swift
extension String {
    var iniziali: String {
        split(separator: " ").map { String($0.prefix(1)) }.joined()
    }
}

print("Anna Bianchi".iniziali)
```

```uscita
AB
```
