---
argomento: file
titolo: File
intro: Leggere e scrivere file con stdio.h: fopen, fgets, fprintf, fread, fwrite, fseek, e le operazioni su interi file.
---

## Aprire e chiudere un file {#file-fopen-fclose}
sintassi: FILE *f = fopen(percorso, modo); … fclose(f);
cosa: `fopen` restituisce `NULL` se fallisce. Il modo è `r` (leggi), `w` (crea o svuota), `a` (aggiungi), `+` (leggi e scrivi), `b` (binario).
cerca: fopen fclose FILE puntatore apri chiudi modo stdio.h NULL perror
livello: base
vedi: c.file-fprintf, c.file-fgets-righe

Chiudi sempre il file con `fclose`: i dati scritti possono restare nel buffer finché non lo fai.

```c
#include <stdio.h>

FILE *f = fopen("nota.txt", "w");
if (f == NULL) {
    perror("nota.txt");
    return 1;
}
fputs("Chiamare Anna\n", f);
fclose(f);
puts("file scritto");
```

```uscita
file scritto
```

## Leggere un file riga per riga {#file-fgets-righe}
sintassi: fgets(buffer, dimensione, f)
cosa: `fgets` legge una riga alla volta nel buffer, newline compreso, e restituisce `NULL` alla fine del file.
cerca: fgets righe linea per linea buffer newline strcspn while leggere testo readline
concetto: file.leggi-righe
livello: base
vedi: c.file-leggi-tutto-memoria, c.file-feof-ferror

Il `\n` finale resta nel buffer: `riga[strcspn(riga, "\n")] = '\0'` lo toglie anche se la riga è l’ultima e non lo ha.

```text prepara
file: nomi.txt
Anna
Marco
Giulia
```

```c
#include <stdio.h>
#include <string.h>

FILE *f = fopen("nomi.txt", "r");
if (f == NULL) return 1;
char riga[100];
int numero = 1;
while (fgets(riga, sizeof riga, f) != NULL) {
    riga[strcspn(riga, "\n")] = '\0';
    printf("%d: %s\n", numero++, riga);
}
fclose(f);
```

```uscita
1: Anna
2: Marco
3: Giulia
```

## Leggere un file intero {#file-leggi-tutto-memoria}
sintassi: fseek(f, 0, SEEK_END); n = ftell(f); rewind(f); fread(…)
cosa: Misura il file con `fseek` e `ftell`, alloca un buffer di quella dimensione e legge tutto con `fread`. Ricorda il byte in più per il terminatore.
cerca: leggere tutto file intero contenuto buffer malloc fread ftell dimensione stringa
concetto: file.leggi-tutto
livello: medio
vedi: c.file-fgets-righe, c.file-dimensione

Apri in modo `rb`: in modo testo su Windows `\r\n` diventa `\n` e la dimensione misurata non coincide con i caratteri letti.

```text prepara
file: nota.txt
Chiamare Anna
```

```c
#include <stdio.h>
#include <stdlib.h>

FILE *f = fopen("nota.txt", "rb");
if (f == NULL) return 1;
fseek(f, 0, SEEK_END);
long n = ftell(f);
rewind(f);
char *testo = malloc(n + 1);
if (testo == NULL) return 1;
size_t letti = fread(testo, 1, n, f);
testo[letti] = '\0';
fclose(f);
printf("%s", testo);
free(testo);
```

```uscita
Chiamare Anna
```

## Scrivere un file con fprintf {#file-fprintf}
sintassi: fprintf(f, formato, …)
cosa: Come `printf`, ma scrive sul file indicato invece che sullo schermo. Con `stderr` o `stdout` al posto di `f` scrive sugli stream standard.
cerca: fprintf scrivere file testo formattato printf stdio.h salvare dati formato
concetto: file.scrivi
livello: base
vedi: c.file-aggiungi, c.file-fscanf

