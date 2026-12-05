---
argomento: collezioni
titolo: Vettori, mappe, insiemi e altri contenitori
intro: I contenitori della libreria standard (vector, array, deque, list, map, set) e le operazioni di tutti i giorni.
---

## Creare un vettore {#vector-crea}
sintassi: std::vector<tipo> nome{a, b, c} · std::vector<tipo> nome(quanti, valore)
cosa: `std::vector` è l’array dinamico: cresce da solo e tiene gli elementi contigui in memoria. È il contenitore da usare di default.
cerca: vector array lista dinamico creare vuoto inizializzare elementi
concetto: lista.crea
livello: base
vedi: cpp.vector-push-back, cpp.vector-lunghezza

Con le graffe `{3, 0}` hai due elementi (3 e 0); con le parentesi `(3, 0)` ne hai tre, tutti zero.

```cpp
#include <print>
#include <string>
#include <vector>

std::vector<int> voti{28, 30, 27};
std::vector<std::string> vuoto;
std::vector<int> zeri(4, 0);
std::println("{} {} {}", voti, vuoto.size(), zeri);
```

```uscita
[28, 30, 27] 0 [0, 0, 0, 0]
```

## Contare gli elementi di un vettore {#vector-lunghezza}
sintassi: v.size() · v.empty()
cosa: `size()` restituisce il numero di elementi (tipo `std::size_t`, senza segno); `empty()` dice se il vettore è vuoto ed è preferibile a `size() == 0`.
cerca: size lunghezza contare elementi empty vuoto numero elementi length
concetto: lista.lunghezza
livello: base

Confrontare `size()` con un `int` negativo dà risultati sorprendenti perché `size()` è senza segno.

```cpp
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30};
std::println("{} {}", v.size(), v.empty());
v.clear();
std::println("{} {}", v.size(), v.empty());
```

```uscita
3 false
0 true
```

## Leggere un elemento per posizione {#vector-accesso}
sintassi: v[i] · v.at(i)
cosa: `v[i]` legge l’elemento senza controlli: un indice fuori dai limiti è comportamento indefinito. `v.at(i)` controlla e lancia `std::out_of_range`.
cerca: accesso indice posizione elemento at fuori limiti out_of_range leggere segmentation fault
concetto: lista.leggi
livello: base

L’indice parte da 0. Usa `at` quando l’indice viene dall’esterno.

```cpp
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30};
std::println("{} {}", v[0], v.at(2));
try {
    v.at(5);
} catch (const std::out_of_range&) {
    std::println("indice fuori limiti");
}
```

```uscita
10 30
indice fuori limiti
```

## Leggere il primo e l’ultimo elemento {#vector-ultimo}
sintassi: v.front() · v.back()
cosa: `front()` restituisce il primo elemento e `back()` l’ultimo, come riferimenti. Su un vettore vuoto il comportamento è indefinito: controlla `empty()`.
cerca: ultimo elemento primo back front last first fine coda
concetto: lista.ultimo
livello: base

```cpp
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30};
std::println("{} {}", v.front(), v.back());
v.back() = 99;
std::println("{}", v);
```

```uscita
10 30
[10, 20, 99]
```

## Aggiungere in fondo a un vettore {#vector-push-back}
sintassi: v.push_back(valore)
cosa: Aggiunge una copia (o uno spostamento) del valore in fondo. Il vettore si ingrandisce da solo quando serve.
cerca: push_back aggiungere fondo append coda inserire elemento
concetto: lista.aggiungi-fondo
livello: base
vedi: cpp.vector-emplace-back

Se aggiungi molti elementi, `v.reserve(n)` prima evita ricopiature della memoria.

```cpp
#include <print>
#include <string>
#include <vector>

std::vector<std::string> nomi{"Anna", "Marco"};
nomi.push_back("Giulia");
std::println("{}", nomi);
```

```uscita
["Anna", "Marco", "Giulia"]
```

## Costruire un elemento direttamente nel vettore {#vector-emplace-back}
sintassi: v.emplace_back(argomenti del costruttore…)
cosa: `emplace_back` costruisce l’elemento dentro il vettore passando gli argomenti al costruttore: evita di creare un oggetto temporaneo.
cerca: emplace_back costruire sul posto aggiungere oggetto costruttore push_back differenza
concetto: lista.aggiungi-fondo
livello: medio

```cpp
#include <print>
#include <string>
#include <utility>
#include <vector>

std::vector<std::pair<std::string, int>> persone;
persone.emplace_back("Anna", 34);
persone.emplace_back("Marco", 41);
std::println("{}", persone.size());
std::println("{}", persone.back().first);
```

```uscita
2
Marco
```

## Inserire in una posizione {#vector-insert}
sintassi: v.insert(v.begin() + posizione, valore)
cosa: Inserisce il valore prima dell’elemento indicato e sposta quelli successivi: costa un tempo proporzionale agli elementi spostati.
cerca: insert inserire posizione indice mezzo inizio begin iteratore
concetto: lista.inserisci
livello: base

