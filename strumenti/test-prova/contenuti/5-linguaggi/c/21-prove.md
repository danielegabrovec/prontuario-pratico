---
argomento: prove
titolo: Prove dell’adattatore C
---

## Frammento avvolto in main {#t-frammento-ok}
cosa: Deve passare: le righe #include vanno in cima, il resto in main.
cerca: prova collaudo c frammento main

```c
#include <stdio.h>

int eta = 35;
printf("Anna ha %d anni\n", eta);
```

```uscita
Anna ha 35 anni
```

## Variabile non dichiarata {#t-errore-ko}
cosa: Deve fallire la compilazione.
cerca: prova collaudo c errore

```c
#include <stdio.h>

printf("%d\n", totale);
```
