---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in C++, ognuna completa e da copiare.
---

## Leggere un numero da una stringa senza eccezioni {#ricetta-leggi-numero}
sintassi: std::from_chars(inizio, fine, numero)
cosa: `std::from_chars` converte un testo in numero senza lanciare eccezioni e dice dove si è fermata. Confrontando la fine controlli che tutto il testo fosse un numero.
cerca: leggere numero stringa from_chars parse int validare conversione stoi senza eccezioni optional
concetto: variabile.testo-in-numero
livello: medio
da: C++17
vedi: cpp.string-stoi

```cpp
#include <charconv>
#include <optional>
#include <print>
#include <string_view>

std::optional<int> leggiIntero(std::string_view testo) {
    int n = 0;
    auto [fine, errore] = std::from_chars(testo.data(), testo.data() + testo.size(), n);
    if (errore != std::errc{} || fine != testo.data() + testo.size()) return std::nullopt;
    return n;
}

int main() {
    std::println("{} {}", leggiIntero("42").value_or(-1), leggiIntero("4x2").value_or(-1));
}
```

```uscita
42 -1
```

## Dividere una stringa in un vettore {#ricetta-dividi-testo}
sintassi: testo | std::views::split(sep) | std::ranges::to<std::vector<std::string>>()
cosa: Spezza il testo a ogni separatore e raccoglie le parti in un `std::vector<std::string>` che puoi usare liberamente.
cerca: split dividere stringa vettore separatore token csv virgola parti tokenizzare
vedi: cpp.string-split, cpp.string-unisci
concetto: testo.dividi
livello: medio
da: C++23

```cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

std::string riga = "Anna,Marco,Giulia";
auto parti = riga | std::views::split(',')
                  | std::ranges::to<std::vector<std::string>>();
std::println("{} {}", parti.size(), parti[1]);
```

```uscita
3 Marco
```

## Contare le parole con una mappa {#ricetta-conta-parole}
sintassi: while (flusso >> parola) ++conteggio[parola]
cosa: Legge le parole una a una da un flusso e le conta in una `std::map`: il ciclo finale le stampa in ordine alfabetico.
cerca: contare parole frequenza word count map istringstream testo occorrenze istogramma
vedi: cpp.map-conta
concetto: mappa.conta
livello: base

```cpp
#include <map>
#include <print>
#include <sstream>
#include <string>

std::istringstream flusso{"il gatto e il cane e il topo"};
std::map<std::string, int> conteggio;
for (std::string parola; flusso >> parola;) {
    ++conteggio[parola];
}
for (const auto& [parola, n] : conteggio) {
    std::println("{} {}", parola, n);
}
```

```uscita
cane 1
e 2
gatto 1
il 3
topo 1
```

## Togliere i doppioni mantenendo l’ordine {#ricetta-togli-doppioni}
sintassi: std::erase_if(v, [&](T x) { return !visti.insert(x).second; })
cosa: Tiene in un insieme i valori già visti e cancella dal vettore quelli che ricompaiono: l’ordine di prima comparsa resta quello originale.
cerca: doppioni duplicati unici ordine originale unordered_set erase_if dedup rimuovere
vedi: cpp.vector-unici
concetto: lista.unici
livello: medio
da: C++20

Se l’ordine non conta, `sort` + `unique` è più compatto.

```cpp
#include <print>
#include <unordered_set>
#include <vector>

std::vector<int> v{3, 1, 3, 2, 1};
std::unordered_set<int> visti;
std::erase_if(v, [&](int n) { return !visti.insert(n).second; });
std::println("{}", v);
```

```uscita
[3, 1, 2]
```

## Ordinare una lista di struct per più campi {#ricetta-ordina-struct}
sintassi: std::ranges::sort(v, [](a, b) { return std::tie(a.x, a.y) < std::tie(b.x, b.y); })
cosa: `std::tie` confronta più campi in ordine di priorità: prima la città, poi, a parità di città, il nome.
cerca: ordinare struct più campi tie criteri sort lessicografico multicriterio cognome città
da: C++20
vedi: cpp.vector-ordina-per
concetto: lista.ordina-per
livello: medio

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <tuple>
#include <vector>

struct Contatto { std::string citta; std::string nome; };