```c
#include <stdio.h>

FILE *f = fopen("rubrica.txt", "w");
if (f == NULL) return 1;
fprintf(f, "%s %s\n", "Anna", "Bianchi");
fprintf(f, "%s %d\n", "Marco", 42);
fclose(f);

f = fopen("rubrica.txt", "r");
char riga[64];
while (fgets(riga, sizeof riga, f) != NULL) printf("%s", riga);
fclose(f);
```

```uscita
Anna Bianchi
Marco 42
```

## Aggiungere in fondo a un file {#file-aggiungi}
sintassi: fopen(percorso, "a")
cosa: Il modo `a` apre il file e posiziona le scritture sempre alla fine; se il file non esiste lo crea, se esiste non lo svuota.
cerca: append aggiungere accodare fondo log modo a fopen scrivere senza sovrascrivere
concetto: file.aggiungi
livello: base
vedi: c.file-fprintf

Confonderlo con `w` è l’errore più comune: `w` cancella il contenuto precedente.

```text prepara
file: log.txt
prima riga
```

```c
#include <stdio.h>

FILE *f = fopen("log.txt", "a");
if (f == NULL) return 1;
fputs("seconda riga\n", f);
fclose(f);

f = fopen("log.txt", "r");
if (f == NULL) return 1;
char riga[64];
while (fgets(riga, sizeof riga, f) != NULL) printf("%s", riga);
fclose(f);
```

```uscita
prima riga
seconda riga
```

## Leggere dati formattati con fscanf {#file-fscanf}
sintassi: fscanf(f, formato, &variabile, …)
cosa: Legge valori in base al formato e restituisce quanti ne ha letti; confrontarlo con quelli attesi permette di fermarsi alla fine del file.
cerca: fscanf scanf leggere numeri parole formato campi separati spazio sscanf parsing
livello: medio
vedi: c.file-fgets-righe

Per i testi indica sempre la larghezza massima, `%31s` per un array di 32 caratteri, altrimenti rischi di scrivere oltre il buffer.

```text prepara
file: persone.txt
Anna 30
Marco 25
```

```c
#include <stdio.h>

FILE *f = fopen("persone.txt", "r");
if (f == NULL) return 1;
char nome[32];
int eta;
while (fscanf(f, "%31s %d", nome, &eta) == 2) {
    printf("%s ha %d anni\n", nome, eta);
}
fclose(f);
```

```uscita
Anna ha 30 anni
Marco ha 25 anni
```

## Scrivere un file binario con fwrite {#file-fwrite-binario}
sintassi: fwrite(dati, dimensioneElemento, quanti, f)
cosa: Copia byte dalla memoria al file così come sono; restituisce il numero di elementi scritti, che va confrontato con quelli richiesti.
cerca: fwrite binario scrivere byte array struct wb dati grezzi serializzare
concetto: file.scrivi-binario
livello: medio
vedi: c.file-fread-binario

Il file dipende da dimensione e ordine dei byte dei tipi: non è portabile tra sistemi diversi.

```c
#include <stdio.h>

int voti[] = {18, 25, 30};
FILE *f = fopen("voti.bin", "wb");
if (f == NULL) return 1;
size_t scritti = fwrite(voti, sizeof voti[0], 3, f);
fclose(f);
printf("%zu valori scritti\n", scritti);
```

```uscita
3 valori scritti
```

## Leggere un file binario con fread {#file-fread-binario}
sintassi: fread(buffer, dimensioneElemento, quanti, f)
cosa: Legge fino a `quanti` elementi nel buffer e restituisce quanti ne ha letti davvero; un valore minore indica fine del file o errore.
cerca: fread binario leggere byte array struct rb dati grezzi deserializzare
concetto: file.leggi-binario
livello: medio
vedi: c.file-fwrite-binario, c.file-feof-ferror

```c
#include <stdio.h>

int voti[] = {18, 25, 30};
FILE *f = fopen("voti.bin", "wb");
if (f == NULL) return 1;
fwrite(voti, sizeof voti[0], 3, f);
fclose(f);

int letti[3];
f = fopen("voti.bin", "rb");
if (f == NULL) return 1;
size_t n = fread(letti, sizeof letti[0], 3, f);
fclose(f);
printf("%zu valori: %d %d %d\n", n, letti[0], letti[1], letti[2]);
```

