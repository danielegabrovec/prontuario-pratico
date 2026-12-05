---
argomento: layout
titolo: Layout e disposizione
intro: Disporre i widget in colonna, riga, griglia e modulo, e far adattare la finestra quando cambia dimensione.
---

## Disporre i widget in colonna {#layout-colonna}
sintassi: QVBoxLayout(finestra) · layout.addWidget(widget)
cosa: `QVBoxLayout` impila i widget dall’alto in basso e li adatta alla finestra; passare il widget al costruttore lo applica subito.
cerca: vbox layout colonna verticale QVBoxLayout addWidget impilare setLayout disposizione
concetto: gui.layout-colonna
livello: base
vedi: pyside.layout-riga

Non posizionare mai i widget con `move()`: con il layout la finestra si adatta a font e lingua diversi.

```python
import sys
from PySide6.QtWidgets import QApplication, QLabel, QLineEdit, QPushButton, QVBoxLayout, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
colonna = QVBoxLayout(finestra)
colonna.addWidget(QLabel('Nome'))
colonna.addWidget(QLineEdit())
colonna.addWidget(QPushButton('Salva'))
print(colonna.count(), finestra.layout() is colonna)
```

```uscita
3 True
```

## Disporre i widget in riga {#layout-riga}
sintassi: QHBoxLayout() · layout.addWidget(widget)
cosa: `QHBoxLayout` mette i widget uno accanto all’altro, da sinistra a destra.
cerca: hbox layout riga orizzontale QHBoxLayout affiancare pulsanti accanto
concetto: gui.layout-riga
livello: base
vedi: pyside.layout-colonna, pyside.layout-annida

```python
import sys
from PySide6.QtWidgets import QApplication, QHBoxLayout, QPushButton, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
riga = QHBoxLayout(finestra)
riga.addWidget(QPushButton('Salva'))
riga.addWidget(QPushButton('Annulla'))
print(riga.count(), riga.itemAt(1).widget().text())
```

```uscita
2 Annulla
```

## Disporre i widget in griglia {#layout-griglia}
sintassi: QGridLayout() · addWidget(widget, riga, colonna, righeOccupate, colonneOccupate)
cosa: `QGridLayout` mette ogni widget in una cella e può farlo occupare più righe o più colonne.
cerca: grid layout griglia righe colonne QGridLayout rowspan colspan itemAtPosition tabella celle
concetto: gui.layout-griglia
livello: base

Gli indici di riga e colonna partono da 0.

```python
import sys
from PySide6.QtWidgets import QApplication, QGridLayout, QLabel, QLineEdit, QPushButton, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
griglia = QGridLayout(finestra)
griglia.addWidget(QLabel('Nome'), 0, 0)
griglia.addWidget(QLineEdit(), 0, 1)
griglia.addWidget(QPushButton('Salva'), 1, 0, 1, 2)
print(griglia.rowCount(), griglia.columnCount())
print(griglia.itemAtPosition(0, 0).widget().text())
```

```uscita
2 2
Nome
```

## Creare un modulo etichetta-campo {#layout-form}
sintassi: QFormLayout() · addRow(etichetta, campo)
cosa: `QFormLayout` allinea in due colonne le etichette e i campi di un modulo, con lo stile della piattaforma.
cerca: form layout modulo etichetta campo QFormLayout addRow labelForField scheda dati
concetto: gui.modulo
livello: base
vedi: pyside.layout-griglia

Con una `&` nell’etichetta (`'&Nome'`) crei una scorciatoia Alt+N che porta al campo.

```python
import sys
from PySide6.QtWidgets import QApplication, QFormLayout, QLineEdit, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
modulo = QFormLayout(finestra)
nome = QLineEdit()
modulo.addRow('Nome', nome)
modulo.addRow('Email', QLineEdit())
print(modulo.rowCount(), modulo.labelForField(nome).text())
```

```uscita
2 Nome
```

## Annidare i layout {#layout-annida}
sintassi: layoutEsterno.addLayout(layoutInterno)
cosa: Un layout può contenere altri layout: una colonna di righe, una riga di colonne, quanto serve.
cerca: annidare nested addLayout layout dentro layout colonna riga combinare struttura
livello: base
vedi: pyside.layout-colonna, pyside.layout-riga

Il layout interno prende il layout esterno come genitore: non va applicato a nessun widget.

