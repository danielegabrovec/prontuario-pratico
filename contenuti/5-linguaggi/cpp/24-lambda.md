---
argomento: lambda
titolo: Lambda
intro: Funzioni anonime con catture, mutable, parametri auto, ricorsione, std::function e chiamata immediata.
---

## Catturare una variabile per valore {#lambda-cattura-valore}
sintassi: [x](…) { … }
cosa: Le parentesi quadre dicono quali variabili esterne la lambda può usare. Con `[x]` ne tiene una copia fatta alla creazione: cambiare l’originale dopo non la tocca.
cerca: cattura valore capture copia variabile esterna closure chiusura lambda quadre
livello: base
vedi: cpp.lambda-cattura-riferimento, cpp.lambda-cattura-tutto

```cpp
#include <print>

int fattore = 3;
auto perFattore = [fattore](int x) { return x * fattore; };
fattore = 100;
std::println("{}", perFattore(5));
```

```uscita
15
```

## Catturare una variabile per riferimento {#lambda-cattura-riferimento}
sintassi: [&x](…) { … }
cosa: Con `[&x]` la lambda lavora sulla variabile vera, quindi può modificarla. La variabile deve restare viva finché la lambda viene usata.
cerca: cattura riferimento capture reference modificare variabile esterna lambda dangling accumulare
livello: base
vedi: cpp.lambda-cattura-valore

Se restituisci o conservi una lambda che cattura un locale per riferimento, il riferimento diventa pendente.

```cpp
#include <print>

int totale = 0;
auto aggiungi = [&totale](int x) { totale += x; };
aggiungi(5);
aggiungi(7);
std::println("{}", totale);
```

```uscita
12
```

## Catturare tutto con = e & {#lambda-cattura-tutto}
sintassi: [=] · [&] · [&, x] · [=, &y]
cosa: `[=]` cattura per valore tutto ciò che la lambda usa, `[&]` per riferimento. Puoi fare un’eccezione per una variabile: `[&, extra]` cattura `extra` per valore.
cerca: cattura predefinita capture default tutto copia riferimento mista lambda this
livello: medio
vedi: cpp.lambda-cattura-valore, cpp.lambda-cattura-riferimento

Dentro una classe, `[=]` non copia i membri: cattura `this`. Per copiare l’oggetto in C++20 scrivi `[*this]`.

```cpp
#include <print>

int base = 10, extra = 5;
auto a = [=] { return base + extra; };
auto b = [&] { base += 1; };
auto c = [&, extra] { return base + extra; };
b();
std::println("{} {}", a(), c());
```

```uscita
15 16
```

## Modificare la copia catturata con mutable {#lambda-mutable}
sintassi: [x]() mutable { … }
cosa: L’operatore di chiamata della lambda è `const`: non puoi cambiare le copie catturate. Con `mutable` puoi, e il valore resta tra una chiamata e l’altra, ma l’originale non cambia.
cerca: mutable lambda copia catturata modificare stato contatore generatore const operator()
livello: medio
vedi: cpp.lambda-cattura-valore

```cpp
#include <print>

int n = 0;
auto conta = [n]() mutable { return ++n; };
conta();
conta();
std::println("{}", conta());
std::println("{}", n);
```

```uscita
3
0
```

## Scrivere una lambda generica con auto {#lambda-generica}
sintassi: [](auto a, auto b) { … }
cosa: Con `auto` nei parametri la lambda accetta qualsiasi tipo, come un template. Ogni tipo diverso genera una versione separata.
cerca: lambda generica auto parametri template polimorfa c++14 qualunque tipo
livello: medio
da: C++14
vedi: cpp.lambda-base

```cpp
#include <print>
#include <string>

auto somma = [](auto a, auto b) { return a + b; };
std::println("{}", somma(1, 2));
std::println("{}", somma(1.5, 2.5));
std::println("{}", somma(std::string("ab"), std::string("cd")));
```

```uscita
3
4
abcd
```

## Indicare il tipo restituito {#lambda-tipo-ritorno}
sintassi: [](parametri) -> Tipo { … }
cosa: Se i `return` hanno tipi diversi la deduzione fallisce. Con `-> Tipo` imponi il tipo e i valori vengono convertiti.
cerca: lambda tipo ritorno trailing return type freccia deduzione return diversi conversione
livello: medio
vedi: cpp.lambda-base

```cpp
#include <print>

auto misto = [](bool intero) -> double {
    if (intero) return 1;
    return 2.5;
};
std::println("{} {}", misto(true), misto(false));
```

