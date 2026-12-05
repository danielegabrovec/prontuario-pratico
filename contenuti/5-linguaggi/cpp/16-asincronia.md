---
argomento: asincronia
titolo: Thread, mutex e asincronia
intro: std::thread e jthread, mutex, condition_variable, atomic e i risultati futuri con async, promise e future.
---

## Eseguire una funzione in un thread {#thread-avvia}
sintassi: std::thread t(funzione, argomenti…);
cosa: `std::thread` avvia subito la funzione in un nuovo thread. Il thread parte appena costruito: prima di distruggerlo devi chiamare `join()` o `detach()`.
cerca: thread std::thread avviare parallelo concorrenza funzione secondo thread pthread
concetto: asincrono.thread
livello: base
vedi: cpp.thread-join, cpp.jthread-avvia

Su Windows con MSYS2 non servono flag speciali: i thread sono già collegati.

```cpp
#include <print>
#include <thread>

void lavora() { std::println("sono nel thread"); }

int main() {
    std::thread t(lavora);
    t.join();
    std::println("thread terminato");
}
```

```uscita
sono nel thread
thread terminato
```

## Aspettare la fine di un thread {#thread-join}
sintassi: t.join() · t.joinable()
cosa: `join()` blocca chi chiama finché il thread non finisce. Dopo il `join` il thread non è più `joinable`. Distruggere un thread ancora joinable chiude il programma con `std::terminate`.
cerca: join joinable attendere thread terminare sincronizzare detach terminate
concetto: asincrono.attendi-thread
livello: base
vedi: cpp.thread-avvia, cpp.jthread-avvia

```cpp
#include <print>
#include <thread>

int fatto = 0;
std::thread t([&fatto] { fatto = 1; });
std::println("{}", t.joinable());
t.join();
std::println("{} {}", fatto, t.joinable());
```

```uscita
true
1 false
```

## Passare argomenti a un thread {#thread-argomenti}
sintassi: std::thread t(funzione, arg1, arg2, std::ref(variabile));
cosa: Gli argomenti vengono copiati nel thread. Per far scrivere una variabile del chiamante devi passarla con `std::ref` e il parametro deve essere un riferimento.
cerca: thread argomenti parametri std::ref riferimento copia passare valore risultato
livello: base
vedi: cpp.thread-avvia

```cpp
#include <functional>
#include <print>
#include <thread>

void somma(int a, int b, int& fuori) { fuori = a + b; }

int main() {
    int risultato = 0;
    std::thread t(somma, 2, 3, std::ref(risultato));
    t.join();
    std::println("{}", risultato);
}
```

```uscita
5
```

## Avviare più thread e aspettarli tutti {#thread-gruppo}
sintassi: std::vector<std::thread> gruppo; gruppo.emplace_back(…); for (auto& t : gruppo) t.join();
cosa: Conserva i thread in un `vector` e fai il `join` di tutti. Ogni thread scrive in una cella diversa, quindi non servono lock.
cerca: vector thread gruppo pool join tutti emplace_back più thread parallelo cella indice
concetto: asincrono.attendi-tutte
livello: medio
vedi: cpp.thread-join, cpp.async-gruppo

```cpp
#include <print>
#include <thread>
#include <vector>

std::vector<int> quadrati(4);
std::vector<std::thread> gruppo;
for (int i = 0; i < 4; ++i)
    gruppo.emplace_back([&quadrati, i] { quadrati[i] = i * i; });
for (auto& t : gruppo) t.join();
std::println("{}", quadrati);
```

```uscita
[0, 1, 4, 9]
```

## Usare jthread: il join è automatico {#jthread-avvia}
sintassi: std::jthread t(funzione, argomenti…);
cosa: `std::jthread` (C++20) fa il `join` da solo nel distruttore e, in più, sa essere fermato. È la scelta predefinita al posto di `std::thread`.
cerca: jthread join automatico raii c++20 thread distruttore scope sicuro
livello: base
da: C++20
vedi: cpp.jthread-stop, cpp.thread-avvia

```cpp
#include <print>
#include <thread>

{
    std::jthread t([] { std::println("lavoro nel thread"); });
}
std::println("dopo il thread");
```

```uscita
lavoro nel thread
dopo il thread
```

