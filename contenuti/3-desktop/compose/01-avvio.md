---
argomento: avvio
titolo: Stato e ricomposizione
intro: Progetto Android con Material 3. Chiama Conferma dal blocco setContent.
---

## Cambiare etichetta con remember {#esempio}
sintassi: Button(onClick = azione)
cosa: Memorizza uno stato locale e cambia l’etichetta dopo il tocco.
cerca: Jetpack Compose Cambiare etichetta con remember Stato e ricomposizione
livello: base
concetto: gui.pulsante

Dopo il tocco compare «Fatto». remember conserva lo stato nelle ricomposizioni. Per la ricreazione dell’attività valuta rememberSaveable.

```kotlin
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun Conferma() {
    var ok by remember { mutableStateOf(false) }
    Button(onClick = { ok = true }) {
        Text(if (ok) "Fatto" else "Conferma")
    }
}
```
