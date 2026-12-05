---
argomento: testi
titolo: Testi (stringhe)
intro: In C una stringa è un array di char terminato da zero: copiare, unire e confrontare richiede le funzioni di string.h.
---

## Una stringa è un array di char {#stringa-array}
sintassi: char nome[] = "testo";
cosa: Il testo occupa un carattere in più del suo contenuto: il terminatore `'\0'`. Con la forma `char nome[]` l’array è tuo e si può modificare.
cerca: stringa char array terminatore nullo letterale stringa modificabile
livello: base
vedi: c.lunghezza-strlen

Con `const char *nome = "testo"` il testo sta in memoria di sola lettura: modificarlo è un errore.

```c
#include <stdio.h>
#include <string.h>

char nome[] = "Anna";
printf("%s: lunghezza %zu, spazio %zu\n", nome, strlen(nome), sizeof nome);
nome[0] = 'a';
printf("%s\n", nome);
```

```uscita
Anna: lunghezza 4, spazio 5
anna
```

## Lunghezza di una stringa {#lunghezza-strlen}
sintassi: strlen(testo)
cosa: Conta i caratteri fino al terminatore, escluso. Restituisce un `size_t` e percorre tutto il testo: non chiamarla a ogni giro di un ciclo.
cerca: strlen lunghezza length size caratteri contare byte utf-8
concetto: testo.lunghezza
livello: base

Conta byte, non lettere: in UTF-8 una `à` ne occupa due.

```c
#include <stdio.h>
#include <string.h>

printf("%zu\n", strlen("Torino"));
printf("%zu\n", strlen(""));
printf("%zu\n", strlen("città"));
```

```uscita
6
0
6
```

## Leggere un carattere per posizione {#carattere-posizione}
sintassi: testo[posizione]
cosa: Le posizioni partono da 0. Il carattere in `testo[strlen(testo) - 1]` è l’ultimo. C non controlla i limiti: leggere oltre la fine è un errore.
cerca: carattere indice posizione charAt lettera ultimo carattere
concetto: testo.carattere
livello: base

```c
#include <stdio.h>
#include <string.h>

const char *testo = "Roma";
printf("%c %c\n", testo[0], testo[3]);
printf("%c\n", testo[strlen(testo) - 1]);
```

```uscita
R a
a
```

## Copiare una stringa con strcpy {#copia-strcpy}
sintassi: strcpy(destinazione, origine)
cosa: Copia l’origine, terminatore compreso, nella destinazione. Non controlla le dimensioni: se la destinazione è troppo piccola scrive fuori dall’array.
cerca: strcpy copiare stringa buffer overflow destinazione origine
livello: base
vedi: c.copia-strncpy, c.snprintf-troncamento

Usa `strcpy` solo quando sei certo che il testo ci stia.

```c
#include <stdio.h>
#include <string.h>

char origine[] = "Anna";
char destinazione[10];
strcpy(destinazione, origine);
printf("%s\n", destinazione);
```

```uscita
Anna
```

## Copiare con un limite {#copia-strncpy}
sintassi: strncpy(destinazione, origine, n)
cosa: Copia al massimo `n` caratteri ma non aggiunge il terminatore se il testo è più lungo: devi metterlo tu nell’ultima posizione.
cerca: strncpy copia limitata troncare buffer terminatore sicura strlcpy
livello: medio

In alternativa `snprintf(destinazione, sizeof destinazione, "%s", origine)` termina sempre il testo.

```c
#include <stdio.h>
#include <string.h>

char destinazione[6];
const char *origine = "Giulia Amato";
strncpy(destinazione, origine, sizeof destinazione - 1);
destinazione[sizeof destinazione - 1] = '\0';
printf("%s\n", destinazione);
```

```uscita
Giuli
```

## Unire due stringhe con strcat {#concatena-strcat}
sintassi: strcat(destinazione, origine) · strncat(destinazione, origine, n)
cosa: Aggiunge l’origine in fondo alla destinazione. La destinazione deve contenere già un testo e avere spazio per il risultato.
cerca: strcat concatenare unire stringhe appendere strncat aggiungere
concetto: testo.concatena
livello: base
vedi: c.snprintf-formatta

