---
argomento: funzioni
titolo: Funzioni
intro: Definire funzioni, passare i parametri, overload, lambda, std::function e ricorsione.
---

## Definire una funzione {#funzione-definisci}
sintassi: tipoRestituito nome(tipo parametro, …) { … return valore; }
cosa: Una funzione ha un tipo di ritorno, un nome e i parametri con il loro tipo. Va definita (o dichiarata) prima di essere usata.
cerca: funzione definire return restituire parametri chiamare metodo procedura void
concetto: funzione.definisci
livello: base
vedi: cpp.funzione-dichiarazione

Una funzione `void` non restituisce niente: `return;` senza valore la termina.

```cpp
#include <print>

int somma(int a, int b) {
    return a + b;
}

int main() {
    std::println("{}", somma(3, 4));
}
```

```uscita
7
```

## Dichiarare una funzione prima di definirla {#funzione-dichiarazione}
sintassi: tipoRestituito nome(tipo, tipo);
cosa: Il prototipo annuncia nome, parametri e tipo di ritorno. Permette di chiamare la funzione prima della sua definizione, che può stare dopo `main` o in un altro file `.cpp`.
cerca: prototipo dichiarazione forward declaration funzione prima definizione header not declared scope
livello: base
vedi: cpp.header-crea

Nei progetti con più file i prototipi stanno nei file `.hpp`.

```cpp
#include <print>

int doppio(int n);

int main() {
    std::println("{}", doppio(21));
}

int doppio(int n) {
    return n * 2;
}
```

```uscita
42
```

## Passare un parametro per valore {#funzione-per-valore}
sintassi: void f(int n)
cosa: Per default la funzione riceve una copia: modificare il parametro non cambia la variabile del chiamante.
cerca: passaggio per valore copia parametro non modifica originale by value
livello: base
vedi: cpp.funzione-per-riferimento

```cpp
#include <print>

void incrementa(int n) {
    n += 1;
}

int main() {
    int x = 5;
    incrementa(x);
    std::println("{}", x);
}
```

```uscita
5
```

## Passare un parametro per riferimento {#funzione-per-riferimento}
sintassi: void f(int& n)
cosa: Con `&` la funzione lavora sulla variabile originale: ogni modifica si vede fuori. Serve anche per restituire un risultato attraverso un parametro.
cerca: passaggio per riferimento reference modifica originale parametro di uscita by reference &
livello: base

```cpp
#include <print>

void incrementa(int& n) {
    n += 1;
}

int main() {
    int x = 5;
    incrementa(x);
    std::println("{}", x);
}
```

```uscita
6
```

## Passare oggetti grandi con const& {#funzione-const-ref}
sintassi: void f(const std::string& testo)
cosa: Un `const&` evita la copia e vieta la modifica: è il modo normale di passare stringhe, vettori e oggetti grandi in sola lettura.
cerca: const reference parametro evitare copia stringa vettore sola lettura efficienza
livello: base

I tipi piccoli (`int`, `double`, `char`) si passano per valore: copiarli costa quanto un riferimento.

```cpp
#include <print>
#include <string>

std::size_t lunghezza(const std::string& testo) {
    return testo.size();
}

int main() {
    std::string nome = "Anna Bianchi";
    std::println("{}", lunghezza(nome));
}
```

```uscita
12
```

## Dare un valore predefinito a un parametro {#funzione-predefiniti}
sintassi: void f(int a, int b = 10)
cosa: Un parametro con valore predefinito si può omettere nella chiamata. I parametri predefiniti vanno sempre in fondo alla lista.
cerca: parametro predefinito default argument opzionale valore di default omettere
concetto: funzione.parametri-predefiniti
livello: base

Il valore predefinito si scrive solo nel prototipo, non di nuovo nella definizione.

```cpp
#include <print>
#include <string>

std::string saluta(const std::string& nome, const std::string& formula = "Ciao") {
    return formula + ", " + nome;
}

int main() {
    std::println("{}", saluta("Anna"));
    std::println("{}", saluta("Marco", "Buongiorno"));
}
```

```uscita
Ciao, Anna
Buongiorno, Marco
```

## Scrivere funzioni con lo stesso nome {#funzione-overload}
sintassi: int f(int) · double f(double) · int f(int, int)
cosa: L’overload permette più funzioni con lo stesso nome ma parametri diversi. Il compilatore sceglie in base ai tipi e al numero degli argomenti.
cerca: overload sovraccarico funzione stesso nome parametri diversi polimorfismo statico
concetto: funzione.sovraccarico
livello: medio

Il solo tipo di ritorno non distingue due overload.

```cpp
#include <print>

int area(int lato) { return lato * lato; }
int area(int base, int altezza) { return base * altezza; }
double area(double raggio) { return 3.14 * raggio * raggio; }

int main() {
    std::println("{} {} {}", area(3), area(2, 5), area(1.0));
}
```

```uscita
9 10 3.14
```

