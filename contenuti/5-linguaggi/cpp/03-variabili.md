---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: Dichiarare variabili, scegliere il tipo, costanti, riferimenti, valori opzionali e conversioni.
---

## Dichiarare una variabile {#variabile-dichiara}
sintassi: tipo nome = valore;
cosa: In C++ ogni variabile ha un tipo fisso, scelto alla dichiarazione. Una variabile locale senza valore iniziale contiene spazzatura: inizializzala sempre.
cerca: dichiarare variabile int double bool char inizializzare tipo assegnare
concetto: variabile.dichiara
livello: base
vedi: cpp.variabile-graffe, cpp.variabile-auto

```cpp
#include <print>
#include <string>

int eta = 34;
double prezzo = 9.5;
bool attivo = true;
char iniziale = 'A';
std::string nome = "Anna";
std::println("{} {} {} {} {}", eta, prezzo, attivo, iniziale, nome);
```

```uscita
34 9.5 true A Anna
```

## Conoscere i tipi fondamentali {#tipi-fondamentali}
sintassi: int · long long · double · float · char · bool · std::size_t
cosa: I tipi numerici hanno dimensioni che dipendono dalla piattaforma; `sizeof` le mostra in byte. Su GCC a 64 bit: `int` 4, `long long` 8, `double` 8.
cerca: int long short unsigned float double char bool sizeof dimensione byte limiti
livello: base
vedi: cpp.numeri-limiti

Per dimensioni garantite usa i tipi di `<cstdint>`: `std::int32_t`, `std::uint64_t`.

```cpp
#include <print>

std::println("int {}", sizeof(int));
std::println("long long {}", sizeof(long long));
std::println("double {}", sizeof(double));
std::println("char {}", sizeof(char));
```

```uscita
int 4
long long 8
double 8
char 1
```

## Lasciare dedurre il tipo con auto {#variabile-auto}
sintassi: auto nome = espressione;
cosa: `auto` fa dedurre il tipo al compilatore dal valore iniziale. Il tipo resta fisso e statico: non è una variabile dinamica.
cerca: auto deduzione tipo inferenza decltype type deduction var
concetto: variabile.tipo-inferito
livello: base
da: C++11

`auto` toglie il riferimento e il `const`: per tenerli scrivi `const auto&`.

```cpp
#include <print>
#include <string>

auto eta = 34;
auto prezzo = 9.5;
auto nome = std::string{"Anna"};
std::println("{} {} {}", eta, prezzo, nome);
```

```uscita
34 9.5 Anna
```

## Inizializzare con le graffe {#variabile-graffe}
sintassi: tipo nome{valore};
cosa: L’inizializzazione con le graffe funziona per ogni tipo e vieta le conversioni che perdono dati (narrowing): `int x{3.5};` non compila.
cerca: brace initialization uniforme graffe init narrowing parentesi lista inizializzatori
livello: base
da: C++11

Con i contenitori le graffe scelgono la lista di valori: `std::vector<int> v{3, 0}` ha due elementi, `v(3, 0)` ne ha tre.

```cpp
#include <print>
#include <vector>

int eta{34};
double prezzo{9.5};
std::vector<int> voti{28, 30, 27};
std::println("{} {} {}", eta, prezzo, voti);
```

```uscita
34 9.5 [28, 30, 27]
```

## Dichiarare una costante con const {#variabile-const}
sintassi: const tipo nome = valore;
cosa: Una variabile `const` non può essere modificata dopo l’inizializzazione: il compilatore blocca ogni assegnazione.
cerca: costante const immutabile sola lettura read only non modificabile
concetto: variabile.costante
livello: base
vedi: cpp.variabile-constexpr

```cpp
#include <print>

const int massimo = 100;
// massimo = 200;   errore di compilazione
std::println("{}", massimo);
```

```uscita
100
```

