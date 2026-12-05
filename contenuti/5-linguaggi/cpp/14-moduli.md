---
argomento: moduli
titolo: Header, compilazione separata e namespace
intro: Dividere il codice in header e sorgenti, collegarlo, organizzarlo con i namespace e un cenno ai moduli C++20.
---

## Includere un header tuo {#header-crea}
sintassi: #include "nome.hpp"
cosa: Un header (`.hpp`) raccoglie dichiarazioni e funzioni `inline` da condividere. `#include` incolla il suo testo nel file prima della compilazione.
cerca: header hpp include intestazione condividere codice file separati dichiarazione inline multiple definition
concetto: modulo.importa
livello: base
vedi: cpp.header-guardia, cpp.include-forme

Una funzione definita in un header deve essere `inline`, altrimenti due file che lo includono la definiscono due volte e il linker protesta.

```text prepara
file: saluto.hpp
#pragma once
#include <string>

inline std::string saluta(const std::string& nome) {
    return "Ciao, " + nome + "!";
}
```

```cpp
#include <print>
#include "saluto.hpp"

int main() {
    std::println("{}", saluta("Anna"));
}
```

```uscita
Ciao, Anna!
```

## Proteggere un header dalle inclusioni doppie {#header-guardia}
sintassi: #pragma once · #ifndef NOME / #define NOME / #endif
cosa: Se lo stesso header arriva due volte nello stesso file, i tipi risulterebbero ridefiniti. La guardia (`#pragma once` o `#ifndef`) fa includere il testo una volta sola.
cerca: include guard pragma once ifndef define endif ridefinizione doppia inclusione header
livello: base
vedi: cpp.header-crea

`#pragma once` è più breve e lo capiscono tutti i compilatori correnti; `#ifndef` è la forma del linguaggio.

```text prepara
file: punto.hpp
#ifndef PUNTO_HPP
#define PUNTO_HPP
struct Punto { int x; int y; };
#endif
```

```cpp
#include <print>
#include "punto.hpp"
#include "punto.hpp"

int main() {
    Punto p{3, 4};
    std::println("{} {}", p.x, p.y);
}
```

```uscita
3 4
```

## Scegliere tra <> e virgolette nell’include {#include-forme}
sintassi: #include <intestazione> · #include "file.hpp"
cosa: Le parentesi angolari cercano nelle cartelle del compilatore e della libreria standard. Le virgolette cercano prima accanto al file corrente e poi, se non trovano nulla, come le angolari.
cerca: include angolari virgolette ricerca percorso header sistema -I No such file
livello: base
vedi: cpp.header-crea, cpp.compila-librerie

```text prepara
file: costanti.hpp
#pragma once
constexpr int MAX_CONTATTI = 8;
```

```cpp
#include <print>        // libreria standard
#include "costanti.hpp" // header del progetto

int main() {
    std::println("massimo {} contatti", MAX_CONTATTI);
}
```

```uscita
massimo 8 contatti
```

## Compilare più file separatamente {#compila-separata}
sintassi: g++ -c file.cpp -o file.o · g++ a.o b.o -o programma
cosa: `-c` compila senza collegare e produce un file oggetto `.o`. Il collegamento finale unisce gli oggetti: se cambi un solo `.cpp` ricompili solo quello.
cerca: compilazione separata object file -c linker collegamento build incrementale gpp
livello: medio
prova: fermo
vedi: cpp.compila-piu-file

```bash
g++ -std=c++23 -Wall -Wextra -c saluto.cpp -o saluto.o
g++ -std=c++23 -Wall -Wextra -c main.cpp -o main.o
g++ main.o saluto.o -o app
./app
```

## Compilare più sorgenti con un solo comando {#compila-piu-file}
sintassi: g++ main.cpp saluto.cpp -o programma
cosa: Se elenchi tutti i `.cpp`, `g++` li compila e li collega in una volta. È il modo più rapido per un piccolo progetto.
cerca: g++ più file sorgenti compilare collegare main.cpp comando eseguibile
concetto: build.compila
livello: base
prova: fermo
vedi: cpp.compila-separata

Gli `.hpp` non vanno nel comando: li include il compilatore tramite `#include`.

```bash
g++ -std=c++23 -Wall -Wextra main.cpp saluto.cpp -o app
./app
```

## Indicare cartelle e librerie al compilatore {#compila-librerie}
sintassi: g++ -Icartella -Lcartella -llibreria
cosa: `-I` aggiunge una cartella di header, `-L` una cartella di librerie, `-l` collega una libreria per nome (`-lsqlite3` cerca `libsqlite3`). L’ordine conta: le librerie vanno dopo i sorgenti.
cerca: -I -L -l linker libreria include path collegare libsqlite3 undefined reference
livello: medio
prova: fermo
vedi: cpp.include-forme

```bash
g++ -std=c++23 main.cpp -Iinclude -Llib -lsqlite3 -o app
```

## Raggruppare i nomi in un namespace {#namespace-crea}
sintassi: namespace nome { … } · nome::elemento
cosa: Un namespace dà un prefisso ai nomi e evita collisioni tra librerie. Fuori dal blocco li raggiungi con l’operatore `::`.
cerca: namespace spazio dei nomi prefisso collisione scope risoluzione operatore definire
concetto: modulo.pacchetto
livello: base
vedi: cpp.namespace-annidato, cpp.namespace-using

```cpp
#include <print>

namespace geometria {
    constexpr double PI = 3.14159;
    double areaCerchio(double r) { return PI * r * r; }
}

int main() {
    std::println("{:.2f}", geometria::areaCerchio(2));
}
```

```uscita
12.57
```

