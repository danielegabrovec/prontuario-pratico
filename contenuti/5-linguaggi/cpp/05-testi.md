---
argomento: testi
titolo: Testi (std::string)
intro: Costruire, cercare, tagliare e trasformare testi con std::string, std::string_view e std::format.
---

## Inserire valori in un testo con std::format {#format-segnaposto}
sintassi: std::format("testo {} e {}", a, b)
cosa: `std::format` costruisce una `std::string` sostituendo ogni `{}` con il valore corrispondente. I numeri di posizione `{1} {0}` riordinano gli argomenti.
cerca: format interpolazione segnaposto stringa formattata printf sprintf template
concetto: testo.interpola
livello: base
da: C++20
vedi: cpp.format-numeri, cpp.format-allineamento

I segnaposto sono controllati in compilazione: un tipo sbagliato non compila.

```cpp
#include <format>
#include <print>
#include <string>

std::string nome = "Anna";
int eta = 34;
std::string frase = std::format("{} ha {} anni", nome, eta);
std::println("{}", frase);
std::println("{1} e {0}", "pane", "latte");
```

```uscita
Anna ha 34 anni
latte e pane
```

## Formattare i numeri con std::format {#format-numeri}
sintassi: {:.2f} · {:x} · {:b} · {:+} · {:e}
cosa: Dopo i due punti si mettono le opzioni: `.2f` due decimali, `x` esadecimale, `b` binario, `e` notazione scientifica, `+` il segno.
cerca: format decimali precisione esadecimale binario percentuale notazione scientifica arrotondare stampa
concetto: numero.decimali
livello: base
da: C++20

```cpp
#include <format>
#include <print>

std::println("{:.2f}", 3.14159);
std::println("{:x} {:b}", 255, 5);
std::println("{:+} {:e}", 7, 12345.678);
std::println("{:.0f}%", 87.6);
```

```uscita
3.14
ff 101
+7 1.234568e+04
88%
```

## Allineare e riempire un testo {#format-allineamento}
sintassi: {:>10} · {:<10} · {:^10} · {:*>10} · {:08.3f}
cosa: Larghezza e allineamento: `<` a sinistra, `>` a destra, `^` al centro. Un carattere prima del segno scelto è il riempimento; `0` riempie di zeri i numeri.
cerca: allineare colonne padding riempire larghezza tabella zeri formattare pad
concetto: testo.riempi
livello: base
da: C++20

```cpp
#include <print>

std::println("[{:>8}]", "Anna");
std::println("[{:<8}]", "Anna");
std::println("[{:^8}]", "Anna");
std::println("[{:*>8}]", 42);
std::println("[{:08.3f}]", 3.14159);
```

```uscita
[    Anna]
[Anna    ]
[  Anna  ]
[******42]
[0003.142]
```

## Unire due testi {#string-concatena}
sintassi: a + b · a += b · a.append(b)
cosa: L’operatore `+` unisce due `std::string`; `+=` aggiunge in fondo alla stringa esistente. Almeno un lato di `+` deve essere una `std::string`.
cerca: concatenare unire appendere aggiungere stringhe + append operator const char invalid operands
concetto: testo.concatena
livello: base

`"Ciao" + " mondo"` non compila: sono due testi C, non due `std::string`.

```cpp
#include <print>
#include <string>

std::string nome = "Anna";
std::string saluto = "Ciao, " + nome;
saluto += "!";
saluto.append(" Come stai?");
std::println("{}", saluto);
```

```uscita
Ciao, Anna! Come stai?
```

## Contare i caratteri di un testo {#string-size}
sintassi: testo.size() · testo.length()
cosa: Restituisce il numero di byte della stringa (`std::size_t`). `size` e `length` sono identici. Con testo UTF-8 le lettere accentate valgono più di un byte.
cerca: lunghezza length size strlen contare caratteri numero byte utf-8
concetto: testo.lunghezza
livello: base

```cpp
#include <print>
#include <string>

std::string nome = "Anna";
std::string citta = "Città";
std::println("{} {}", nome.size(), citta.size());
```

```uscita
4 6
```

## Verificare se un testo è vuoto {#string-vuoto}
sintassi: testo.empty()
cosa: Restituisce vero se la stringa non ha caratteri. È più chiaro e veloce di `size() == 0`.
cerca: vuoto empty stringa vuota controllare lunghezza zero clear svuotare
concetto: testo.vuoto
livello: base

`testo.clear()` svuota la stringa.

