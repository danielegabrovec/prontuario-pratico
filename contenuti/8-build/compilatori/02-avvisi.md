---
argomento: avvisi
titolo: Avvisi ed errori
intro: Gli avvisi trovano i difetti prima che il programma giri. Gli esempi mostrano l’uscita vera del compilatore; per leggere un errore parti sempre dal primo.
---

## Attivare gli avvisi principali {#avvisi-wall}
sintassi: gcc -Wall -Wextra sorgente.c
cosa: `-Wall` attiva gli avvisi più utili e `-Wextra` altri controlli. Il nome inganna: non sono «tutti». Un avviso non ferma la compilazione, il programma viene prodotto lo stesso.
cerca: -Wall -Wextra avvisi warning unused variable variabile inutilizzata attivare controlli
concetto: debug.avvisi
livello: base
vedi: c.avvisi-compilatore, cpp.debug-avvisi
prova: esegui

```c prepara
// file: avvisi.c
#include <stdio.h>

int main(void) {
    int inutile;
    puts("Ciao");
    return 0;
}
```

```bash
gcc -Wall -Wextra avvisi.c -o avvisi
```

## Trovare ciò che non è C standard {#avvisi-pedantic}
sintassi: gcc -std=c23 -Wpedantic sorgente.c
cosa: Segnala le estensioni di GCC che altri compilatori potrebbero non capire. Con `-pedantic-errors` diventano errori e il codice resta portabile.
cerca: -Wpedantic -pedantic-errors estensioni gnu portabilità standard ISO braced-groups
livello: medio
vedi: compilatori.avvisi-wall
prova: esegui

```c prepara
// file: estensione.c
int main(void) {
    int x = ({ 1 + 2; });
    return x - 3;
}
```

```bash
gcc -std=c23 -Wpedantic estensione.c -o estensione
```

## Trasformare gli avvisi in errori {#avvisi-werror}
sintassi: gcc -Wall -Werror sorgente.c
cosa: Con `-Werror` il primo avviso ferma la compilazione. È ottimo nei test automatici; nei pacchetti distribuiti è meglio evitarlo, perché un compilatore nuovo può aggiungere avvisi.
cerca: -Werror avvisi errori fallire build integrazione continua ci warnings as errors
livello: base
vedi: compilatori.avvisi-wall, compilatori.avvisi-singolo
prova: esegui
atteso: errore

```c prepara
// file: avvisi.c
#include <stdio.h>

int main(void) {
    int inutile;
    puts("Ciao");
    return 0;
}
```

```bash
gcc -Wall -Werror avvisi.c -o avvisi
```

## Segnalare le variabili che ne nascondono altre {#avvisi-shadow}
sintassi: gcc -Wshadow sorgente.c
cosa: Avvisa quando una variabile locale ha lo stesso nome di una già visibile: è facile modificare quella sbagliata. Non è inclusa in `-Wall`.
cerca: -Wshadow variabile nascosta stesso nome ombra scope locale omonima
livello: medio
vedi: compilatori.avvisi-wall
prova: esegui

```c prepara
// file: ombra.c
#include <stdio.h>

int main(void) {
    int x = 1;
    {
        int x = 2;
        printf("%d\n", x);
    }
    return x;
}
```

```bash
gcc -Wshadow ombra.c -o ombra
```

## Segnalare le conversioni che perdono dati {#avvisi-conversion}
sintassi: gcc -Wconversion sorgente.c
cosa: Avvisa quando un valore cambia tipo e può perdere informazioni, per esempio da `double` a `int`. Non è inclusa in `-Wall` e in codice vecchio produce molti avvisi.
cerca: -Wconversion -Wfloat-conversion -Wsign-conversion cast perdita dati double int troncamento
livello: medio
vedi: compilatori.avvisi-wall
prova: esegui

```c prepara
// file: conversione.c
#include <stdio.h>

int main(void) {
    double prezzo = 9.99;
    int euro = prezzo;
    printf("%d\n", euro);
    return 0;
}
```

```bash
gcc -Wconversion conversione.c -o conversione
```

## Spegnere o irrigidire un solo avviso {#avvisi-singolo}
sintassi: gcc -Wall -Wno-nome · gcc -Werror=nome
cosa: `-Wno-nome` disattiva un avviso, `-Werror=nome` trasforma in errore solo quello. Il nome compare in parentesi quadre alla fine del messaggio, per esempio `[-Wunused-variable]`.
cerca: -Wno- -Werror= disattivare avviso singolo unused-variable specifico opzione nome
livello: medio
vedi: compilatori.avvisi-werror
prova: esegui

```c prepara
// file: avvisi.c
#include <stdio.h>

int main(void) {
    int inutile;
    puts("Ciao");
    return 0;
}
```

```bash
gcc -Wall -Wno-unused-variable avvisi.c -o avvisi
echo "nessun avviso"
```

```uscita
nessun avviso
```

## Controllare i formati di printf {#avvisi-formato}
sintassi: gcc -Wall -Wformat=2 sorgente.c
cosa: Confronta `%d`, `%s` e gli altri segnaposto con i tipi degli argomenti. Un formato sbagliato dà comportamento indefinito, quindi questo avviso va sempre tenuto acceso.
cerca: -Wformat printf scanf segnaposto %d %s formato errato tipo argomento stampa
livello: base
vedi: c.printf-formati
prova: esegui

```c prepara
// file: formato.c
#include <stdio.h>

int main(void) {
    printf("%d\n", "testo");
    return 0;
}
```

```bash
gcc -Wall formato.c -o formato
```

## Leggere un messaggio di errore {#avvisi-leggi-errore}
sintassi: file:riga:colonna: error: descrizione
cosa: Il messaggio dice dove, che tipo e perché. Parti dal primo errore: gli altri spesso sono una conseguenza. La riga indicata è quella in cui il compilatore se n’è accorto, a volte la successiva.
cerca: errore messaggio leggere riga colonna error expected syntax punto virgola capire
livello: base
vedi: compilatori.avvisi-max-errori
prova: esegui
atteso: errore

Su `expected ';' before 'return'` guarda la riga prima: manca il punto e virgola alla fine.

```c prepara
// file: errore.c
#include <stdio.h>

int main(void) {
    printf("Ciao\n")
    return 0;
}
```

```bash
gcc errore.c -o errore
```

## Fermarsi al primo errore {#avvisi-max-errori}
sintassi: gcc -fmax-errors=1 sorgente.c
cosa: Limita quanti errori il compilatore stampa. Con `1` vedi solo il primo, che è quello da correggere per primo.
cerca: -fmax-errors limitare errori primo errore messaggi troppi output compilation terminated
livello: medio
vedi: compilatori.avvisi-leggi-errore
prova: esegui
atteso: errore

```c prepara
// file: errori.c
int main(void) {
    int a = ;
    int b = ;
    return 0;
}
```

```bash
gcc -fmax-errors=1 errori.c -o errori
```

## Cercare errori con l’analizzatore statico {#avvisi-analyzer}
sintassi: gcc -fanalyzer sorgente.c
cosa: Segue i percorsi possibili del programma senza eseguirlo e segnala double free, perdite di memoria e puntatori nulli. Funziona bene su C; il supporto per C++ è limitato.
cerca: -fanalyzer analizzatore statico double free memory leak null pointer analisi percorsi CWE
livello: avanzato
vedi: c.debug-valgrind
prova: esegui

L’analisi rallenta la compilazione: usala di tanto in tanto, non a ogni build.

```c prepara
// file: doppio-free.c
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    free(p);
    free(p);
    return 0;
}
```

```bash
gcc -fanalyzer doppio-free.c -o doppio-free
```
