---
argomento: avvio
titolo: Avvio, struttura del programma ed esecuzione
intro: Il punto d’ingresso, la stampa, l’input, gli argomenti e il comando per compilare.
---

## Scrivere il programma minimo {#programma-minimo}
sintassi: @main struct Nome { static func main() { … } }
cosa: Il punto d’ingresso è un tipo marcato `@main` con un metodo statico `main`. In un file chiamato `main.swift` il codice scritto in cima parte da solo, senza `@main`.
cerca: main entry point ingresso attributo main.swift top-level hello world
concetto: avvio.punto-ingresso
livello: base
vedi: swift.stampa-print, swift.compila-esegui

Non usare `@main` dentro `main.swift`: i due modi non si mescolano.

```swift
@main
struct Programma {
    static func main() {
        print("Programma avviato")
    }
}
```

```uscita
Programma avviato
```

## Stampare un messaggio {#stampa-print}
sintassi: print(valore, separator: " ", terminator: "\n")
cosa: `print` scrive uno o più valori, separati da uno spazio, e va a capo. `separator` e `terminator` cambiano il separatore e il finale.
cerca: print stampare output console stdout a capo separator terminator scrivere
concetto: avvio.ciao-mondo
livello: base
vedi: swift.testo-interpola

```swift
print("Ciao", "da", "Swift")
print("a", "b", separator: "-")
print("senza a capo", terminator: "")
print()
```

```uscita
Ciao da Swift
a-b
senza a capo
```

## Leggere una riga dalla tastiera {#leggi-riga}
sintassi: readLine() -> String?
cosa: `readLine()` legge una riga dallo standard input e restituisce un optional: `nil` quando l’input è finito.
cerca: input tastiera stdin readline leggere riga console eof optional
concetto: avvio.leggi-input
uscita: varia
livello: base
vedi: swift.valore-di-riserva

```swift
print("Come ti chiami?", terminator: " ")
let nome = readLine() ?? "Ospite"
print("Ciao \(nome)")
```

## Leggere gli argomenti del programma {#argomenti-riga}
sintassi: CommandLine.arguments
cosa: `CommandLine.arguments` è l’array degli argomenti. Il primo elemento è il percorso del programma: `dropFirst()` lo salta.
cerca: argomenti argv args riga comando commandline parametri programma
concetto: avvio.argomenti
uscita: varia
livello: base
vedi: swift.programma-minimo

```swift
let argomenti = CommandLine.arguments.dropFirst()
print("Argomenti: \(argomenti.count)")
for arg in argomenti {
    print(arg)
}
```

## Compilare ed eseguire da terminale {#compila-esegui}
sintassi: swiftc File.swift -o nome
cosa: `swiftc` compila il file in un eseguibile, che si avvia con `./nome`. Per un progetto con più file si usa Swift Package Manager.
cerca: swiftc compilare eseguire terminale comando swift run package build
concetto: avvio.eseguire
livello: medio
vedi: swift.programma-minimo

Con `swift package init --type executable` si crea un package, che parte con `swift run`. Su Windows l’eseguibile ha estensione `.exe`.

```bash
swiftc main.swift -o programma
./programma
```
