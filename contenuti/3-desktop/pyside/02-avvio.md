---
argomento: avvio
titolo: Installazione, avvio e struttura di un’app
intro: Installare PySide6, creare la prima finestra, avviare il ciclo degli eventi e organizzare il programma in una classe.
---

## Installare PySide6 {#installa}
sintassi: pip install PySide6
cosa: Installa Qt per Python (moduli `QtCore`, `QtGui`, `QtWidgets`…) in un ambiente virtuale dedicato al progetto.
cerca: pip install venv ambiente virtuale wheel Qt for Python pyside6 installazione
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: pyside.versione

Il pacchetto `PySide6` porta con sé Qt: non serve installare Qt a parte. Su Windows l’ambiente si attiva con `.venv\Scripts\activate`.

```bash
python -m venv .venv
source .venv/bin/activate
pip install PySide6
```

## Controllare la versione di Qt e di PySide6 {#versione}
sintassi: PySide6.__version__ · QtCore.qVersion()
cosa: Mostra con quali versioni stai lavorando: utile per cercare nella documentazione la pagina giusta.
cerca: version versione qVersion __version__ quale Qt installato controllo
livello: base
vedi: pyside.installa

L’esempio stampa solo il numero principale, perché quello completo cambia a ogni aggiornamento.

```python
import PySide6
from PySide6 import QtCore

print('PySide6', PySide6.__version__.split('.')[0])
print('Qt', QtCore.qVersion().split('.')[0])
```

```uscita
PySide6 6
Qt 6
```

## Creare la prima finestra {#prima-finestra}
sintassi: QApplication(sys.argv) · QWidget() · finestra.show()
cosa: Ogni app ha un solo `QApplication`; una finestra è un `QWidget` senza genitore, invisibile finché non chiami `show()`.
cerca: hello world finestra vuota QWidget show primo programma errore Must construct QApplication
concetto: web.finestra
livello: base
vedi: pyside.ciclo-eventi, pyside.mainwindow

Crea sempre il `QApplication` prima di qualsiasi widget.

```python
import sys
from PySide6.QtWidgets import QApplication, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
finestra.setWindowTitle('Rubrica')
finestra.resize(320, 200)
finestra.show()
print(finestra.windowTitle(), finestra.isVisible())
sys.exit(app.exec())
```

```uscita
Rubrica True
```

## Avviare il ciclo degli eventi {#ciclo-eventi}
sintassi: sys.exit(app.exec())
cosa: `exec()` resta in attesa di clic, tasti e timer e ritorna quando l’app si chiude; `sys.exit` passa il codice di uscita al sistema.
cerca: exec event loop ciclo eventi mainloop exec_ bloccare finestra si chiude subito
livello: base
vedi: pyside.chiudi-app

Senza `exec()` la finestra compare e sparisce subito, perché il programma finisce. Qui un timer chiude il ciclo da solo; in un’app vera lo chiude l’utente.

```python
import sys
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication, QLabel

app = QApplication(sys.argv)
etichetta = QLabel('Rubrica')
etichetta.show()
QTimer.singleShot(0, app.quit)
print('prima del ciclo')
codice = app.exec()
print('uscito con', codice)
```

```uscita
prima del ciclo
uscito con 0
```

## Creare la finestra principale {#mainwindow}
sintassi: QMainWindow() · setCentralWidget(widget) · statusBar()
cosa: `QMainWindow` ha già i posti per menu, barre degli strumenti e barra di stato; al centro metti un solo widget.
cerca: QMainWindow centralWidget finestra principale setCentralWidget statusBar area centrale
livello: base
vedi: pyside.classe-finestra, pyside.menu-crea

Se ti serve più di un widget al centro, mettili in un `QWidget` con un layout e passa quello a `setCentralWidget`.

```python
import sys
from PySide6.QtWidgets import QApplication, QLabel, QMainWindow

app = QApplication(sys.argv)
finestra = QMainWindow()
finestra.setWindowTitle('Rubrica')
finestra.setCentralWidget(QLabel('Nessun contatto'))
finestra.statusBar().showMessage('Pronto')
finestra.show()
print(type(finestra.centralWidget()).__name__, finestra.statusBar().currentMessage())
```

```uscita
QLabel Pronto
```

## Organizzare l’app in una classe {#classe-finestra}
sintassi: class Finestra(QMainWindow): def __init__(self): super().__init__()
cosa: La struttura standard: una classe che eredita da un widget e costruisce l’interfaccia in `__init__`, più il blocco `if __name__ == '__main__'` che avvia tutto.
cerca: struttura progetto classe ereditare QMainWindow __init__ super main if __name__ organizzare codice
concetto: avvio.punto-ingresso
livello: base
vedi: pyside.mainwindow, py.classe-eredita

Chiama sempre `super().__init__()` per primo: senza, Qt non inizializza il widget.

```python
import sys
from PySide6.QtWidgets import QApplication, QMainWindow


class Rubrica(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Rubrica')


if __name__ == '__main__':
    app = QApplication(sys.argv)
    finestra = Rubrica()
    finestra.show()
    sys.exit(app.exec())
```

## Titolo, dimensioni e posizione della finestra {#titolo-dimensioni}
sintassi: setWindowTitle(testo) · resize(l, a) · setMinimumSize(l, a) · setFixedSize(l, a) · move(x, y)
cosa: `resize` dà la dimensione iniziale, `setMinimumSize` il limite minimo, `setFixedSize` blocca il ridimensionamento.
cerca: titolo finestra dimensione larghezza altezza minima fissa posizione move resize geometry
livello: base

Le dimensioni sono in pixel logici; su schermi ad alta densità Qt le scala da solo.

```python
import sys
from PySide6.QtWidgets import QApplication, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
finestra.setWindowTitle('Contatti')
finestra.resize(400, 300)
finestra.setMinimumSize(200, 150)
print(finestra.width(), finestra.height(), finestra.minimumWidth())
finestra.setFixedSize(250, 120)
print(finestra.size().width(), finestra.size().height())
```

```uscita
400 300 200
250 120
```

## Chiudere l’applicazione dal codice {#chiudi-app}
sintassi: app.quit() · finestra.close()
cosa: `quit()` ferma il ciclo degli eventi; `close()` chiude una sola finestra e, se era l’ultima, l’app finisce.
cerca: esci uscire quit close chiudi programma pulsante esci lastWindowClosed
concetto: processo.esci
livello: base
vedi: pyside.ciclo-eventi, pyside.chiusura-conferma

`quit()` funziona solo con il ciclo degli eventi in corso: per questo il clic parte da un timer.

```python
import sys
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication(sys.argv)
pulsante = QPushButton('Esci')
pulsante.clicked.connect(app.quit)
pulsante.show()
QTimer.singleShot(0, pulsante.click)
print('codice', app.exec())
```

```uscita
codice 0
```