```c
#include <stdio.h>
#include <string.h>

char saluto[30] = "Ciao ";
strcat(saluto, "Anna");
strncat(saluto, "!!!", 1);
printf("%s\n", saluto);
```

```uscita
Ciao Anna!
```

## Formattare un testo con snprintf {#snprintf-formatta}
sintassi: snprintf(buffer, dimensione, "formato", valori…)
cosa: Funziona come `printf`, ma scrive in un array e non supera mai la dimensione indicata. Costruisce testi mescolando numeri e stringhe.
cerca: snprintf sprintf formattare interpolare comporre stringa buffer template
concetto: testo.interpola
livello: base
vedi: c.snprintf-troncamento

Preferiscila sempre a `sprintf`, che non controlla la dimensione e può scrivere oltre il buffer.

```c
#include <stdio.h>

char riga[40];
snprintf(riga, sizeof riga, "%s (%d anni) - %.1f km", "Marco", 41, 3.456);
puts(riga);
```

```uscita
Marco (41 anni) - 3.5 km
```

## Accorgersi del troncamento con snprintf {#snprintf-troncamento}
sintassi: int n = snprintf(buffer, dimensione, …)
cosa: `snprintf` restituisce quanti caratteri sarebbero serviti. Se il valore è uguale o maggiore della dimensione, il testo è stato tagliato.
cerca: snprintf troncato truncation valore di ritorno lunghezza necessaria buffer pieno
livello: medio

```c
#include <stdio.h>

void salva(const char *nome) {
    char buffer[8];
    int necessari = snprintf(buffer, sizeof buffer, "%s", nome);
    printf("[%s] servivano %d caratteri\n", buffer, necessari);
    if ((size_t)necessari >= sizeof buffer) {
        puts("testo troncato");
    }
}

int main(void) {
    salva("Giulia Amato");
}
```

```uscita
[Giulia ] servivano 12 caratteri
testo troncato
```

## Confrontare due stringhe {#confronta-strcmp}
sintassi: strcmp(a, b) · strncmp(a, b, n)
cosa: Restituisce `0` se i testi sono uguali, un numero negativo se il primo precede il secondo, positivo nel caso opposto. Non è detto che valga `-1` o `1`.
cerca: strcmp confrontare stringhe uguali ordine alfabetico strncmp lessicografico equals
concetto: operatore.uguaglianza-profonda
livello: base
vedi: c.confronto

Il confronto distingue maiuscole e minuscole. Con `==` confronteresti gli indirizzi, non i testi.

```c
#include <stdio.h>
#include <string.h>

printf("%d\n", strcmp("Anna", "Anna") == 0);
printf("%d\n", strcmp("Anna", "Luca") < 0);
printf("%d\n", strncmp("Marco", "Marcello", 4) == 0);
```

```uscita
1
1
1
```

## Trovare un carattere in un testo {#cerca-carattere}
sintassi: strchr(testo, carattere) · strrchr(testo, carattere)
cosa: Restituisce il puntatore alla prima occorrenza del carattere, o `NULL` se manca. La posizione si ottiene sottraendo l’inizio del testo.
cerca: strchr strrchr indexOf posizione carattere cercare ultima occorrenza puntatore
concetto: testo.posizione
livello: base

`strrchr` cerca dalla fine: comoda per prendere l’estensione di un file.

```c
#include <stdio.h>
#include <string.h>

const char *testo = "nome=Anna";
const char *uguale = strchr(testo, '=');
if (uguale != NULL) {
    printf("posizione %d, valore %s\n", (int)(uguale - testo), uguale + 1);
}
```

```uscita
posizione 4, valore Anna
```

