---
argomento: condizioni
titolo: Condizioni
intro: if, else, switch e che cosa C considera vero o falso.
---

## Eseguire codice se una condizione è vera {#se}
sintassi: if (condizione) { … }
cosa: Il blocco viene eseguito solo se la condizione è diversa da zero. Le parentesi tonde sono obbligatorie; le graffe, se il blocco ha una riga sola, no.
cerca: if condizione se vero blocco istruzione condizionale
concetto: condizione.se
livello: base

Metti sempre le graffe: aggiungere una seconda riga senza accorgersi che manca la graffa è un errore classico.

```c
#include <stdio.h>

int temperatura = 31;
if (temperatura > 30) {
    puts("Fa caldo");
}
```

```uscita
Fa caldo
```

## Scegliere tra due strade {#se-altrimenti}
sintassi: if (condizione) { … } else { … }
cosa: Esegue il primo blocco se la condizione è vera, il secondo in tutti gli altri casi.
cerca: else altrimenti if else due rami alternativa scelta
concetto: condizione.se-altrimenti
livello: base
vedi: c.ternario

```c
#include <stdio.h>

int eta = 17;
if (eta >= 18) {
    puts("Maggiorenne");
} else {
    puts("Minorenne");
}
```

```uscita
Minorenne
```

## Scegliere tra più condizioni {#catena-else-if}
sintassi: if (a) { … } else if (b) { … } else { … }
cosa: Le condizioni sono provate in ordine; si esegue il primo blocco che risulta vero e gli altri vengono saltati.
cerca: else if catena condizioni multiple elseif scala più casi
concetto: condizione.catena
livello: base

Metti prima i casi più restrittivi: con `voto >= 18` in cima, tutti i voti alti sarebbero «sufficienti».

```c
#include <stdio.h>

int voto = 24;
if (voto >= 28) {
    puts("ottimo");
} else if (voto >= 24) {
    puts("buono");
} else if (voto >= 18) {
    puts("sufficiente");
} else {
    puts("insufficiente");
}
```

```uscita
buono
```

## Che cosa C considera vero o falso {#vero-falso}
sintassi: if (valore) · if (!valore)
cosa: Zero, `0.0`, `'\0'` e `NULL` sono falsi. Qualunque altro valore è vero, compresi i numeri negativi.
cerca: vero falso truthy falsy zero booleano condizione intero puntatore
livello: base

```c
#include <stdio.h>

int n = -5;
double d = 0.0;
const char *testo = "Anna";
if (n) {
    puts("-5 è vero");
}
if (!d) {
    puts("0.0 è falso");
}
if (testo) {
    puts("un puntatore non nullo è vero");
}
```

```uscita
-5 è vero
0.0 è falso
un puntatore non nullo è vero
```

## Scegliere in base a un valore con switch {#switch}
sintassi: switch (valore) { case 1: … break; default: … }
cosa: Confronta un intero (o un `char`) con i valori dei `case` ed esegue da quello uguale in poi. Il `break` ferma l’esecuzione; `default` copre tutti gli altri valori.
cerca: switch case break default scelta multipla menu selezione
concetto: condizione.switch
livello: base

Non funziona con testi né decimali: solo con interi, caratteri ed enumerazioni.

```c
#include <stdio.h>

int giorno = 3;
switch (giorno) {
    case 1: puts("lunedì"); break;
    case 2: puts("martedì"); break;
    case 3: puts("mercoledì"); break;
    default: puts("altro giorno"); break;
}
```

```uscita
mercoledì
```

## Raggruppare più case nello stesso ramo {#switch-raggruppa}
sintassi: case 4: case 6: case 9: case 11: …
cosa: Un `case` senza `break` prosegue nel successivo: elencando più etichette di seguito, tutte portano allo stesso blocco.
cerca: switch più valori case multipli fall-through raggruppare etichette stesso blocco
livello: base

```c
#include <stdio.h>

int mese = 9;
switch (mese) {
    case 4: case 6: case 9: case 11:
        puts("30 giorni");
        break;
    case 2:
        puts("28 o 29 giorni");
        break;
    default:
        puts("31 giorni");
}
```

```uscita
30 giorni
```

## Passare di proposito al case successivo {#fallthrough-attributo}
sintassi: [[fallthrough]];
cosa: Se in un `switch` vuoi davvero che l’esecuzione continui nel `case` seguente, scrivi `[[fallthrough]];` così il compilatore capisce che non è una dimenticanza.
cerca: fallthrough fall through switch attributo avviso break mancante implicit
livello: medio
da: C23

Senza l’attributo, GCC con `-Wextra` segnala un possibile `break` dimenticato.

```c
#include <stdio.h>

int livello = 2;
switch (livello) {
    case 2:
        puts("accesso avanzato");
        [[fallthrough]];
    case 1:
        puts("accesso base");
        break;
    default:
        puts("nessun accesso");
}
```

```uscita
accesso avanzato
accesso base
```

## Verificare che un valore sia in un intervallo {#intervallo}
sintassi: n >= minimo && n <= massimo
cosa: C non ha il confronto concatenato: `1 <= n <= 10` è sempre vero, perché `1 <= n` dà 0 o 1 e quel risultato è poi confrontato con 10.
cerca: intervallo range tra compreso minimo massimo between && confronto concatenato
livello: base

```c
#include <stdio.h>

int n = 15;
if (n >= 1 && n <= 10) {
    puts("compreso tra 1 e 10");
} else {
    puts("fuori intervallo");
}
```

```uscita
fuori intervallo
```

## Confrontare numeri decimali {#confronta-decimali}
sintassi: fabs(a - b) < tolleranza
cosa: I decimali portano piccoli errori di arrotondamento: invece di `==` controlla che la differenza sia più piccola di una tolleranza scelta.
cerca: confronto double float uguaglianza epsilon tolleranza 0.1 0.2 fabs
livello: medio
vedi: c.float-double

```c
#include <math.h>
#include <stdio.h>

double somma = 0.1 + 0.2;
printf("%d\n", somma == 0.3);
printf("%d\n", fabs(somma - 0.3) < 1e-9);
```

```uscita
0
1
```
