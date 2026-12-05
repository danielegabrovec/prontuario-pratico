---
argomento: ranges
titolo: Ranges e viste
intro: Pipeline con l’operatore | e viste pigre: filter, transform, take, drop, iota, chunk, fold e ranges::to. Split, join_with, zip, enumerate e reverse sono nei temi Testi e Cicli.
---

## Filtrare con views::filter {#vista-filter}
sintassi: contenitore | std::views::filter(predicato)
cosa: Una vista `filter` mostra solo gli elementi che rispettano il predicato, senza copiarli né modificare il contenitore. Il calcolo avviene mentre scorri la vista.
cerca: views filter ranges filtrare pipeline vista pigra predicato include ranges c++20
livello: base
da: C++20
vedi: cpp.vista-transform, cpp.vista-to, cpp.vector-filtra

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
auto pari = v | std::views::filter([](int n) { return n % 2 == 0; });
for (int n : pari) std::println("{}", n);
```

```uscita
2
4
6
```

## Trasformare con views::transform {#vista-transform}
sintassi: contenitore | std::views::transform(funzione)
cosa: Una vista `transform` applica la funzione a ogni elemento quando lo leggi. Con `std::println` una vista di questo tipo si stampa direttamente come lista.
cerca: views transform map trasformare ogni elemento pipeline ranges vista funzione
livello: base
da: C++20
vedi: cpp.vista-filter, cpp.vector-trasforma

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
auto quadrati = v | std::views::transform([](int n) { return n * n; });
std::println("{}", quadrati);
```

```uscita
[1, 4, 9, 16, 25, 36]
```

## Prendere o saltare i primi elementi {#vista-take-drop}
sintassi: std::views::take(n) · std::views::drop(n)
cosa: `take(n)` tiene i primi `n` elementi, `drop(n)` li salta e tiene il resto. Se ne hai meno di `n` non è un errore: ottieni quelli che ci sono.
cerca: take drop primi n saltare fetta slice paginazione views ranges prefisso
livello: base
da: C++20
vedi: cpp.vista-pipeline

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
std::println("{}", v | std::views::take(3));
std::println("{}", v | std::views::drop(2));
std::println("{}", v | std::views::drop(1) | std::views::take(2));
```

```uscita
[1, 2, 3]
[3, 4, 5, 6]
[2, 3]
```

## Generare una sequenza infinita con views::iota {#vista-iota}
sintassi: std::views::iota(da) · std::views::iota(da, fino)
cosa: Senza il secondo argomento `iota(da)` produce una sequenza infinita, che si limita con `take`. Con due argomenti arriva fino a `fino` escluso.
cerca: iota sequenza numeri intervallo range infinita generatore lazy views conteggio
livello: base
da: C++20
vedi: cpp.for-iota, cpp.algo-iota

```cpp
#include <print>
#include <ranges>

std::println("{}", std::views::iota(1, 6));
std::println("{}", std::views::iota(10) | std::views::take(3));
for (int i : std::views::iota(0, 3)) std::println("giro {}", i);
```

```uscita
[1, 2, 3, 4, 5]
[10, 11, 12]
giro 0
giro 1
giro 2
```

## Concatenare le viste in una pipeline {#vista-pipeline}
sintassi: sorgente | views::filter(…) | views::transform(…) | views::take(n)
cosa: L’operatore `|` concatena le viste da sinistra a destra. Il lavoro è pigro: su una sorgente infinita si calcolano solo gli elementi che servono.
cerca: pipeline pipe operatore concatenare views composizione filter transform take pigro lazy catena
concetto: funzione.composizione
livello: medio
da: C++20
vedi: cpp.vista-to, cpp.vista-pigra

```cpp
#include <print>
#include <ranges>

auto risultato = std::views::iota(1)
    | std::views::filter([](int n) { return n % 3 == 0; })
    | std::views::transform([](int n) { return n * 10; })
    | std::views::take(4);
std::println("{}", risultato);
```

```uscita
[30, 60, 90, 120]
```

## Copiare una vista in un contenitore {#vista-to}
sintassi: vista | std::ranges::to<std::vector>() · std::ranges::to<std::string>()
cosa: Le viste non possiedono i dati: per conservare il risultato lo copi in un contenitore vero con `ranges::to`, per esempio `std::vector` o `std::string`.
cerca: ranges::to materializzare vista vector contenitore collect copiare risultato c++23 string set
livello: medio
da: C++23
vedi: cpp.vista-filter, cpp.vector-filtra

```cpp
#include <print>
#include <ranges>
#include <string>

std::string parola = "stella";
auto rovescia = parola | std::views::reverse | std::ranges::to<std::string>();
auto inizio = parola | std::views::take(3) | std::ranges::to<std::string>();
std::println("{} {}", rovescia, inizio);
```

```uscita
allets ste
```

## Dividere in gruppi di dimensione fissa con chunk {#vista-chunk}
sintassi: contenitore | std::views::chunk(n)
cosa: `chunk(n)` produce sottogruppi di `n` elementi consecutivi; l’ultimo può essere più corto. Utile per paginare o elaborare a blocchi.
cerca: chunk gruppi blocchi pagine dimensione fissa dividere batch c++23 views suddividere
concetto: lista.pagina
livello: medio
da: C++23
vedi: cpp.vista-take-drop

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
for (auto gruppo : v | std::views::chunk(4))
    std::println("{}", gruppo);
```

```uscita
[1, 2, 3, 4]
[5, 6]
```

## Ridurre un intervallo con ranges::fold_left {#vista-fold}
sintassi: std::ranges::fold_left(intervallo, iniziale, operazione)
cosa: Combina tutti gli elementi da sinistra a destra, partendo dal valore iniziale: somma, prodotto o qualsiasi riduzione. Accetta anche una vista.
cerca: fold_left fold riduzione somma ranges c++23 reduce accumulate intervallo operazione
concetto: lista.riduci
livello: medio
da: C++23
vedi: cpp.vector-somma, cpp.algo-reduce

```cpp
#include <algorithm>
#include <functional>
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
std::println("{}", std::ranges::fold_left(v, 0, std::plus<>{}));
auto dispari = v | std::views::filter([](int n) { return n % 2 != 0; });
std::println("{}", std::ranges::fold_left(dispari, 0, std::plus<>{}));
```

```uscita
21
9
```

## Ricordare che le viste sono pigre {#vista-pigra}
sintassi: auto vista = contenitore | std::views::filter(…);
cosa: Una vista non calcola nulla finché non la scorri e guarda sempre lo stato attuale del contenitore. Se lo modifichi dopo averla creata, la vista lo vede.
cerca: vista pigra lazy view non possiede riferimento contenitore modificato dangling temporaneo
livello: avanzato
da: C++20
vedi: cpp.vista-filter

Non creare una vista da un contenitore temporaneo che sparisce: la vista punterebbe a memoria già liberata.

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4};
auto grandi = v | std::views::filter([](int n) { return n > 2; });
v.push_back(10);
for (int n : grandi) std::println("{}", n);
```

```uscita
3
4
10
```
