---
argomento: avvio
titolo: Movimento 2D
intro: GDScript in Godot 4. Associa questo script a un Node2D visibile.
---

## Muovere un nodo con delta {#esempio}
sintassi: position.x += velocita * delta
cosa: Sposta il nodo di cento pixel al secondo lungo l’asse orizzontale.
cerca: Godot Muovere un nodo con delta Movimento 2D
livello: base

Dopo un secondo il nodo si è spostato di circa cento pixel. Usa un corpo fisico e il ciclo fisico se devi gestire collisioni.

```text
extends Node2D

func _process(delta):
    position.x += 100.0 * delta
```