Per inserire all’inizio con frequenza usa `std::deque`, che ha `push_front`.

```cpp
#include <print>
#include <vector>

std::vector<int> v{1, 2, 3};
v.insert(v.begin() + 1, 99);
std::println("{}", v);
v.insert(v.begin(), 0);
std::println("{}", v);
```

```uscita
[1, 99, 2, 3]
[0, 1, 99, 2, 3]
```

## Togliere l’ultimo elemento {#vector-pop-back}
sintassi: v.pop_back()
cosa: Elimina l’ultimo elemento e non lo restituisce: se ti serve il valore leggilo prima con `back()`. Su un vettore vuoto è comportamento indefinito.
cerca: pop_back togliere ultimo rimuovere fondo pop stack
concetto: lista.rimuovi-fondo
livello: base

```cpp
#include <print>
#include <vector>

std::vector<int> v{1, 2, 3};
int ultimo = v.back();
v.pop_back();
std::println("{} {}", ultimo, v);
```

```uscita
3 [1, 2]
```

## Rimuovere un elemento per posizione {#vector-erase-posizione}
sintassi: v.erase(v.begin() + posizione) · v.erase(da, a)
cosa: `erase` elimina l’elemento in quella posizione, o l’intervallo `[da, a)`, e sposta indietro gli elementi successivi.
cerca: erase rimuovere eliminare posizione indice cancellare elemento intervallo
concetto: lista.rimuovi-posizione
livello: base

Dopo `erase` gli iteratori e i riferimenti oltre il punto di cancellazione non sono più validi.

```cpp
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30, 40, 50};
v.erase(v.begin() + 1);
std::println("{}", v);
v.erase(v.begin() + 1, v.begin() + 3);
std::println("{}", v);
```

```uscita
[10, 30, 40, 50]
[10, 50]
```

## Rimuovere tutti gli elementi con un certo valore {#vector-erase-valore}
sintassi: std::erase(v, valore) · std::erase_if(v, condizione)
cosa: `std::erase` toglie tutti gli elementi uguali al valore; `std::erase_if` quelli per cui la condizione è vera. Restituiscono quanti ne hanno tolti.
cerca: erase remove erase_if rimuovere valore tutti condizione cancellare remove_if idioma
concetto: lista.rimuovi-valore
livello: base
da: C++20

Prima di C++20 serviva l’idioma `v.erase(std::remove(v.begin(), v.end(), x), v.end())`.

```cpp
#include <print>
#include <vector>

std::vector<int> v{3, 1, 3, -2, 5};
auto tolti = std::erase(v, 3);
std::println("{} {}", tolti, v);
std::erase_if(v, [](int n) { return n < 0; });
std::println("{}", v);
```

```uscita
2 [1, -2, 5]
[1, 5]
```

## Aggiungere più elementi insieme {#vector-unisci}
sintassi: a.insert(a.end(), b.begin(), b.end()) · a.append_range(b)
cosa: Aggiunge in fondo ad `a` tutti gli elementi di `b`. `append_range` (C++23) è la forma breve di `insert` con due iteratori.
cerca: unire concatenare vettori append_range extend aggiungere elenco tutti insieme
concetto: lista.unisci
livello: base
da: C++23

```cpp
#include <print>
#include <vector>

std::vector<int> a{1, 2};
std::vector<int> b{3, 4};
a.append_range(b);
std::println("{}", a);
a.insert(a.end(), b.begin(), b.end());
std::println("{}", a);
```

```uscita
[1, 2, 3, 4]
[1, 2, 3, 4, 3, 4]
```

## Verificare se un vettore contiene un valore {#vector-contiene}
sintassi: std::ranges::contains(v, valore)
cosa: Restituisce vero se il valore compare almeno una volta. Il vettore non ha un metodo `contains`: serve l’algoritmo.
cerca: contains contiene includes presente cercare elemento in vettore find ranges
concetto: lista.contiene
livello: base
da: C++23

Prima di C++23: `std::find(v.begin(), v.end(), x) != v.end()`.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30};
std::println("{}", std::ranges::contains(v, 20));
std::println("{}", std::ranges::contains(v, 99));
```

```uscita
true
false
```

## Trovare la posizione di un valore {#vector-find}
sintassi: std::ranges::find(v, valore)
cosa: Restituisce un iteratore sul primo elemento uguale al valore, o `v.end()` se manca. La posizione numerica si ottiene sottraendo `v.begin()`.
cerca: find std::find posizione indice indexOf trovare iteratore end cercare valore
da: C++20
concetto: lista.cerca-posizione
livello: base
vedi: cpp.vector-find-if, cpp.vector-contiene

Prima di C++20: `std::find(v.begin(), v.end(), valore)`.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{10, 20, 30};
auto it = std::ranges::find(v, 30);
if (it != v.end()) {
    std::println("indice {}", it - v.begin());
}
```

