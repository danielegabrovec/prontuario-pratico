---
argomento: test
titolo: Test
intro: Controlli con assert e static_assert, un test fatto a mano e un cenno a GoogleTest e Catch2.
---

## Verificare una condizione con assert {#test-assert}
sintassi: assert(condizione);
cosa: `assert` di `<cassert>` non fa nulla se la condizione è vera; se è falsa stampa il punto del file e interrompe il programma. Compilando con `-DNDEBUG` tutti gli `assert` spariscono.
cerca: assert cassert asserzione verificare condizione controllo invariante NDEBUG test rapido
concetto: test.vero
livello: base
vedi: cpp.test-assert-fallisce, cpp.test-minimo

Metti dentro `assert` solo controlli, mai operazioni necessarie: con `NDEBUG` non verrebbero eseguite.

```cpp
#include <cassert>
#include <print>

int somma(int a, int b) { return a + b; }

int main() {
    assert(somma(2, 3) == 5);
    assert(somma(-1, 1) == 0);
    std::println("tutti gli assert superati");
}
```

```uscita
tutti gli assert superati
```

## Che cosa succede quando un assert fallisce {#test-assert-fallisce}
sintassi: assert(condizione && "messaggio");
cosa: Un `assert` falso scrive su stderr condizione, file e riga, poi chiama `abort`. Aggiungere `&& "testo"` alla condizione rende il messaggio più chiaro, perché una stringa è sempre vera.
cerca: assert fallito abort messaggio stderr condizione falsa terminare programma asserzione errore
livello: base
atteso: errore
vedi: cpp.test-assert

```cpp
#include <cassert>

int main() {
    int eta = -5;
    assert(eta >= 0 && "eta non puo essere negativa");
}
```

## Controllare una condizione in compilazione {#test-static-assert}
sintassi: static_assert(condizione, "messaggio");
cosa: `static_assert` verifica la condizione mentre compila: se è falsa il programma non si compila. Funziona con costanti, `sizeof`, `constexpr` e i type traits.
cerca: static_assert compilazione constexpr sizeof controllo tipo costante errore compilatore
livello: medio
vedi: cpp.test-assert

```cpp
#include <print>

static_assert(sizeof(int) >= 4, "servono int da almeno 32 bit");

constexpr int quadrato(int n) { return n * n; }
static_assert(quadrato(5) == 25);

int main() {
    std::println("controlli superati in compilazione");
}
```

```uscita
controlli superati in compilazione
```

## Scrivere un test senza librerie {#test-minimo}
sintassi: void verifica(bool ok, std::string_view nome)
cosa: Per un piccolo progetto può servire solo una funzione che stampa OK o FAIL e conta i fallimenti. Restituire il numero di fallimenti da `main` fa fallire il processo, utile in CI.
cerca: test unitario mini framework verifica ok fail contatore fallimenti exit code
concetto: test.crea
livello: base
vedi: cpp.test-casi, cpp.test-gtest

```cpp
#include <print>
#include <string_view>

int fallimenti = 0;

void verifica(bool ok, std::string_view nome) {
    if (!ok) ++fallimenti;
    std::println("{} {}", ok ? "OK  " : "FAIL", nome);
}

int main() {
    verifica(2 + 2 == 4, "somma");
    verifica(10 / 3 == 3, "divisione intera");
    return fallimenti;
}
```

```uscita
OK   somma
OK   divisione intera
```

## Verificare che una funzione lanci un’eccezione {#test-errore}
sintassi: try { f(); } catch (const Tipo&) { lanciato = true; }
cosa: Senza librerie si ricorre a un flag: chiami la funzione in un `try` e annoti se il `catch` giusto è scattato. Se la funzione non lancia, il flag resta falso.
cerca: test eccezione lanciata verificare throw expect_throw catch flag errore atteso
concetto: test.errore
livello: medio
vedi: cpp.test-minimo

```cpp
#include <print>
#include <stdexcept>

double dividi(double a, double b) {
    if (b == 0) throw std::invalid_argument("divisione per zero");
    return a / b;
}

int main() {
    bool lanciato = false;
    try { dividi(1, 0); } catch (const std::invalid_argument&) { lanciato = true; }
    std::println("{}", lanciato ? "OK: eccezione lanciata" : "FAIL");
}
```

