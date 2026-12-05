---
argomento: avvio
titolo: Avvio, compilazione ed esecuzione
intro: Il programma minimo, come si compila con GCC, come si stampa e come si leggono gli argomenti.
---

## Scrivere il programma minimo {#programma-minimo}
sintassi: int main(void) { … return 0; }
cosa: Ogni programma C parte dalla funzione `main`. Il valore restituito è il codice di uscita: `0` significa successo.
cerca: main punto di ingresso entry point hello world include stdio.h
concetto: avvio.punto-ingresso
livello: base
vedi: c.compila-gcc, c.stampa-messaggio

Se `main` arriva alla parentesi graffa finale senza `return`, il compilatore aggiunge `return 0`.

```c
#include <stdio.h>

int main(void) {
    puts("Programma avviato");
    return 0;
}
```

```uscita
Programma avviato
```

## Stampare un messaggio {#stampa-messaggio}
sintassi: puts("testo") · printf("formato", valori…)
cosa: `puts` stampa un testo e va a capo da sola. `printf` stampa un testo formattato e non va a capo se non scrivi `\n`.
cerca: stampare output console print hello world scrivere a video stdout
concetto: avvio.ciao-mondo
livello: base
vedi: c.printf-formati

```c
#include <stdio.h>

printf("Ciao, %s!\n", "Anna");
puts("Seconda riga");
```

```uscita
Ciao, Anna!
Seconda riga
```

## Compilare con GCC {#compila-gcc}
sintassi: gcc -std=c23 -Wall -Wextra file.c -o programma
cosa: Traduce il sorgente in un eseguibile. `-std=c23` sceglie lo standard e `-o` il nome del file prodotto.
cerca: gcc compilatore compile build eseguibile linker clang makefile
concetto: build.compila
livello: base
vedi: c.avvisi-compilatore, c.esegui-programma
prova: sintassi

Con più file sorgente li elenchi tutti: `gcc main.c utili.c -o programma`.

```bash
gcc -std=c23 -Wall -Wextra main.c -o main
```

## Attivare gli avvisi del compilatore {#avvisi-compilatore}
sintassi: gcc -Wall -Wextra -Wpedantic -Werror file.c
cosa: `-Wall` e `-Wextra` segnalano codice sospetto; `-Werror` trasforma gli avvisi in errori e blocca la compilazione.
cerca: warning avvertimenti wall wextra werror pedantic opzioni gcc segnalazioni
concetto: debug.avvisi
livello: base
prova: sintassi
vedi: c.compila-gcc, c.debug-gdb-avvia

Compila sempre con gli avvisi accesi: molti errori tipici di C (formati sbagliati, variabili mai usate, confronti sospetti) li trovi così.

```bash
gcc -std=c23 -Wall -Wextra -Wpedantic -Werror main.c -o main
```

## Eseguire il programma {#esegui-programma}
sintassi: ./programma · programma.exe
cosa: Lancia l’eseguibile prodotto dal compilatore. Il codice restituito da `main` si legge subito dopo con `$?` (in Bash).
cerca: lanciare run avviare exe exit status codice ritorno terminale command not found
concetto: avvio.eseguire
livello: base
prova: sintassi

Su Windows il file prodotto da `-o main` è `main.exe` e si lancia con `./main` in Bash o `.\main` in PowerShell (dove il codice è in `$LASTEXITCODE`).

```bash
./main
echo $?
```

## Scegliere lo standard e leggere la versione {#standard-versione}
sintassi: __STDC_VERSION__ · gcc -std=c23
cosa: La macro `__STDC_VERSION__` contiene l’anno e il mese dello standard in uso: `202311` è C23, `201710` è C17, `201112` è C11.
cerca: std c17 c11 c99 gnu23 c2x versione standard macro predefinita
livello: medio

Con `-std=gnu23` restano attive le estensioni GNU; con `-std=c23` il compilatore segue lo standard più da vicino. Le versioni di GCC precedenti alla 14 chiamano C23 `-std=c2x`.

```c
#include <stdio.h>

printf("%ld\n", __STDC_VERSION__);
```

```uscita
202311
```

## Formattare con printf {#printf-formati}
sintassi: printf("%d %f %c %s %zu %%", …)
cosa: Ogni `%` nel formato è un segnaposto: `%d` intero, `%f` decimale, `%c` carattere, `%s` testo, `%zu` dimensioni (`size_t`). `%%` stampa un `%`.
cerca: printf format specifier segnaposto stampare variabili numeri interi decimali Wformat
livello: base
vedi: c.printf-larghezza

