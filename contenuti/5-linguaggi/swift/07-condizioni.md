---
argomento: condizioni
titolo: Condizioni
intro: if, else if, switch con intervalli e pattern, guard.
---

## Scegliere tra due strade con if … else {#if-else}
sintassi: if condizione { … } else { … }
cosa: Esegue un blocco se la condizione è vera, l’altro altrimenti. La condizione deve essere un `Bool`; le parentesi attorno non servono, le graffe sono sempre obbligatorie.
cerca: if else condizione ternario bool scegliere due strade
concetto: condizione.se-altrimenti
livello: base
vedi: swift.else-if

L’operatore ternario esiste: `condizione ? a : b`.

```swift
let eta = 17
if eta >= 18 {
    print("adulto")
} else {
    print("minorenne")
}
let categoria = eta >= 18 ? "adulto" : "minorenne"
print(categoria)
```

```uscita
minorenne
minorenne
```

## Scegliere tra più condizioni con else if {#else-if}
sintassi: if a { … } else if b { … } else { … }
cosa: Le condizioni si valutano in ordine e parte il primo blocco con la condizione vera.
cerca: else if catena condizioni multiple soglie voto
concetto: condizione.catena
livello: base
vedi: swift.if-else

```swift
let voto = 24
if voto >= 28 {
    print("ottimo")
} else if voto >= 24 {
    print("buono")
} else if voto >= 18 {
    print("sufficiente")
} else {
    print("insufficiente")
}
```

```uscita
buono
```

## Scegliere in base a un valore con switch {#switch-valore}
sintassi: switch valore { case a: … default: … }
cosa: `switch` confronta il valore con più casi: costanti, elenchi separati da virgola, intervalli con `...`. Non c’è `break` e non si cade nel caso dopo.
cerca: switch case intervallo range scegliere valore default fallthrough
concetto: condizione.switch
livello: base
vedi: swift.switch-pattern

Lo `switch` deve essere esaustivo: di solito serve `default`.

```swift
let giorno = 3
switch giorno {
case 1:
    print("inizio settimana")
case 2, 3:
    print("metà settimana")
case 4...5:
    print("quasi weekend")
default:
    print("altro")
}
```

```uscita
metà settimana
```

## Scegliere in base alla forma del valore {#switch-pattern}
sintassi: case .caso(let valore): …
cosa: Con un `enum` che porta dati, `case .caso(let x)` riconosce la variante ed estrae i valori associati, già pronti da usare.
cerca: switch enum associated values pattern matching valori associati let case
concetto: condizione.pattern-matching
livello: medio
vedi: swift.switch-valore, swift.enum-base

```swift
enum Forma {
    case cerchio(raggio: Double)
    case rettangolo(base: Double, altezza: Double)
}

let forma = Forma.rettangolo(base: 3, altezza: 4)
switch forma {
case .cerchio(let raggio):
    print("raggio \(raggio)")
case .rettangolo(let base, let altezza):
    print("area \(base * altezza)")
}
```

```uscita
area 12.0
```

## Uscire subito se manca un requisito con guard {#guard-uscita}
sintassi: guard condizione else { return }
cosa: `guard` controlla una condizione e, se è falsa, esegue il blocco `else`, che deve uscire (`return`, `throw`, `break`, `continue`). Le variabili create da `guard let` restano valide dopo.
cerca: guard let uscita anticipata early return optional unwrap precondizione
concetto: condizione.uscita-anticipata
livello: medio
da: Swift 5.7
vedi: swift.se-let

La forma breve `guard let nome` richiede Swift 5.7.

```swift
func saluta(_ nome: String?) {
    guard let nome else {
        print("Nome mancante")
        return
    }
    print("Ciao \(nome)")
}

saluta("Anna")
saluta(nil)
```

```uscita
Ciao Anna
Nome mancante
```
