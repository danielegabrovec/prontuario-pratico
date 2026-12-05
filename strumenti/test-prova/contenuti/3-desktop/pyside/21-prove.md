---
argomento: prove
titolo: Prove di PySide6
---

## Finestra, clic e dialogo {#t-finestra-ok}
cosa: Deve passare: piattaforma offscreen, dialogo finto, app.exec() che termina da solo.
cerca: prova collaudo pyside finestra exec dialogo

```python
import sys
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication, QMessageBox, QPushButton

app = QApplication(sys.argv)
bottone = QPushButton('Salva')
bottone.clicked.connect(lambda: print('salvato'))
bottone.show()
bottone.click()
QTimer.singleShot(100, lambda: print('timer'))
risposta = QMessageBox.question(None, 'Conferma', 'Eliminare Anna?')
print(risposta == QMessageBox.StandardButton.Yes)
sys.exit(app.exec())
```

```uscita
salvato
[QMessageBox.question] Conferma: Eliminare Anna?
True
timer
```

## Eccezione {#t-eccezione-ko}
cosa: Deve fallire: metodo inesistente.
cerca: prova collaudo pyside errore

```python
from PySide6.QtWidgets import QApplication, QLabel

app = QApplication([])
QLabel('Anna').impostaTesto('Marco')
```