```cpp
#include <print>
#include <string>

std::string a;
std::string b = "Anna";
std::println("{} {}", a.empty(), b.empty());
b.clear();
std::println("{}", b.empty());
```

```uscita
true false
true
```

## Leggere un carattere per posizione {#string-carattere}
sintassi: testo[i] · testo.at(i) · testo.front() · testo.back()
cosa: `testo[i]` legge il carattere in posizione `i` (da 0) senza controlli. `at(i)` lancia `std::out_of_range` se l’indice è fuori. `front` e `back` danno il primo e l’ultimo.
cerca: carattere indice posizione at operatore parentesi quadre primo ultimo char accesso
concetto: testo.carattere
livello: base

```cpp
#include <print>
#include <string>

std::string nome = "Anna";
std::println("{} {} {} {}", nome[0], nome.at(1), nome.front(), nome.back());
```

```uscita
A n A a
```

## Estrarre una parte di un testo {#string-substr}
sintassi: testo.substr(inizio, lunghezza)
cosa: Restituisce una nuova stringa che parte dalla posizione `inizio` e ha al massimo `lunghezza` caratteri. Senza il secondo argomento arriva fino in fondo.
cerca: substr sottostringa estrarre tagliare slice parte di stringa sottostringa
concetto: testo.sottostringa
livello: base

Se `inizio` supera la lunghezza, `substr` lancia `std::out_of_range`.

```cpp
#include <print>
#include <string>

std::string s = "Anna Bianchi";
std::println("{}", s.substr(0, 4));
std::println("{}", s.substr(5));
```

```uscita
Anna
Bianchi
```

## Trovare la posizione di un testo {#string-find}
sintassi: testo.find(cercato, daPosizione) · testo.rfind(cercato)
cosa: Restituisce l’indice della prima occorrenza o `std::string::npos` se non c’è. `rfind` parte dalla fine.
cerca: find cercare posizione indice npos indexOf occorrenza rfind trovare sottostringa
concetto: testo.posizione
livello: base

Confronta sempre con `std::string::npos`, mai con `-1` o `0`.

```cpp
#include <print>
#include <string>

std::string email = "anna@example.com";
auto pos = email.find('@');
if (pos != std::string::npos) {
    std::println("chiocciola in {}", pos);
    std::println("dominio {}", email.substr(pos + 1));
}
```

```uscita
chiocciola in 4
dominio example.com
```

## Verificare se un testo ne contiene un altro {#string-contains}
sintassi: testo.contains(cercato)
cosa: Restituisce vero se il testo cercato compare nella stringa. Accetta un testo o un singolo carattere.
cerca: contains includes contiene cercare sottostringa presente find booleano
concetto: testo.contiene
livello: base
da: C++23

Prima di C++23 si scriveva `testo.find(cercato) != std::string::npos`.

```cpp
#include <print>
#include <string>

std::string frase = "Il gatto dorme";
std::println("{}", frase.contains("gatto"));
std::println("{}", frase.contains('z'));
```

```uscita
true
false
```

## Verificare come inizia un testo {#string-starts-with}
sintassi: testo.starts_with(prefisso)
cosa: Restituisce vero se la stringa comincia con il prefisso dato. Distingue maiuscole e minuscole.
cerca: starts_with inizia prefisso startsWith comincia con
concetto: testo.inizia-con
livello: base
da: C++20

```cpp
#include <print>
#include <string>

std::string url = "https://example.com";
std::println("{}", url.starts_with("https://"));
std::println("{}", url.starts_with("ftp"));
```

```uscita
true
false
```

## Verificare come finisce un testo {#string-ends-with}
sintassi: testo.ends_with(suffisso)
cosa: Restituisce vero se la stringa termina con il suffisso dato. Utile per controllare le estensioni dei file.
cerca: ends_with finisce suffisso endsWith estensione file termina con
concetto: testo.finisce-con
livello: base
da: C++20

```cpp
#include <print>
#include <string>

std::string file = "rubrica.csv";
std::println("{}", file.ends_with(".csv"));
std::println("{}", file.ends_with(".json"));
```

```uscita
true
false
```

## Sostituire una parte di un testo {#string-replace}
sintassi: testo.replace(inizio, lunghezza, nuovo)
cosa: Sostituisce i `lunghezza` caratteri che partono da `inizio` con il testo nuovo, modificando la stringa. Non cerca niente: la posizione la scegli tu, di solito con `find`.
cerca: replace sostituire cambiare testo posizione modifica stringa sul posto
concetto: testo.sostituisci
livello: base
vedi: cpp.string-replace-tutti