## Verificare se un testo ne contiene un altro {#cerca-sottostringa}
sintassi: strstr(testo, cercato)
cosa: Restituisce il puntatore alla prima comparsa del testo cercato, oppure `NULL`. Per sapere solo se c’è, confronta il risultato con `NULL`.
cerca: strstr contiene substring includes cercare sottostringa find
concetto: testo.contiene
livello: base

```c
#include <stdio.h>
#include <string.h>

const char *frase = "Il gatto dorme sul divano";
if (strstr(frase, "dorme") != NULL) {
    puts("contiene dorme");
}
printf("%d\n", strstr(frase, "cane") != NULL);
```

```uscita
contiene dorme
0
```

## Verificare come inizia un testo {#inizia-con}
sintassi: strncmp(testo, prefisso, strlen(prefisso)) == 0
cosa: C non ha una funzione dedicata: confronti solo i primi caratteri con `strncmp`, quanti sono quelli del prefisso.
cerca: startsWith prefisso inizia con strncmp cominciare
concetto: testo.inizia-con
livello: base

```c
#include <stdio.h>
#include <string.h>

const char *file = "relazione_2027.pdf";
const char *prefisso = "relazione";
printf("%d\n", strncmp(file, prefisso, strlen(prefisso)) == 0);
```

```uscita
1
```

## Verificare come finisce un testo {#finisce-con}
sintassi: strcmp(testo + lunghezza - lunghezzaFine, fine) == 0
cosa: Confronta la coda del testo con il suffisso, dopo aver controllato che il testo non sia più corto del suffisso.
cerca: endsWith suffisso estensione finisce con terminare coda
concetto: testo.finisce-con
livello: base

```c
#include <stdio.h>
#include <string.h>

const char *file = "relazione_2027.pdf";
const char *fine = ".pdf";
size_t n = strlen(file), m = strlen(fine);
bool finisce = n >= m && strcmp(file + n - m, fine) == 0;
printf("%d\n", finisce);
```

```uscita
1
```

## Dividere un testo in parti {#dividi-strtok}
sintassi: strtok(testo, separatori) · strtok(NULL, separatori)
cosa: Restituisce un pezzo alla volta, sostituendo i separatori con terminatori. Modifica il testo e salta i campi vuoti.
cerca: strtok split dividere token separatore spezzare virgola csv
concetto: testo.dividi
livello: medio
vedi: c.dividi-csv

Tiene uno stato interno: non è sicura con più thread. Esistono `strtok_r` (POSIX) e `strtok_s` (Windows).

```c
#include <stdio.h>
#include <string.h>

char elenco[] = "rosso,verde,blu";
for (char *colore = strtok(elenco, ","); colore != NULL; colore = strtok(NULL, ",")) {
    puts(colore);
}
```

```uscita
rosso
verde
blu
```

## Convertire in maiuscolo {#maiuscolo-toupper}
sintassi: toupper(carattere)
cosa: `toupper` di `<ctype.h>` converte un carattere alla volta: per un testo intero serve un ciclo. Non gestisce le lettere accentate in UTF-8.
cerca: toupper maiuscolo uppercase convertire lettere ctype
concetto: testo.maiuscolo
livello: base

Passa sempre il carattere con il cast a `unsigned char`: con valori negativi `toupper` ha comportamento indefinito.

```c
#include <ctype.h>
#include <stdio.h>

char nome[] = "anna";
for (char *p = nome; *p != '\0'; ++p) {
    *p = (char)toupper((unsigned char)*p);
}
puts(nome);
```

```uscita
ANNA
```

## Convertire in minuscolo {#minuscolo-tolower}
sintassi: tolower(carattere)
cosa: Come `toupper`, ma verso le minuscole. Serve anche per confrontare testi ignorando la differenza tra maiuscole e minuscole.
cerca: tolower minuscolo lowercase case insensitive convertire ctype
concetto: testo.minuscolo
livello: base

```c
#include <ctype.h>
#include <stdio.h>

char codice[] = "ROMA-01";
for (char *p = codice; *p != '\0'; ++p) {
    *p = (char)tolower((unsigned char)*p);
}
puts(codice);
```

```uscita
roma-01
```

