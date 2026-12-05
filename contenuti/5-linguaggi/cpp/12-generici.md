---
argomento: generici
titolo: Template, concept e generici
intro: Funzioni e classi generiche con i template, vincoli con concept e requires, parametri variadici e if constexpr.
---

## Scrivere una funzione generica {#template-funzione}
sintassi: template <typename T> T nome(T a, T b) { … }
cosa: Un template di funzione descrive il codice una volta sola per qualunque tipo. Il compilatore genera la versione giusta a ogni chiamata, deducendo `T` dagli argomenti.
cerca: template typename generic generica funzione deduzione parametro tipo istanziazione
concetto: interfaccia.generico-funzione
livello: base
vedi: cpp.template-deduzione, cpp.template-classe

Il corpo del template deve stare nell’header: il compilatore lo deve vedere a ogni uso.

```cpp
#include <print>

template <typename T>
T massimo(T a, T b) {
    return a > b ? a : b;
}

int main() {
    std::println("{}", massimo(3, 7));
    std::println("{}", massimo(2.5, 1.5));
}
```

```uscita
7
2.5
```

## Indicare a mano il tipo di un template {#template-deduzione}
sintassi: nome<Tipo>(argomenti)
cosa: Se gli argomenti hanno tipi diversi la deduzione fallisce. Scrivendo il tipo tra `<>` lo fissi tu e gli argomenti vengono convertiti.
cerca: template argomenti espliciti deduzione fallita ambiguo conversione tipo angolari
livello: base
vedi: cpp.template-funzione

```cpp
#include <print>

template <typename T>
T massimo(T a, T b) { return a > b ? a : b; }

int main() {
    // massimo(3, 4.5) non compila: T sarebbe int e double insieme
    std::println("{}", massimo<double>(3, 4.5));
}
```

```uscita
4.5
```

## Scrivere una classe generica {#template-classe}
sintassi: template <typename T> class Nome { … };
cosa: Una classe template ha uno o più tipi come parametri. Per usarla scrivi il tipo tra `<>`: `Scatola<int>` e `Scatola<std::string>` sono due tipi distinti.
cerca: template class struct generica contenitore parametro tipo istanza angolari
concetto: interfaccia.generico-tipo
livello: base
vedi: cpp.template-ctad

```cpp
#include <print>
#include <string>

template <typename T>
struct Scatola {
    T valore;
    void stampa() const { std::println("[{}]", valore); }
};

int main() {
    Scatola<int> a{42};
    Scatola<std::string> b{"Anna"};
    a.stampa();
    b.stampa();
}
```

```uscita
[42]
[Anna]
```

## Usare un numero come parametro del template {#template-valore}
sintassi: template <typename T, std::size_t N> …
cosa: Un parametro non-tipo è un valore noto in compilazione, tipicamente una dimensione. È così che `std::array<T, N>` conosce la sua lunghezza.
cerca: template non-type parametro valore dimensione size_t array compilazione costante
livello: medio
vedi: cpp.template-funzione

```cpp
#include <array>
#include <print>

template <typename T, std::size_t N>
T somma(const std::array<T, N>& v) {
    T totale{};
    for (const T& x : v) totale += x;
    return totale;
}

int main() {
    std::array<int, 4> numeri{1, 2, 3, 4};
    std::println("{}", somma(numeri));
}
```

```uscita
10
```

## Specializzare un template per un tipo {#template-specializzazione}
sintassi: template <> Tipo nome<TipoPreciso>() { … }
cosa: La specializzazione completa fornisce un’implementazione diversa per un tipo preciso. Il template generico resta valido per tutti gli altri.
cerca: specializzazione template specialization esplicita caso particolare tipo diverso
livello: avanzato
vedi: cpp.template-if-constexpr

Per le funzioni di solito sono meglio l’overload o `if constexpr`: le specializzazioni non partecipano alla scelta dell’overload.

```cpp
#include <print>
#include <string>

template <typename T>
std::string nome() { return "altro"; }

template <>
std::string nome<int>() { return "intero"; }

int main() {
    std::println("{} {}", nome<int>(), nome<double>());
}
```