```uscita
3 valori: 18 25 30
```

## Distinguere fine file ed errore con feof e ferror {#file-feof-ferror}
sintassi: feof(f) · ferror(f)
cosa: Dopo una lettura che si ferma, `feof` dice se il file è finito e `ferror` se c’è stato un errore. Si controllano dopo la lettura, non prima.
cerca: feof ferror EOF fine file errore lettura fgetc while clearerr loop
livello: medio
vedi: c.file-fgets-righe

Non scrivere `while (!feof(f))`: il flag scatta solo dopo un tentativo di lettura fallito e il ciclo gira una volta di troppo.

```text prepara
file: ciao.txt
ciao
```

```c
#include <stdio.h>

FILE *f = fopen("ciao.txt", "r");
if (f == NULL) return 1;
int c, conta = 0;
while ((c = fgetc(f)) != EOF) conta++;
if (feof(f)) puts("fine del file");
else if (ferror(f)) puts("errore di lettura");
printf("%d caratteri\n", conta);
fclose(f);
```

```uscita
fine del file
5 caratteri
```

## Spostarsi nel file con fseek e ftell {#file-fseek-ftell}
sintassi: fseek(f, scostamento, SEEK_SET | SEEK_CUR | SEEK_END) · ftell(f)
cosa: `fseek` sposta la posizione di lettura o scrittura a partire dall’inizio, dalla posizione corrente o dalla fine; `ftell` dice dove ci si trova.
cerca: fseek ftell rewind SEEK_SET SEEK_END posizione cursore salto accesso casuale offset
concetto: file.posizione
livello: medio
vedi: c.file-leggi-tutto-memoria, c.io-aggiorna-record

Per file di testo su Windows usa solo scostamenti ottenuti da `ftell`; con `rb` gli scostamenti sono byte esatti.

```text prepara
file: cifre.txt
0123456789
```

```c
#include <stdio.h>

FILE *f = fopen("cifre.txt", "rb");
if (f == NULL) return 1;
fseek(f, 4, SEEK_SET);
printf("%c\n", fgetc(f));
printf("%ld\n", ftell(f));
fseek(f, -2, SEEK_END);
printf("%c\n", fgetc(f));
fclose(f);
```

```uscita
4
5
9
```

## Eliminare un file {#file-remove}
sintassi: remove(percorso)
cosa: Cancella il file e restituisce 0 se ci riesce. Il file non va in un cestino: sparisce.
cerca: remove cancellare eliminare file stdio.h unlink delete
concetto: file.elimina
livello: base
vedi: c.file-rename

Il file non deve essere aperto da nessuno: su Windows la cancellazione di un file aperto fallisce.

```text prepara
file: vecchio.txt
da eliminare
```

```c
#include <stdio.h>

if (remove("vecchio.txt") == 0) puts("eliminato");
FILE *f = fopen("vecchio.txt", "r");
puts(f == NULL ? "non esiste più" : "esiste ancora");
```

```uscita
eliminato
non esiste più
```

## Rinominare o spostare un file {#file-rename}
sintassi: rename(vecchio, nuovo)
cosa: Cambia il nome del file o lo sposta in un’altra cartella dello stesso disco; restituisce 0 se ci riesce.
cerca: rename rinominare spostare mv move file cambia nome stdio.h
concetto: file.sposta
livello: base
vedi: c.file-remove

Se la destinazione esiste, su Windows `rename` fallisce, su Linux la sostituisce: controlla prima.

```text prepara
file: bozza.txt
testo
```

```c
#include <stdio.h>

if (rename("bozza.txt", "definitivo.txt") == 0) puts("rinominato");
FILE *f = fopen("definitivo.txt", "r");
char riga[16];
if (f != NULL && fgets(riga, sizeof riga, f) != NULL) printf("%s", riga);
if (f != NULL) fclose(f);
```