```uscita
indice 2
```

## Trovare il primo elemento che rispetta una regola {#vector-find-if}
sintassi: std::ranges::find_if(v, condizione)
cosa: Restituisce un iteratore sul primo elemento per cui la condizione è vera, o `v.end()` se nessuno la rispetta.
cerca: find_if std::find_if trovare primo condizione predicato lambda cercare elemento regola
da: C++20
concetto: lista.trova
livello: base
vedi: cpp.vector-find, cpp.ricetta-cerca-struct

Prima di C++20: `std::find_if(v.begin(), v.end(), condizione)`. Confronta sempre il risultato con `v.end()` prima di usarlo.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{4, 9, 12, 7};
auto it = std::ranges::find_if(v, [](int n) { return n > 10; });
if (it != v.end()) {
    std::println("primo > 10: {}", *it);
}
```

```uscita
primo > 10: 12
```

## Tenere solo gli elementi che servono {#vector-filtra}
sintassi: v | std::views::filter(condizione) | std::ranges::to<std::vector>()
cosa: `filter` seleziona gli elementi che rispettano la condizione; `std::ranges::to<std::vector>()` li raccoglie in un nuovo vettore. L’originale non cambia.
cerca: filter filtrare selezionare views condizione copy_if nuovo vettore ranges to
concetto: lista.filtra
livello: medio
da: C++23
vedi: cpp.vista-filter, cpp.vector-erase-valore

Senza `ranges::to` hai solo una vista pigra. Forma classica: `std::copy_if(v.begin(), v.end(), std::back_inserter(dest), condizione)`.

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
auto pari = v | std::views::filter([](int n) { return n % 2 == 0; })
              | std::ranges::to<std::vector>();
std::println("{}", pari);
```

```uscita
[2, 4, 6]
```

## Trasformare ogni elemento {#vector-trasforma}
sintassi: v | std::views::transform(funzione) | std::ranges::to<std::vector>()
cosa: `transform` applica la funzione a ogni elemento. Per modificare il vettore sul posto si usa invece `std::ranges::transform(v, v.begin(), f)`.
cerca: transform std::transform trasformare map applicare funzione ogni elemento quadrato convertire back_inserter
concetto: lista.trasforma
livello: medio
da: C++23
vedi: cpp.vista-transform

Forma classica con destinazione: `std::transform(v.begin(), v.end(), dest.begin(), f)`; con `std::back_inserter(dest)` la destinazione cresce da sola.

```cpp
#include <print>
#include <ranges>
#include <vector>

std::vector<int> v{1, 2, 3};
auto quadrati = v | std::views::transform([](int n) { return n * n; })
                  | std::ranges::to<std::vector>();
std::println("{}", quadrati);
```

```uscita
[1, 4, 9]
```

## Sommare gli elementi {#vector-somma}
sintassi: std::accumulate(v.begin(), v.end(), valoreIniziale)
cosa: Somma tutti gli elementi partendo dal valore iniziale. Il tipo del risultato è quello del valore iniziale: con `0.0` somma in `double`.
cerca: somma accumulate totale sum reduce numeric somma elementi media
concetto: lista.somma
livello: base

Con un vettore di `double` scrivi `0.0` e non `0`: con `0` ogni addizione verrebbe troncata a intero. Con un quarto argomento `accumulate` usa un’altra operazione: `std::multiplies<>{}` dà il prodotto.

```cpp
#include <numeric>
#include <print>
#include <vector>

std::vector<double> prezzi{9.5, 2.5, 8.0};
double totale = std::accumulate(prezzi.begin(), prezzi.end(), 0.0);
std::println("{}", totale);
std::println("{}", totale / prezzi.size());
```

```uscita
20
6.666666666666667
```

## Contare gli elementi che rispettano una regola {#vector-count-if}
sintassi: std::ranges::count_if(v, condizione) · std::ranges::count(v, valore)
cosa: `count_if` conta gli elementi per cui la condizione è vera; `count` quelli uguali a un valore.
cerca: count count_if std::count_if contare quanti elementi condizione occorrenze predicato
da: C++20
concetto: lista.conta
livello: base

Prima di C++20: `std::count_if(v.begin(), v.end(), condizione)`.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{4, 9, 12, 7, 9};
std::println("{}", std::ranges::count_if(v, [](int n) { return n > 8; }));
std::println("{}", std::ranges::count(v, 9));
```

```uscita
3
2
```

## Trovare l’elemento più grande {#vector-massimo}
sintassi: *std::ranges::max_element(v) · *std::ranges::min_element(v)
cosa: `max_element` restituisce un iteratore sull’elemento maggiore, da dereferenziare con `*`. Su un vettore vuoto restituisce `end()`: non dereferenziarlo.
cerca: massimo minimo max_element min_element elemento maggiore minore trovare minmax
da: C++20
concetto: lista.massimo
livello: base
vedi: cpp.ricetta-statistiche

Forma classica: `std::max_element(v.begin(), v.end())`. Per due soli numeri usa `std::max(a, b)`.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{4, 9, 12, 7};
std::println("{}", *std::ranges::max_element(v));
std::println("{}", *std::ranges::min_element(v));
```