```uscita
intero altro
```

## Accettare un numero qualunque di tipi {#template-variadico}
sintassi: template <typename... Tipi> void f(const Tipi&... valori)
cosa: Il pacchetto di parametri `Tipi...` raccoglie zero o più argomenti. `sizeof...(valori)` li conta e `(espressione, ...)` applica un’operazione a ognuno.
cerca: variadic template parameter pack sizeof elenco argomenti variabili ellissi
livello: medio
vedi: cpp.template-fold, cpp.funzione-variadica

```cpp
#include <print>

template <typename... Tipi>
void elenca(const Tipi&... valori) {
    std::println("{} valori", sizeof...(valori));
    (std::println("- {}", valori), ...);
}

int main() {
    elenca(1, 2.5, "ciao");
}
```

```uscita
3 valori
- 1
- 2.5
- ciao
```

## Combinare un pacchetto con una fold expression {#template-fold}
sintassi: (valori + ...) · (... && valori) · (valori , ...)
cosa: La fold expression applica un operatore a tutto il pacchetto in una riga, senza ricorsione. Funziona con quasi tutti gli operatori binari: qui `&&` controlla che tutti i valori siano positivi.
cerca: fold expression variadic operatore pacchetto riduzione and or virgola tutti
livello: medio
da: C++17
vedi: cpp.template-variadico, cpp.funzione-variadica

Con un pacchetto vuoto la fold su `&&` vale `true` e quella su `||` vale `false`.

```cpp
#include <print>

template <typename... Numeri>
bool tuttiPositivi(Numeri... n) {
    return ((n > 0) && ...);
}

int main() {
    std::println("{}", tuttiPositivi(1, 2, 3));
    std::println("{}", tuttiPositivi(1, -2, 3));
}
```

```uscita
true
false
```

## Definire un concept {#concept-definisci}
sintassi: template <typename T> concept Nome = condizione<T>;
cosa: Un concept dà un nome a un requisito sui tipi ed è un valore `bool` valutato in compilazione. Combini le condizioni con `&&` e `||`.
cerca: concept requisito vincolo tipo compilazione integral floating_point concepts
livello: medio
da: C++20
vedi: cpp.concept-vincolo, cpp.requires-espressione

```cpp
#include <concepts>
#include <print>

template <typename T>
concept Numero = std::integral<T> || std::floating_point<T>;

int main() {
    std::println("{}", Numero<int>);
    std::println("{}", Numero<double>);
    std::println("{}", Numero<const char*>);
}
```

```uscita
true
true
false
```

## Limitare i tipi ammessi con un concept {#concept-vincolo}
sintassi: template <NomeConcept T> … · void f(NomeConcept auto x)
cosa: Al posto di `typename` scrivi il concept: il template accetta solo i tipi che lo soddisfano. Con un tipo sbagliato l’errore del compilatore è breve e chiaro.
cerca: concept vincolo constraint limitare tipi template errore leggibile restringere
concetto: interfaccia.vincolo
livello: medio
da: C++20
vedi: cpp.concept-definisci, cpp.requires-clausola

```cpp
#include <concepts>
#include <print>

template <typename T>
concept Numero = std::integral<T> || std::floating_point<T>;

template <Numero T>
T doppio(T x) { return x * 2; }

int main() {
    std::println("{} {}", doppio(21), doppio(1.25));
    // doppio("ciao") non compila: manca il vincolo Numero
}
```

```uscita
42 2.5
```

## Aggiungere un vincolo con requires {#requires-clausola}
sintassi: template <typename T> requires condizione · funzione(…) requires condizione
cosa: La clausola `requires` mette una condizione booleana sul template, subito dopo l’elenco dei parametri oppure in coda alla firma della funzione.
cerca: requires clausola constraint condizione trailing vincolo template integral
livello: medio
da: C++20
vedi: cpp.concept-vincolo