```python
import sys
from PySide6.QtWidgets import QApplication, QHBoxLayout, QLineEdit, QPushButton, QVBoxLayout, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
principale = QVBoxLayout(finestra)
principale.addWidget(QLineEdit())
pulsanti = QHBoxLayout()
pulsanti.addWidget(QPushButton('Salva'))
pulsanti.addWidget(QPushButton('Annulla'))
principale.addLayout(pulsanti)
print(principale.count(), pulsanti.parent() is principale)
```

```uscita
2 True
```

## Distribuire lo spazio con stretch {#layout-stretch}
sintassi: layout.addWidget(widget, stretch) · layout.addStretch()
cosa: Il fattore `stretch` divide lo spazio libero in proporzione; `addStretch()` aggiunge una molla che spinge gli altri widget.
cerca: stretch molla spacer spazio proporzione addStretch addSpacing spaziatore allineare destra
livello: medio

Nella prima riga il campo prende tre parti di spazio libero e il pulsante una. Nella seconda la molla spinge Annulla e Salva a destra: `addStretch()` ha fattore 0, quindi non serve accanto a widget che hanno già uno stretch.

```python
import sys
from PySide6.QtWidgets import QApplication, QHBoxLayout, QLineEdit, QPushButton, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
riga = QHBoxLayout(finestra)
riga.addWidget(QLineEdit(), 3)
riga.addWidget(QPushButton('Cerca'), 1)
bottoni = QHBoxLayout()
bottoni.addStretch()
bottoni.addWidget(QPushButton('Annulla'))
bottoni.addWidget(QPushButton('Salva'))
print(riga.stretch(0), riga.stretch(1), bottoni.count())
```

```uscita
3 1 3
```

## Margini e spaziatura {#layout-margini}
sintassi: layout.setContentsMargins(sinistra, alto, destra, basso) · layout.setSpacing(pixel)
cosa: I margini lasciano aria tra il bordo della finestra e i widget; la spaziatura è la distanza tra un widget e l’altro.
cerca: margini spaziatura padding spacing contentsMargins distanza bordo aria
livello: base

Con `setContentsMargins(0, 0, 0, 0)` il layout arriva fino al bordo: serve per i layout annidati.

```python
import sys
from PySide6.QtWidgets import QApplication, QLabel, QVBoxLayout, QWidget

app = QApplication(sys.argv)
finestra = QWidget()
colonna = QVBoxLayout(finestra)
colonna.addWidget(QLabel('Anna'))
colonna.setContentsMargins(20, 10, 20, 10)
colonna.setSpacing(8)
print(colonna.contentsMargins().left(), colonna.contentsMargins().top(), colonna.spacing())
```

```uscita
20 10 8
```

## Raggruppare con un riquadro {#riquadro}
sintassi: QGroupBox(titolo) · riquadro.setLayout(layout)
cosa: `QGroupBox` disegna una cornice con un titolo attorno a un gruppo di widget; con `setCheckable(True)` ha una casella che li attiva tutti.
cerca: groupbox riquadro cornice gruppo titolo QGroupBox raggruppare setCheckable sezione
livello: base

I widget vanno nel layout del riquadro, non nel layout della finestra.

```python
import sys
from PySide6.QtWidgets import QApplication, QCheckBox, QGroupBox, QVBoxLayout

app = QApplication(sys.argv)
riquadro = QGroupBox('Gruppi')
riquadro.setCheckable(True)
colonna = QVBoxLayout(riquadro)
colonna.addWidget(QCheckBox('Famiglia'))
colonna.addWidget(QCheckBox('Amici'))
print(riquadro.title(), riquadro.isChecked(), colonna.count())
```

```uscita
Gruppi True 2
```

## Dividere in pannelli ridimensionabili {#splitter}
sintassi: QSplitter(Qt.Orientation.Horizontal) · addWidget(widget) · setSizes([a, b])
cosa: `QSplitter` mette due o più widget affiancati con una maniglia che l’utente trascina per cambiarne le dimensioni.
cerca: splitter divisore pannelli QSplitter setSizes ridimensionare maniglia sidebar dividere
livello: medio

`sizes()` restituisce larghezze reali solo dopo `show()`, e la maniglia ne sottrae qualche pixel.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QApplication, QListWidget, QPlainTextEdit, QSplitter

app = QApplication(sys.argv)
divisore = QSplitter(Qt.Orientation.Horizontal)
divisore.addWidget(QListWidget())
divisore.addWidget(QPlainTextEdit())
divisore.resize(600, 200)
divisore.setSizes([200, 400])
divisore.show()
larghezze = divisore.sizes()
print(divisore.count(), larghezze[1] > larghezze[0])
```

```uscita
2 True
```
