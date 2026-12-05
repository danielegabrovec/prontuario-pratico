---
argomento: debug
titolo: Debug e strumenti
intro: Avvisi del compilatore, gdb, sanitizer, stampe di controllo, std::source_location e std::stacktrace.
---

## Attivare gli avvisi del compilatore {#debug-avvisi}
sintassi: g++ -Wall -Wextra -Wpedantic file.cpp
cosa: `-Wall` e `-Wextra` segnalano variabili inutilizzate, confronti sospetti e conversioni pericolose; `-Wpedantic` quello che non è C++ standard. Tratta gli avvisi come errori da correggere.
cerca: warning -Wall -Wextra -Wpedantic -Wshadow -Werror avvisi compilatore g++ flag opzioni
concetto: debug.avvisi
livello: base
prova: fermo
vedi: cpp.debug-simboli, cpp.compila-gpp

Per bloccare la compilazione sugli avvisi aggiungi `-Werror`; `-Wshadow` segnala le variabili che ne nascondono un’altra. Compila sempre con gli avvisi accesi: variabili inutilizzate e conversioni pericolose emergono subito.

```bash
g++ -std=c++23 -Wall -Wextra -Wpedantic -Wshadow main.cpp -o app
```

## Compilare con i simboli di debug {#debug-simboli}
sintassi: g++ -g -Og file.cpp
cosa: `-g` inserisce nel programma i nomi di variabili, funzioni e righe, necessari al debugger. `-Og` ottimizza poco, così il codice resta fedele al sorgente.
cerca: -g simboli debug -Og -O0 ottimizzazione debugger informazioni g++ compilare
livello: base
prova: fermo
vedi: cpp.debug-gdb-avvia

Con `-O2` il debugger salta righe e nasconde variabili: per il debug usa `-O0` o `-Og`.

```bash
g++ -std=c++23 -g -Og main.cpp -o app
```

## Avviare un programma nel debugger gdb {#debug-gdb-avvia}
sintassi: gdb ./app · break main · run · next · step · continue
cosa: `gdb` esegue il programma sotto controllo: `break` ferma in un punto, `run` parte, `next` esegue una riga, `step` entra nella funzione, `continue` riprende.
cerca: gdb debugger breakpoint run next step continue avviare esecuzione passo
concetto: debug.breakpoint
livello: base
prova: fermo
vedi: cpp.debug-gdb-ispeziona, cpp.debug-simboli

```bash
g++ -std=c++23 -g -Og main.cpp -o app
gdb ./app
# dentro gdb:  break main  ·  run  ·  next  ·  step  ·  continue  ·  quit
```

## Ispezionare variabili e stack in gdb {#debug-gdb-ispeziona}
sintassi: print variabile · info locals · backtrace · finish
cosa: Quando il programma è fermo, `print` mostra una variabile, `info locals` tutte quelle della funzione, `backtrace` la catena delle chiamate e `finish` esce dalla funzione corrente.
cerca: gdb print info locals backtrace bt finish up down ispezionare stack watch
concetto: debug.ispeziona
livello: medio
prova: fermo
vedi: cpp.debug-gdb-avvia

`watch variabile` ferma il programma ogni volta che il valore cambia.

```text
print eta
print vettore.size()
info locals
backtrace
finish
```

## Fermarsi solo a una condizione {#debug-gdb-condizione}
sintassi: break file.cpp:riga if condizione
cosa: Un breakpoint condizionale scatta solo quando l’espressione è vera: evita di premere `continue` cento volte in un ciclo lungo.
cerca: gdb breakpoint condizionale condition if ciclo riga file tbreak ignore
livello: medio
prova: fermo
vedi: cpp.debug-gdb-avvia

```text
break main.cpp:12 if i == 5
run
print i
```

## Trovare errori di memoria con i sanitizer {#debug-sanitizer}
sintassi: g++ -g -fsanitize=address,undefined file.cpp
cosa: Il programma compilato con `-fsanitize` controlla gli accessi a memoria e i comportamenti indefiniti mentre gira e stampa il punto esatto dell’errore. Rallenta, quindi si usa solo in sviluppo.
cerca: sanitizer asan ubsan address undefined fsanitize memoria overflow leak
livello: medio
prova: fermo
vedi: cpp.debug-simboli

Sono molto usati su Linux e macOS; con GCC su Windows (MSYS2) possono non essere disponibili.

```bash
g++ -std=c++23 -g -fsanitize=address,undefined main.cpp -o app
./app
```

