---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Funzioni matematiche di cmath, limiti dei tipi, numeri casuali, durate e date con std::chrono.
---

## Conoscere i limiti di un tipo numerico {#numeri-limiti}
sintassi: std::numeric_limits<tipo>::max() · min() · lowest() · epsilon()
cosa: `numeric_limits` dice il valore massimo, il minimo e la precisione di un tipo. Per i decimali `min()` è il più piccolo positivo: per il più negativo usa `lowest()`.
cerca: limiti massimo minimo int overflow numeric_limits epsilon INT_MAX range tipo
livello: medio

Superare il massimo di un intero con segno è comportamento indefinito.

```cpp
#include <limits>
#include <print>

std::println("{}", std::numeric_limits<int>::max());
std::println("{}", std::numeric_limits<int>::min());
std::println("{}", std::numeric_limits<unsigned>::max());
std::println("{}", std::numeric_limits<double>::epsilon());
```

```uscita
2147483647
-2147483648
4294967295
2.220446049250313e-16
```

## Calcolare la radice quadrata {#num-radice}
sintassi: std::sqrt(x)
cosa: Restituisce la radice quadrata di un numero non negativo come `double`. Per un numero negativo il risultato è NaN (non un numero).
cerca: radice quadrata sqrt cmath cbrt radice cubica
concetto: numero.radice
livello: base

```cpp
#include <cmath>
#include <print>

std::println("{}", std::sqrt(49.0));
std::println("{}", std::cbrt(27.0));
```

```uscita
7
3
```

## Elevare un numero a potenza {#num-potenza}
sintassi: std::pow(base, esponente)
cosa: Restituisce `base` elevata a `esponente` come `double`. Per il quadrato di un intero è più semplice moltiplicare `n * n`.
cerca: potenza pow elevare esponente cmath quadrato cubo
concetto: numero.potenza
livello: base

```cpp
#include <cmath>
#include <print>

std::println("{}", std::pow(2, 10));
std::println("{}", std::pow(9.0, 0.5));
```

```uscita
1024
3
```

## Calcolare il valore assoluto {#num-assoluto}
sintassi: std::abs(x)
cosa: Restituisce il valore senza segno, con l’overload giusto per `int` e per `double`. Scrivi `std::abs` e non `abs`: la versione C senza prefisso può troncare un `double` a `int`.
cerca: assoluto abs fabs valore modulo senza segno cmath cstdlib
concetto: numero.assoluto
livello: base

```cpp
#include <cmath>
#include <print>

std::println("{}", std::abs(-7));
std::println("{}", std::abs(-2.5));
```

```uscita
7
2.5
```

## Arrotondare al numero intero più vicino {#num-arrotonda}
sintassi: std::round(x) · std::lround(x)
cosa: `round` arrotonda al più vicino e porta la metà lontano da zero (`2.5` diventa `3`). `lround` restituisce direttamente un intero `long`.
cerca: arrotondare round lround intero più vicino cmath arrotondamento mezzo
concetto: numero.arrotonda
livello: base

Per fissare i decimali nel testo usa `{:.2f}` di `std::format`: non modifica il numero.

```cpp
#include <cmath>
#include <print>

std::println("{}", std::round(2.5));
std::println("{}", std::round(-2.5));
std::println("{}", std::lround(7.4));
```

```uscita
3
-3
7
```

## Arrotondare per difetto o per eccesso {#num-floor-ceil}
sintassi: std::floor(x) · std::ceil(x) · std::trunc(x)
cosa: `floor` va al più vicino intero verso il basso, `ceil` verso l’alto, `trunc` verso lo zero. Per i numeri negativi `floor` e `trunc` danno risultati diversi.
cerca: floor ceil trunc arrotondare giù su difetto eccesso pavimento soffitto
concetto: numero.arrotonda-giu
livello: base

```cpp
#include <cmath>
#include <print>

std::println("{} {}", std::floor(3.7), std::ceil(3.2));
std::println("{} {}", std::floor(-3.7), std::trunc(-3.7));
```

```uscita
3 4
-4 -3
```