## Classificare i caratteri {#classifica-caratteri}
sintassi: isalpha · isdigit · isspace · isalnum · ispunct · isupper · islower
cosa: Le funzioni di `<ctype.h>` dicono che tipo di carattere hai davanti. Restituiscono zero se falso, un valore diverso da zero se vero.
cerca: isdigit isalpha isspace ctype classificare lettera cifra spazio isalnum
livello: base

```c
#include <ctype.h>
#include <stdio.h>

const char *testo = "Via Roma 12, int 5";
int lettere = 0, cifre = 0, spazi = 0;
for (const char *p = testo; *p != '\0'; ++p) {
    if (isalpha((unsigned char)*p)) ++lettere;
    else if (isdigit((unsigned char)*p)) ++cifre;
    else if (isspace((unsigned char)*p)) ++spazi;
}
printf("%d %d %d\n", lettere, cifre, spazi);
```

```uscita
10 3 4
```

## Estrarre valori da un testo con sscanf {#estrai-sscanf}
sintassi: sscanf(testo, "formato", &variabile, …)
cosa: Legge da una stringa invece che dalla tastiera. Restituisce quanti valori ha letto: confrontalo con quelli attesi.
cerca: sscanf parsing estrarre numeri analizzare formato scanf stringa
livello: medio

Per i testi indica sempre la larghezza massima (`%19s` per un array di 20), altrimenti rischi un overflow.

```c
#include <stdio.h>

int giorno, mese, anno;
char nome[20];
if (sscanf("Anna 12/05/1990", "%19s %d/%d/%d", nome, &giorno, &mese, &anno) == 4) {
    printf("%s: %d-%02d-%02d\n", nome, anno, mese, giorno);
}
```

```uscita
Anna: 1990-05-12
```

## Estrarre una parte di un testo {#sottostringa}
sintassi: memcpy(parte, testo + inizio, lunghezza); parte[lunghezza] = '\0';
cosa: In C non c’è un’operazione di taglio: copi i caratteri che ti servono in un array e chiudi il testo con il terminatore.
cerca: substring sottostringa slice estrarre parte taglio memcpy
concetto: testo.sottostringa
livello: medio

```c
#include <stdio.h>
#include <string.h>

const char *testo = "Buongiorno";
char parte[5];
memcpy(parte, testo + 3, 4);
parte[4] = '\0';
puts(parte);
```

```uscita
ngio
```

## Togliere gli spazi ai bordi {#rimuovi-spazi}
sintassi: while (isspace((unsigned char)testo[i])) …
cosa: Accorci la fine scrivendo un terminatore e avanzi l’inizio con un puntatore. Non serve spostare i caratteri.
cerca: trim strip spazi bianchi bordi isspace pulire testo
concetto: testo.rimuovi-spazi
livello: medio

```c
#include <ctype.h>
#include <stdio.h>
#include <string.h>

char riga[] = "   Anna Bianchi \n";
size_t fine = strlen(riga);
while (fine > 0 && isspace((unsigned char)riga[fine - 1])) {
    riga[--fine] = '\0';
}
const char *inizio = riga;
while (isspace((unsigned char)*inizio)) {
    ++inizio;
}
printf("[%s]\n", inizio);
```

```uscita
[Anna Bianchi]
```

## Togliere il newline finale {#togli-newline}
sintassi: riga[strcspn(riga, "\n")] = '\0';
cosa: `strcspn` restituisce la posizione del primo `\n` (o la fine del testo): scriverci sopra il terminatore elimina il newline lasciato da `fgets`.
cerca: newline fgets strcspn rimuovere a capo chomp invio fine riga
livello: base

```c
#include <stdio.h>
#include <string.h>

char riga[] = "Anna Bianchi\n";
riga[strcspn(riga, "\n")] = '\0';
printf("[%s]\n", riga);
```

```uscita
[Anna Bianchi]
```

