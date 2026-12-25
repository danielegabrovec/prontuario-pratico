---
argomento: avvio
titolo: Movimento 3D
intro: Script Movimento.cs su un oggetto visibile in una scena Unity.
---

## Traslare un oggetto ogni fotogramma {#esempio}
sintassi: transform.Translate(vettore, Space.World)
cosa: Sposta un oggetto lungo l’asse X globale con velocità indipendente dai fotogrammi.
cerca: Unity Traslare un oggetto ogni fotogramma Movimento 3D
livello: base

Avvia la scena. Dopo un secondo di gioco la coordinata X aumenta di circa due unità. Non usare questa traslazione diretta per pilotare un corpo fisico dinamico.

```csharp
using UnityEngine;

public class Movimento : MonoBehaviour
{
    void Update()
    {
        transform.Translate(Vector3.right * (2f * Time.deltaTime), Space.World);
    }
}
```