## Trovare il più grande o il più piccolo {#num-min-max}
sintassi: std::max(a, b) · std::min(a, b) · std::max({a, b, c})
cosa: `max` e `min` restituiscono il maggiore e il minore tra due valori dello stesso tipo, o dentro una lista tra graffe.
cerca: massimo minimo max min maggiore minore confronto algorithm
concetto: numero.massimo
livello: base

I due argomenti devono avere lo stesso tipo: `std::max(1, 2.5)` non compila.

```cpp
#include <algorithm>
#include <print>

std::println("{}", std::max(3, 9));
std::println("{}", std::min(3, 9));
std::println("{}", std::max({4, 8, 6}));
```

```uscita
9
3
8
```

## Limitare un numero a un intervallo {#num-clamp}
sintassi: std::clamp(valore, minimo, massimo)
cosa: Se il valore è sotto il minimo restituisce il minimo, se è sopra il massimo restituisce il massimo, altrimenti il valore stesso.
cerca: clamp limitare intervallo range min max vincolare satura
concetto: numero.limita
livello: base
da: C++17

```cpp
#include <algorithm>
#include <print>

std::println("{}", std::clamp(150, 0, 100));
std::println("{}", std::clamp(-5, 0, 100));
std::println("{}", std::clamp(42, 0, 100));
```

```uscita
100
0
42
```

## Generare un intero casuale in un intervallo {#random-intero}
sintassi: std::uniform_int_distribution<int> d{min, max}; d(generatore)
cosa: Si crea un generatore `std::mt19937` con un seme e lo si passa a una distribuzione. Gli estremi dell’intervallo sono inclusi.
cerca: random casuale numero intero dado mt19937 random_device uniform_int_distribution rand
concetto: numero.casuale-intervallo
livello: medio
vedi: cpp.random-reale, cpp.random-seme

Crea il generatore una sola volta e riusalo: ricrearlo a ogni numero dà risultati ripetuti.

```cpp
#include <print>
#include <random>

std::mt19937 gen{std::random_device{}()};
std::uniform_int_distribution<int> dado{1, 6};
int lancio = dado(gen);
std::println("{}", lancio >= 1 && lancio <= 6);
```

```uscita
true
```

## Generare un decimale casuale {#random-reale}
sintassi: std::uniform_real_distribution<double> d{min, max}
cosa: Produce un `double` tra `min` incluso e `max` escluso. Con `0.0` e `1.0` ottieni una probabilità.
cerca: random decimale reale casuale uniform_real_distribution probabilità tra 0 e 1
concetto: numero.casuale
livello: medio

```cpp
#include <print>
#include <random>

std::mt19937 gen{std::random_device{}()};
std::uniform_real_distribution<double> d{0.0, 1.0};
double x = d(gen);
std::println("{}", x >= 0.0 && x < 1.0);
```

```uscita
true
```

## Ottenere numeri casuali ripetibili {#random-seme}
sintassi: std::mt19937 gen{seme}
cosa: Con lo stesso seme fisso il generatore produce sempre la stessa sequenza: utile per test e simulazioni da ripetere.
cerca: seed seme fisso riproducibile deterministico random test mt19937 srand
livello: medio

```cpp
#include <print>
#include <random>

std::mt19937 gen{42};
std::println("{}", gen());
std::println("{}", gen());
```

```uscita
1608637542
3421126067
```

## Confrontare due decimali con una tolleranza {#num-confronto-decimali}
sintassi: std::abs(a - b) < tolleranza
cosa: I numeri `double` hanno errori di arrotondamento: `0.1 + 0.2` non è esattamente `0.3`. Confronta la differenza con una piccola tolleranza.
cerca: 0.1 + 0.2 floating point epsilon uguaglianza decimali confronto errore arrotondamento
livello: medio

```cpp
#include <cmath>
#include <print>

double somma = 0.1 + 0.2;
std::println("{}", somma == 0.3);
std::println("{}", std::abs(somma - 0.3) < 1e-9);
```

```uscita
false
true
```

## Riconoscere NaN e infinito {#num-nan-infinito}
sintassi: std::isnan(x) · std::isinf(x) · std::isfinite(x)
cosa: Con i `double` la divisione per zero dà infinito e `0.0 / 0.0` dà NaN. Un NaN non è uguale a niente, nemmeno a sé stesso: si controlla con `std::isnan`.
cerca: nan infinito inf divisione per zero isnan isinf isfinite not a number
livello: medio

