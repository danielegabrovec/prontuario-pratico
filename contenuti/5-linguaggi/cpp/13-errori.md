---
argomento: errori
titolo: Errori ed eccezioni
intro: try/catch/throw, eccezioni standard e proprie, RAII, noexcept e i risultati senza eccezioni con std::expected.
---

## Gestire un errore con try e catch {#eccezione-cattura}
sintassi: try { … } catch (const Tipo& e) { … }
cosa: Il codice nel blocco `try` viene eseguito; se lancia un’eccezione del tipo indicato, il controllo passa al `catch` e il programma prosegue da lì.
cerca: try catch eccezione exception gestire errore out_of_range at blocco
concetto: errore.cattura
livello: base
vedi: cpp.eccezione-lancia, cpp.eccezione-tipo-specifico

Cattura sempre per riferimento costante: per valore copia l’oggetto e perde il tipo derivato.

```cpp
#include <print>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    try {
        std::println("{}", v.at(5));
    } catch (const std::out_of_range&) {
        std::println("indice fuori dai limiti");
    }
    std::println("fine");
}
```

```uscita
indice fuori dai limiti
fine
```

## Lanciare un’eccezione {#eccezione-lancia}
sintassi: throw std::tipo_errore("messaggio");
cosa: `throw` interrompe la funzione e risale lo stack fino al primo `catch` adatto. Per gli errori scegli un tipo di `<stdexcept>`, non un `int` o una stringa.
cerca: throw lanciare eccezione invalid_argument runtime_error stdexcept segnalare errore
concetto: errore.lancia
livello: base
vedi: cpp.eccezione-cattura, cpp.eccezione-std-tipi

```cpp
#include <print>
#include <stdexcept>

double dividi(double a, double b) {
    if (b == 0) throw std::invalid_argument("divisione per zero");
    return a / b;
}

int main() {
    try {
        std::println("{}", dividi(10, 4));
        std::println("{}", dividi(1, 0));
    } catch (const std::exception& e) { std::println("errore: {}", e.what()); }
}
```

```uscita
2.5
errore: divisione per zero
```

## Gestire errori di tipo diverso {#eccezione-tipo-specifico}
sintassi: catch (const Specifico& e) { … } catch (const std::exception& e) { … }
cosa: I `catch` si provano in ordine e vince il primo che corrisponde. Metti prima i tipi più specifici e per ultimo quello generale.
cerca: catch multipli ordine specifico generale più eccezioni gerarchia derivata base
concetto: errore.tipo-specifico
livello: base
vedi: cpp.eccezione-std-tipi

```cpp
#include <print>
#include <stdexcept>

void prova(int n) {
    try {
        if (n == 1) throw std::out_of_range("fuori");
        throw std::runtime_error("generico");
    } catch (const std::out_of_range& e) {
        std::println("range: {}", e.what());
    } catch (const std::exception& e) {
        std::println("altro: {}", e.what());
    }
}

int main() { prova(1); prova(2); }
```

```uscita
range: fuori
altro: generico
```

## Leggere il messaggio con what() {#eccezione-what}
sintassi: e.what()
cosa: Ogni eccezione standard deriva da `std::exception` e il metodo virtuale `what()` restituisce il messaggio come `const char*`. Il puntatore vale finché l’eccezione è viva.
cerca: what messaggio errore std::exception testo leggere stampare base
concetto: errore.messaggio
livello: base
vedi: cpp.eccezione-cattura

```cpp
#include <print>
#include <stdexcept>

int main() {
    try {
        throw std::invalid_argument("valore negativo");
    } catch (const std::exception& e) {
        std::println("messaggio: {}", e.what());
    }
}
```

```uscita
messaggio: valore negativo
```

## Catturare qualsiasi eccezione {#eccezione-catch-tutto}
sintassi: catch (...) { … }
cosa: I puntini catturano ogni tipo lanciato, anche un `int`. Non danno accesso all’oggetto: usali per ripulire e rilanciare con `throw;`, non per nascondere i problemi.
cerca: catch ellipsis tutte eccezioni qualunque tipo puntini sconosciuto
livello: medio
vedi: cpp.eccezione-rilancia

```cpp
#include <print>

int main() {
    try {
        throw 42;
    } catch (...) {
        std::println("errore sconosciuto");
    }
}
```

```uscita
errore sconosciuto
```

## Definire un’eccezione propria {#eccezione-personalizzata}
sintassi: struct MioErrore : std::runtime_error { using std::runtime_error::runtime_error; };
cosa: Ereditare da `std::runtime_error` o `std::logic_error` dà un tipo tutto tuo che porta già il messaggio. Il `using` eredita i costruttori della base.
cerca: eccezione personalizzata custom exception derivare runtime_error classe errore propria
concetto: errore.personalizzato
livello: medio
vedi: cpp.eccezione-tipo-specifico

```cpp
#include <print>
#include <stdexcept>

struct ErroreContatto : std::runtime_error {
    using std::runtime_error::runtime_error;
};

int main() {
    try {
        throw ErroreContatto("contatto non trovato: Luca");
    } catch (const ErroreContatto& e) {
        std::println("{}", e.what());
    }
}
```