## Stampare un valore con il suo nome {#debug-stampa-valore}
sintassi: #define VEDI(x) std::println("{} = {}", #x, x)
cosa: L’operatore `#x` del preprocessore trasforma l’argomento della macro in testo: stampi sia l’espressione sia il suo valore, senza scriverla due volte.
cerca: debug stampa variabile macro stringify println valore nome espressione log rapido
concetto: debug.stampa-valore
livello: base
vedi: cpp.debug-log-livelli

```cpp
#include <print>

#define VEDI(x) std::println("{} = {}", #x, x)

int main() {
    int n = 7;
    VEDI(n);
    VEDI(n * 2);
}
```

```uscita
n = 7
n * 2 = 14
```

## Scrivere messaggi con un livello {#debug-log-livelli}
sintassi: enum class Livello { Debug, Info, Errore };
cosa: Una funzione di log con un livello ti permette di filtrare i messaggi senza toccare il resto del codice. Per progetti seri esistono librerie come spdlog.
cerca: log livelli debug info errore logging enum class messaggi filtrare spdlog
concetto: debug.log-livelli
livello: medio
vedi: cpp.debug-stampa-valore

```cpp
#include <print>

enum class Livello { Debug, Info, Errore };
constexpr const char* nomi[] = {"DEBUG", "INFO", "ERRORE"};

void scrivi(Livello l, const char* msg) {
    std::println("[{}] {}", nomi[static_cast<int>(l)], msg);
}

int main() {
    scrivi(Livello::Info, "avvio");
    scrivi(Livello::Errore, "file mancante");
}
```

```uscita
[INFO] avvio
[ERRORE] file mancante
```

## Sapere in quale riga e funzione ti trovi {#debug-source-location}
sintassi: std::source_location::current() · .line() · .function_name() · .file_name()
cosa: Come argomento predefinito, `source_location::current()` registra il punto della chiamata, non quello della funzione: perfetto per log e controlli. Sostituisce le macro `__LINE__` e `__FILE__`.
cerca: source_location line function_name file_name __LINE__ __FILE__ posizione chiamata log c++20
livello: medio
da: C++20
vedi: cpp.debug-log-livelli

```cpp
#include <print>
#include <source_location>

void traccia(const char* msg, std::source_location dove = std::source_location::current()) {
    std::println("{} (riga {}, {})", msg, dove.line(), dove.function_name());
}

int main() {
    traccia("controllo");
}
```

```uscita
controllo (riga 9, int main())
```

## Stampare lo stack delle chiamate {#debug-stacktrace}
sintassi: std::stacktrace::current() · std::to_string(frame)
cosa: `std::stacktrace::current()` cattura la catena di chiamate attiva. Compila con `-g` e collega `-lstdc++exp` con GCC per avere nomi di funzione e righe.
cerca: stacktrace backtrace stack chiamate traccia current c++23 lstdc++exp frame
concetto: errore.traccia
livello: avanzato
da: C++23
vedi: cpp.debug-gdb-ispeziona

```cpp
#include <print>
#include <stacktrace>

void interna() {
    auto traccia = std::stacktrace::current();
    std::println("{}", traccia.size() >= 3);
    std::println("{}", std::to_string(traccia).empty());
}

void esterna() { interna(); }
int main() { esterna(); }
```

```uscita
true
false
```

## Attivare i controlli di indice della libreria {#debug-assertions-libreria}
sintassi: #define _GLIBCXX_ASSERTIONS · g++ -D_GLIBCXX_ASSERTIONS
cosa: Con questa macro `v[i]` di `std::vector` controlla l’indice e interrompe il programma con un messaggio invece di leggere memoria a caso. Costa poco ed è utile in sviluppo.
cerca: GLIBCXX_ASSERTIONS controlli indice operator[] vector fuori limiti libstdc++ hardening abort
livello: avanzato
atteso: errore
vedi: cpp.debug-sanitizer

```cpp
#define _GLIBCXX_ASSERTIONS
#include <print>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    std::println("{}", v[10]);
}
```

## Trovare le parti lente con gprof {#debug-profila}
sintassi: g++ -pg file.cpp · gprof ./app gmon.out
cosa: Compilando con `-pg` il programma scrive `gmon.out` mentre gira; `gprof` lo legge e mostra in quali funzioni passa più tempo. Misura prima di ottimizzare.
cerca: gprof profilo profiler -pg gmon.out lento prestazioni tempo funzioni perf ottimizzare
concetto: debug.profila
livello: avanzato
prova: fermo
vedi: cpp.debug-simboli

```bash
g++ -std=c++23 -O2 -pg main.cpp -o app
./app
gprof ./app gmon.out
```