```uscita
12
4
```

## Ordinare un vettore {#vector-ordina}
sintassi: std::ranges::sort(v) · std::ranges::sort(v, std::greater{})
cosa: Ordina il vettore sul posto in modo crescente. Con `std::greater{}` l’ordine è decrescente. Per ordinare una copia, copia prima il vettore.
cerca: sort ordinare ordine crescente decrescente ranges sort ordinamento sul posto
da: C++20
concetto: lista.ordina
livello: base
vedi: cpp.vector-ordina-per

`std::sort(v.begin(), v.end())` è la forma classica, valida anche prima di C++20.

```cpp
#include <algorithm>
#include <functional>
#include <print>
#include <vector>

std::vector<int> v{41, 25, 33};
std::ranges::sort(v);
std::println("{}", v);
std::ranges::sort(v, std::greater{});
std::println("{}", v);
```

```uscita
[25, 33, 41]
[41, 33, 25]
```

## Ordinare per un campo {#vector-ordina-per}
sintassi: std::ranges::sort(v, {}, &Tipo::campo)
cosa: Il terzo argomento, la proiezione, dice su quale campo confrontare. È più breve di una lambda con due parametri.
cerca: sort per campo proiezione struct ordinare oggetti membro criterio comparatore lambda
concetto: lista.ordina-per
livello: medio
da: C++20

Per mantenere l’ordine dei pari merito usa `std::ranges::stable_sort`.

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Contatto { std::string nome; int eta; };

int main() {
    std::vector<Contatto> v{{"Marco", 41}, {"Anna", 34}, {"Giulia", 27}};
    std::ranges::sort(v, {}, &Contatto::eta);
    for (const auto& c : v) std::println("{} {}", c.nome, c.eta);
}
```

```uscita
Giulia 27
Anna 34
Marco 41
```

## Invertire l’ordine {#vector-inverti}
sintassi: std::ranges::reverse(v)
cosa: Inverte il vettore sul posto. Se non vuoi modificarlo, scorri la vista `v | std::views::reverse`.
cerca: reverse invertire rovesciare ordine contrario al contrario
da: C++20
concetto: lista.inverti
livello: base

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{1, 2, 3, 4};
std::ranges::reverse(v);
std::println("{}", v);
```

```uscita
[4, 3, 2, 1]
```

## Copiare un vettore {#vector-copia}
sintassi: auto copia = v;
cosa: L’assegnazione e il costruttore di copia duplicano tutti gli elementi: le due copie sono indipendenti. Con oggetti grandi è un’operazione costosa.
cerca: copiare clone duplicare vettore copia indipendente assegnazione deep copy
concetto: lista.copia
livello: base

Per passare un vettore a una funzione senza copiarlo usa `const std::vector<T>&`.

```cpp
#include <print>
#include <vector>

std::vector<int> v{1, 2, 3};
auto copia = v;
copia.push_back(4);
std::println("{} {}", v, copia);
```

```uscita
[1, 2, 3] [1, 2, 3, 4]
```

## Estrarre una parte del vettore {#vector-fetta}
sintassi: std::span{v}.subspan(inizio, quanti) · std::vector(v.begin() + a, v.begin() + b)
cosa: `std::span::subspan` dà una vista su una parte del vettore senza copiare. Per ottenere una copia indipendente costruisci un nuovo vettore con due iteratori.
cerca: fetta slice sottovettore parte intervallo span subspan estrarre porzione
concetto: lista.fetta
livello: medio
da: C++20

Lo `span` non possiede i dati: vale solo finché il vettore originale resta vivo e non cambia dimensione.

```cpp
#include <print>
#include <span>
#include <vector>

std::vector<int> v{10, 20, 30, 40, 50};
std::span parte = std::span{v}.subspan(1, 3);
std::println("{}", parte);
std::vector<int> copia(v.begin() + 3, v.end());
std::println("{}", copia);
```

```uscita
[20, 30, 40]
[40, 50]
```

## Togliere i doppioni {#vector-unici}
sintassi: std::ranges::sort(v); auto [da, a] = std::ranges::unique(v); v.erase(da, a);
cosa: `unique` elimina solo i doppioni consecutivi: per questo si ordina prima. Poi `erase` taglia la coda.
cerca: doppioni duplicati unique distinct rimuovere uguali dedup unici
da: C++20
concetto: lista.unici
livello: medio
vedi: cpp.set-crea

