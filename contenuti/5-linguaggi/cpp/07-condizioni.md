---
argomento: condizioni
titolo: Condizioni
intro: if, else, switch, if con inizializzatore e if constexpr.
---

## Eseguire codice solo se una condizione è vera {#if-semplice}
sintassi: if (condizione) { … }
cosa: Il blocco dopo `if` gira solo se la condizione è vera. Qualunque numero diverso da zero conta come vero.
cerca: if condizione se vero falso bool blocco graffe
concetto: condizione.se
livello: base

Le graffe sono facoltative con una sola istruzione, ma tienile sempre: evitano errori quando aggiungi una riga.

```cpp
#include <print>

int eta = 20;
if (eta >= 18) {
    std::println("maggiorenne");
}
```

```uscita
maggiorenne
```

## Scegliere tra due strade con if … else {#if-else}
sintassi: if (condizione) { … } else { … }
cosa: Esegue il primo blocco se la condizione è vera, altrimenti il secondo. Un solo ramo viene eseguito.
cerca: if else altrimenti due rami scelta condizione alternativa
concetto: condizione.se-altrimenti
livello: base

```cpp
#include <print>

int eta = 16;
if (eta >= 18) {
    std::println("adulto");
} else {
    std::println("minorenne");
}
```

```uscita
minorenne
```

## Scegliere tra più condizioni con else if {#if-else-if}
sintassi: if (a) { … } else if (b) { … } else { … }
cosa: Le condizioni si controllano in ordine e vince la prima vera: le successive vengono saltate. L’`else` finale raccoglie tutti gli altri casi.
cerca: else if catena più condizioni scala voti fasce intervalli
concetto: condizione.catena
livello: base

```cpp
#include <print>

int voto = 27;
if (voto >= 30) {
    std::println("ottimo");
} else if (voto >= 24) {
    std::println("buono");
} else if (voto >= 18) {
    std::println("sufficiente");
} else {
    std::println("insufficiente");
}
```

```uscita
buono
```

## Dichiarare una variabile dentro l’if {#if-inizializzatore}
sintassi: if (tipo x = valore; condizione) { … }
cosa: L’`if` con inizializzatore dichiara una variabile prima della condizione. La variabile esiste solo dentro l’`if` e i suoi `else`.
cerca: if init statement inizializzatore scope variabile find iteratore condizione c++17
livello: medio
da: C++17

Con `find` è il modo standard per cercare e usare l’elemento senza lasciare variabili sparse.

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}, {"Marco", 41}};
if (auto it = eta.find("Marco"); it != eta.end()) {
    std::println("{} ha {} anni", it->first, it->second);
} else {
    std::println("non trovato");
}
```

```uscita
Marco ha 41 anni
```

## Scegliere in base a un valore con switch {#switch-base}
sintassi: switch (valore) { case x: …; break; default: … }
cosa: `switch` salta al `case` che corrisponde al valore. Senza `break` l’esecuzione continua nel case successivo. Funziona con interi, caratteri ed enumerazioni.
cerca: switch case break default selezione valore menu fallthrough
concetto: condizione.switch
livello: base

Se lasci apposta un case senza `break`, segnalalo con `[[fallthrough]];` per tacitare l’avviso.

```cpp
#include <print>

int giorno = 3;
switch (giorno) {
    case 1:
        std::println("lunedì");
        break;
    case 3:
        std::println("mercoledì");
        break;
    default:
        std::println("altro");
}
```

```uscita
mercoledì
```

## Raggruppare più casi di uno switch {#switch-gruppi}
sintassi: case a: case b: … break;
cosa: Più `case` in fila senza istruzioni in mezzo condividono lo stesso blocco. Utile per raggruppare valori che fanno la stessa cosa.
cerca: switch più casi insieme raggruppare case multipli weekend fallthrough stesso blocco
livello: base

```cpp
#include <print>

int giorno = 6;
switch (giorno) {
    case 6:
    case 7:
        std::println("fine settimana");
        break;
    default:
        std::println("giorno feriale");
}
```

```uscita
fine settimana
```

## Usare switch con un’enum class {#switch-enum}
sintassi: switch (valore) { case Tipo::A: … }
cosa: Con un’`enum class` ogni `case` usa il nome completo. Senza `default` il compilatore avvisa se dimentichi un valore dell’enumerazione.
cerca: switch enum class enumerazione case esaustivo valori warning switch-enum
livello: medio

```cpp
#include <print>

enum class Gruppo { Famiglia, Amici, Lavoro };

int main() {
    Gruppo g = Gruppo::Lavoro;
    switch (g) {
        case Gruppo::Famiglia: std::println("famiglia"); break;
        case Gruppo::Amici:    std::println("amici"); break;
        case Gruppo::Lavoro:   std::println("lavoro"); break;
    }
}
```

```uscita
lavoro
```

## Uscire subito con un ritorno anticipato {#if-ritorno-anticipato}
sintassi: if (caso_errore) { return …; }
cosa: Controlla subito i casi che non vanno e torna: il resto della funzione resta senza `else` annidati e si legge in verticale.
cerca: return anticipato early return guard clause condizioni annidate funzione uscita
livello: base

```cpp
#include <print>
#include <string>

std::string stato(int eta) {
    if (eta < 0) return "non valida";
    if (eta < 18) return "minorenne";
    return "maggiorenne";
}

int main() {
    std::println("{} {}", stato(-1), stato(40));
}
```

```uscita
non valida maggiorenne
```

## Scegliere il ramo in compilazione {#if-constexpr}
sintassi: if constexpr (condizione) { … } else { … }
cosa: In una funzione template il ramo non scelto non viene nemmeno compilato per quel tipo. Permette codice diverso per tipi diversi senza errori.
cerca: if constexpr template compile time ramo tipo is_integral specializzazione condizione compilazione
livello: avanzato
da: C++17

```cpp
#include <print>
#include <type_traits>

template <typename T>
const char* descrivi(T) {
    if constexpr (std::is_integral_v<T>) return "intero";
    else return "decimale o altro";
}

int main() {
    std::println("{} / {}", descrivi(7), descrivi(2.5));
}
```

```uscita
intero / decimale o altro
```