## Costanti calcolate in compilazione con constexpr {#variabile-constexpr}
sintassi: constexpr tipo nome = espressione;
cosa: `constexpr` impone che il valore sia noto in compilazione. Una funzione `constexpr` può girare in compilazione o a runtime.
cerca: constexpr costante compilazione compile time static_assert calcolo
livello: medio
da: C++11
vedi: cpp.variabile-consteval

```cpp
#include <array>
#include <print>

constexpr int quadrato(int n) { return n * n; }

int main() {
    constexpr int lato = 4;
    std::array<int, quadrato(lato)> celle{};
    static_assert(quadrato(5) == 25);
    std::println("{}", celle.size());
}
```

```uscita
16
```

## Forzare il calcolo in compilazione con consteval {#variabile-consteval}
sintassi: consteval tipo funzione(parametri) { … }
cosa: Una funzione `consteval` deve essere valutata in compilazione: chiamarla con un valore noto solo a runtime è un errore.
cerca: consteval immediate function compile time constinit forzare compilazione
livello: avanzato
da: C++20

Per una variabile globale inizializzata in compilazione ma modificabile usa `constinit`.

```cpp
#include <print>

consteval int doppio(int n) { return n * 2; }

int main() {
    constexpr int valore = doppio(21);
    std::println("{}", valore);
}
```

```uscita
42
```

## Creare un riferimento {#variabile-riferimento}
sintassi: tipo& nome = variabile;
cosa: Un riferimento è un altro nome per una variabile esistente: leggere o scrivere il riferimento agisce sull’originale. Non può essere nullo né riassegnato.
cerca: riferimento reference alias & lvalue puntatore differenza
livello: base
vedi: cpp.variabile-riferimento-const

```cpp
#include <print>

int eta = 34;
int& alias = eta;
alias = 35;
std::println("{} {}", eta, alias);
```

```uscita
35 35
```

## Riferimento a costante {#variabile-riferimento-const}
sintassi: const tipo& nome = valore;
cosa: Un `const&` dà accesso in sola lettura senza copiare. Può legarsi anche a un valore temporaneo, allungandone la vita.
cerca: const reference riferimento costante evitare copia lettura temporaneo lifetime
livello: base

Per leggere dati grandi (stringhe, vettori) senza copiarli usa quasi sempre `const T&`.

```cpp
#include <print>
#include <string>

std::string nome = "Anna Bianchi";
const std::string& vista = nome;
const std::string& temporaneo = std::string{"Marco"};
std::println("{} {}", vista, temporaneo);
```

```uscita
Anna Bianchi Marco
```

## Conoscere il tipo di una variabile {#variabile-tipo-di}
sintassi: decltype(espressione) · std::is_same_v<A, B>
cosa: `decltype` restituisce il tipo di un’espressione in compilazione. Con `std::is_same_v` lo confronti con un altro tipo.
cerca: decltype typeid tipo di type check is_same_v tipo deduzione nome
concetto: variabile.tipo-di
livello: medio

`typeid(x).name()` esiste ma con GCC restituisce nomi decorati come `i` per `int`: poco leggibili.

```cpp
#include <print>
#include <type_traits>

auto prezzo = 9.5;
std::println("{}", std::is_same_v<decltype(prezzo), double>);
std::println("{}", std::is_same_v<decltype(prezzo), int>);
```

```uscita
true
false
```

## Dare un nome a un tipo {#variabile-using-alias}
sintassi: using Nome = tipo;
cosa: `using` crea un alias di tipo: utile per abbreviare tipi lunghi come `std::map<std::string, std::vector<int>>`.
cerca: using typedef alias tipo sinonimo rinominare tipo
livello: base

```cpp
#include <map>
#include <print>
#include <string>
#include <vector>

using Voti = std::map<std::string, std::vector<int>>;

Voti voti{{"Anna", {28, 30}}};
std::println("{}", voti["Anna"].size());
```

```uscita
2
```