Se non vuoi riordinare, passa per un `std::set` o `std::unordered_set`.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{3, 1, 3, 2, 1};
std::ranges::sort(v);
auto [da, a] = std::ranges::unique(v);
v.erase(da, a);
std::println("{}", v);
```

```uscita
[1, 2, 3]
```

## Verificare una regola su tutti o su qualcuno {#vector-all-of}
sintassi: std::ranges::all_of(v, f) · std::ranges::any_of(v, f) · std::ranges::none_of(v, f)
cosa: `all_of` è vero se la condizione vale per ogni elemento, `any_of` se vale per almeno uno, `none_of` se non vale per nessuno.
cerca: all_of any_of none_of tutti almeno uno nessuno every some condizione predicato
da: C++20
concetto: condizione.tutti
livello: base

Su un vettore vuoto `all_of` è vero e `any_of` è falso.

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> eta{34, 41, 17};
auto adulto = [](int n) { return n >= 18; };
std::println("{}", std::ranges::all_of(eta, adulto));
std::println("{}", std::ranges::any_of(eta, adulto));
std::println("{}", std::ranges::none_of(eta, adulto));
```

```uscita
false
true
false
```

## Creare una tabella a due dimensioni {#vector-matrice}
sintassi: std::vector<std::vector<tipo>> m(righe, std::vector<tipo>(colonne, valore))
cosa: Un vettore di vettori rappresenta una matrice: `m[riga][colonna]`. Il secondo argomento del costruttore riempie ogni riga.
cerca: matrice 2d tabella righe colonne vettore di vettori griglia array bidimensionale
livello: base

```cpp
#include <print>
#include <vector>

std::vector<std::vector<int>> m(2, std::vector<int>(3, 0));
m[1][2] = 7;
for (const auto& riga : m) {
    std::println("{}", riga);
}
```

```uscita
[0, 0, 0]
[0, 0, 7]
```

## Usare un array di dimensione fissa {#array-fisso}
sintassi: std::array<tipo, N> nome{…}
cosa: `std::array` ha una dimensione stabilita in compilazione e vive sullo stack: niente allocazioni. Ha `size()`, `at()` e gli stessi algoritmi del vettore.
cerca: array fisso std::array dimensione costante stack c array statico
livello: base

```cpp
#include <array>
#include <print>

std::array<int, 3> v{10, 20, 30};
v[1] = 25;
std::println("{} {}", v, v.size());
```

```uscita
[10, 25, 30] 3
```

## Aggiungere all’inizio con una deque {#deque-push-front}
sintassi: std::deque<tipo> · d.push_front(valore) · d.push_back(valore)
cosa: `std::deque` permette di aggiungere e togliere efficacemente sia in testa sia in coda, e accede per indice come il vettore.
cerca: deque coda doppia push_front pop_front aggiungere inizio queue doppia
concetto: lista.aggiungi-inizio
livello: medio

La deque non tiene gli elementi contigui in memoria: non puoi passare il suo indirizzo a funzioni C.

```cpp
#include <deque>
#include <print>

std::deque<int> d{1, 2};
d.push_front(0);
d.push_back(3);
std::println("{}", d);
d.pop_front();
std::println("{}", d);
```

```uscita
[0, 1, 2, 3]
[1, 2, 3]
```

## Usare una lista concatenata {#list-base}
sintassi: std::list<tipo> · l.splice(…) · l.sort()
cosa: `std::list` è una lista doppiamente concatenata: inserire e togliere in mezzo è veloce, ma non c’è accesso per indice. Ha propri `sort`, `remove` e `unique`.
cerca: list lista concatenata linked list doppia splice remove sort inserire in mezzo
livello: medio

Nella maggior parte dei casi `std::vector` è più veloce anche per inserimenti in mezzo, grazie alla memoria contigua.

```cpp
#include <list>
#include <print>

std::list<int> l{3, 1, 2};
l.push_front(9);
l.sort();
l.remove(2);
std::println("{}", l);
```

```uscita
[1, 3, 9]
```

## Creare una mappa {#map-crea}
sintassi: std::map<chiave, valore> nome{{k1, v1}, {k2, v2}}
cosa: `std::map` associa chiavi a valori e le tiene ordinate per chiave. Ricerca, inserimento e cancellazione richiedono un tempo logaritmico.
cerca: map dizionario mappa associativa chiave valore creare dictionary hash
concetto: mappa.crea
livello: base
vedi: cpp.map-ordinata

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Marco", 41}, {"Anna", 34}};
std::println("{}", eta);
std::println("{}", eta.size());
```

```uscita
{"Anna": 34, "Marco": 41}
2
```

## Leggere un valore dalla mappa {#map-leggi}
sintassi: m.at(chiave) · m[chiave]
cosa: `at` restituisce il valore o lancia `std::out_of_range` se la chiave manca. `m[chiave]` invece, se la chiave manca, la inserisce con un valore vuoto.
cerca: leggere valore mappa at operatore quadre chiave mancante out_of_range accesso get
concetto: mappa.leggi
livello: base

Usare `m[chiave]` per solo leggere riempie la mappa di chiavi indesiderate: su una mappa `const` non compila nemmeno.

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}};
std::println("{}", eta.at("Anna"));
std::println("{}", eta["Zoe"]);
std::println("{}", eta.size());
```