```cpp
#include <print>
#include <string>

std::string s = "Ciao Marco";
auto pos = s.find("Marco");
s.replace(pos, 5, "Anna");
std::println("{}", s);
```

```uscita
Ciao Anna
```

## Sostituire tutte le occorrenze {#string-replace-tutti}
sintassi: std::ranges::replace(testo, vecchio, nuovo)
cosa: Per sostituire un singolo carattere ovunque si usa `std::ranges::replace`. Per sostituire un testo lungo si cicla con `find` e `replace`.
cerca: replace all sostituire tutti ogni occorrenza replaceAll ciclo find
da: C++20
concetto: testo.sostituisci
livello: medio

Nel ciclo avanza `pos` della lunghezza del testo nuovo, altrimenti puoi ripartire all’infinito.

```cpp
#include <algorithm>
#include <print>
#include <string>

std::string a = "a-b-c";
std::ranges::replace(a, '-', '+');
std::string b = "uno e uno";
for (auto p = b.find("uno"); p != std::string::npos; p = b.find("uno", p + 3)) {
    b.replace(p, 3, "due");
}
std::println("{} {}", a, b);
```

```uscita
a+b+c due e due
```

## Inserire e cancellare parti di un testo {#string-insert-erase}
sintassi: testo.insert(posizione, nuovo) · testo.erase(posizione, lunghezza)
cosa: `insert` aggiunge un testo in mezzo; `erase` toglie `lunghezza` caratteri da `posizione`. Entrambi modificano la stringa.
cerca: insert erase cancellare togliere inserire rimuovere caratteri pop_back
livello: base

`erase(posizione)` senza lunghezza taglia fino alla fine.

```cpp
#include <print>
#include <string>

std::string s = "Ciao Anna";
s.insert(4, ",");
std::println("{}", s);
s.erase(0, 6);
std::println("{}", s);
```

```uscita
Ciao, Anna
Anna
```

## Convertire in maiuscolo {#string-maiuscolo}
sintassi: std::ranges::transform(testo, testo.begin(), toupper)
cosa: Non esiste `testo.toupper()`: si applica `std::toupper` a ogni carattere con `transform`. Il parametro della lambda è `unsigned char` per evitare comportamenti indefiniti.
cerca: maiuscolo uppercase toupper transform convertire lettere grandi
da: C++20
concetto: testo.maiuscolo
livello: base
vedi: cpp.string-minuscolo

Funziona bene solo con ASCII: per le lettere accentate in UTF-8 serve una libreria dedicata.

```cpp
#include <algorithm>
#include <cctype>
#include <print>
#include <string>

std::string s = "anna bianchi";
std::ranges::transform(s, s.begin(), [](unsigned char c) {
    return static_cast<char>(std::toupper(c));
});
std::println("{}", s);
```

```uscita
ANNA BIANCHI
```

## Convertire in minuscolo {#string-minuscolo}
sintassi: std::ranges::transform(testo, testo.begin(), tolower)
cosa: Come per il maiuscolo, ma con `std::tolower`. Utile per confrontare testi ignorando la differenza tra maiuscole e minuscole.
cerca: minuscolo lowercase tolower transform confronto senza maiuscole case insensitive
da: C++20
concetto: testo.minuscolo
livello: base

```cpp
#include <algorithm>
#include <cctype>
#include <print>
#include <string>

std::string s = "ANNA";
std::ranges::transform(s, s.begin(), [](unsigned char c) {
    return static_cast<char>(std::tolower(c));
});
std::println("{}", s);
```

```uscita
anna
```

## Togliere gli spazi ai bordi {#string-trim}
sintassi: testo.find_first_not_of(" \t\n") · testo.find_last_not_of(" \t\n")
cosa: La libreria non ha `trim`: si cercano il primo e l’ultimo carattere diverso da spazio e si prende la parte in mezzo con `substr`.
cerca: trim spazi bordi strip whitespace togliere iniziali finali find_first_not_of
concetto: testo.rimuovi-spazi
livello: base

Se la stringa è tutta spazi, `find_first_not_of` restituisce `npos`: controllalo prima di chiamare `substr`.

```cpp
#include <print>
#include <string>

std::string s = "   ciao mondo \n";
auto inizio = s.find_first_not_of(" \t\n");
auto fine = s.find_last_not_of(" \t\n");
if (inizio != std::string::npos) {
    s = s.substr(inizio, fine - inizio + 1);
}
std::println("[{}]", s);
```