int main() {
    std::vector<Contatto> v{{"Roma", "Davide"}, {"Milano", "Marco"}, {"Roma", "Anna"}};
    std::ranges::sort(v, [](const Contatto& a, const Contatto& b) {
        return std::tie(a.citta, a.nome) < std::tie(b.citta, b.nome);
    });
    for (const auto& c : v) std::println("{} {}", c.citta, c.nome);
}
```

```uscita
Milano Marco
Roma Anna
Roma Davide
```

## Cercare un elemento in un vettore di struct {#ricetta-cerca-struct}
sintassi: std::ranges::find_if(v, [&](const T& x) { return x.campo == valore; })
cosa: `find_if` restituisce un iteratore sul primo elemento che rispetta la condizione. Se è diverso da `end()` hai trovato e puoi leggere i campi con `->`.
cerca: cercare struct vettore find_if nome campo trovare elemento ricerca lineare rubrica
da: C++20
vedi: cpp.vector-find-if
concetto: lista.trova
livello: base

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Contatto { std::string nome; std::string telefono; };

int main() {
    std::vector<Contatto> rubrica{{"Anna", "333 000 0101"}, {"Marco", "333 000 0102"}};
    auto it = std::ranges::find_if(rubrica, [](const Contatto& c) { return c.nome == "Marco"; });
    if (it != rubrica.end()) std::println("{}", it->telefono);
}
```

```uscita
333 000 0102
```

## Stampare una tabella allineata {#ricetta-tabella}
sintassi: std::println("{:<10}{:>6}", testo, numero)
cosa: Larghezze e allineamenti di `std::format` impostano le colonne: `<` a sinistra per i testi, `>` a destra per i numeri.
cerca: tabella colonne allineate formattare stampa larghezza padding report std::format printf
concetto: testo.riempi
livello: base
da: C++23
vedi: cpp.format-allineamento

```cpp
#include <print>
#include <string>
#include <vector>

std::vector<std::pair<std::string, double>> righe{{"Pane", 1.5}, {"Latte", 12.25}, {"Caffe", 7.9}};
std::println("{:<10}{:>8}", "Prodotto", "Prezzo");
for (const auto& [nome, prezzo] : righe) {
    std::println("{:<10}{:>8.2f}", nome, prezzo);
}
```

```uscita
Prodotto    Prezzo
Pane          1.50
Latte        12.25
Caffe         7.90
```

## Mettere la prima lettera maiuscola {#ricetta-iniziale-maiuscola}
sintassi: s[0] = static_cast<char>(std::toupper(static_cast<unsigned char>(s[0])))
cosa: Trasforma in maiuscolo solo il primo carattere, dopo aver controllato che il testo non sia vuoto. Va bene per testi ASCII.
cerca: capitalize prima lettera maiuscola iniziale toupper titolo nome maiuscola
concetto: testo.iniziale-maiuscola
livello: base

```cpp
#include <cctype>
#include <print>
#include <string>

std::string nome = "giulia";
if (!nome.empty()) {
    nome[0] = static_cast<char>(std::toupper(static_cast<unsigned char>(nome[0])));
}
std::println("{}", nome);
```

```uscita
Giulia
```

## Verificare se un testo è palindromo {#ricetta-palindromo}
sintassi: std::ranges::equal(s, s | std::views::reverse)
cosa: Confronta il testo con sé stesso letto al contrario. Per ignorare spazi e maiuscole li devi togliere prima.
cerca: palindromo palindrome simmetrica specchio reverse equal controllare parola
da: C++20
vedi: cpp.string-inverti
livello: base

```cpp
#include <algorithm>
#include <print>
#include <ranges>
#include <string>

bool palindromo(const std::string& s) {
    return std::ranges::equal(s, s | std::views::reverse);
}

int main() {
    std::println("{} {}", palindromo("anna"), palindromo("marco"));
}
```

```uscita
true false
```

## Ordinare una mappa per valore {#ricetta-ordina-mappa-valore}
sintassi: std::vector<std::pair<K, V>> v(m.begin(), m.end()); std::ranges::sort(v, …)
cosa: Una mappa è ordinata per chiave: per ordinarla per valore copia le coppie in un vettore e ordina quello.
cerca: ordinare mappa per valore classifica top sort map coppie vettore pair decrescente
da: C++20
vedi: cpp.vector-ordina-per, cpp.map-scorri
concetto: lista.ordina-per
livello: medio