```uscita
contatto non trovato: Luca
```

## Rilanciare un’eccezione {#eccezione-rilancia}
sintassi: throw;
cosa: `throw;` senza argomenti rilancia l’eccezione in corso, identica all’originale. Serve per registrare l’errore e lasciarlo gestire a chi chiama.
cerca: rethrow rilancia propaga eccezione chiamante throw vuoto log
concetto: errore.propaga
livello: medio
vedi: cpp.eccezione-annidata

Scrivere `throw e;` invece di `throw;` crea una copia e può troncare il tipo derivato.

```cpp
#include <print>
#include <stdexcept>

void carica() {
    try { throw std::runtime_error("disco pieno"); }
    catch (const std::exception& e) {
        std::println("log: {}", e.what());
        throw;
    }
}

int main() {
    try { carica(); }
    catch (const std::exception& e) { std::println("gestito: {}", e.what()); }
}
```

```uscita
log: disco pieno
gestito: disco pieno
```

## Conoscere le eccezioni della libreria standard {#eccezione-std-tipi}
sintassi: std::logic_error · std::runtime_error · std::out_of_range · std::invalid_argument
cosa: Tutte derivano da `std::exception`. `logic_error` indica un errore del programmatore (`invalid_argument`, `out_of_range`), `runtime_error` un problema che si verifica solo a runtime.
cerca: gerarchia eccezioni standard stdexcept logic_error runtime_error is_base_of bad_alloc
livello: medio
vedi: cpp.eccezione-tipo-specifico

```cpp
#include <print>
#include <stdexcept>
#include <type_traits>

using std::is_base_of_v;

std::println("{}", is_base_of_v<std::logic_error, std::invalid_argument>);
std::println("{}", is_base_of_v<std::logic_error, std::out_of_range>);
std::println("{}", is_base_of_v<std::logic_error, std::runtime_error>);
std::println("{}", is_base_of_v<std::exception, std::runtime_error>);
```

```uscita
true
true
false
true
```

## Rilasciare una risorsa anche con un’eccezione {#eccezione-raii}
sintassi: ~Classe() { rilascia(); }
cosa: Quando un’eccezione risale lo stack, C++ distrugge gli oggetti locali e chiama i loro distruttori. Una risorsa dentro una classe (RAII) si libera da sola.
cerca: raii distruttore unwinding stack risorsa rilascio automatico destructor pulizia eccezione
concetto: errore.risorsa
livello: base
vedi: cpp.eccezione-pulizia

```cpp
#include <print>
#include <stdexcept>

struct Guardia {
    ~Guardia() { std::println("risorsa rilasciata"); }
};

int main() {
    try {
        Guardia g;
        throw std::runtime_error("guasto");
    } catch (const std::exception& e) {
        std::println("errore: {}", e.what());
    }
}
```

```uscita
risorsa rilasciata
errore: guasto
```

## Eseguire sempre una pulizia {#eccezione-pulizia}
sintassi: struct AllaFine { F azione; ~AllaFine() { azione(); } };
cosa: C++ non ha `finally`: si usa un oggetto che esegue una lambda nel distruttore. Il codice parte all’uscita dallo scope, con o senza eccezioni.
cerca: finally scope guard pulizia sempre lambda distruttore defer cleanup
concetto: errore.finalmente
livello: medio
vedi: cpp.eccezione-raii

```cpp
#include <print>

template <typename F>
struct AllaFine {
    F azione;
    ~AllaFine() { azione(); }
};

int main() {
    AllaFine fine{[] { std::println("pulizia"); }};
    std::println("lavoro");
}
```

```uscita
lavoro
pulizia
```

## Dichiarare che una funzione non lancia {#noexcept-specificatore}
sintassi: tipo f() noexcept · noexcept(espressione)
cosa: `noexcept` promette che la funzione non lascia uscire eccezioni e permette ottimizzazioni. L’operatore `noexcept(espressione)` dice in compilazione se un’espressione è dichiarata non lanciante.
cerca: noexcept specificatore operatore non lancia promessa ottimizzazione move
livello: medio
vedi: cpp.noexcept-terminate

```cpp
#include <print>

int somma(int a, int b) noexcept { return a + b; }
int dividi(int a, int b) { return a / b; }

int main() {
    std::println("{}", noexcept(somma(1, 2)));
    std::println("{}", noexcept(dividi(1, 2)));
}
```

```uscita
true
false
```

## Che cosa succede se una funzione noexcept lancia {#noexcept-terminate}
sintassi: void f() noexcept { throw …; }
cosa: Se un’eccezione esce da una funzione `noexcept`, il programma chiama `std::terminate` e termina subito, senza cercare un `catch`. Il compilatore te lo segnala con un avviso.
cerca: noexcept terminate abort eccezione non catturata crash chiude programma
livello: avanzato
atteso: errore
vedi: cpp.noexcept-specificatore

```cpp
#include <stdexcept>

void guasto() noexcept {
    throw std::runtime_error("non esce");
}

int main() {
    guasto();
}
```

