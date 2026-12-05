---
argomento: stile
titolo: Stile, tema, icone e immagini
intro: Cambiare l’aspetto con i fogli di stile QSS e la palette, e usare icone, immagini e disegno.
---

## Cambiare l’aspetto con un foglio di stile {#stile-qss}
sintassi: app.setStyleSheet(testo) · widget.setStyleSheet(testo)
cosa: Il foglio di stile QSS somiglia al CSS: selettori per classe (`QPushButton`), stato (`:disabled`, `:focus`) e nome (`#salva`).
cerca: setStyleSheet QSS stylesheet css colore sfondo bordo selettore stato aspetto personalizzare
concetto: gui.stile
livello: base
vedi: pyside.tema-scuro

Impostato su `app` vale per tutte le finestre; impostato su un widget vale per lui e per i suoi figli.

```python
import sys
from PySide6.QtWidgets import QApplication

app = QApplication(sys.argv)
app.setStyleSheet('''
    QPushButton { background-color: #2e7d32; color: white; padding: 6px; }
    QPushButton:disabled { background-color: #9e9e9e; }
    QLineEdit:focus { border: 2px solid #1565c0; }
''')
print(len(app.styleSheet().strip().splitlines()))
```

```uscita
3
```

## Tema scuro con Fusion e QPalette {#tema-scuro}
sintassi: app.setStyle('Fusion') · palette.setColor(QPalette.ColorRole.Window, colore) · app.setPalette(palette)
cosa: Lo stile `Fusion` obbedisce alla palette su ogni sistema: cambia i colori di base e tutta l’app diventa scura.
cerca: dark mode QPalette Fusion setPalette colori sfondo testo ColorRole aspetto notte
concetto: web.tema-scuro
livello: medio
vedi: pyside.stile-qss

Gli stili nativi di Windows e macOS ignorano in parte la palette: per un tema scuro affidabile usa `Fusion`. Da Qt 6.8 `app.styleHints().setColorScheme(Qt.ColorScheme.Dark)` forza il tema scuro dello stile nativo (provato su Windows; con la piattaforma `offscreen` della prova `colorScheme()` resta `Unknown`).

```python
import sys
from PySide6.QtGui import QColor, QPalette
from PySide6.QtWidgets import QApplication

app = QApplication(sys.argv)
app.setStyle('Fusion')
palette = QPalette()
palette.setColor(QPalette.ColorRole.Window, QColor(45, 45, 45))
palette.setColor(QPalette.ColorRole.WindowText, QColor('white'))
app.setPalette(palette)
print(app.style().objectName(), app.palette().window().color().name())
```

```uscita
fusion #2d2d2d
```

## Mettere un’icona su un pulsante {#icona}
sintassi: QIcon(percorso) · QIcon(pixmap) · pulsante.setIcon(icona)
cosa: `QIcon` accetta un file (PNG, SVG) o un `QPixmap` e si applica a pulsanti, azioni e schede con `setIcon`.
cerca: QIcon setIcon icona pulsante immagine png svg fromTheme setIconSize risorse qrc finestra
livello: base
vedi: pyside.pixmap

`QIcon.fromTheme('document-save')` cerca l’icona nel tema del sistema, dove esiste (Linux); metti sempre un’icona di riserva.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtGui import QIcon, QPixmap
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication(sys.argv)
pixmap = QPixmap(16, 16)
pixmap.fill(Qt.GlobalColor.darkGreen)
pulsante = QPushButton('Salva')
pulsante.setIcon(QIcon(pixmap))
print(pulsante.icon().isNull(), pulsante.icon().availableSizes()[0].width())
```

```uscita
False 16
```

## Mostrare un’immagine {#pixmap}
sintassi: QLabel().setPixmap(QPixmap(file)) · pixmap.scaled(larghezza, altezza)
cosa: `QPixmap` carica un’immagine e `QLabel.setPixmap` la mostra; `scaledToWidth` la ridimensiona mantenendo le proporzioni, `scaled(l, a)` solo se glielo chiedi.
cerca: QPixmap QLabel setPixmap immagine foto png jpg scaled ridimensionare mostrare picture avatar
concetto: gui.immagine
livello: base
vedi: pyside.etichetta, pyside.disegno

Con `QPixmap('foto.png')` l’immagine viene caricata da file; se il file manca il pixmap è nullo (`isNull()`). Qui se ne crea una a mano.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtGui import QPixmap
from PySide6.QtWidgets import QApplication, QLabel

app = QApplication(sys.argv)
pixmap = QPixmap(64, 32)
pixmap.fill(Qt.GlobalColor.darkBlue)
ridotta = pixmap.scaledToWidth(32)
etichetta = QLabel()
etichetta.setPixmap(ridotta)
print(pixmap.width(), ridotta.width(), ridotta.height())
```

```uscita
64 32 16
```

## Disegnare forme con QPainter {#disegno}
sintassi: painter = QPainter(pixmap) · painter.drawEllipse(x, y, l, a) · painter.end()
cosa: `QPainter` disegna forme, linee e testo su un pixmap o su un widget; ricorda `end()` quando hai finito.
cerca: QPainter disegnare drawRect drawEllipse drawLine drawText pennello pen brush paintEvent grafica forme
concetto: gui.disegno
livello: medio

Su un widget si disegna dentro `paintEvent(self, evento)`, creando `QPainter(self)`.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtGui import QColor, QPainter, QPixmap
from PySide6.QtWidgets import QApplication

app = QApplication(sys.argv)
pixmap = QPixmap(40, 40)
pixmap.fill(Qt.GlobalColor.white)
painter = QPainter(pixmap)
painter.setBrush(QColor('#c62828'))
painter.drawEllipse(10, 10, 20, 20)
painter.end()
immagine = pixmap.toImage()
print(immagine.pixelColor(20, 20).name(), immagine.pixelColor(1, 1).name())
```

```uscita
#c62828 #ffffff
```
