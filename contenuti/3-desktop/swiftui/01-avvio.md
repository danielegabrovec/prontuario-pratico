---
argomento: avvio
titolo: Stato della vista
intro: Progetto SwiftUI in Xcode. Usa Conferma come vista nella finestra.
---

## Contare le pressioni di un pulsante {#esempio}
sintassi: Button(titolo) { azione }
cosa: Modifica un valore di stato per aggiornare il testo di un pulsante.
cerca: SwiftUI Contare le pressioni di un pulsante Stato della vista
livello: base
concetto: gui.pulsante

La scritta iniziale è «Premi: 0». Dopo due tocchi mostra 2. Il conteggio dipende dalla vita della vista.

```swift
import SwiftUI

struct Conferma: View {
    @State private var numero = 0
    var body: some View {
        Button("Premi: \(numero)") { numero += 1 }
    }
}
```