```cpp
#include <cmath>
#include <print>

double zero = 0.0;
double inf = 1.0 / zero;
double nan = zero / zero;
std::println("{} {}", std::isinf(inf), std::isnan(nan));
std::println("{}", nan == nan);
```

```uscita
true true
false
```

## Usare pi greco {#num-pi}
sintassi: std::numbers::pi · std::numbers::e
cosa: L’header `<numbers>` offre le costanti matematiche `pi`, `e`, `sqrt2` e altre, con la precisione del tipo scelto.
cerca: pi greco costante numbers matematica M_PI e sqrt2 cerchio area
livello: base
da: C++20

```cpp
#include <numbers>
#include <print>

double raggio = 2.0;
double area = std::numbers::pi * raggio * raggio;
std::println("{:.3f}", area);
```

```uscita
12.566
```

## Esprimere una durata {#chrono-durate}
sintassi: std::chrono::seconds{n} · 90min · 1500ms
cosa: Le durate di `std::chrono` hanno un’unità nel tipo. I suffissi `h`, `min`, `s`, `ms` si attivano con `using namespace std::chrono_literals;`. `duration_cast` converte tra unità.
cerca: durata duration chrono secondi minuti millisecondi ore duration_cast literals
livello: medio
da: C++14

```cpp
#include <chrono>
#include <print>

using namespace std::chrono_literals;

auto durata = 90min;
std::println("{}", durata);
std::println("{}", std::chrono::duration_cast<std::chrono::hours>(durata).count());
std::println("{}", std::chrono::duration<double>(1500ms).count());
```

```uscita
90min
1
1.5
```

## Misurare il tempo di esecuzione {#chrono-misura}
sintassi: std::chrono::steady_clock::now()
cosa: `steady_clock` non torna mai indietro: è l’orologio giusto per misurare quanto dura un pezzo di codice. La differenza tra due istanti è una durata.
cerca: misurare tempo cronometro benchmark steady_clock durata esecuzione profilare elapsed
concetto: data.misura-tempo
livello: medio

Per misure serie usa `steady_clock`, non `system_clock`: quest’ultimo può essere corretto dal sistema.

```cpp
#include <chrono>
#include <print>

auto inizio = std::chrono::steady_clock::now();
long long somma = 0;
for (int i = 0; i < 1000000; ++i) {
    somma += i;
}
auto fine = std::chrono::steady_clock::now();
auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(fine - inizio);
std::println("somma {} in {}", somma, ms.count() >= 0);
```

```uscita
somma 499999500000 in true
```

## Fermare il programma per un po’ {#chrono-pausa}
sintassi: std::this_thread::sleep_for(durata)
cosa: Sospende il thread corrente per la durata indicata. Serve `<thread>` e una durata di `std::chrono`.
cerca: sleep pausa attesa ritardo delay sleep_for thread fermare aspettare
concetto: data.pausa
livello: base

```cpp
#include <chrono>
#include <print>
#include <thread>

using namespace std::chrono_literals;

std::println("inizio");
std::this_thread::sleep_for(50ms);
std::println("fine");
```

```uscita
inizio
fine
```

## Ottenere la data e l’ora attuali {#data-adesso}
sintassi: std::chrono::system_clock::now()
cosa: `system_clock::now()` restituisce l’istante corrente in UTC. Con `std::format` o `std::println` lo scrivi come testo.
cerca: adesso ora attuale data corrente now system_clock orario utc timestamp
concetto: data.adesso
livello: base
da: C++20
uscita: varia

L’orario è in UTC: per l’ora locale serve `std::chrono::zoned_time` con il fuso orario.

```cpp
#include <chrono>
#include <print>

auto adesso = std::chrono::system_clock::now();
std::println("oggi è {:%Y-%m-%d}", adesso);
std::println("ora UTC {:%H:%M}", adesso);
```

## Creare una data {#data-crea}
sintassi: std::chrono::year_month_day{anno / mese / giorno}
cosa: Con gli operatori `/` si compone una data: `2026y / 12 / 5`. Il suffisso `y` rende `2026` un anno; `December` e gli altri mesi sono costanti.
cerca: creare data year_month_day giorno mese anno chrono data valida ok calendario
concetto: data.crea
livello: medio
da: C++20