```cpp
#include <algorithm>
#include <map>
#include <print>
#include <string>
#include <vector>

std::map<std::string, int> punti{{"Anna", 7}, {"Marco", 12}, {"Giulia", 9}};
std::vector<std::pair<std::string, int>> v(punti.begin(), punti.end());
std::ranges::sort(v, std::greater{}, &std::pair<std::string, int>::second);
for (const auto& [nome, p] : v) {
    std::println("{} {}", nome, p);
}
```

```uscita
Marco 12
Giulia 9
Anna 7
```

## Calcolare minimo, massimo e media {#ricetta-statistiche}
sintassi: std::ranges::minmax(v) · std::accumulate(…) / v.size()
cosa: `minmax` trova il minimo e il massimo in un solo passaggio; la media è la somma divisa per il numero di elementi, con almeno un operando `double`.
cerca: statistiche media minimo massimo somma voti minmax accumulate aggregati
da: C++20
vedi: cpp.vector-somma, cpp.vector-massimo
concetto: numero.media
livello: base

Controlla che il vettore non sia vuoto: dividere per zero dà `inf` o `nan`.

```cpp
#include <algorithm>
#include <numeric>
#include <print>
#include <vector>

std::vector<int> voti{28, 30, 24, 27};
auto [minimo, massimo] = std::ranges::minmax(voti);
double media = std::accumulate(voti.begin(), voti.end(), 0.0) / voti.size();
std::println("{} {} {}", minimo, massimo, media);
```

```uscita
24 30 27.25
```

## Togliere gli spazi doppi da un testo {#ricetta-normalizza-spazi}
sintassi: testo | std::views::split(' ') | std::views::filter(non vuote) | std::views::join_with(' ')
cosa: Divide il testo sugli spazi, scarta le parti vuote e riunisce le altre con un solo spazio: toglie anche quelli ai bordi.
cerca: spazi doppi normalizzare whitespace pulire testo collassare spazi multipli trim
livello: medio
da: C++23

```cpp
#include <print>
#include <ranges>
#include <string>

std::string s = "  Anna    Maria   Bianchi ";
auto pulita = s | std::views::split(' ')
                | std::views::filter([](auto parte) { return !std::ranges::empty(parte); })
                | std::views::join_with(' ')
                | std::ranges::to<std::string>();
std::println("[{}]", pulita);
```

```uscita
[Anna Maria Bianchi]
```

## Calcolare l’età da una data di nascita {#ricetta-eta}
sintassi: oggi.year() - nato.year() - (oggi.month() / oggi.day() < nato.month() / nato.day())
cosa: Sottrae gli anni e toglie uno se il compleanno di quest’anno non è ancora passato: si confrontano mese e giorno con `month / day`.
cerca: età anni compleanno data di nascita calcolare differenza anni chrono birthday
vedi: cpp.data-differenza, cpp.data-crea
concetto: data.eta
livello: medio
da: C++20

```cpp
#include <chrono>
#include <print>

using namespace std::chrono;

int main() {
    year_month_day nato = 1990y / May / 12;
    year_month_day oggi = 2026y / December / 5;
    int eta = int{oggi.year()} - int{nato.year()};
    if (oggi.month() / oggi.day() < nato.month() / nato.day()) --eta;
    std::println("{}", eta);
}
```

```uscita
36
```

## Trasformare un titolo in slug {#ricetta-slug}
sintassi: if (std::isalnum(c)) s += tolower(c); else s += '-'
cosa: Tiene lettere e cifre in minuscolo e sostituisce ogni gruppo di altri caratteri con un solo trattino: adatto per indirizzi web. Funziona su ASCII.
cerca: slug url titolo trattini minuscolo permalink isalnum pulire testo indirizzo
concetto: testo.slug
livello: medio

```cpp
#include <cctype>
#include <print>
#include <string>

std::string slug(const std::string& titolo) {
    std::string s;
    for (unsigned char c : titolo) {
        if (std::isalnum(c)) s += static_cast<char>(std::tolower(c));
        else if (!s.empty() && s.back() != '-') s += '-';
    }
    if (!s.empty() && s.back() == '-') s.pop_back();
    return s;
}

int main() { std::println("{}", slug("Ciao, Mondo! Prova 2026")); }
```