```uscita
34
0
2
```

## Leggere con un valore di riserva {#map-leggi-riserva}
sintassi: auto it = m.find(chiave); it != m.end() ? it->second : riserva
cosa: `find` restituisce un iteratore sulla voce, o `end()` se manca. Così puoi leggere con un valore alternativo senza modificare la mappa.
cerca: find valore di riserva default get predefinito chiave mancante getOrDefault iteratore
concetto: mappa.leggi-riserva
livello: base

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}};
auto it = eta.find("Zoe");
int valore = it != eta.end() ? it->second : -1;
std::println("{}", valore);
std::println("{}", eta.size());
```

```uscita
-1
1
```

## Aggiungere o cambiare una voce {#map-scrivi}
sintassi: m[chiave] = valore · m.insert_or_assign(chiave, valore) · m.insert({k, v})
cosa: `m[k] = v` e `insert_or_assign` creano la voce o ne sostituiscono il valore. `insert` invece non sovrascrive: se la chiave esiste non fa niente.
cerca: inserire aggiungere modificare voce mappa insert_or_assign emplace try_emplace sovrascrivere
concetto: mappa.scrivi
livello: base

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}};
eta["Marco"] = 41;
eta.insert_or_assign("Anna", 35);
eta.insert({"Anna", 99});
std::println("{}", eta);
```

```uscita
{"Anna": 35, "Marco": 41}
```

## Verificare se esiste una chiave {#map-contains}
sintassi: m.contains(chiave) · m.count(chiave)
cosa: `contains` restituisce vero se la chiave è presente, senza inserirla. `count` restituisce 0 o 1 e funziona anche prima di C++20.
cerca: contains chiave esiste presente count find mappa verificare has key
concetto: mappa.contiene-chiave
livello: base
da: C++20

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}};
std::println("{}", eta.contains("Anna"));
std::println("{}", eta.contains("Zoe"));
```

```uscita
true
false
```

## Rimuovere una voce dalla mappa {#map-erase}
sintassi: m.erase(chiave)
cosa: Elimina la voce con quella chiave e restituisce quante ne ha tolte (0 o 1). Se la chiave non esiste non è un errore.
cerca: erase rimuovere eliminare voce mappa cancellare chiave delete
concetto: mappa.rimuovi
livello: base

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}, {"Marco", 41}};
std::println("{}", eta.erase("Marco"));
std::println("{}", eta.erase("Zoe"));
std::println("{}", eta);
```

```uscita
1
0
{"Anna": 34}
```

## Scorrere chiavi e valori {#map-scorri}
sintassi: for (const auto& [chiave, valore] : m) { … }
cosa: Il ciclo visita le voci nell’ordine delle chiavi. Il binding strutturato dà un nome a chiave e valore invece di `first` e `second`.
cerca: scorrere iterare mappa chiave valore for binding strutturato items entries ciclo
concetto: mappa.scorri
livello: base

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> eta{{"Marco", 41}, {"Anna", 34}};
for (const auto& [nome, anni] : eta) {
    std::println("{} -> {}", nome, anni);
}
```

```uscita
Anna -> 34
Marco -> 41
```

## Elencare le chiavi e i valori {#map-chiavi}
sintassi: std::views::keys(m) · std::views::values(m)
cosa: Le viste `keys` e `values` mostrano solo le chiavi o solo i valori di una mappa, senza copiarli. Si possono stampare o raccogliere in un vettore.
cerca: chiavi valori keys values elencare mappa views solo chiavi solo valori
concetto: mappa.chiavi
livello: medio
da: C++20

```cpp
#include <map>
#include <print>
#include <ranges>
#include <string>

std::map<std::string, int> eta{{"Anna", 34}, {"Marco", 41}};
std::println("{}", std::views::keys(eta));
std::println("{}", std::views::values(eta));
```

```uscita
["Anna", "Marco"]
[34, 41]
```

## Scegliere tra map e unordered_map {#map-ordinata}
sintassi: std::map · std::unordered_map
cosa: `std::map` tiene le chiavi ordinate (ricerca logaritmica); `std::unordered_map` usa una tabella hash, è più veloce in media ma non ha alcun ordine.
cerca: unordered_map hash map ordinata differenza ordine chiavi prestazioni dizionario veloce
concetto: mappa.ordinata
livello: medio

Se ti serve scorrere in ordine di chiave usa `map`; per sola ricerca veloce `unordered_map`.

```cpp
#include <map>
#include <print>
#include <string>
#include <unordered_map>

