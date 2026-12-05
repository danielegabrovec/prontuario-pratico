---
argomento: menu-barre
titolo: Menu, barre e azioni
intro: Menu, azioni con scorciatoia, barra degli strumenti, barra di stato, menu del tasto destro e icona nella barra di sistema.
---

## Creare un menu {#menu-crea}
sintassi: finestra.menuBar().addMenu(titolo) · menu.addAction(azione)
cosa: La barra dei menu è di `QMainWindow`; `addMenu` crea una voce principale e `addAction` ci mette dentro le azioni.
cerca: menu menubar barra menu QMenu addMenu addAction File Modifica voce tendina
concetto: web.menu
livello: base
vedi: pyside.azione, pyside.barra-strumenti

Una `&` davanti a una lettera (`'&File'`) ne fa la scorciatoia Alt del menu.

```python
import sys
from PySide6.QtGui import QAction
from PySide6.QtWidgets import QApplication, QMainWindow

app = QApplication(sys.argv)
finestra = QMainWindow()
menu = finestra.menuBar().addMenu('&File')
esci = QAction('Esci', finestra)
esci.triggered.connect(finestra.close)
menu.addAction(esci)
print(menu.title(), [azione.text() for azione in menu.actions()])
```

```uscita
&File ['Esci']
```

## Creare un’azione con scorciatoia {#azione}
sintassi: QAction(testo, genitore) · setShortcut(QKeySequence) · triggered
cosa: Una `QAction` descrive un comando una volta sola e si può mettere in più posti: menu, barra degli strumenti, menu contestuale.
cerca: QAction azione comando shortcut scorciatoia QKeySequence StandardKey triggered trigger setStatusTip
livello: base
vedi: pyside.menu-crea, pyside.scorciatoia

`QKeySequence.StandardKey.Save` sceglie la scorciatoia giusta per ogni sistema (Ctrl+S su Windows e Linux, Cmd+S su macOS).

```python
import sys
from PySide6.QtGui import QAction, QKeySequence
from PySide6.QtWidgets import QApplication, QMainWindow

app = QApplication(sys.argv)
finestra = QMainWindow()
salva = QAction('Salva', finestra)
salva.setShortcut(QKeySequence.StandardKey.Save)
salva.setStatusTip('Salva la rubrica')
salva.triggered.connect(lambda: print('salvato'))
salva.trigger()
print(salva.shortcut().toString(QKeySequence.SequenceFormat.PortableText))
```

```uscita
salvato
Ctrl+S
```

## Scorciatoia da tastiera su una finestra {#scorciatoia}
sintassi: QShortcut(QKeySequence('Ctrl+F'), finestra)
cosa: `QShortcut` collega una combinazione di tasti a uno slot senza bisogno di un menu: il segnale è `activated`.
cerca: QShortcut scorciatoia tasti combinazione hotkey Ctrl activated tastiera key sequence
concetto: web.evento-tastiera
livello: medio

Con il parametro `context` scegli dove vale: solo nel widget attivo, nella finestra o in tutta l’app. L’esempio emette il segnale a mano al posto di premere i tasti.

```python
import sys
from PySide6.QtGui import QKeySequence, QShortcut
from PySide6.QtWidgets import QApplication, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
cerca = QShortcut(QKeySequence('Ctrl+F'), finestra)
cerca.activated.connect(lambda: print('apri la ricerca'))
cerca.activated.emit()
print(cerca.key().toString(QKeySequence.SequenceFormat.PortableText))
```

```uscita
apri la ricerca
Ctrl+F
```

## Aggiungere una barra degli strumenti {#barra-strumenti}
sintassi: finestra.addToolBar(titolo) · barra.addAction(azione)
cosa: `addToolBar` aggiunge una barra di pulsanti sotto il menu; ogni pulsante è un’azione, con gli stessi segnali del menu.
cerca: toolbar barra strumenti QToolBar addToolBar icone pulsanti setMovable setToolButtonStyle
concetto: gui.barra-strumenti
livello: base
vedi: pyside.azione