```uscita
ciao-mondo-prova-2026
```

## Accorciare un testo con i puntini {#ricetta-accorcia}
sintassi: testo.substr(0, massimo - 3) + "..."
cosa: Se il testo supera la lunghezza massima lo taglia e aggiunge tre puntini, in modo che il risultato non superi il massimo.
cerca: accorciare troncare tagliare testo puntini ellipsis truncate lunghezza massima anteprima
concetto: testo.accorcia
livello: base

```cpp
#include <print>
#include <string>

std::string accorcia(const std::string& testo, std::size_t massimo) {
    if (testo.size() <= massimo) return testo;
    return testo.substr(0, massimo - 3) + "...";
}

int main() {
    std::println("{}", accorcia("Una descrizione molto lunga", 14));
    std::println("{}", accorcia("Breve", 14));
}
```

```uscita
Una descriz...
Breve
```

## Invertire l’ordine delle parole {#ricetta-inverti-parole}
sintassi: std::ranges::reverse(parole) · join_with(' ')
cosa: Legge le parole in un vettore, lo inverte e le riunisce con uno spazio. Non inverte le lettere dentro ogni parola.
cerca: invertire parole frase reverse words ordine inverso stringa istream_iterator
livello: medio
da: C++23

```cpp
#include <algorithm>
#include <iterator>
#include <print>
#include <ranges>
#include <sstream>
#include <string>
#include <vector>

std::istringstream in{"uno due tre"};
std::vector<std::string> parole{std::istream_iterator<std::string>{in}, {}};
std::ranges::reverse(parole);
auto frase = parole | std::views::join_with(' ') | std::ranges::to<std::string>();
std::println("{}", frase);
```

```uscita
tre due uno
```

## Scegliere un elemento a caso {#ricetta-elemento-casuale}
sintassi: v[std::uniform_int_distribution<std::size_t>{0, v.size() - 1}(gen)]
cosa: Genera un indice casuale valido per il vettore e legge l’elemento. Il generatore si crea una sola volta per programma.
cerca: elemento casuale random scegliere a caso pick vettore estrarre sorteggio indice
vedi: cpp.random-intero, cpp.ricetta-mescola
concetto: lista.elemento-casuale
livello: medio

```cpp
#include <algorithm>
#include <print>
#include <random>
#include <string>
#include <vector>

std::vector<std::string> nomi{"Anna", "Marco", "Giulia", "Luca"};
std::mt19937 gen{std::random_device{}()};
std::uniform_int_distribution<std::size_t> indice{0, nomi.size() - 1};
const std::string& scelto = nomi[indice(gen)];
std::println("{}", std::ranges::contains(nomi, scelto));
```

```uscita
true
```

## Mescolare gli elementi di un vettore {#ricetta-mescola}
sintassi: std::ranges::shuffle(v, generatore)
cosa: Riordina gli elementi in modo casuale. Si passa un generatore come `std::mt19937`: con un seme fisso l’ordine è ripetibile.
cerca: mescolare shuffle casuale rimescolare random ordine vettore carte
vedi: cpp.random-seme, cpp.ricetta-elemento-casuale
concetto: lista.mescola
livello: medio
da: C++20

```cpp
#include <algorithm>
#include <print>
#include <random>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5};
std::mt19937 gen{std::random_device{}()};
std::ranges::shuffle(v, gen);
std::ranges::sort(v);
std::println("{}", v);
```

```uscita
[1, 2, 3, 4, 5]
```

## Stampare i numeri da 1 a 15 con FizzBuzz {#ricetta-fizzbuzz}
sintassi: if (n % 15 == 0) … else if (n % 3 == 0) …
cosa: Classico esercizio di condizioni e cicli: multipli di 3 diventano `Fizz`, di 5 `Buzz`, di entrambi `FizzBuzz`. Il controllo su 15 va fatto per primo.
cerca: fizzbuzz esercizio classico multipli 3 5 ciclo resto colloquio
livello: base

```cpp
#include <print>

for (int n = 1; n <= 15; ++n) {
    if (n % 15 == 0) std::println("FizzBuzz");
    else if (n % 3 == 0) std::println("Fizz");
    else if (n % 5 == 0) std::println("Buzz");
    else std::println("{}", n);
}
```

```uscita
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```