## Restituire un valore o un errore con expected {#expected-crea}
sintassi: std::expected<Valore, Errore> · return std::unexpected(errore);
cosa: `std::expected` contiene il risultato oppure un errore, senza lanciare eccezioni. L’errore è parte della firma della funzione e il chiamante lo controlla.
cerca: expected unexpected risultato errore senza eccezioni result valore errore c++23
concetto: errore.risultato
livello: medio
da: C++23
vedi: cpp.expected-usa, cpp.expected-catena

```cpp
#include <expected>
#include <print>
#include <string>

std::expected<int, std::string> dividi(int a, int b) {
    if (b == 0) return std::unexpected("divisione per zero");
    return a / b;
}

int main() {
    for (int d : {2, 0}) {
        auto r = dividi(10, d);
        std::println("{}", r ? std::to_string(*r) : r.error());
    }
}
```

```uscita
5
divisione per zero
```

## Leggere un expected: value_or e transform {#expected-usa}
sintassi: r.value_or(riserva) · r.transform(f) · r.has_value() · *r · r.error()
cosa: `value_or` dà un valore di riserva se c’è un errore. `transform` applica una funzione al valore e lascia passare l’errore com’è.
cerca: expected value_or transform has_value error valore riserva trasforma
livello: medio
da: C++23
vedi: cpp.expected-crea

```cpp
#include <expected>
#include <print>
#include <string>

using Esito = std::expected<int, std::string>;

Esito guasto = std::unexpected("manca");
Esito buono = 20;
std::println("{}", guasto.value_or(-1));
std::println("{}", *buono.transform([](int x) { return x * 2; }));
```

```uscita
-1
40
```

## Concatenare operazioni con and_then {#expected-catena}
sintassi: r.and_then(funzione) · r.or_else(funzione)
cosa: `and_then` chiama una funzione che restituisce a sua volta un `expected`, ma solo se il valore c’è; al primo errore la catena si ferma e lo porta fino in fondo.
cerca: expected and_then or_else monadico catena operazioni errore propaga pipeline
concetto: errore.propaga
livello: avanzato
da: C++23
vedi: cpp.expected-crea

```cpp
#include <expected>
#include <print>
#include <string>

using Esito = std::expected<int, std::string>;

auto meta = [](int x) -> Esito {
    if (x % 2 != 0) return std::unexpected("dispari");
    return x / 2;
};

Esito inizio = 8;
auto r = inizio.and_then(meta).and_then(meta).and_then(meta).and_then(meta);
std::println("{}", r.error());
```

```uscita
dispari
```

## Usare i codici di errore con std::error_code {#errore-error-code}
sintassi: std::error_code ec = std::make_error_code(std::errc::…); ec.message()
cosa: `std::error_code` descrive un errore con un numero e una categoria, senza eccezioni. Lo usano `<filesystem>` e `<system_error>`; `ec.message()` dà il testo, `if (ec)` dice se c’è un errore.
cerca: error_code system_error errc message codice errore categoria senza eccezioni
livello: avanzato
vedi: cpp.fs-errore-codice

```cpp
#include <print>
#include <system_error>

std::error_code ec = std::make_error_code(std::errc::invalid_argument);
if (ec) std::println("errore: {}", ec.message());
std::error_code nessuno;
std::println("{}", static_cast<bool>(nessuno));
```

```uscita
errore: Invalid argument
false
```

## Annidare un’eccezione dentro un’altra {#eccezione-annidata}
sintassi: std::throw_with_nested(nuova) · std::rethrow_if_nested(e)
cosa: Dentro un `catch`, `throw_with_nested` lancia una nuova eccezione portando con sé quella originale. `rethrow_if_nested` estrae la causa, così ricostruisci la catena.
cerca: nested exception causa annidata throw_with_nested rethrow_if_nested catena errori
livello: avanzato
vedi: cpp.eccezione-rilancia

```cpp
#include <print>
#include <stdexcept>

void stampa(const std::exception& e) {
    std::println("{}", e.what());
    try { std::rethrow_if_nested(e); }
    catch (const std::exception& causa) { stampa(causa); }
}

int main() {
    try {
        try { throw std::runtime_error("disco non risponde"); }
        catch (...) { std::throw_with_nested(std::runtime_error("salvataggio fallito")); }
    } catch (const std::exception& e) { stampa(e); }
}
```

```uscita
salvataggio fallito
disco non risponde
```

## Conservare un’eccezione per rilanciarla dopo {#eccezione-ptr}
sintassi: std::exception_ptr · std::current_exception() · std::rethrow_exception(p)
cosa: `current_exception` cattura l’eccezione in corso in un oggetto copiabile. Con `rethrow_exception` la rilanci altrove, per esempio in un altro thread.
cerca: exception_ptr current_exception rethrow_exception trasportare eccezione thread conservare
livello: avanzato
vedi: cpp.eccezione-rilancia

```cpp
#include <exception>
#include <print>
#include <stdexcept>

std::exception_ptr ep;
try { throw std::runtime_error("errore remoto"); }
catch (...) { ep = std::current_exception(); }

try { std::rethrow_exception(ep); }
catch (const std::exception& e) { std::println("{}", e.what()); }
```

```uscita
errore remoto
```
