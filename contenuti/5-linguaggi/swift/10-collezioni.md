---
argomento: collezioni
titolo: Array, dizionari e insiemi
intro: Le collezioni di base, che sono tipi valore: let le rende di sola lettura, var le rende modificabili.
---

## Creare un array {#array-crea}
sintassi: let nome = [a, b, c]
cosa: Un array tiene gli elementi in ordine. Si legge con `[posizione]` (si parte da zero) e `count`. Con `let` non si può modificare.
cerca: array lista list creare elementi indice count vettore
concetto: lista.crea
livello: base
vedi: swift.array-aggiungi, kotlin.lista-crea

```swift
let nomi = ["Anna", "Marco", "Giulia"]
print(nomi)
print(nomi[1])
print(nomi.count)
```

```uscita
["Anna", "Marco", "Giulia"]
Marco
3
```

## Aggiungere in fondo a un array {#array-aggiungi}
sintassi: array.append(elemento) · array += [elementi]
cosa: `append` aggiunge un elemento in fondo; `+=` con un array ne aggiunge più d’uno. L’array deve essere dichiarato con `var`.
cerca: append aggiungere push fondo array var mutabile
concetto: lista.aggiungi-fondo
livello: base
vedi: swift.array-crea, kotlin.lista-aggiungi

```swift
var nomi = ["Anna", "Marco"]
nomi.append("Giulia")
nomi += ["Luca"]
print(nomi)
```

```uscita
["Anna", "Marco", "Giulia", "Luca"]
```

## Tenere solo gli elementi che servono {#array-filtra}
sintassi: array.filter { condizione }
cosa: Restituisce un nuovo array con gli elementi per cui la condizione è vera. L’originale non cambia.
cerca: filter filtrare selezionare where condizione closure dollaro
concetto: lista.filtra
livello: base
vedi: swift.array-trasforma, kotlin.lista-filtra

```swift
let voti = [18, 30, 24, 27, 21]
print(voti.filter { $0 >= 24 })
```

```uscita
[30, 24, 27]
```

## Trasformare ogni elemento {#array-trasforma}
sintassi: array.map { trasformazione }
cosa: Applica la trasformazione a ogni elemento e restituisce l’array dei risultati, lungo come l’originale.
cerca: map trasformare convertire elementi closure dollaro compactmap
concetto: lista.trasforma
livello: base
vedi: swift.array-filtra, kotlin.lista-trasforma

Per scartare i risultati `nil` si usa `compactMap`.

```swift
let nomi = ["anna", "marco"]
print(nomi.map { $0.uppercased() })
print(nomi.map { $0.count })
```

```uscita
["ANNA", "MARCO"]
[4, 5]
```

## Creare un dizionario {#dizionario-crea}
sintassi: var nome: [Chiave: Valore] = [chiave: valore]
cosa: Un dizionario associa chiavi a valori. Si scrive e si legge con `dizionario[chiave]`; scrivere una chiave nuova la aggiunge.
cerca: dictionary dizionario mappa map chiave valore subscript coppie
concetto: mappa.crea
livello: base
vedi: swift.dizionario-riserva, kotlin.mappa-crea

L’ordine delle voci non è garantito.

```swift
var eta = ["Anna": 31, "Marco": 28]
eta["Luca"] = 45
print(eta.count)
print(eta["Anna"] ?? 0)
```

```uscita
3
31
```

## Leggere dal dizionario con un valore di riserva {#dizionario-riserva}
sintassi: dizionario[chiave, default: riserva]
cosa: `dizionario[chiave]` restituisce un optional, `nil` se la chiave manca. Con `default:` si ottiene direttamente un valore di riserva.
cerca: default chiave mancante riserva nil dictionary get coalescing
concetto: mappa.leggi-riserva
livello: base
vedi: swift.dizionario-crea, kotlin.mappa-leggi-riserva

```swift
let eta = ["Anna": 31]
print(eta["Luca"] ?? 0)
print(eta["Sara", default: -1])
```

```uscita
0
-1
```

## Raggruppare gli elementi per criterio {#raggruppa}
sintassi: Dictionary(grouping: sequenza) { chiave }
cosa: Restituisce un dizionario in cui ogni chiave calcolata punta all’array degli elementi che l’hanno prodotta.
cerca: grouping raggruppare gruppi chiave categoria partizione dizionario groupby
concetto: lista.raggruppa
livello: medio
vedi: swift.dizionario-crea, kotlin.lista-raggruppa

```swift
let nomi = ["Anna", "Ada", "Marco", "Maria", "Luca"]
let perIniziale = Dictionary(grouping: nomi) { String($0.prefix(1)) }
print(perIniziale["A"] ?? [])
print(perIniziale["M"] ?? [])
```

```uscita
["Anna", "Ada"]
["Marco", "Maria"]
```

## Creare un insieme senza doppioni {#insieme-crea}
sintassi: let nome: Set = [a, b, c]
cosa: Un `Set` tiene ogni valore una volta sola e senza ordine garantito. Gli elementi devono essere `Hashable`.
cerca: set insieme unici doppioni contains appartenenza hashable
concetto: insieme.crea
livello: base
vedi: swift.array-crea, kotlin.insieme-crea

```swift
let codici: Set = ["A1", "B2", "A1"]
print(codici.count)
print(codici.contains("B2"))
```

```uscita
2
true
```