```cpp
#include <concepts>
#include <print>

template <typename T>
    requires std::integral<T>
T quadrato(T x) { return x * x; }

template <typename T>
T cubo(T x) requires std::integral<T> { return x * x * x; }

int main() {
    std::println("{} {}", quadrato(7), cubo(3));
}
```

```uscita
49 27
```

## Richiedere operazioni con una requires expression {#requires-espressione}
sintassi: requires(T x) { x.metodo(); { x + x } -> std::same_as<T>; }
cosa: Una requires expression elenca le operazioni che il tipo deve saper fare. È vera se tutte compilano e, dove indicato, hanno il tipo richiesto.
cerca: requires expression duck typing interfaccia metodo operazione convertible_to same_as tipo restituito
concetto: interfaccia.definisci
livello: avanzato
da: C++20
vedi: cpp.concept-definisci

```cpp
#include <concepts>
#include <print>
#include <string>
#include <vector>

template <typename T>
concept HaSize = requires(const T& c) {
    { c.size() } -> std::convertible_to<std::size_t>;
};

int main() {
    std::println("{} {} {}", HaSize<std::string>, HaSize<std::vector<int>>, HaSize<int>);
}
```

```uscita
true true false
```

## Funzione generica con auto nei parametri {#auto-abbreviato}
sintassi: void f(std::integral auto n) · void g(auto x)
cosa: Un parametro `auto` rende la funzione un template senza scrivere `template <…>`. Davanti ad `auto` puoi mettere un concept per vincolare il tipo.
cerca: auto parametro abbreviata function template generica concept integral abbreviated
livello: base
da: C++20
vedi: cpp.concept-vincolo

```cpp
#include <concepts>
#include <print>

void stampaDoppio(std::integral auto n) {
    std::println("{}", n * 2);
}

int main() {
    stampaDoppio(21);
    stampaDoppio(7L);
}
```

```uscita
42
14
```

## Scegliere il codice in base al tipo {#template-if-constexpr}
sintassi: if constexpr (condizione) { … } else { … }
cosa: `if constexpr` valuta la condizione in compilazione e scarta il ramo falso: nel ramo scartato il codice può anche non compilare per quel tipo.
cerca: if constexpr is_integral is_floating_point type_traits ramo compilazione tipo condizionale
livello: medio
da: C++17
vedi: cpp.template-specializzazione

```cpp
#include <print>
#include <type_traits>

template <typename T>
const char* tipoDi(const T&) {
    if constexpr (std::is_integral_v<T>) return "intero";
    else if constexpr (std::is_floating_point_v<T>) return "reale";
    else return "altro";
}

int main() {
    std::println("{} {} {}", tipoDi(5), tipoDi(2.5), tipoDi("x"));
}
```

```uscita
intero reale altro
```

## Lasciare dedurre i tipi della classe {#template-ctad}
sintassi: std::pair coppia{1, 2.5}; · std::vector v{1, 2, 3};
cosa: Dal C++17 il compilatore deduce gli argomenti di una classe template dal costruttore (CTAD): non serve più scrivere `std::pair<int, double>`.
cerca: ctad class template argument deduction deduzione classe pair vector tipi omessi
livello: base
da: C++17
vedi: cpp.template-classe

```cpp
#include <print>
#include <utility>
#include <vector>

std::pair coppia{1, 2.5};
std::vector valori{10, 20, 30};
std::println("{} {}", coppia.second, valori.size());
```

```uscita
2.5 3
```

## Dare un nome corto a un template con using {#template-alias}
sintassi: template <typename T> using Nome = tipo<T>;
cosa: Un alias template abbrevia un tipo lungo lasciando libero un parametro: `PerNome<int>` diventa `std::map<std::string, int>`.
cerca: alias template using typedef abbreviare tipo lungo map parametro
livello: medio
vedi: cpp.template-classe

```cpp
#include <map>
#include <print>
#include <string>

template <typename T>
using PerNome = std::map<std::string, T>;

int main() {
    PerNome<int> eta{{"Anna", 34}, {"Marco", 41}};
    std::println("{}", eta["Marco"]);
}
```

```uscita
41
```