std::map<std::string, int> ordinata{{"b", 2}, {"a", 1}, {"c", 3}};
std::println("{}", ordinata);
std::unordered_map<std::string, int> hash{{"a", 1}};
hash["z"] = 26;
std::println("{} {}", hash.size(), hash.contains("z"));
```

```uscita
{"a": 1, "b": 2, "c": 3}
2 true
```

## Contare le occorrenze {#map-conta}
sintassi: ++conteggio[chiave]
cosa: Con `operator[]` una chiave nuova parte da zero, quindi `++m[k]` conta senza controllare se esiste già. È l’uso giusto dell’inserimento automatico.
cerca: contare occorrenze frequenza istogramma word count parole ripetute counter
concetto: mappa.conta
livello: base

```cpp
#include <map>
#include <print>
#include <string>
#include <vector>

std::vector<std::string> citta{"Roma", "Milano", "Roma", "Torino", "Roma"};
std::map<std::string, int> conteggio;
for (const auto& c : citta) {
    ++conteggio[c];
}
std::println("{}", conteggio);
```

```uscita
{"Milano": 1, "Roma": 3, "Torino": 1}
```

## Creare una mappa da un elenco di coppie {#map-da-coppie}
sintassi: std::map<K, V>(v.begin(), v.end())
cosa: Una mappa si costruisce da un intervallo di `std::pair`. Se una chiave compare due volte vale la prima.
cerca: mappa da coppie vettore di pair costruire map range conversione dict zip
concetto: mappa.da-coppie
livello: medio

```cpp
#include <map>
#include <print>
#include <string>
#include <utility>
#include <vector>

std::vector<std::pair<std::string, int>> coppie{{"Anna", 34}, {"Marco", 41}};
std::map<std::string, int> eta(coppie.begin(), coppie.end());
std::println("{}", eta);
```

```uscita
{"Anna": 34, "Marco": 41}
```

## Unire due mappe {#map-unisci}
sintassi: a.insert(b.begin(), b.end()) · a.merge(b)
cosa: `insert` con due iteratori aggiunge le voci di `b` che non esistono in `a`: le chiavi già presenti restano com’erano. `merge` fa lo stesso spostando i nodi.
cerca: unire mappe merge insert combinare fondere due map update
concetto: mappa.unisci
livello: medio

Per far vincere i valori di `b`, cicla su `b` e usa `a.insert_or_assign`.

```cpp
#include <map>
#include <print>
#include <string>

std::map<std::string, int> a{{"Anna", 34}, {"Marco", 41}};
std::map<std::string, int> b{{"Marco", 99}, {"Giulia", 27}};
a.insert(b.begin(), b.end());
std::println("{}", a);
```

```uscita
{"Anna": 34, "Giulia": 27, "Marco": 41}
```

## Raggruppare gli elementi per un criterio {#map-raggruppa}
sintassi: std::map<chiave, std::vector<tipo>> gruppi; gruppi[chiave].push_back(x)
cosa: Una mappa da chiave a vettore raggruppa gli elementi: `gruppi[k]` crea il vettore al primo uso e `push_back` aggiunge.
cerca: raggruppare group by categoria mappa di vettori gruppi criterio partition
concetto: lista.raggruppa
livello: medio

```cpp
#include <map>
#include <print>
#include <string>
#include <vector>

std::vector<std::pair<std::string, std::string>> contatti{
    {"Anna", "Roma"}, {"Marco", "Milano"}, {"Davide", "Roma"}};
std::map<std::string, std::vector<std::string>> perCitta;
for (const auto& [nome, citta] : contatti) {
    perCitta[citta].push_back(nome);
}
std::println("{}", perCitta);
```

```uscita
{"Milano": ["Marco"], "Roma": ["Anna", "Davide"]}
```

## Creare un insieme {#set-crea}
sintassi: std::set<tipo> nome{a, b, c} · std::unordered_set<tipo>
cosa: `std::set` contiene valori unici e li tiene ordinati; i doppioni sono ignorati. `std::unordered_set` è più veloce in media ma senza ordine.
cerca: set insieme valori unici creare ordinato unordered_set doppioni
concetto: insieme.crea
livello: base

```cpp
#include <print>
#include <set>

std::set<int> numeri{3, 1, 3, 2, 1};
std::println("{}", numeri);
std::println("{}", numeri.size());
```

```uscita
{1, 2, 3}
3
```

## Aggiungere un valore a un insieme {#set-insert}
sintassi: s.insert(valore)
cosa: Inserisce il valore. Restituisce una coppia: l’iteratore e un `bool` che è falso se il valore c’era già.
cerca: insert aggiungere insieme set emplace inserimento nuovo valore già presente
concetto: insieme.aggiungi
livello: base

```cpp
#include <print>
#include <set>