```uscita
OK: eccezione lanciata
```

## Confrontare numeri decimali con una tolleranza {#test-tolleranza}
sintassi: std::abs(a - b) < tolleranza
cosa: I `double` sono approssimati: `0.1 + 0.2 == 0.3` è falso. Nei test confronta la differenza con una piccola tolleranza.
cerca: tolleranza epsilon confronto double float decimali approssimazione uguale abs test
concetto: test.uguale
livello: medio
vedi: cpp.test-minimo

```cpp
#include <cmath>
#include <print>

bool quasiUguali(double a, double b, double eps = 1e-9) {
    return std::abs(a - b) < eps;
}

int main() {
    std::println("{}", 0.1 + 0.2 == 0.3);
    std::println("{}", quasiUguali(0.1 + 0.2, 0.3));
}
```

```uscita
false
true
```

## Provare più casi di dati {#test-casi}
sintassi: std::vector<Caso> casi{{…}, {…}}; for (const auto& [a, b, atteso] : casi)
cosa: Metti ingressi e risultato atteso in una tabella di struct e passa i casi a un solo ciclo. Aggiungere un caso costa una riga.
cerca: test parametrici tabella casi dati struct ciclo atteso più casi data driven
concetto: test.parametrici
livello: medio
vedi: cpp.test-minimo

```cpp
#include <print>
#include <vector>

struct Caso { int a, b, atteso; };

int main() {
    std::vector<Caso> casi{{2, 3, 5}, {0, 0, 0}, {-1, 1, 0}};
    for (const auto& [a, b, atteso] : casi)
        std::println("{} + {} = {} {}", a, b, a + b, a + b == atteso ? "OK" : "FAIL");
}
```

```uscita
2 + 3 = 5 OK
0 + 0 = 0 OK
-1 + 1 = 0 OK
```

## Scrivere un test con GoogleTest {#test-gtest}
sintassi: TEST(Gruppo, Nome) { EXPECT_EQ(attuale, atteso); }
cosa: GoogleTest è il framework più diffuso. `TEST` definisce un test; `EXPECT_*` segnala il fallimento e continua, mentre `ASSERT_*` si ferma. Non fa parte della libreria standard.
cerca: googletest gtest TEST EXPECT_EQ ASSERT framework test unitari gruppo expect_throw
concetto: test.crea
livello: medio
prova: fermo
vedi: cpp.test-gtest-esegui, cpp.test-catch2

```cpp
#include <gtest/gtest.h>

int somma(int a, int b) { return a + b; }

TEST(Somma, NumeriPositivi) {
    EXPECT_EQ(somma(2, 3), 5);
}

TEST(Somma, ConZero) {
    EXPECT_EQ(somma(0, 7), 7);
}
```

## Scrivere un test con Catch2 {#test-catch2}
sintassi: TEST_CASE("nome") { REQUIRE(espressione); }
cosa: Catch2 (versione 3) è un’alternativa a GoogleTest: scrivi `TEST_CASE` con espressioni normali dentro `REQUIRE`, e in caso di errore mostra i valori coinvolti.
cerca: catch2 TEST_CASE REQUIRE CHECK framework test unitari bdd sezioni
concetto: test.crea
livello: medio
prova: fermo
vedi: cpp.test-gtest

```cpp
#include <catch2/catch_test_macros.hpp>

int somma(int a, int b) { return a + b; }

TEST_CASE("somma di numeri", "[somma]") {
    REQUIRE(somma(2, 3) == 5);
    REQUIRE(somma(-1, 1) == 0);
}
```

## Compilare ed eseguire i test di GoogleTest {#test-gtest-esegui}
sintassi: g++ test.cpp -lgtest -lgtest_main -pthread · ./test --gtest_filter=Gruppo.*
cosa: Il collegamento con `gtest_main` fornisce già `main`. Il programma ottenuto esegue tutti i test; `--gtest_filter` ne seleziona alcuni per nome.
cerca: gtest_filter eseguire test compilare lgtest gtest_main pthread filtro un solo test
concetto: test.esegui
livello: medio
prova: fermo
vedi: cpp.test-gtest

```bash
g++ -std=c++23 test.cpp -lgtest -lgtest_main -pthread -o test
./test
./test --gtest_filter=Somma.ConZero
```