## Restituire più valori {#funzione-piu-valori}
sintassi: std::pair<A, B> · std::tuple<A, B, C> · struct Risultato { … }
cosa: Una funzione restituisce un solo oggetto, ma può essere una `std::pair`, una `std::tuple` o una `struct`. Il binding strutturato lo spacchetta.
cerca: restituire più valori pair tuple struct risultato multiplo output binding strutturato
concetto: funzione.restituisci-piu
livello: medio

Con più di due valori una `struct` con nomi chiari è più leggibile di una tupla.

```cpp
#include <algorithm>
#include <print>
#include <utility>

std::pair<int, int> minMax(int a, int b, int c) {
    int minimo = std::min({a, b, c});
    int massimo = std::max({a, b, c});
    return {minimo, massimo};
}

int main() {
    auto [piccolo, grande] = minMax(7, 2, 9);
    std::println("{} {}", piccolo, grande);
}
```

```uscita
2 9
```

## Passare una struttura come parametri nominati {#funzione-parametri-nominati}
sintassi: f({.campo = valore, .altro = valore})
cosa: Con una struct di opzioni e gli inizializzatori designati puoi chiamare la funzione scrivendo i nomi dei parametri. I campi omessi usano il valore predefinito.
cerca: parametri nominati named arguments designated initializers opzioni struct c++20 designati
concetto: funzione.parametri-nominati
livello: medio
da: C++20

I campi vanno scritti nello stesso ordine in cui sono dichiarati.

```cpp
#include <print>

struct Opzioni { int decimali = 2; const char* valuta = "EUR"; };

void stampa(double x, Opzioni o = {}) {
    std::println("{:.{}f} {}", x, o.decimali, o.valuta);
}

int main() {
    stampa(3.14159);
    stampa(3.14159, {.decimali = 4, .valuta = "USD"});
}
```

```uscita
3.14 EUR
3.1416 USD
```

## Accettare un numero variabile di argomenti {#funzione-variadica}
sintassi: template <typename... Tipi> auto f(Tipi... argomenti)
cosa: Un template variadico accetta quanti argomenti vuoi, anche di tipi diversi. Una fold expression come `(args + ...)` li combina con un operatore.
cerca: variadic template argomenti variabili parameter pack fold expression numero variabile varargs ellipsis
concetto: funzione.parametri-variabili
livello: avanzato
da: C++17
vedi: cpp.template-variadico, cpp.template-fold

Se gli argomenti sono tutti dello stesso tipo, `std::initializer_list<int>` è più semplice.

```cpp
#include <print>

template <typename... Tipi>
auto somma(Tipi... argomenti) {
    return (argomenti + ...);
}

int main() {
    std::println("{}", somma(1, 2, 3, 4));
    std::println("{}", somma(1.5, 2));
}
```

```uscita
10
3.5
```

## Scrivere una funzione senza nome con una lambda {#lambda-base}
sintassi: [](parametri) { corpo }
cosa: Una lambda è una funzione anonima definita sul posto. Si assegna a una variabile con `auto` e si chiama come una funzione.
cerca: lambda lambdas funzione anonima closure cattura arrow function inline callable
concetto: funzione.anonima
livello: base
vedi: cpp.lambda-cattura, cpp.funzione-std-function

Il tipo di ritorno si deduce dal `return`: scrivilo (`-> double`) solo se i return hanno tipi diversi.

```cpp
#include <print>

auto quadrato = [](int n) { return n * n; };
auto somma = [](int a, int b) { return a + b; };
std::println("{} {}", quadrato(5), somma(2, 3));
```

```uscita
25 5
```

## Far ricordare delle variabili a una lambda {#lambda-cattura}
sintassi: [x, &y, =, &](…) { … }
cosa: Tra le quadre si dichiara cosa la lambda cattura dall’ambiente: `[x]` copia, `[&x]` fa un riferimento, `[=]` copia tutto, `[&]` riferimenti a tutto.
cerca: lambda cattura capture closure ambiente variabili riferimento copia mutable scope
concetto: funzione.chiusura
livello: medio
vedi: cpp.lambda-cattura-valore, cpp.lambda-cattura-riferimento, cpp.lambda-mutable

Una lambda che cattura per copia non può modificare la copia, a meno che non sia dichiarata `mutable`.

```cpp
#include <print>

int main() {
    int soglia = 10;
    int chiamate = 0;
    auto maggiore = [soglia, &chiamate](int n) {
        ++chiamate;
        return n > soglia;
    };
    std::println("{} {}", maggiore(5), maggiore(20));
    std::println("{}", chiamate);
}
```

```uscita
false true
2
```

## Descrivere il tipo di una funzione {#funzione-std-function}
sintassi: std::function<tipoRitorno(tipoParametri)>
cosa: `std::function` contiene qualunque funzione, lambda o oggetto chiamabile con quella firma. Si può salvare in un membro o in un contenitore.
cerca: std::function callback funzione come valore tipo funzione puntatore a funzione lambda wrapper
concetto: funzione.tipo-funzione
livello: medio

`std::function` costa un po’ più di una lambda diretta: per un parametro usato solo subito, un template è più veloce.