std::set<int> s{1, 2};
auto [it, nuovo] = s.insert(3);
std::println("{}", nuovo);
std::println("{}", s.insert(3).second);
std::println("{}", s);
```

```uscita
true
false
{1, 2, 3}
```

## Rimuovere un valore da un insieme {#set-erase}
sintassi: s.erase(valore)
cosa: Toglie il valore e restituisce quanti elementi ha eliminato (0 o 1). Se il valore non c’era non è un errore.
cerca: erase rimuovere togliere insieme set eliminare valore cancellare
concetto: insieme.rimuovi
livello: base

```cpp
#include <print>
#include <set>

std::set<int> s{1, 2, 3};
std::println("{}", s.erase(2));
std::println("{}", s.erase(9));
std::println("{}", s);
```

```uscita
1
0
{1, 3}
```

## Verificare l’appartenenza a un insieme {#set-contains}
sintassi: s.contains(valore) · s.count(valore)
cosa: Restituisce vero se il valore è nell’insieme. La ricerca è molto più veloce che in un vettore.
cerca: contains appartenenza set insieme presente membro in verificare ricerca
concetto: insieme.contiene
livello: base
da: C++20

```cpp
#include <print>
#include <set>

std::set<int> s{1, 2, 3};
std::println("{}", s.contains(2));
std::println("{}", s.contains(7));
```

```uscita
true
false
```

## Unire due insiemi {#set-unione}
sintassi: std::ranges::set_union(a, b, std::inserter(r, r.begin()))
cosa: `set_union` scrive in `r` tutti gli elementi presenti in `a` o in `b`. Funziona su intervalli già ordinati, come i `std::set`.
cerca: unione set union insiemi combinare set_union inserter due insiemi
da: C++20
concetto: insieme.unione
livello: medio

```cpp
#include <algorithm>
#include <iterator>
#include <print>
#include <set>

std::set<int> a{1, 2, 3};
std::set<int> b{3, 4};
std::set<int> r;
std::ranges::set_union(a, b, std::inserter(r, r.begin()));
std::println("{}", r);
```

```uscita
{1, 2, 3, 4}
```

## Trovare gli elementi in comune tra due insiemi {#set-intersezione}
sintassi: std::ranges::set_intersection(a, b, std::inserter(r, r.begin()))
cosa: Scrive in `r` solo gli elementi presenti sia in `a` sia in `b`.
cerca: intersezione set intersection elementi in comune insiemi set_intersection
da: C++20
concetto: insieme.intersezione
livello: medio

```cpp
#include <algorithm>
#include <iterator>
#include <print>
#include <set>

std::set<int> a{1, 2, 3};
std::set<int> b{2, 3, 4};
std::set<int> r;
std::ranges::set_intersection(a, b, std::inserter(r, r.begin()));
std::println("{}", r);
```

```uscita
{2, 3}
```

## Trovare gli elementi presenti solo in un insieme {#set-differenza}
sintassi: std::ranges::set_difference(a, b, std::inserter(r, r.begin()))
cosa: Scrive in `r` gli elementi di `a` che non sono in `b`. L’ordine degli argomenti conta.
cerca: differenza set difference insiemi set_difference solo in a sottrarre
da: C++20
concetto: insieme.differenza
livello: medio

```cpp
#include <algorithm>
#include <iterator>
#include <print>
#include <set>

std::set<int> a{1, 2, 3};
std::set<int> b{2, 3, 4};
std::set<int> r;
std::ranges::set_difference(a, b, std::inserter(r, r.begin()));
std::println("{}", r);
```

```uscita
{1}
```

## Raggruppare due valori in una coppia {#pair-base}
sintassi: std::pair<A, B> p{a, b}; p.first; p.second
cosa: `std::pair` tiene due valori, anche di tipo diverso, accessibili come `first` e `second`. È il tipo degli elementi di una mappa.
cerca: pair coppia due valori first second make_pair tupla accoppiare
livello: base

```cpp
#include <print>
#include <string>
#include <utility>

std::pair<std::string, int> p{"Anna", 34};
std::println("{} {}", p.first, p.second);
auto q = std::make_pair("Marco", 41);
std::println("{}", q);
```

```uscita
Anna 34
("Marco", 41)
```

## Raggruppare più valori in una tupla {#tuple-base}
sintassi: std::tuple<A, B, C> t{a, b, c}; std::get<indice>(t)
cosa: `std::tuple` generalizza la coppia a un numero qualsiasi di valori. L’indice di `std::get` deve essere noto in compilazione; il binding strutturato la spacchetta.
cerca: tuple tupla più valori std::get tie raggruppare tipi diversi make_tuple
concetto: variabile.tupla
livello: medio

```cpp
#include <print>
#include <string>
#include <tuple>

std::tuple<std::string, int, double> t{"Anna", 34, 1.68};
std::println("{}", std::get<1>(t));
auto [nome, eta, altezza] = t;
std::println("{} {} {}", nome, eta, altezza);
```

```uscita
34
Anna 34 1.68
```