`setMovable(False)` impedisce all’utente di trascinare la barra; `addSeparator()` disegna una linea di divisione.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtGui import QAction
from PySide6.QtWidgets import QApplication, QMainWindow

app = QApplication(sys.argv)
finestra = QMainWindow()
barra = finestra.addToolBar('Principale')
barra.setMovable(False)
barra.setToolButtonStyle(Qt.ToolButtonStyle.ToolButtonTextOnly)
barra.addAction(QAction('Nuovo', finestra))
barra.addSeparator()
barra.addAction(QAction('Elimina', finestra))
print(barra.windowTitle(), len(barra.actions()))
```

```uscita
Principale 3
```

## Scrivere un messaggio nella barra di stato {#barra-stato}
sintassi: finestra.statusBar().showMessage(testo, millisecondi)
cosa: La barra in fondo alla finestra mostra un messaggio che sparisce dopo il tempo indicato; `addPermanentWidget` ci mette un widget fisso.
cerca: statusbar barra di stato showMessage messaggio temporaneo QStatusBar addPermanentWidget contatore
concetto: gui.barra-stato
livello: base

Con `0` millisecondi (o senza il secondo argomento) il messaggio resta finché non ne arriva un altro.

```python
import sys
from PySide6.QtWidgets import QApplication, QLabel, QMainWindow

app = QApplication(sys.argv)
finestra = QMainWindow()
barra = finestra.statusBar()
barra.addPermanentWidget(QLabel('8 contatti'))
barra.showMessage('Rubrica salvata', 3000)
print(barra.currentMessage())
barra.clearMessage()
print(repr(barra.currentMessage()))
```

```uscita
Rubrica salvata
''
```

## Aprire un menu con il tasto destro {#menu-contestuale}
sintassi: widget.setContextMenuPolicy(Qt.ContextMenuPolicy.ActionsContextMenu)
cosa: Con la regola `ActionsContextMenu`, le azioni aggiunte al widget compaiono da sole nel menu del tasto destro.
cerca: context menu menu contestuale tasto destro right click ContextMenuPolicy customContextMenuRequested
concetto: gui.menu-contestuale
livello: medio

Per un menu costruito al volo usa `CustomContextMenu`, collega `customContextMenuRequested` e mostra un `QMenu` con `exec(widget.mapToGlobal(posizione))`.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtGui import QAction
from PySide6.QtWidgets import QApplication, QListWidget

app = QApplication(sys.argv)
elenco = QListWidget()
elimina = QAction('Elimina contatto', elenco)
elenco.addAction(elimina)
elenco.setContextMenuPolicy(Qt.ContextMenuPolicy.ActionsContextMenu)
print(len(elenco.actions()), elenco.contextMenuPolicy().name)
```

```uscita
1 ActionsContextMenu
```

## Mettere un’icona nella barra di sistema {#tray-icona}
sintassi: QSystemTrayIcon(icona) · setContextMenu(menu) · showMessage(titolo, testo)
cosa: Mette un’icona vicino all’orologio, con un menu del tasto destro e, se serve, notifiche a comparsa con `showMessage`.
cerca: tray systemtray icona area notifica QSystemTrayIcon showMessage notifiche barra sistema
concetto: web.icona-tray
livello: medio

Non su tutti i sistemi esiste l’area di notifica: controlla `QSystemTrayIcon.isSystemTrayAvailable()`, poi chiama `show()`: senza, l’icona non compare.

```python
from PySide6.QtCore import Qt
from PySide6.QtGui import QIcon, QPixmap
from PySide6.QtWidgets import QApplication, QMenu, QSystemTrayIcon

app = QApplication([])
pixmap = QPixmap(16, 16)
pixmap.fill(Qt.GlobalColor.blue)
icona = QSystemTrayIcon(QIcon(pixmap))
menu = QMenu()
menu.addAction('Esci', app.quit)
icona.setContextMenu(menu)
icona.setToolTip('Rubrica')
if QSystemTrayIcon.isSystemTrayAvailable():
    icona.show()
print(icona.toolTip(), icona.contextMenu() is menu)
```

```uscita
Rubrica True
```
