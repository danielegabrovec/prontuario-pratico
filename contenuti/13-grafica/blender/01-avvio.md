---
argomento: avvio
titolo: Geometria
intro: Console Python di Blender, modalità oggetto in una scena di prova.
---

## Aggiungere un cubo sopra il piano {#esempio}
sintassi: bpy.ops.mesh.primitive_cube_add(size=2)
cosa: Inserisci un cubo di lato due con la base sul piano XY.
cerca: Blender Python API Aggiungere un cubo sopra il piano Geometria
livello: base

La coordinata Z del centro è 1.0. Ogni esecuzione aggiunge un nuovo oggetto alla scena.

```python
import bpy

bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 1))
print(bpy.context.object.location.z)
```