Il tipo del valore deve combaciare con lo specificatore: con `-Wall` il compilatore avvisa se sbagli.

```c
#include <stdio.h>

int eta = 34;
double prezzo = 9.5;
printf("%d anni, %.2f euro, iniziale %c, %s\n", eta, prezzo, 'A', "Anna");
printf("sconto: 50%%\n");
```

```uscita
34 anni, 9.50 euro, iniziale A, Anna
sconto: 50%
```

## Larghezza e riempimento in printf {#printf-larghezza}
sintassi: %[-][0][larghezza][.precisione]tipo
cosa: Un numero dopo `%` fissa la larghezza minima; `-` allinea a sinistra, `0` riempie di zeri, `.2` limita i decimali.
cerca: allineare colonne padding zeri tabella formattare larghezza precisione
concetto: testo.riempi
livello: medio

```c
#include <stdio.h>

printf("[%5d]\n", 42);
printf("[%-8s]\n", "Anna");
printf("[%05d]\n", 42);
printf("[%8.2f]\n", 3.14159);
```

```uscita
[   42]
[Anna    ]
[00042]
[    3.14]
```

## Scrivere un commento {#commenti}
sintassi: // fino a fine riga · /* su più righe */
cosa: `//` commenta il resto della riga; `/* … */` può durare più righe, ma non si annida dentro un altro `/* … */`.
cerca: commento commenti annotazione disattivare codice documentare
concetto: avvio.commento
livello: base

```c
#include <stdio.h>

// commento fino a fine riga
int somma = 2 + 3; /* commento su una parte della riga */
/* commento
   su più righe */
printf("%d\n", somma);
```

```uscita
5
```

## Leggere gli argomenti del programma {#argc-argv}
sintassi: int main(int argc, char *argv[])
cosa: `argc` conta gli argomenti, `argv` li contiene come testi. `argv[0]` è il nome del programma, gli argomenti veri partono da `argv[1]`.
cerca: argomenti riga di comando command line parametri argc argv main
concetto: avvio.argomenti
livello: base

Con `./main Anna Marco` il programma stampa `argomenti passati: 2` e poi i due nomi.

```c
#include <stdio.h>

int main(int argc, char *argv[]) {
    printf("argomenti passati: %d\n", argc - 1);
    for (int i = 1; i < argc; ++i) {
        printf("%d: %s\n", i, argv[i]);
    }
    return 0;
}
```

```uscita
argomenti passati: 0
```

## Leggere un numero dalla tastiera {#leggi-scanf}
sintassi: scanf("%d", &variabile)
cosa: `scanf` legge dall’input e scrive nella variabile il cui indirizzo (`&`) le passi. Restituisce quanti valori ha letto: controllalo sempre.
cerca: input tastiera stdin leggere numero scanf utente interattivo
concetto: avvio.leggi-input
livello: base
prova: compila
vedi: c.leggi-riga-sicura

Per leggere testo con spazi usa `fgets`, non `scanf("%s")`.

```c
#include <stdio.h>

int eta;
printf("Quanti anni hai? ");
if (scanf("%d", &eta) == 1) {
    printf("Hai %d anni\n", eta);
}
```

## Terminare il programma {#esci-exit}
sintassi: exit(EXIT_SUCCESS) · exit(EXIT_FAILURE)
cosa: `exit` chiude il programma da qualunque funzione e restituisce il codice di uscita. `EXIT_FAILURE` segnala un errore a chi ha lanciato il programma.
cerca: exit terminare uscire stdlib codice errore fine programma abort EXIT_FAILURE
concetto: processo.esci
livello: base
vedi: c.errore-codice-ritorno, c.esegui-programma

`exit` svuota i buffer e chiude i file aperti; `abort` no. Dalla shell il codice si legge con `$?` (Bash) o `%ERRORLEVEL%` (cmd).

```c
#include <stdio.h>
#include <stdlib.h>

puts("Fine anticipata");
exit(EXIT_SUCCESS);
puts("Questa riga non viene stampata");
```

```uscita
Fine anticipata
```

## Stampare sull’errore standard {#stampa-errore}
sintassi: fprintf(stderr, "formato", valori…)
cosa: Scrive sul canale degli errori, separato dall’output normale: si può redirigere a parte con `2>errori.txt`.
cerca: stderr errore diagnostica messaggio di errore canale perror
concetto: avvio.stampa-errore
livello: base

```c
#include <stdio.h>

fprintf(stderr, "Errore: file non trovato\n");
puts("Fine");
```

```uscita
Fine
```