## Rappresentare un valore che può mancare {#optional-crea}
sintassi: std::optional<T> nome = valore · std::nullopt
cosa: `std::optional<T>` contiene un `T` oppure niente. È il modo moderno di dire «forse c’è un valore», senza codici speciali come -1.
cerca: optional nullopt valore assente null nullable opzionale maybe
concetto: variabile.nullo
livello: medio
da: C++17
vedi: cpp.optional-leggi

```cpp
#include <optional>
#include <print>

std::optional<int> eta = 34;
std::optional<int> sconosciuta = std::nullopt;
std::println("{} {}", eta.has_value(), sconosciuta.has_value());
```

```uscita
true false
```

## Leggere un optional con un valore di riserva {#optional-leggi}
sintassi: opt.value_or(riserva) · if (opt) { *opt }
cosa: `value_or` restituisce il valore contenuto oppure la riserva. `*opt` lo legge, ma è un errore se l’optional è vuoto.
cerca: optional value_or value dereferenziare bad_optional_access riserva default controllare
concetto: variabile.valore-riserva
livello: medio
da: C++17

`opt.value()` lancia l’eccezione `std::bad_optional_access` se è vuoto; `*opt` invece non controlla.

```cpp
#include <optional>
#include <print>

std::optional<int> eta;
std::println("{}", eta.value_or(-1));
eta = 34;
if (eta) {
    std::println("{}", *eta);
}
```

```uscita
-1
34
```

## Convertire un valore con static_cast {#variabile-static-cast}
sintassi: static_cast<tipo>(valore)
cosa: Converte esplicitamente tra tipi compatibili, per esempio da `int` a `double` o da `double` a `int` (che tronca i decimali).
cerca: cast conversione tipo static_cast cast stile C troncamento int double
concetto: variabile.converti-tipo
livello: base

Evita il cast in stile C `(int)x`: `static_cast` si cerca facilmente e controlla più errori.

```cpp
#include <print>

int tot = 7;
int n = 2;
double media = static_cast<double>(tot) / n;
int troncato = static_cast<int>(3.99);
std::println("{} {}", media, troncato);
```

```uscita
3.5 3
```

## Estrarre i membri con il binding strutturato {#variabile-binding}
sintassi: auto [a, b] = coppia;
cosa: Il binding strutturato spacchetta una coppia, una tupla, un array o una struct in variabili con nome, in una riga.
cerca: structured binding destrutturare pair tuple spacchettare auto [a,b] decomposizione
concetto: variabile.destruttura
livello: medio
da: C++17

Con `auto&` i nomi diventano riferimenti agli elementi: modificarli modifica l’originale.

```cpp
#include <print>
#include <string>
#include <utility>

std::pair<int, std::string> voce{1, "Anna"};
auto [id, nome] = voce;
std::println("{} {}", id, nome);
```

```uscita
1 Anna
```

## Definire un elenco di valori fissi {#variabile-enum-class}
sintassi: enum class Nome { A, B, C };
cosa: `enum class` definisce valori con nome dentro il proprio ambito: `Gruppo::Amici`. Non si converte in `int` di nascosto.
cerca: enum enumerazione enum class valori fissi costanti nominate scoped
concetto: variabile.enumerazione
livello: base

Il valore sottostante si legge con `static_cast<int>(valore)`.

```cpp
#include <print>

enum class Gruppo { Famiglia, Amici, Lavoro };

Gruppo g = Gruppo::Amici;
std::println("{}", static_cast<int>(g));
if (g == Gruppo::Amici) {
    std::println("sono amici");
}
```

```uscita
1
sono amici
```

## Scambiare due variabili {#variabile-swap}
sintassi: std::swap(a, b)
cosa: Scambia il contenuto di due variabili dello stesso tipo, senza variabile d’appoggio.
cerca: swap scambiare invertire due valori utility scambio
livello: base

```cpp
#include <print>
#include <utility>

int a = 1;
int b = 2;
std::swap(a, b);
std::println("{} {}", a, b);
```

```uscita
2 1
```