`d.ok()` dice se la data esiste: `2026y/2/30` è costruibile ma non valida.

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

year_month_day d = 2026y / December / 5;
std::println("{}", d);
std::println("{}", (2026y / 2 / 30).ok());
```

```uscita
2026-12-05
false
```

## Scrivere una data nel formato che vuoi {#data-formatta}
sintassi: std::format("{:%d/%m/%Y}", data)
cosa: I codici dopo i due punti, uguali a quelli di `strftime`, scelgono il formato: `%d` giorno, `%m` mese, `%Y` anno, `%H:%M:%S` orario.
cerca: formattare data formato strftime format giorno mese anno stampare data testo
concetto: data.formatta
livello: medio
da: C++20

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

year_month_day d = 2026y / December / 5;
std::println("{:%d/%m/%Y}", d);
std::println("{:%Y-%m-%d}", d);
std::println("{:%e %B %Y}", d);
```

```uscita
05/12/2026
2026-12-05
 5 December 2026
```

## Aggiungere giorni a una data {#data-aggiungi}
sintassi: sys_days{data} + days{n}
cosa: Una data va prima convertita in `sys_days` (un numero di giorni), poi si somma una durata. Il risultato si riconverte in `year_month_day`.
cerca: aggiungere giorni data somma giorni addDays sys_days days domani settimana
concetto: data.aggiungi
livello: medio
da: C++20

Per aggiungere mesi si usa direttamente `d += std::chrono::months{1}` su `year_month_day`.

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

sys_days oggi{2026y / December / 5};
year_month_day tra30{oggi + days{30}};
std::println("{:%d/%m/%Y}", tra30);
```

```uscita
04/01/2027
```

## Contare i giorni tra due date {#data-differenza}
sintassi: sys_days{fine} - sys_days{inizio}
cosa: La differenza tra due `sys_days` è una durata in giorni: `.count()` la trasforma in un numero.
cerca: differenza giorni tra date days between sottrarre date intervallo quanti giorni mancano
concetto: data.differenza
livello: medio
da: C++20

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

sys_days inizio{2026y / December / 5};
sys_days fine{2027y / January / 1};
std::println("{}", (fine - inizio).count());
```

```uscita
27
```

## Sapere che giorno della settimana è {#data-giorno-settimana}
sintassi: std::chrono::weekday{sys_days{data}}
cosa: Un `weekday` si ricava da un `sys_days`. `c_encoding()` lo dà come numero (0 è domenica) e si confronta con costanti come `Saturday`.
cerca: giorno della settimana weekday lunedì domenica quale giorno è sabato dayOfWeek
concetto: data.giorno-settimana
livello: medio
da: C++20

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

weekday g{sys_days{2026y / December / 5}};
std::println("{} {}", g, g.c_encoding());
std::println("{}", g == Saturday);
```

```uscita
Sat 6
true
```

## Sapere quanti giorni ha un mese {#data-ultimo-giorno}
sintassi: anno / mese / last
cosa: `last` al posto del giorno indica l’ultimo giorno del mese: `year_month_day_last` ne conosce il numero, anche negli anni bisestili.
cerca: ultimo giorno del mese giorni del mese bisestile last year_month_day_last febbraio
concetto: data.ultimo-giorno-mese
livello: medio
da: C++20

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

year_month_day_last fine = 2028y / February / last;
std::println("{}", unsigned{fine.day()});
std::println("{}", unsigned{(2027y / February / last).day()});
```

```uscita
29
28
```

## Ottenere un timestamp Unix {#data-timestamp}
sintassi: duration_cast<seconds>(punto.time_since_epoch()).count()
cosa: Il timestamp Unix conta i secondi dal 1 gennaio 1970 UTC. Si ricava dalla distanza di un istante dall’epoca.
cerca: timestamp unix epoch secondi dal 1970 time_since_epoch time_t istante
concetto: data.timestamp
livello: medio
da: C++20

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

sys_days capodanno{2026y / January / 1};
auto secondi = duration_cast<seconds>(capodanno.time_since_epoch());
std::println("{}", secondi.count());
```

```uscita
1767225600
```
