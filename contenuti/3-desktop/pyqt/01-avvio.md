---
argomento: avvio
titolo: Pulsanti e segnali
intro: Installa PyQt6 in un ambiente virtuale e salva l’esempio in pulsante.py.
---

## Chiudere la finestra con un pulsante {#esempio}
sintassi: pulsante.clicked.connect(pulsante.close)
cosa: Apri un pulsante che chiude la finestra quando riceve il segnale clicked.
cerca: PyQt6 Chiudere la finestra con un pulsante Pulsanti e segnali
livello: base
concetto: gui.pulsante

Avvia python pulsante.py. Compare «Chiudi». Il collegamento richiede il metodo senza parentesi, altrimenti viene chiamato subito.

```python
from PyQt6.QtWidgets import QApplication, QPushButton

app = QApplication([])
pulsante = QPushButton("Chiudi")
pulsante.clicked.connect(pulsante.close)
pulsante.show()
app.exec()
```
