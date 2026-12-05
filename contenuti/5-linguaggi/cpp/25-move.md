---
argomento: move
titolo: Semantica di spostamento
intro: Valori lvalue e rvalue, std::move, costruttore di spostamento, regola dello 0, del 3 e del 5, perfect forwarding.
---

## Distinguere lvalue e rvalue {#move-valori}
sintassi: void f(T&) · void f(T&&)
cosa: Un lvalue ha un nome e un indirizzo (`x`); un rvalue è un valore temporaneo (`5`, `x + 1`). Con `T&&` una funzione sceglie un comportamento diverso per i temporanei, di cui può «rubare» le risorse.
cerca: lvalue rvalue riferimento rvalue && temporaneo overload valore categoria move semantics
livello: medio
da: C++11
vedi: cpp.move-std

```cpp
#include <print>

void descrivi(int&) { std::println("lvalue"); }
void descrivi(int&&) { std::println("rvalue"); }

int main() {
    int x = 5;
    descrivi(x);
    descrivi(5);
    descrivi(x + 1);
}
```

```uscita
lvalue
rvalue
rvalue
```

## Spostare invece di copiare con std::move {#move-std}
sintassi: std::move(oggetto)
cosa: `std::move` non sposta nulla: trasforma l’oggetto in un rvalue, così il costruttore di spostamento può rubarne il contenuto. Il buffer cambia proprietario e non viene copiato.
cerca: std::move spostare trasferire senza copiare rvalue cast utility ownership vector buffer
concetto: oggetto.sposta
livello: medio
da: C++11
vedi: cpp.move-costruttore, cpp.move-riuso-dopo

```cpp
#include <print>
#include <utility>
#include <vector>

std::vector<int> a(1000, 7);
const int* dati = a.data();
std::vector<int> b = std::move(a);
std::println("{}", b.data() == dati);
std::println("{}", b.size());
```

```uscita
true
1000
```

## Scrivere un costruttore di spostamento {#move-costruttore}
sintassi: Classe(Classe&& altro) noexcept
cosa: Il costruttore di spostamento riceve un rvalue e prende le sue risorse invece di duplicarle. Marcalo `noexcept`: `std::vector` lo usa durante la crescita solo se non può lanciare.
cerca: move constructor costruttore spostamento rvalue noexcept classe copia spostamento rubare
livello: medio
da: C++11
vedi: cpp.move-assegnazione, cpp.move-regola-cinque

```cpp
#include <print>
#include <utility>

struct Buffer {
    Buffer() = default;
    Buffer(const Buffer&) { std::println("copia"); }
    Buffer(Buffer&&) noexcept { std::println("sposta"); }
};

int main() {
    Buffer a;
    Buffer b = a;
    Buffer c = std::move(a);
}
```

```uscita
copia
sposta
```

## Scrivere l’assegnazione di spostamento {#move-assegnazione}
sintassi: Classe& operator=(Classe&& altro) noexcept
cosa: L’assegnazione di spostamento vale quando l’oggetto esiste già e riceve un rvalue. Deve liberare le risorse attuali, prendere quelle dell’altro e restituire `*this`.
cerca: move assignment operator= spostamento assegnazione rvalue noexcept classe risorse
livello: medio
da: C++11
vedi: cpp.move-costruttore

```cpp
#include <print>
#include <utility>

struct Buffer {
    Buffer() = default;
    Buffer(const Buffer&) = default;
    Buffer& operator=(const Buffer&) { std::println("per copia"); return *this; }
    Buffer& operator=(Buffer&&) noexcept { std::println("per spostamento"); return *this; }
};

int main() {
    Buffer a, b;
    b = a;
    b = std::move(a);
}
```

```uscita
per copia
per spostamento
```

## Riusare un oggetto dopo averlo spostato {#move-riuso-dopo}
sintassi: a = std::move(b); a = nuovoValore;
cosa: Un oggetto spostato resta valido ma con contenuto non specificato. Puoi riassegnarlo o distruggerlo; non leggere il suo valore sperando che sia vuoto, tranne per `unique_ptr` che diventa nullo.
cerca: moved-from dopo move stato valido non specificato riassegnare riuso oggetto spostato
livello: medio
vedi: cpp.move-std

