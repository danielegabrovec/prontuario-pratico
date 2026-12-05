---
argomento: libreria-standard
titolo: Libreria standard
intro: Funzioni della libreria standard che non trovano posto negli altri argomenti. Le altre stanno in Testi, Numeri e date, File e Memoria.
---

## Leggere una variabile d’ambiente con getenv {#lib-getenv}
sintassi: getenv("NOME")
cosa: Restituisce il valore della variabile d’ambiente come testo, oppure `NULL` se non esiste. Il testo non va modificato né liberato.
cerca: getenv variabile ambiente environment PATH HOME stdlib.h configurazione sistema
concetto: processo.variabile-ambiente
livello: base
vedi: c.controlla-null

Controlla sempre `NULL`: dereferenziare il risultato di una variabile mancante manda il programma in crash.

```c
#include <stdio.h>
#include <stdlib.h>

const char *percorso = getenv("PATH");
puts(percorso != NULL ? "PATH definita" : "PATH assente");
```

```uscita
PATH definita
```