```cpp
#include <functional>
#include <print>
#include <vector>

int main() {
    std::vector<std::function<int(int)>> operazioni{
        [](int n) { return n + 1; },
        [](int n) { return n * 10; },
    };
    for (const auto& f : operazioni) {
        std::println("{}", f(5));
    }
}
```

```uscita
6
50
```

## Passare una funzione come parametro {#funzione-passa-funzione}
sintassi: void f(std::function<…> g) · template <typename F> void f(F g)
cosa: Per accettare una lambda come parametro usa `std::function` oppure un template: il template evita il costo di `std::function`.
cerca: callback passare funzione parametro lambda argomento funzione ordine superiore higher order
concetto: funzione.passa-funzione
livello: medio

```cpp
#include <print>

template <typename Funzione>
void ripeti(int volte, Funzione azione) {
    for (int i = 0; i < volte; ++i) {
        azione(i);
    }
}

int main() {
    ripeti(3, [](int i) { std::println("giro {}", i); });
}
```

```uscita
giro 0
giro 1
giro 2
```

## Fissare alcuni argomenti con bind_front {#funzione-bind-front}
sintassi: std::bind_front(funzione, argomenti…)
cosa: Crea una nuova funzione con i primi argomenti già fissati: chiamarla con quelli rimanenti equivale a chiamare l’originale con tutti.
cerca: bind_front bind applicazione parziale partial application currying fissare argomenti
concetto: funzione.applicazione-parziale
livello: avanzato
da: C++20

Una lambda fa lo stesso ed è spesso più chiara.

```cpp
#include <functional>
#include <print>

int potenza(int base, int esponente) {
    int r = 1;
    for (int i = 0; i < esponente; ++i) r *= base;
    return r;
}

int main() {
    auto dueAllaN = std::bind_front(potenza, 2);
    std::println("{} {}", dueAllaN(3), dueAllaN(10));
}
```

```uscita
8 1024
```

## Scrivere una funzione ricorsiva {#funzione-ricorsiva}
sintassi: int f(int n) { if (n <= 1) return 1; return n * f(n - 1); }
cosa: Una funzione ricorsiva richiama sé stessa. Ci vuole un caso base che ferma la ricorsione, altrimenti la pila di chiamate si esaurisce.
cerca: ricorsione ricorsiva fattoriale fibonacci caso base stack overflow chiamata sé stessa
concetto: funzione.ricorsione
livello: base

Per un ciclo da milioni di giri usa un `for`: ogni chiamata ricorsiva occupa memoria sulla pila.

```cpp
#include <print>

long long fattoriale(int n) {
    if (n <= 1) return 1;
    return n * fattoriale(n - 1);
}

int main() {
    std::println("{}", fattoriale(5));
    std::println("{}", fattoriale(15));
}
```

```uscita
120
1307674368000
```

## Memorizzare i risultati di una funzione {#funzione-memoizza}
sintassi: static std::unordered_map<K, V> cache;
cosa: Una variabile `static` dentro la funzione vive fra una chiamata e l’altra: ci si salva ogni risultato calcolato per non rifarlo.
cerca: memoize memoizzazione cache static risultati fibonacci unordered_map prestazioni
concetto: funzione.memoizza
livello: avanzato

```cpp
#include <print>
#include <unordered_map>

long long fib(int n) {
    static std::unordered_map<int, long long> cache;
    if (n < 2) return n;
    if (auto it = cache.find(n); it != cache.end()) return it->second;
    return cache[n] = fib(n - 1) + fib(n - 2);
}

int main() {
    std::println("{}", fib(50));
}
```

```uscita
12586269025
```

## Impedire che il risultato venga ignorato {#funzione-nodiscard}
sintassi: [[nodiscard]] tipo funzione(…)
cosa: `[[nodiscard]]` fa avvisare il compilatore se chiami la funzione e butti via il valore restituito: utile quando ignorarlo è quasi sempre un errore.
cerca: nodiscard attributo avvisa ignorare valore restituito warning risultato scartato
livello: medio
da: C++17

Applicalo a funzioni che restituiscono codici di errore o risultati puri, come `empty()` e `std::find`.

```cpp
#include <print>

[[nodiscard]] int dividi(int a, int b) {
    return a / b;
}

int main() {
    // dividi(6, 3);   avviso: valore ignorato
    int r = dividi(6, 3);
    std::println("{}", r);
}
```

```uscita
2
```

## Lasciar dedurre il tipo restituito {#funzione-auto-ritorno}
sintassi: auto nome(parametri) { return …; }
cosa: Con `auto` come tipo di ritorno il compilatore lo deduce dal `return`. Tutti i `return` devono dare lo stesso tipo.
cerca: auto ritorno deduzione tipo restituito trailing return decltype(auto) funzione
livello: medio
da: C++14

Per le funzioni pubbliche di una libreria scrivi il tipo: è parte del contratto e rende leggibile l’interfaccia.

```cpp
#include <print>

auto media(int a, int b) {
    return (a + b) / 2.0;
}

int main() {
    std::println("{}", media(7, 10));
}
```

```uscita
8.5
```