## Chiedere a un thread di fermarsi {#jthread-stop}
sintassi: std::jthread t([](std::stop_token st) { while (!st.stop_requested()) … }); t.request_stop();
cosa: Un `jthread` passa alla funzione uno `std::stop_token`. Il thread controlla `stop_requested()` e finisce quando il chiamante invoca `request_stop()`.
cerca: stop_token request_stop stop_requested fermare thread annullare cancellazione cooperativa jthread
livello: medio
da: C++20
vedi: cpp.jthread-avvia

```cpp
#include <chrono>
#include <print>
#include <thread>

using namespace std::chrono_literals;

std::jthread t([](std::stop_token st) {
    while (!st.stop_requested()) std::this_thread::sleep_for(1ms);
    std::println("fermato su richiesta");
});
std::this_thread::sleep_for(20ms);
t.request_stop();
```

```uscita
fermato su richiesta
```

## Eseguire dopo un ritardo {#thread-ritardo}
sintassi: std::this_thread::sleep_for(durata)
cosa: `sleep_for` ferma il thread corrente per la durata indicata. Con i letterali `50ms` e `2s` di `std::chrono_literals` il codice si legge da solo.
cerca: sleep_for sleep ritardo attesa pausa millisecondi chrono_literals timer delay
concetto: asincrono.ritardo
livello: base
vedi: cpp.thread-avvia, cpp.future-timeout

```cpp
#include <chrono>
#include <print>
#include <thread>

using namespace std::chrono_literals;

std::thread t([] {
    std::this_thread::sleep_for(50ms);
    std::println("dopo 50 ms");
});
std::println("subito");
t.join();
```

```uscita
subito
dopo 50 ms
```

## Avere una copia di variabile per ogni thread {#thread-local}
sintassi: thread_local tipo nome;
cosa: Una variabile `thread_local` ha un’istanza separata per ogni thread: nessuna condivisione, quindi nessun lock.
cerca: thread_local variabile locale al thread storage duration copia privata contatore
livello: avanzato
vedi: cpp.mutex-lock-guard

```cpp
#include <print>
#include <thread>

thread_local int n = 0;

int main() {
    ++n; ++n;
    std::thread t([] { ++n; std::println("thread: {}", n); });
    t.join();
    std::println("main: {}", n);
}
```

```uscita
thread: 1
main: 2
```

## Proteggere un dato condiviso con un mutex {#mutex-lock-guard}
sintassi: std::mutex m; std::lock_guard blocco(m);
cosa: Il `mutex` permette a un solo thread alla volta di entrare nella sezione critica. `lock_guard` lo blocca nel costruttore e lo sblocca nel distruttore, anche con eccezioni.
cerca: mutex lock_guard sezione critica race condition data race proteggere dati condivisi blocco
concetto: asincrono.mutex
livello: base
vedi: cpp.mutex-scoped-lock, cpp.atomic-contatore

Senza il lock, `++contatore` da due thread è una corsa ai dati: il risultato è imprevedibile.

```cpp
#include <mutex>
#include <print>
#include <thread>

std::mutex m;
int contatore = 0;
auto incrementa = [&] {
    for (int i = 0; i < 1000; ++i) { std::lock_guard blocco(m); ++contatore; }
};
std::thread a(incrementa), b(incrementa);
a.join(); b.join();
std::println("{}", contatore);
```

```uscita
2000
```

## Bloccare più mutex senza deadlock {#mutex-scoped-lock}
sintassi: std::scoped_lock blocco(m1, m2);
cosa: `scoped_lock` acquisisce più mutex insieme con un algoritmo che evita il deadlock, anche se due thread li chiedono in ordine opposto.
cerca: scoped_lock deadlock più mutex lock ordine trasferimento conto stallo c++17
livello: medio
da: C++17
vedi: cpp.mutex-lock-guard

```cpp
#include <mutex>
#include <print>
#include <thread>
struct Conto { std::mutex m; int saldo; };
void trasferisci(Conto& da, Conto& a, int cifra) {
    std::scoped_lock blocco(da.m, a.m);
    da.saldo -= cifra; a.saldo += cifra;
}
int main() {
    Conto x{{}, 100}, y{{}, 50};
    std::thread t1([&] { trasferisci(x, y, 30); });
    std::thread t2([&] { trasferisci(y, x, 10); });
    t1.join(); t2.join();
    std::println("{} {}", x.saldo, y.saldo);
}
```

