---
argomento: avvio
titolo: Movimento locale
intro: Metodo Tick di un AActor mobile con Tick attivo. Il parametro del tempo si chiama DeltaSeconds.
---

## Avanzare lungo l’asse locale {#esempio}
sintassi: AddActorLocalOffset(spostamento)
cosa: Applica uno spostamento nel sistema di riferimento dell’attore.
cerca: Unreal Engine Avanzare lungo l’asse locale Movimento locale
livello: base

A rotazione nulla l’attore avanza lungo X. Ruotalo e controlla che segua il proprio orientamento. Il frammento non esegue un controllo delle collisioni.

```cpp
const float Passo = 100.f * DeltaSeconds;
AddActorLocalOffset(FVector(Passo, 0.f, 0.f));
```