```uscita
rinominato
testo
```

## Verificare se un file esiste {#file-esiste}
sintassi: fopen(percorso, "r") != NULL
cosa: Lo standard C non ha una funzione apposta: si prova ad aprire il file in lettura e, se funziona, lo si richiude.
cerca: esiste exists file presente controllo fopen access stat verificare
concetto: file.esiste
livello: base
vedi: c.file-dimensione

Un `NULL` può voler dire anche permesso negato: guarda `errno` per distinguere. Per sola esistenza, POSIX offre `access` e `stat`.

```text prepara
file: presente.txt
x
```

```c
#include <stdio.h>

bool esiste(const char *percorso) {
    FILE *f = fopen(percorso, "r");
    if (f == NULL) return false;
    fclose(f);
    return true;
}

int main(void) {
    printf("%d %d\n", esiste("presente.txt"), esiste("manca.txt"));
}
```

```uscita
1 0
```

## Conoscere la dimensione di un file {#file-dimensione}
sintassi: stat(percorso, &info); info.st_size
cosa: `stat` riempie una struttura con i dati del file: `st_size` è la dimensione in byte. Non serve aprire il file.
cerca: stat dimensione size byte sys/stat.h st_size lunghezza file misura
concetto: file.dimensione
livello: medio
vedi: c.file-leggi-tutto-memoria

`sys/stat.h` non è standard C ma c’è su Linux, macOS e anche con MinGW su Windows. `st_size` è di tipo dipendente dal sistema: convertilo prima di stamparlo.

```text prepara
file: nota.txt
ciao mondo
```

```c
#include <stdio.h>
#include <sys/stat.h>

int main(void) {
    struct stat info;
    if (stat("nota.txt", &info) != 0) return 1;
    printf("%lld byte\n", (long long)info.st_size);
}
```

```uscita
11 byte
```

## Copiare un file {#file-copia}
sintassi: while ((n = fread(blocco, 1, sizeof blocco, da)) > 0) fwrite(blocco, 1, n, a);
cosa: C non ha una funzione di copia: si legge un blocco alla volta dal file di origine e lo si scrive in quello di destinazione.
cerca: copiare file copy cp fread fwrite blocco buffer duplicare backup
concetto: file.copia
livello: medio
vedi: c.file-fread-binario, c.file-fwrite-binario

Apri entrambi i file in modo binario, così la copia è identica byte per byte anche su Windows.

```text prepara
file: originale.txt
Anna
Marco
```

```c
#include <stdio.h>

FILE *da = fopen("originale.txt", "rb");
FILE *a = fopen("copia.txt", "wb");
if (da == NULL || a == NULL) return 1;
char blocco[256];
size_t n, totale = 0;
while ((n = fread(blocco, 1, sizeof blocco, da)) > 0) {
    fwrite(blocco, 1, n, a);
    totale += n;
}
fclose(da);
fclose(a);
printf("copiati %zu byte\n", totale);
```

```uscita
copiati 11 byte
```

## Creare un file temporaneo {#file-tmpfile}
sintassi: FILE *t = tmpfile();
cosa: Crea un file anonimo aperto in lettura e scrittura binaria; sparisce da solo alla chiusura o alla fine del programma.
cerca: tmpfile temporaneo temp provvisorio file anonimo tmpnam scrivere rileggere rewind
concetto: file.temporaneo
livello: medio
vedi: c.file-fseek-ftell

Dopo aver scritto, `rewind` riporta la posizione all’inizio per rileggere. Se ti serve il nome del file, `tmpfile` non è adatto.

```c
#include <stdio.h>

FILE *t = tmpfile();
if (t == NULL) return 1;
fputs("dato provvisorio\n", t);
rewind(t);
char riga[64];
if (fgets(riga, sizeof riga, t) != NULL) printf("%s", riga);
fclose(t);
```

```uscita
dato provvisorio
```
