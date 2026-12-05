---
argomento: avvio
titolo: Avvio, compilazione ed esecuzione
intro: Il programma minimo, come si compila con g++, come si stampa e come si leggono gli argomenti.
---

## Scrivere il programma minimo {#programma-minimo}
sintassi: int main() { … }
cosa: Ogni programma C++ parte dalla funzione `main`. Il valore restituito è il codice di uscita: `0` significa successo.
cerca: main punto di ingresso entry point hello world include cpp
concetto: avvio.punto-ingresso
livello: base
vedi: cpp.stampa-println, cpp.compila-gpp

In `main` il `return 0;` finale si può omettere: il compilatore lo aggiunge.

```cpp
#include <print>

int main() {
    std::println("Programma avviato");
    return 0;
}
```

```uscita
Programma avviato
```

## Stampare con println {#stampa-println}
sintassi: std::println("formato {}", valori…) · std::print(…)
cosa: Stampa un testo formattato con i segnaposto `{}`. `println` va a capo da solo, `print` no.
cerca: stampare output console print println hello world scrivere a video stdout format
concetto: avvio.ciao-mondo
livello: base
da: C++23
vedi: cpp.stampa-cout, cpp.format-segnaposto

Serve GCC 14 o successivo. Con GCC su Windows (MSYS2), se il linker segnala `undefined reference to std::__open_terminal`, aggiungi `-lstdc++exp` al comando di compilazione.

```cpp
#include <print>

std::println("Ciao, {}!", "Anna");
std::print("senza a capo, ");
std::println("{} anni", 34);
```

```uscita
Ciao, Anna!
senza a capo, 34 anni
```

## Stampare con cout {#stampa-cout}
sintassi: std::cout << valore << '\n'
cosa: Il flusso `std::cout` di `<iostream>` stampa qualsiasi valore con l’operatore `<<`. Il flusso si concatena.
cerca: iostream cout endl stampare operatore inserimento flusso stream console
concetto: avvio.ciao-mondo
livello: base
vedi: cpp.stampa-println

Preferisci `'\n'` a `std::endl`: quest’ultimo svuota anche il buffer ed è più lento.

```cpp
#include <iostream>

std::cout << "Ciao, " << "Anna" << '\n';
std::cout << "somma: " << 2 + 3 << '\n';
```

```uscita
Ciao, Anna
somma: 5
```

## Compilare con g++ {#compila-gpp}
sintassi: g++ -std=c++23 -Wall -Wextra file.cpp -o programma
cosa: Traduce il sorgente in un eseguibile. `-std=c++23` sceglie lo standard e `-o` il nome del file prodotto.
cerca: g++ gcc compilatore compile build eseguibile linker clang makefile lstdc++exp
concetto: build.compila
livello: base
prova: sintassi
vedi: cpp.debug-avvisi, cpp.esegui-programma

Se il programma usa `std::print` su MSYS2 aggiungi `-lstdc++exp` in fondo. Con più file sorgente li elenchi tutti: `g++ -std=c++23 main.cpp utili.cpp -o programma`.

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main
```

## Eseguire il programma {#esegui-programma}
sintassi: ./programma · programma.exe
cosa: Lancia l’eseguibile prodotto dal compilatore. Il codice restituito da `main` si legge subito dopo con `$?` (in Bash).
cerca: lanciare run avviare exe exit status codice ritorno terminale command not found
concetto: avvio.eseguire
livello: base
prova: sintassi

Su Windows il file prodotto da `-o main` è `main.exe`: in Bash lo lanci con `./main`, in PowerShell con `.\main` (dove il codice è in `$LASTEXITCODE`).

```bash
./main
echo $?
```

## Leggere la versione dello standard {#standard-versione}
sintassi: __cplusplus · g++ -std=c++23
cosa: La macro `__cplusplus` contiene l’anno e il mese dello standard in uso: `202302` è C++23, `202002` è C++20, `201703` è C++17.
cerca: std c++17 c++20 c++11 c++2b gnu++23 versione standard macro predefinita
livello: medio

Con `-std=gnu++23` restano attive le estensioni GNU; con `-std=c++23` il compilatore segue lo standard più da vicino.

```cpp
#include <print>