```uscita
[ciao mondo]
```

## Dividere un testo in parti {#string-split}
sintassi: testo | std::views::split(separatore)
cosa: `std::views::split` produce a una a una le parti del testo tra i separatori. Ogni parte è un intervallo: si trasforma in `std::string_view` per usarla.
cerca: split dividere separatore token csv virgola tokenizzare parti views views::split
concetto: testo.dividi
livello: medio
da: C++20
vedi: cpp.ricetta-dividi-testo, cpp.string-unisci

```cpp
#include <print>
#include <ranges>
#include <string>
#include <string_view>

std::string riga = "Anna,Marco,Giulia";
for (auto parte : riga | std::views::split(',')) {
    std::println("{}", std::string_view(parte));
}
```

```uscita
Anna
Marco
Giulia
```

## Dividere un testo in righe {#string-righe}
sintassi: std::getline(flusso, riga)
cosa: Per leggere un testo riga per riga lo si mette in un `std::istringstream` e si chiama `std::getline` finché ha successo.
cerca: righe linee newline istringstream getline dividere a capo lines splitlines
concetto: testo.righe
livello: medio

```cpp
#include <print>
#include <sstream>
#include <string>

std::istringstream flusso{"uno\ndue\ntre"};
std::string riga;
while (std::getline(flusso, riga)) {
    std::println("> {}", riga);
}
```

```uscita
> uno
> due
> tre
```

## Unire gli elementi di un elenco in un testo {#string-unisci}
sintassi: elenco | std::views::join_with(separatore) | std::ranges::to<std::string>()
cosa: `join_with` mette un separatore tra gli elementi; `std::ranges::to<std::string>()` raccoglie il risultato in una stringa.
cerca: join unire elenco separatore concatenare virgola join_with implode views::join_with
concetto: testo.unisci-lista
livello: medio
da: C++23
vedi: cpp.string-split

```cpp
#include <print>
#include <ranges>
#include <string>
#include <string_view>
#include <vector>

std::vector<std::string> nomi{"Anna", "Marco", "Giulia"};
auto unito = nomi | std::views::join_with(std::string_view{", "})
                  | std::ranges::to<std::string>();
std::println("{}", unito);
```

```uscita
Anna, Marco, Giulia
```

## Invertire un testo {#string-inverti}
sintassi: std::ranges::reverse(testo)
cosa: Inverte l’ordine dei caratteri sul posto. Con testo UTF-8 spezza le lettere accentate: va bene solo per ASCII.
cerca: invertire reverse rovesciare stringa al contrario sul posto
da: C++20
concetto: testo.inverti
livello: base
vedi: cpp.ricetta-palindromo

```cpp
#include <algorithm>
#include <print>
#include <string>

std::string s = "Roma";
std::ranges::reverse(s);
std::println("{}", s);
```

```uscita
amoR
```

## Ripetere un carattere {#string-ripeti}
sintassi: std::string(quante, carattere)
cosa: Il costruttore con un numero e un carattere crea una stringa con quel carattere ripetuto. Comodo per linee di separazione.
cerca: ripetere repeat riga trattini separatore padding carattere ripetuto costruttore
livello: base

```cpp
#include <print>
#include <string>

std::string linea(12, '-');
std::println("{}", linea);
std::println("Rubrica");
std::println("{}", linea);
```

```uscita
------------
Rubrica
------------
```

## Scorrere i caratteri di un testo {#string-scorri}
sintassi: for (char c : testo) { … }
cosa: Il range-for visita un carattere alla volta. Con `char&` e senza `const` li puoi anche modificare.
cerca: iterare caratteri ciclo scorrere stringa for range lettere
livello: base

```cpp
#include <print>
#include <string>

std::string s = "Anna 34";
int cifre = 0;
for (char c : s) {
    if (c >= '0' && c <= '9') {
        ++cifre;
    }
}
std::println("{}", cifre);
```

```uscita
2
```

## Contare quante volte compare un carattere {#string-conta}
sintassi: std::ranges::count(testo, carattere)
cosa: Conta le occorrenze di un carattere. Per contare un testo più lungo si ripete `find` spostando la posizione.
cerca: contare occorrenze count frequenza lettere quante volte carattere
da: C++20
concetto: testo.conta-occorrenze
livello: base

```cpp
#include <algorithm>
#include <print>
#include <string>

std::string s = "banana";
std::println("{}", std::ranges::count(s, 'a'));
std::println("{}", std::ranges::count(s, 'n'));
```