```uscita
80 70
```

## Contare tra thread con std::atomic {#atomic-contatore}
sintassi: std::atomic<int> n{0}; ++n; n.load()
cosa: Un `std::atomic` rende indivisibili le operazioni sul singolo valore: più thread possono incrementarlo senza mutex. È più veloce e più semplice per un contatore o un flag.
cerca: atomic contatore lock-free fetch_add load store operazioni atomiche thread senza mutex
concetto: asincrono.atomico
livello: medio
vedi: cpp.mutex-lock-guard

```cpp
#include <atomic>
#include <print>
#include <thread>

std::atomic<int> contatore{0};
auto incrementa = [&] { for (int i = 0; i < 1000; ++i) ++contatore; };
std::thread a(incrementa), b(incrementa);
a.join(); b.join();
std::println("{}", contatore.load());
```

```uscita
2000
```

## Aspettare un evento con condition_variable {#cv-attendi}
sintassi: cv.wait(lock, predicato); cv.notify_one();
cosa: Il thread in attesa dorme senza consumare CPU finché un altro thread chiama `notify`. Il predicato in `wait` protegge dai risvegli spuri: controlla sempre la condizione vera.
cerca: condition_variable wait notify_one notify_all unique_lock attesa evento segnale risveglio spurio
concetto: asincrono.condizione
livello: medio
vedi: cpp.ricetta-coda-messaggi

```cpp
#include <condition_variable>
#include <mutex>
#include <print>
#include <thread>

std::mutex m; std::condition_variable cv;
bool pronto = false;
std::thread t([&] {
    std::unique_lock lk(m);
    cv.wait(lk, [&] { return pronto; });
    std::println("via!");
});
{ std::lock_guard lk(m); pronto = true; }
cv.notify_one();
t.join();
```

```uscita
via!
```

## Scambiare messaggi tra thread con una coda {#ricetta-coda-messaggi}
tipo: ricetta
cosa: Un produttore mette numeri in una `std::queue` protetta da mutex e un consumatore li legge appena arrivano, dormendo con `condition_variable` quando la coda è vuota.
cerca: producer consumer coda queue messaggi condition_variable mutex produttore consumatore canale
concetto: asincrono.canale
livello: avanzato
vedi: cpp.cv-attendi, cpp.mutex-lock-guard

### 1. Condividere coda, mutex e variabile di condizione
cosa: I tre oggetti vanno insieme: il mutex protegge la coda, la condition variable avvisa chi aspetta.

```cpp
std::queue<int> coda;
std::mutex m;
std::condition_variable cv;
```

### 2. Inviare un messaggio
cosa: Il produttore blocca il mutex solo il tempo del `push`, poi sveglia il consumatore.

```cpp
{
    std::lock_guard lk(m);
    coda.push(valore);
}
cv.notify_one();
```

### 3. Ricevere aspettando
cosa: Il consumatore attende finché la coda non è vuota. Un valore speciale (`-1`) segnala la fine.

```cpp
std::unique_lock lk(m);
cv.wait(lk, [] { return !coda.empty(); });
int valore = coda.front();
coda.pop();
```

### Completo

```cpp
#include <condition_variable>
#include <mutex>
#include <print>
#include <queue>
#include <thread>

std::queue<int> coda;
std::mutex m;
std::condition_variable cv;

void consumatore() {
    while (true) {
        std::unique_lock lk(m);
        cv.wait(lk, [] { return !coda.empty(); });
        int valore = coda.front();
        coda.pop();
        lk.unlock();
        if (valore == -1) break;
        std::println("ricevuto {}", valore);
    }
}

int main() {
    std::thread t(consumatore);
    for (int valore : {10, 20, 30, -1}) {
        {
            std::lock_guard lk(m);
            coda.push(valore);
        }
        cv.notify_one();
    }
    t.join();
    std::println("fine");
}
```

```uscita
ricevuto 10
ricevuto 20
ricevuto 30
fine
```

## Calcolare un valore in parallelo con async {#async-future}
sintassi: std::future<T> f = std::async(std::launch::async, funzione); f.get()
cosa: `std::async` avvia la funzione in un altro thread e restituisce un `future`. `get()` aspetta e consegna il risultato, una volta sola.
cerca: async future get launch::async risultato parallelo calcolo asincrono attendere valore
concetto: asincrono.async-await
livello: base
vedi: cpp.async-gruppo, cpp.future-eccezione

