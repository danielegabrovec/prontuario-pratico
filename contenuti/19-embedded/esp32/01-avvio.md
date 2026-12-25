---
argomento: avvio
titolo: Temporizzazione
intro: Funzione app_main di un progetto ESP-IDF, in main.c.
---

## Leggere il contatore in microsecondi {#esempio}
sintassi: esp_timer_get_time()
cosa: Leggi il tempo trascorso dall’avvio del timer ad alta risoluzione in microsecondi.
cerca: ESP32 con ESP-IDF Leggere il contatore in microsecondi Temporizzazione
livello: base

Il monitor seriale mostra un numero seguito da us. Il contatore non rappresenta una data di calendario.

```c
#include <stdio.h>
#include "esp_timer.h"

void app_main(void) {
    long long t = esp_timer_get_time();
    printf("%lld us\n", t);
}
```