## Importare solo alcuni nomi con using {#namespace-using}
sintassi: using std::nome; · using namespace std;
cosa: La using-declaration porta nel file un nome preciso e lo scrivi senza prefisso. Evita `using namespace std;`, soprattutto negli header: importa migliaia di nomi e crea ambiguità.
cerca: using declaration using namespace std importare nome senza prefisso ambiguità header
concetto: modulo.importa-nome
livello: base
vedi: cpp.namespace-alias

```cpp
#include <print>
#include <string>

using std::println;
using std::string;

int main() {
    string nome = "Anna";
    println("{}", nome);
}
```

```uscita
Anna
```

## Dare un nome corto a un namespace {#namespace-alias}
sintassi: namespace corto = nome::lungo;
cosa: Un alias di namespace abbrevia percorsi lunghi come `std::chrono` o `std::filesystem`, senza importarne i nomi.
cerca: alias namespace abbreviare chrono filesystem fs nome corto
concetto: modulo.alias
livello: base
vedi: cpp.namespace-using, cpp.fs-elenca-cartella

```cpp
#include <chrono>
#include <print>

namespace sc = std::chrono;

int main() {
    auto durata = sc::seconds{90};
    std::println("{}", sc::duration_cast<sc::minutes>(durata).count());
}
```

```uscita
1
```

## Annidare namespace {#namespace-annidato}
sintassi: namespace a::b::c { … }
cosa: Dal C++17 scrivi un namespace annidato in una riga sola con `::`, senza aprire e chiudere un blocco per ogni livello.
cerca: namespace annidato nested a::b cartelle struttura progetto modulo pacchetto
livello: medio
da: C++17
vedi: cpp.namespace-crea

```cpp
#include <print>

namespace app::util {
    int doppio(int x) { return x * 2; }
}

int main() {
    std::println("{}", app::util::doppio(21));
}
```

```uscita
42
```

## Rendere un nome privato al file {#namespace-anonimo}
sintassi: namespace { … }
cosa: Ciò che sta in un namespace senza nome è visibile solo nel file `.cpp` corrente. Sostituisce `static` per funzioni e variabili globali interne.
cerca: namespace anonimo unnamed static linkage interno privato file globale
livello: medio
vedi: cpp.namespace-crea

```cpp
#include <print>

namespace {
    int contatore = 0;
    void conta() { ++contatore; }
}

int main() {
    conta();
    conta();
    std::println("{}", contatore);
}
```

```uscita
2
```

## Definire una costante in un header con inline {#inline-costante}
sintassi: inline constexpr tipo NOME = valore;
cosa: Una variabile `inline` può essere definita in un header incluso da più file senza violare la regola della definizione unica. Dal C++17 è il modo giusto per le costanti condivise.
cerca: inline variable constexpr costante header globale ODR definizione unica condivisa
livello: medio
da: C++17
vedi: cpp.header-crea

```text prepara
file: fiscale.hpp
#pragma once
inline constexpr double IVA = 0.22;
```

```cpp
#include <print>
#include "fiscale.hpp"

int main() {
    std::println("{:.2f}", 100 * (1 + IVA));
}
```

```uscita
122.00
```

## Compilare una parte di codice solo se serve {#ifdef-condizionale}
sintassi: #ifdef NOME … #else … #endif · g++ -DNOME
cosa: Le direttive del preprocessore includono o scartano righe in base a una macro. Puoi definirla nel codice con `#define` o dal comando con `-DNOME`.
cerca: ifdef ifndef define preprocessore compilazione condizionale macro -D flag
livello: medio
vedi: cpp.compila-piu-file

```cpp
#include <print>

#define VERBOSO

int main() {
#ifdef VERBOSO
    std::println("modo verboso");
#else
    std::println("modo silenzioso");
#endif
}
```

```uscita
modo verboso
```

## Usare un nome con linkage C {#extern-c}
sintassi: extern "C" tipo nome(parametri);
cosa: `extern "C"` disattiva la decorazione dei nomi del C++: la funzione ha il nome semplice, come in C. Serve per librerie C e per chiamare codice C++ da altri linguaggi.
cerca: extern c linkage name mangling libreria c interoperabilità ffi simbolo
livello: avanzato
vedi: cpp.compila-librerie

```cpp
#include <print>

extern "C" int somma(int a, int b) { return a + b; }

int main() {
    std::println("{}", somma(2, 3));
}
```

```uscita
5
```

## Definire un modulo C++20 {#modulo-definisci}
sintassi: export module nome; · export tipo funzione(…)
cosa: Un modulo è un file con `export module` che dichiara cosa mostra all’esterno. Chi lo usa scrive `import nome;` al posto di `#include`, senza passare dal preprocessore.
cerca: modules modulo c++20 export module import cppm interface unit sostituisce include
livello: avanzato
da: C++20
prova: fermo
vedi: cpp.modulo-compila

```cpp
// saluto.cppm
module;
#include <print>
export module saluto;

export void saluta(const char* nome) {
    std::println("Ciao, {}!", nome);
}

// main.cpp
import saluto;
int main() { saluta("Anna"); }
```

## Compilare un programma con moduli {#modulo-compila}
sintassi: g++ -std=c++23 -fmodules-ts -c modulo.cppm
cosa: Il modulo va compilato prima di chi lo importa, perché il compilatore produce un file di interfaccia. Il supporto dipende da compilatore e sistema di build: per progetti veri usa CMake.
cerca: modules compilare fmodules-ts ordine dipendenze cppm interfaccia gcm cmake
livello: avanzato
da: C++20
prova: fermo
vedi: cpp.modulo-definisci

```bash
g++ -std=c++23 -fmodules-ts -c saluto.cppm
g++ -std=c++23 -fmodules-ts main.cpp saluto.o -o app
./app
```