```uscita
3
2
```

## Confrontare due testi {#string-confronta}
sintassi: a == b · a < b · a.compare(b)
cosa: Gli operatori `==` e `<` confrontano i testi carattere per carattere, in ordine di codice: le maiuscole vengono prima delle minuscole. `compare` restituisce un numero negativo, zero o positivo.
cerca: confrontare stringhe compare ordine alfabetico lessicografico uguali minore maggiore
livello: base

Per confrontare ignorando le maiuscole converti prima i due testi in minuscolo.

```cpp
#include <print>
#include <string>

std::string a = "Anna";
std::string b = "Marco";
std::println("{} {}", a < b, a == b);
std::println("{}", a.compare(b) < 0);
std::println("{}", std::string{"Zoe"} < std::string{"anna"});
```

```uscita
true false
true
true
```

## Convertire un numero in testo {#string-to-string}
sintassi: std::to_string(numero)
cosa: Converte un intero o un decimale in `std::string`. Con i decimali scrive sempre sei cifre dopo la virgola: per un formato diverso usa `std::format`.
cerca: to_string numero in testo convertire intero stringa int to string itoa
concetto: variabile.numero-in-testo
livello: base

```cpp
#include <format>
#include <print>
#include <string>

std::println("{}", std::to_string(42));
std::println("{}", std::to_string(2.5));
std::println("{}", std::format("{:.1f}", 2.5));
```

```uscita
42
2.500000
2.5
```

## Convertire un testo in intero {#string-stoi}
sintassi: std::stoi(testo) · std::stol · std::stoll
cosa: Legge un numero intero all’inizio del testo e lo restituisce. Lancia `std::invalid_argument` se non c’è un numero e `std::out_of_range` se è troppo grande.
cerca: stoi atoi parseInt convertire intero parse string to int eccezione
concetto: variabile.testo-in-numero
livello: base
vedi: cpp.string-stod

`std::stoi("12abc")` restituisce 12 senza errore: si ferma al primo carattere non numerico.

```cpp
#include <print>
#include <string>

std::println("{}", std::stoi("42") + 1);
try {
    std::stoi("abc");
} catch (const std::invalid_argument&) {
    std::println("non è un numero");
}
```

```uscita
43
non è un numero
```

## Convertire un testo in decimale {#string-stod}
sintassi: std::stod(testo) · std::stof
cosa: Legge un numero decimale con il punto, come `3.14`, e restituisce un `double`. Lancia `std::invalid_argument` se il testo non è un numero.
cerca: stod stof atof parseFloat decimale convertire testo in double virgola punto
concetto: variabile.testo-in-numero
livello: base

Il separatore decimale è il punto: `"3,14"` si ferma alla virgola e restituisce 3.

```cpp
#include <print>
#include <string>

double prezzo = std::stod("9.50");
std::println("{}", prezzo * 2);
```

```uscita
19
```

## Osservare un testo senza copiarlo con string_view {#string-view}
sintassi: std::string_view vista{testo}
cosa: `std::string_view` guarda un testo che appartiene a qualcun altro, senza copiarlo. Ideale come parametro di funzione. Il proprietario deve restare vivo finché usi la vista.
cerca: string_view vista non proprietaria copia parametro funzione substr senza allocare
livello: medio
da: C++17

Mai restituire una `string_view` su una stringa locale: dopo il `return` la stringa non esiste più.

```cpp
#include <print>
#include <string>
#include <string_view>

std::size_t conta(std::string_view testo) {
    return testo.size();
}

int main() {
    std::string nome = "Anna Bianchi";
    std::println("{} {}", conta(nome), conta("Marco"));
    std::println("{}", std::string_view{nome}.substr(0, 4));
}
```

```uscita
12 5
Anna
```

## Scrivere un testo senza interpretare le barre {#string-raw}
sintassi: R"(testo)" · R"delimitatore(testo)delimitatore"
cosa: Una stringa raw prende il contenuto alla lettera: le barre rovesciate e gli apici non si interpretano e può andare su più righe.
cerca: raw string letterale multiriga barre rovesciate percorso windows regex escape R"
concetto: testo.multiriga
livello: base
da: C++11

Se il testo contiene `)"` scegli un delimitatore: `R"xyz(… )" …)xyz"`.

```cpp
#include <print>

std::println("{}", R"(C:\dati\rubrica.txt)");
std::println("{}", R"(prima riga
seconda riga)");
```

```uscita
C:\dati\rubrica.txt
prima riga
seconda riga
```