```cpp
#include <print>
#include <string>
#include <utility>

std::string a = "contatto";
std::string b = std::move(a);
a = "nuovo";
std::println("{} {}", a, b);
```

```uscita
nuovo contatto
```

## Lasciare tutto al compilatore: regola dello zero {#move-regola-zero}
sintassi: struct Classe { std::string nome; std::vector<T> dati; };
cosa: Se i membri sono già tipi che gestiscono la loro memoria (`string`, `vector`, `unique_ptr`), non scrivere distruttore né copia né spostamento: quelli generati dal compilatore sono corretti.
cerca: regola dello zero rule of zero compilatore genera copia spostamento distruttore raii
livello: medio
vedi: cpp.move-regola-cinque

```cpp
#include <print>
#include <string>
#include <type_traits>
#include <vector>

struct Rubrica {
    std::string nome;
    std::vector<std::string> contatti;
};

int main() {
    std::println("{}", std::is_nothrow_move_constructible_v<Rubrica>);
    std::println("{}", std::is_copy_constructible_v<Rubrica>);
}
```

```uscita
true
true
```

## Scrivere una classe con la regola del cinque {#move-regola-cinque}
tipo: ricetta
cosa: Una classe che possiede memoria con `new[]` definisce cinque funzioni insieme: distruttore, copia, spostamento e le due assegnazioni. La regola del tre è la stessa senza quelle di spostamento.
cerca: regola cinque rule of five three distruttore copia spostamento assegnazione puntatore
concetto: oggetto.copia-profonda
livello: avanzato
vedi: cpp.move-regola-zero, cpp.move-costruttore

### 1. Distruttore e costruttore
cosa: Il costruttore alloca, il distruttore libera: la risorsa segue la vita dell’oggetto.

```cpp
explicit Array(std::size_t n) : n_{n}, dati_{new int[n]{}} {}
~Array() { delete[] dati_; }
```

### 2. Copia profonda
cosa: Il costruttore di copia alloca un nuovo buffer e copia i valori; senza di esso due oggetti libererebbero lo stesso puntatore.

```cpp
Array(const Array& altro) : n_{altro.n_}, dati_{new int[altro.n_]} {
    std::copy(altro.dati_, altro.dati_ + n_, dati_);
}
```

### 3. Spostamento
cosa: Il costruttore di spostamento ruba il puntatore e lascia l’altro vuoto. `std::exchange` assegna e restituisce il vecchio valore in un colpo solo.

```cpp
Array(Array&& altro) noexcept
    : n_{std::exchange(altro.n_, 0)}, dati_{std::exchange(altro.dati_, nullptr)} {}
```

### 4. Assegnazioni
cosa: Entrambe passano da `scambia`: la copia lavora su un temporaneo (copy and swap), lo spostamento scambia direttamente.

```cpp
Array& operator=(const Array& altro) { Array copia{altro}; scambia(copia); return *this; }
Array& operator=(Array&& altro) noexcept { scambia(altro); return *this; }
```

### Completo

```cpp
#include <algorithm>
#include <cstddef>
#include <print>
#include <utility>

class Array {
public:
    explicit Array(std::size_t n) : n_{n}, dati_{new int[n]{}} {}
    ~Array() { delete[] dati_; }
    Array(const Array& altro) : n_{altro.n_}, dati_{new int[altro.n_]} {
        std::copy(altro.dati_, altro.dati_ + n_, dati_);
    }
    Array(Array&& altro) noexcept
        : n_{std::exchange(altro.n_, 0)}, dati_{std::exchange(altro.dati_, nullptr)} {}
    Array& operator=(const Array& altro) { Array copia{altro}; scambia(copia); return *this; }
    Array& operator=(Array&& altro) noexcept { scambia(altro); return *this; }
    int& operator[](std::size_t i) { return dati_[i]; }
    std::size_t size() const { return n_; }

private:
    void scambia(Array& altro) noexcept {
        std::swap(n_, altro.n_);
        std::swap(dati_, altro.dati_);
    }
    std::size_t n_;
    int* dati_;
};

int main() {
    Array a(3);
    for (std::size_t i = 0; i < 3; ++i) a[i] = static_cast<int>(i) + 1;
    Array b = a;
    Array c = std::move(a);
    b = c;
    std::println("{} {} {}", b[0], c[2], a.size());
}
```

