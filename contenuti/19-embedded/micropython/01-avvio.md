---
argomento: avvio
titolo: GPIO
intro: Console di una scheda che espone un LED tramite il nome LED.
---

## Pilotare una uscita digitale {#esempio}
sintassi: Pin(nome, Pin.OUT)
cosa: Configura il LED integrato come uscita digitale e imposta il livello alto.
cerca: MicroPython Pilotare una uscita digitale GPIO
livello: base

Controlla nella documentazione della scheda il nome del pin e la polarità. Il nome LED non è universale.

```python
from machine import Pin

led = Pin("LED", Pin.OUT)
led.value(1)
```
