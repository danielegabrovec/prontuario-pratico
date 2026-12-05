---
argomento: cicli
titolo: Cicli
intro: for, range-for, while, iteratori e le viste di std::ranges per scorrere sequenze.
---

## Ripetere un numero di volte con for {#for-classico}
sintassi: for (int i = 0; i < n; ++i) { … }
cosa: Il `for` classico ha inizializzazione, condizione e passo. Il ciclo gira finché la condizione è vera; `i` esiste solo dentro il ciclo.
cerca: for ciclo contatore ripetere n volte indice incremento ++i
concetto: ciclo.per
livello: base

```cpp
#include <print>

for (int i = 0; i < 3; ++i) {
    std::println("giro {}", i);
}
```

```uscita
giro 0
giro 1
giro 2
```

## Scorrere gli elementi con il range-for {#for-range}
sintassi: for (const auto& elemento : raccolta) { … }
cosa: Il range-for visita ogni elemento di un vettore, di una stringa, di un array o di qualunque contenitore. Con `const auto&` non copia gli elementi.
cerca: range for foreach per ogni elemento scorrere vector contenitore auto const riferimento
concetto: ciclo.per-ogni
livello: base
vedi: cpp.for-modifica

```cpp
#include <print>
#include <string>
#include <vector>

std::vector<std::string> nomi{"Anna", "Marco", "Giulia"};
for (const auto& nome : nomi) {
    std::println("{}", nome);
}
```

```uscita
Anna
Marco
Giulia
```

## Modificare gli elementi mentre si scorre {#for-modifica}
sintassi: for (auto& elemento : raccolta) { … }
cosa: Con un riferimento non `const` il ciclo agisce sugli elementi originali. Senza `&` ogni elemento è una copia e le modifiche si perdono.
cerca: modificare elementi range for riferimento copia raddoppiare vettore auto& trasformare
livello: base

```cpp
#include <print>
#include <vector>

std::vector<int> voti{20, 25, 30};
for (auto& voto : voti) {
    voto += 1;
}
std::println("{}", voti);
```

```uscita
[21, 26, 31]
```

## Scorrere con l’indice {#for-indice}
sintassi: for (auto [i, elemento] : std::views::enumerate(raccolta))
cosa: `std::views::enumerate` affianca a ogni elemento la sua posizione. È l’alternativa al contatore a mano quando servono sia indice sia valore.
cerca: indice enumerate views::enumerate posizione elemento contatore range for index python
concetto: ciclo.per-indice
livello: medio
da: C++23
vedi: cpp.for-zip

Prima di C++23 si scrive `for (std::size_t i = 0; i < v.size(); ++i)` e si legge `v[i]`.

```cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

std::vector<std::string> nomi{"Anna", "Marco"};
for (auto [i, nome] : std::views::enumerate(nomi)) {
    std::println("{}: {}", i, nome);
}
```

```uscita
0: Anna
1: Marco
```

## Ripetere finché una condizione è vera {#while}
sintassi: while (condizione) { … }
cosa: Controlla la condizione prima di ogni giro: se è falsa fin dall’inizio il corpo non gira mai. Ricordati di far cambiare la condizione dentro il ciclo.
cerca: while ciclo finché condizione ripetere indefinito sentinella
concetto: ciclo.finche
livello: base

```cpp
#include <print>

int n = 100;
int passi = 0;
while (n > 1) {
    n /= 2;
    ++passi;
}
std::println("{}", passi);
```

```uscita
6
```

## Ripetere almeno una volta con do … while {#do-while}
sintassi: do { … } while (condizione);
cosa: Il corpo gira una volta e poi la condizione decide se ripetere. Serve quando devi fare qualcosa prima di poter controllare. Il punto e virgola finale è obbligatorio.
cerca: do while almeno una volta ciclo post condizione menu
concetto: ciclo.fai-finche
livello: base

```cpp
#include <print>

int tentativo = 0;
do {
    ++tentativo;
    std::println("tentativo {}", tentativo);
} while (tentativo < 3);
```

```uscita
tentativo 1
tentativo 2
tentativo 3
```