std::println("{}", __cplusplus);
```

```uscita
202302
```

## Usare i nomi della libreria standard {#namespace-std}
sintassi: std::nome · using std::nome; · using namespace std;
cosa: I nomi della libreria stanno nel namespace `std`. `using std::nome` ne porta in scope uno solo, `using namespace std` tutti.
cerca: using namespace std scope prefisso std:: nomi inquinare collisioni
livello: base
vedi: cpp.namespace-crea, cpp.namespace-using

Nei file di intestazione non scrivere mai `using namespace std`: lo imporresti a chiunque li includa.

```cpp
#include <print>
#include <string>

using std::string;

string nome = "Anna";
std::println("{}", nome);
```

```uscita
Anna
```

## Scrivere un commento {#commenti}
sintassi: // fino a fine riga · /* su più righe */
cosa: `//` commenta il resto della riga; `/* … */` può durare più righe, ma non si annida dentro un altro `/* … */`.
cerca: commento commenti annotazione disattivare codice documentare doxygen
concetto: avvio.commento
livello: base

```cpp
#include <print>

// commento fino a fine riga
int somma = 2 + 3; /* commento su una parte della riga */
/* commento
   su più righe */
std::println("{}", somma);
```

```uscita
5
```

## Leggere gli argomenti del programma {#argomenti-main}
sintassi: int main(int argc, char* argv[])
cosa: `argc` conta gli argomenti, `argv` li contiene come testi C. `argv[0]` è il nome del programma, gli argomenti veri partono da `argv[1]`.
cerca: argomenti riga di comando command line parametri argc argv main
concetto: avvio.argomenti
livello: base

Con `./main Anna Marco` il programma stampa `argomenti passati: 2` e poi i due nomi.

```cpp
#include <print>

int main(int argc, char* argv[]) {
    std::println("argomenti passati: {}", argc - 1);
    for (int i = 1; i < argc; ++i) {
        std::println("{}: {}", i, argv[i]);
    }
}
```

```uscita
argomenti passati: 0
```

## Leggere una riga dalla tastiera {#leggi-getline}
sintassi: std::getline(std::cin, riga)
cosa: `std::getline` legge una riga intera, spazi compresi, dentro una `std::string`. Restituisce falso se l’input è finito.
cerca: input tastiera stdin cin leggere riga utente interattivo getline
concetto: avvio.leggi-input
livello: base
prova: compila
vedi: cpp.leggi-cin

```cpp
#include <iostream>
#include <print>
#include <string>

std::string nome;
std::print("Come ti chiami? ");
if (std::getline(std::cin, nome)) {
    std::println("Ciao, {}!", nome);
}
```

## Leggere un numero con cin {#leggi-cin}
sintassi: std::cin >> variabile
cosa: L’operatore `>>` legge una parola o un numero, saltando gli spazi. Se la lettura fallisce, `std::cin` diventa falso.
cerca: input cin leggere numero intero tastiera operatore estrazione stream fallita
concetto: avvio.leggi-input
livello: base
prova: compila

Dopo un `cin >> numero`, nel flusso resta il ritorno a capo: prima di un `getline` chiama `std::cin >> std::ws`.

```cpp
#include <iostream>
#include <print>

int eta;
std::print("Quanti anni hai? ");
if (std::cin >> eta) {
    std::println("Hai {} anni", eta);
}
```

## Stampare sull’errore standard {#stampa-cerr}
sintassi: std::cerr << messaggio · std::println(stderr, "…")
cosa: Scrive sul canale degli errori, separato dall’output normale: si redirige a parte con `2>errori.txt`.
cerca: stderr cerr errore diagnostica messaggio di errore canale clog
concetto: avvio.stampa-errore
livello: base

```cpp
#include <iostream>
#include <print>

std::cerr << "Errore: file non trovato\n";
std::println("Fine");
```

```uscita
Fine
```

## Terminare il programma {#esci-exit}
sintassi: std::exit(EXIT_SUCCESS) · std::exit(EXIT_FAILURE)
cosa: `std::exit` chiude il programma da qualunque funzione e restituisce il codice di uscita. `EXIT_FAILURE` segnala un errore a chi ha lanciato il programma.
cerca: exit terminare uscire cstdlib codice errore fine programma abort EXIT_FAILURE
concetto: processo.esci
livello: base

Con `exit` le variabili locali non vengono distrutte: i loro distruttori non girano. Il codice si legge dalla shell con `$?` (Bash).

```cpp
#include <cstdlib>
#include <print>

std::println("Fine anticipata");
std::exit(EXIT_SUCCESS);
std::println("Questa riga non viene stampata");
```

```uscita
Fine anticipata
```
