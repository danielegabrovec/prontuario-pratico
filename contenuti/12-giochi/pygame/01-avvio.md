---
argomento: avvio
titolo: Collisioni 2D
intro: Python con pygame. Non serve aprire una finestra.
---

## Provare una collisione fra rettangoli {#esempio}
sintassi: rettangolo.colliderect(altro)
cosa: Verifica se due rettangoli condividono una superficie positiva.
cerca: Pygame Provare una collisione fra rettangoli Collisioni 2D
livello: base

Prima ottieni False e poi True. Il solo contatto dei bordi non crea un’area comune.

```python
from pygame import Rect

a = Rect(0, 0, 10, 10)
b = Rect(10, 0, 5, 5)
print(a.colliderect(b))
b.x -= 1
print(a.colliderect(b))
```