```uscita
1 3 0
```

## Rendere un tipo non copiabile {#move-vieta-copia}
sintassi: Classe(const Classe&) = delete; Classe(Classe&&) = default;
cosa: `= delete` vieta una funzione: il compilatore rifiuta ogni tentativo di copia. Un tipo solo spostabile esprime la proprietà esclusiva, come fa `unique_ptr`.
cerca: delete default non copiabile move-only proprietà esclusiva vietare copia is_copy_constructible
livello: medio
da: C++11
vedi: cpp.move-regola-cinque, cpp.classe-default-delete

```cpp
#include <print>
#include <type_traits>

struct Handle {
    Handle() = default;
    Handle(const Handle&) = delete;
    Handle(Handle&&) = default;
};

int main() {
    std::println("{}", std::is_copy_constructible_v<Handle>);
    std::println("{}", std::is_move_constructible_v<Handle>);
}
```

```uscita
false
true
```

## Inoltrare gli argomenti senza perdere il tipo {#move-forward}
sintassi: template <typename T> void f(T&& x) { g(std::forward<T>(x)); }
cosa: Un parametro `T&&` di un template accetta lvalue e rvalue (riferimento universale). `std::forward<T>` li inoltra con la stessa categoria: è il perfect forwarding di `make_unique` ed `emplace_back`.
cerca: forward perfect forwarding riferimento universale forwarding reference template inoltrare categoria valore
livello: avanzato
da: C++11
vedi: cpp.move-valori

```cpp
#include <print>
#include <utility>

void stampa(const int&) { std::println("lvalue"); }
void stampa(int&&) { std::println("rvalue"); }

template <typename T>
void inoltra(T&& x) { stampa(std::forward<T>(x)); }

int main() {
    int n = 1;
    inoltra(n);
    inoltra(2);
}
```

```uscita
lvalue
rvalue
```

## Restituire un oggetto per valore senza std::move {#move-ritorno}
sintassi: return Tipo{…}; · return locale;
cosa: Restituire un temporaneo non copia né sposta: dal C++17 l’oggetto nasce direttamente nella variabile del chiamante. Scrivere `return std::move(locale);` anzi lo peggiora.
cerca: copy elision rvo nrvo return valore restituire std::move inutile ottimizzazione ritorno temporaneo
livello: medio
da: C++17
vedi: cpp.move-std

```cpp prepara
#include <print>

struct Tracer {
    Tracer() { std::println("costruito"); }
    Tracer(const Tracer&) { std::println("copia"); }
    Tracer(Tracer&&) noexcept { std::println("sposta"); }
};
```

```cpp
Tracer fabbrica() { return Tracer{}; }

int main() {
    Tracer t = fabbrica();
    std::println("creato");
}
```

```uscita
costruito
creato
```

## Spostare un oggetto in un vector {#move-contenitore}
sintassi: v.push_back(std::move(x)) · v.emplace_back(argomenti…)
cosa: `push_back(x)` copia, `push_back(std::move(x))` sposta, `emplace_back(args…)` costruisce l’elemento direttamente nel contenitore, senza temporanei.
cerca: push_back emplace_back move vector copia spostamento costruire sul posto contenitore efficienza
livello: medio
vedi: cpp.move-std

```cpp prepara
#include <print>

struct Tracer {
    Tracer() { std::println("costruito"); }
    Tracer(const Tracer&) { std::println("copia"); }
    Tracer(Tracer&&) noexcept { std::println("sposta"); }
};
```

```cpp
#include <print>
#include <utility>
#include <vector>

int main() {
    std::vector<Tracer> v;
    v.reserve(3);
    Tracer t;
    v.push_back(t);
    v.push_back(std::move(t));
    v.emplace_back();
}
```

```uscita
costruito
copia
sposta
costruito
```