Senza `std::launch::async` il compilatore può rinviare l’esecuzione al momento del `get()`.

```cpp
#include <future>
#include <print>

auto risultato = std::async(std::launch::async, [] { return 6 * 7; });
std::println("{}", risultato.get());
```

```uscita
42
```

## Lanciare più calcoli e raccogliere i risultati {#async-gruppo}
sintassi: std::vector<std::future<T>> lavori; for (auto& l : lavori) l.get();
cosa: Avvia ogni calcolo con `async`, conserva i `future` in un `vector` e poi chiama `get()` su tutti. L’ordine dei risultati resta quello di partenza.
cerca: async future vector più calcoli parallelo raccogliere risultati attendere tutti somma
concetto: asincrono.attendi-tutte
livello: medio
vedi: cpp.async-future

```cpp
#include <future>
#include <print>
#include <vector>

std::vector<std::future<int>> lavori;
for (int i = 1; i <= 4; ++i)
    lavori.push_back(std::async(std::launch::async, [i] { return i * i; }));
int totale = 0;
for (auto& lavoro : lavori) totale += lavoro.get();
std::println("{}", totale);
```

```uscita
30
```

## Consegnare un valore da un thread con promise {#promise-future}
sintassi: std::promise<T> p; auto f = p.get_future(); p.set_value(x);
cosa: Una `promise` è il lato che scrive: il thread produttore chiama `set_value`, chi ha il `future` corrispondente riceve il valore con `get()`.
cerca: promise future set_value get_future consegna valore thread sincronizzazione canale singolo
concetto: asincrono.promessa
livello: medio
vedi: cpp.async-future

```cpp
#include <future>
#include <print>
#include <thread>

std::promise<int> promessa;
std::future<int> futuro = promessa.get_future();
std::thread t([&promessa] { promessa.set_value(42); });
std::println("{}", futuro.get());
t.join();
```

```uscita
42
```

## Ricevere un’eccezione da un altro thread {#future-eccezione}
sintassi: try { f.get(); } catch (const std::exception& e) { … }
cosa: Se la funzione di `async` lancia un’eccezione, resta nel `future` e viene rilanciata da `get()` nel thread che la chiama.
cerca: future get eccezione async errore thread propagare exception rilancia
livello: medio
vedi: cpp.async-future, cpp.eccezione-ptr

```cpp
#include <future>
#include <print>
#include <stdexcept>

auto f = std::async(std::launch::async, []() -> int {
    throw std::runtime_error("calcolo fallito");
});
try { f.get(); }
catch (const std::exception& e) { std::println("{}", e.what()); }
```

```uscita
calcolo fallito
```

## Attendere un risultato con un tempo massimo {#future-timeout}
sintassi: f.wait_for(durata) == std::future_status::timeout
cosa: `wait_for` aspetta al massimo la durata indicata e dice se il risultato è pronto (`ready`) o no (`timeout`), senza bloccare oltre.
cerca: wait_for timeout future_status ready attesa massima durata scadenza asincrono
concetto: asincrono.timeout
livello: medio
vedi: cpp.async-future, cpp.thread-ritardo

```cpp
#include <chrono>
#include <future>
#include <print>
#include <thread>

using namespace std::chrono_literals;

auto f = std::async(std::launch::async, [] {
    std::this_thread::sleep_for(200ms);
    return 1;
});
if (f.wait_for(10ms) == std::future_status::timeout) std::println("ancora in corso");
std::println("{}", f.get());
```

```uscita
ancora in corso
1
```

## Eseguire un’inizializzazione una volta sola {#thread-call-once}
sintassi: std::once_flag flag; std::call_once(flag, funzione);
cosa: `call_once` garantisce che la funzione venga eseguita una sola volta, anche se più thread la chiedono insieme. Gli altri aspettano che finisca.
cerca: call_once once_flag inizializzazione unica singleton thread sicuro lazy
livello: avanzato
vedi: cpp.mutex-lock-guard

```cpp
#include <mutex>
#include <print>
#include <thread>

std::once_flag una_volta;
auto avvia = [&] {
    std::call_once(una_volta, [] { std::println("inizializzato"); });
};
std::thread a(avvia), b(avvia);
a.join(); b.join();
```

```uscita
inizializzato
```