```uscita
1 2.5
```

## Calcolare una costante con una lambda immediata {#lambda-iife}
sintassi: const T x = [&] { … }();
cosa: Chiamare la lambda subito dopo averla scritta (le `()` finali) permette di calcolare una variabile `const` con `if` e cicli. Il risultato non si può più modificare.
cerca: iife lambda immediata invocata subito inizializzare const calcolo complesso blocco
livello: medio
vedi: cpp.lambda-base

```cpp
#include <print>

int punteggio = 75;
const int livello = [&] {
    if (punteggio >= 90) return 3;
    if (punteggio >= 60) return 2;
    return 1;
}();
std::println("livello {}", livello);
```

```uscita
livello 2
```

## Scrivere una lambda ricorsiva con this auto {#lambda-ricorsiva-this}
sintassi: [](this auto self, int n) { … self(n - 1) … }
cosa: Con il parametro esplicito `this auto self` (C++23) la lambda può richiamare se stessa senza `std::function`. È la forma più semplice e veloce.
cerca: lambda ricorsiva deducing this self fattoriale ricorsione c++23 auto self
livello: avanzato
da: C++23
vedi: cpp.lambda-ricorsiva-function

```cpp
#include <print>

auto fattoriale = [](this auto self, int n) -> int {
    return n <= 1 ? 1 : n * self(n - 1);
};
std::println("{}", fattoriale(5));
```

```uscita
120
```

## Scrivere una lambda ricorsiva con std::function {#lambda-ricorsiva-function}
sintassi: std::function<int(int)> f = [&f](int n) { … f(n - 1) … };
cosa: Una lambda non può nominare se stessa: la metti in una `std::function` e la catturi per riferimento. Funziona anche prima del C++23, ma è più lenta.
cerca: lambda ricorsiva std::function fibonacci cattura riferimento ricorsione prima di c++23
livello: medio
vedi: cpp.lambda-ricorsiva-this

```cpp
#include <functional>
#include <print>

std::function<int(int)> fib = [&fib](int n) {
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
};
std::println("{}", fib(10));
```

```uscita
55
```

## Passare una lambda a un algoritmo {#lambda-passa-algoritmo}
sintassi: std::sort(inizio, fine, [](const T& a, const T& b) { return … });
cosa: Gli algoritmi della libreria standard accettano funzioni come criterio. Una lambda scritta sul posto evita di definire una funzione separata.
cerca: lambda comparatore sort criterio algoritmo callback passare funzione ordinare lunghezza
livello: base
vedi: cpp.vector-find-if, cpp.vector-ordina-per

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

std::vector<std::string> nomi{"Giulia", "Anna", "Marco"};
std::sort(nomi.begin(), nomi.end(),
    [](const std::string& a, const std::string& b) { return a.size() < b.size(); });
std::println("{}", nomi);
```

```uscita
["Anna", "Marco", "Giulia"]
```

## Spostare un oggetto dentro una lambda {#lambda-capture-init}
sintassi: [nome = espressione](…) { … }
cosa: La cattura con inizializzazione crea un membro della lambda da qualsiasi espressione. È il modo per portare dentro un oggetto non copiabile, come un `unique_ptr`, con `std::move`.
cerca: init capture cattura inizializzazione move unique_ptr lambda spostare non copiabile c++14 generalizzata
livello: avanzato
da: C++14
vedi: cpp.uptr-sposta

```cpp
#include <memory>
#include <print>
#include <utility>

auto p = std::make_unique<int>(42);
auto legge = [dato = std::move(p)] { return *dato; };
std::println("{}", legge());
std::println("{}", p == nullptr);
```

```uscita
42
true
```

## Convertire una lambda in puntatore a funzione {#lambda-puntatore}
sintassi: int (*f)(int) = [](int x) { return x + 1; };
cosa: Una lambda che non cattura nulla si converte in un normale puntatore a funzione: serve per le API del C che chiedono una callback, come `qsort`.
cerca: lambda puntatore funzione function pointer callback qsort api conversione senza catture
livello: avanzato
vedi: cpp.lambda-base

```cpp
#include <cstdlib>
#include <print>

int v[] = {30, 10, 20};
std::qsort(v, 3, sizeof(int), [](const void* a, const void* b) {
    int x = *static_cast<const int*>(a), y = *static_cast<const int*>(b);
    return (x > y) - (x < y);
});
std::println("{} {} {}", v[0], v[1], v[2]);
```

```uscita
10 20 30
```
