---
argomento: avvio
titolo: Uscite digitali
intro: Sketch per una scheda con LED_BUILTIN disponibile.
---

## Far lampeggiare il LED integrato {#esempio}
sintassi: digitalWrite(LED_BUILTIN, livello)
cosa: Configura l’uscita del LED integrato e alterna il livello logico.
cerca: Arduino Far lampeggiare il LED integrato Uscite digitali
livello: base

Il periodo nominale è un secondo. HIGH può corrispondere al LED spento su schede con logica invertita.

```cpp
void setup() {
    pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(500);
    digitalWrite(LED_BUILTIN, LOW);
    delay(500);
}
```
