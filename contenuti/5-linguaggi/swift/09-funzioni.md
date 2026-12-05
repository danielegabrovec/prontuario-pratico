---
argomento: funzioni
titolo: Funzioni
intro: Definire funzioni, etichette degli argomenti, valori predefiniti e closure.
---

## Definire una funzione {#funzione-definisci}
sintassi: func nome(_ parametro: Tipo) -> Tipo { … }
cosa: `func` dichiara una funzione e `->` il tipo restituito. Con un’espressione sola si può omettere `return`. Il trattino basso `_` toglie l’etichetta dall’argomento.
cerca: func funzione metodo return restituire parametri definire underscore
concetto: funzione.definisci
livello: base
vedi: swift.etichette-argomenti, kotlin.funzione-definisci

```swift
func somma(_ a: Int, _ b: Int) -> Int {
    return a + b
}

func doppio(_ n: Int) -> Int { n * 2 }

print(somma(2, 3))
print(doppio(4))
```

```uscita
5
8
```

## Dare un’etichetta agli argomenti {#etichette-argomenti}
sintassi: func nome(etichetta parametro: Tipo)
cosa: Ogni argomento ha un’etichetta, usata nella chiamata, e un nome interno usato nel corpo. Se ne scrivi una sola, fa da entrambi.
cerca: argument label etichetta argomenti nominati named parameters nome esterno interno
concetto: funzione.parametri-nominati
livello: base
vedi: swift.funzione-definisci, kotlin.parametri-nominati

Le etichette fanno leggere la chiamata come una frase.

```swift
func sposta(da origine: String, a destinazione: String) -> String {
    "\(origine) -> \(destinazione)"
}

print(sposta(da: "Roma", a: "Milano"))
```

```uscita
Roma -> Milano
```

## Dare un valore predefinito a un parametro {#parametri-predefiniti}
sintassi: func nome(parametro: Tipo = valore)
cosa: Un parametro con valore predefinito si può omettere nella chiamata. Conviene metterlo dopo i parametri obbligatori.
cerca: default predefinito parametro opzionale omettere sovraccarico overload
concetto: funzione.parametri-predefiniti
livello: base
vedi: swift.etichette-argomenti, kotlin.parametri-predefiniti

```swift
func saluta(_ nome: String, saluto: String = "Ciao") -> String {
    "\(saluto), \(nome)"
}

print(saluta("Anna"))
print(saluta("Marco", saluto: "Buongiorno"))
```

```uscita
Ciao, Anna
Buongiorno, Marco
```

## Scrivere una funzione anonima con una closure {#closure-base}
sintassi: { (parametri) -> Tipo in corpo }
cosa: Una closure è una funzione senza nome tra graffe. Si può salvare in una variabile; i parametri abbreviati `$0`, `$1` evitano di nominarli.
cerca: closure lambda funzione anonima in dollaro argomenti abbreviati
concetto: funzione.anonima
livello: base
vedi: swift.funzione-parametro, kotlin.lambda-base

```swift
let doppio = { (n: Int) -> Int in n * 2 }
print(doppio(5))

let somma: (Int, Int) -> Int = { $0 + $1 }
print(somma(2, 3))
```

```uscita
10
5
```

## Passare una funzione come parametro {#funzione-parametro}
sintassi: func nome(regola: (Tipo) -> Tipo)
cosa: Un parametro può avere un tipo funzione. Se la closure è l’ultimo argomento, si scrive fuori dalle parentesi (trailing closure).
cerca: higher order funzione ordine superiore callback closure parametro trailing
concetto: funzione.passa-funzione
livello: medio
vedi: swift.closure-base, kotlin.funzione-parametro

```swift
func applica(_ valori: [Int], regola: (Int) -> Int) -> [Int] {
    var risultato: [Int] = []
    for v in valori {
        risultato.append(regola(v))
    }
    return risultato
}

print(applica([1, 2, 3]) { $0 * 10 })
```

```uscita
[10, 20, 30]
```