## Convertire un testo in numero {#testo-in-intero}
sintassi: strtol(testo, &fine, base) · strtod(testo, &fine)
cosa: `strtol` legge un intero, `strtod` un decimale. Scrivono in `fine` il primo carattere non letto, così puoi controllare cosa resta.
cerca: strtol strtod atoi atof parse converti stringa in numero intero decimale
concetto: variabile.testo-in-numero
livello: base
vedi: c.testo-in-numero-controllo

`atoi` è più corta ma non segnala errori: con testo non numerico restituisce `0`, indistinguibile da un vero zero.

```c
#include <stdio.h>
#include <stdlib.h>

const char *testo = "42 anni";
char *resto;
long numero = strtol(testo, &resto, 10);
double decimale = strtod("3.75", NULL);
printf("%ld [%s] %.2f\n", numero, resto, decimale);
```

```uscita
42 [ anni] 3.75
```

## Convertire un numero in testo {#numero-in-testo}
sintassi: snprintf(buffer, dimensione, "%d", numero)
cosa: Non esiste una funzione dedicata: si usa `snprintf` con il formato adatto, `%d` per gli interi e `%.2f` per i decimali.
cerca: itoa numero in stringa intero in testo convertire snprintf to string
concetto: variabile.numero-in-testo
livello: base

`itoa` non è standard: evitala.

```c
#include <stdio.h>
#include <string.h>

char testo[32];
snprintf(testo, sizeof testo, "%d", 1250);
printf("[%s] %zu caratteri\n", testo, strlen(testo));
snprintf(testo, sizeof testo, "%.2f", 3.14159);
printf("[%s]\n", testo);
```

```uscita
[1250] 4 caratteri
[3.14]
```

## Duplicare una stringa {#duplica-strdup}
sintassi: char *copia = strdup(testo);
cosa: Alloca con `malloc` lo spazio necessario e vi copia il testo. Da C23 è una funzione standard. Devi liberare il risultato con `free`.
cerca: strdup duplicare copiare stringa malloc free heap allocare
livello: medio
da: C23

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *copia = strdup("Giulia");
if (copia == NULL) {
    return 1;
}
copia[0] = 'g';
puts(copia);
free(copia);
```

```uscita
giulia
```

## Scrivere un testo su più righe {#testo-multiriga}
sintassi: "prima riga\n" "seconda riga\n"
cosa: I letterali stringa vicini vengono uniti dal compilatore: puoi spezzare un testo lungo su più righe del sorgente.
cerca: multilinea più righe letterale concatenazione compile time stringa lunga
concetto: testo.multiriga
livello: base

```c
#include <stdio.h>

const char *messaggio = "Prima riga\n"
                        "Seconda riga\n"
                        "Terza riga\n";
printf("%s", messaggio);
```

```uscita
Prima riga
Seconda riga
Terza riga
```

## Verificare se un testo è vuoto {#testo-vuoto}
sintassi: testo[0] == '\0'
cosa: Una stringa vuota ha il terminatore in prima posizione. Controllare il primo carattere è più veloce di `strlen(testo) == 0`.
cerca: stringa vuota empty isEmpty lunghezza zero terminatore blank
concetto: testo.vuoto
livello: base

Un puntatore `NULL` non è una stringa vuota: controllalo prima.

```c
#include <stdio.h>

const char *vuoto = "";
const char *pieno = "Anna";
printf("%d %d\n", vuoto[0] == '\0', pieno[0] == '\0');
```

```uscita
1 0
```

## Sostituire un carattere {#sostituisci-carattere}
sintassi: if (*p == vecchio) *p = nuovo;
cosa: Scorri il testo con un puntatore e riscrivi i caratteri da cambiare. Per sostituire interi pezzi di testo devi costruire un nuovo array.
cerca: replace sostituire carattere cambiare lettera trattino stringa modificare
concetto: testo.sostituisci
livello: base

```c
#include <stdio.h>

char numero[] = "333-000-0101";
for (char *p = numero; *p != '\0'; ++p) {
    if (*p == '-') {
        *p = ' ';
    }
}
puts(numero);
```

```uscita
333 000 0101
```
