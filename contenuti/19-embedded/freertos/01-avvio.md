---
argomento: avvio
titolo: Temporizzazione dei task
intro: Funzione di un task già registrato con scheduler avviato. Abilita vTaskDelay.
---

## Attendere senza ciclo attivo {#esempio}
sintassi: vTaskDelay(pdMS_TO_TICKS(ms))
cosa: Sospendi il task corrente per un intervallo espresso in tick.
cerca: FreeRTOS Attendere senza ciclo attivo Temporizzazione dei task
livello: base

Durante l’attesa possono essere eseguiti altri task. Il ritardo è relativo e dipende dalla frequenza di tick.

```c
#include "FreeRTOS.h"
#include "task.h"

void attesa(void *arg) {
    for (;;) {
        vTaskDelay(pdMS_TO_TICKS(500));
    }
}
```