## Uscire da un ciclo con break {#break}
sintassi: break;
cosa: `break` interrompe subito il ciclo più interno e il programma prosegue dopo di esso.
cerca: break interrompere uscire ciclo fermare stop trovato
concetto: ciclo.interrompi
livello: base

In due cicli annidati `break` esce solo da quello interno: per uscire da entrambi metti i cicli in una funzione e usa `return`.

```cpp
#include <print>
#include <vector>

std::vector<int> numeri{3, 8, 12, 5};
for (int n : numeri) {
    if (n > 10) {
        std::println("trovato {}", n);
        break;
    }
}
```

```uscita
trovato 12
```

## Saltare al giro successivo con continue {#continue}
sintassi: continue;
cosa: `continue` salta il resto del corpo e passa al giro successivo. Nel `for` esegue comunque il passo di incremento.
cerca: continue saltare giro successivo ignorare elemento ciclo
concetto: ciclo.continua
livello: base

```cpp
#include <print>

for (int i = 1; i <= 6; ++i) {
    if (i % 2 == 0) {
        continue;
    }
    std::println("{}", i);
}
```

```uscita
1
3
5
```

## Contare a salti o all’indietro {#for-passo}
sintassi: for (int i = 10; i > 0; i -= 3)
cosa: Il passo del `for` può essere qualsiasi espressione: `i += 2` salta di due, `--i` conta all’indietro. Con i numeri senza segno attenzione a non scendere sotto zero.
cerca: contare all'indietro passo salto decremento countdown for step
livello: base

```cpp
#include <print>

for (int i = 10; i > 0; i -= 3) {
    std::print("{} ", i);
}
std::println("");
```

```uscita
10 7 4 1 
```

## Scorrere con gli iteratori {#for-iteratori}
sintassi: for (auto it = v.begin(); it != v.end(); ++it)
cosa: Un iteratore è un «puntatore» a un elemento: `*it` legge il valore e `++it` avanza. È ciò che il range-for usa dietro le quinte.
cerca: iteratore iterator begin end ciclo cbegin rbegin avanzare puntatore elemento
livello: medio
vedi: cpp.for-inverso

```cpp
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30};
for (auto it = v.begin(); it != v.end(); ++it) {
    std::print("{} ", *it);
}
std::println("");
```

```uscita
10 20 30 
```

## Scorrere una raccolta all’indietro {#for-inverso}
sintassi: raccolta | std::views::reverse
cosa: La vista `reverse` presenta gli elementi in ordine inverso, senza copiarli né modificare la raccolta.
cerca: reverse views::reverse inverso all'indietro rbegin rend contrario ordine ciclo views
livello: medio
da: C++20
vedi: cpp.vector-inverti

La vista non copia e non modifica il vettore: `std::println("{}", v | std::views::reverse)` la stampa direttamente.

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3};
for (int n : v | std::views::reverse) {
    std::print("{} ", n);
}
std::println("");
```

```uscita
3 2 1 
```

## Generare una sequenza di numeri {#for-iota}
sintassi: std::views::iota(inizio, fine)
cosa: `iota` produce i numeri da `inizio` a `fine` escluso, senza costruire un vettore. Si combina con altre viste come `filter` o `transform`.
cerca: iota range intervallo sequenza numeri generare python range 1..n views
concetto: ciclo.intervallo
livello: medio
da: C++20

```cpp
#include <print>
#include <ranges>

for (int n : std::views::iota(1, 6)) {
    std::print("{} ", n);
}
std::println("");
```

```uscita
1 2 3 4 5 
```

## Scorrere due raccolte insieme {#for-zip}
sintassi: std::views::zip(a, b)
cosa: `zip` accoppia gli elementi di due raccolte con lo stesso indice. Si ferma quando finisce la più corta.
cerca: zip views::zip due raccolte insieme coppie parallelo affiancare due vettori
concetto: ciclo.coppie
livello: medio
da: C++23
vedi: cpp.for-indice

```cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

std::vector<std::string> nomi{"Anna", "Marco"};
std::vector<int> eta{34, 41};
for (auto [nome, anni] : std::views::zip(nomi, eta)) {
    std::println("{} {}", nome, anni);
}
```

```uscita
Anna 34
Marco 41
```
