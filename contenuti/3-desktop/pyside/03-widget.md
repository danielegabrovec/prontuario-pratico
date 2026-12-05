---
argomento: widget
titolo: Widget di base
intro: Etichette, pulsanti, campi di testo, scelte, numeri, elenchi e schede: i pezzi con cui si costruisce ogni finestra.
---

## Mostrare un testo con QLabel {#etichetta}
sintassi: QLabel(testo) · setText(testo) · setAlignment(allineamento)
cosa: `QLabel` mostra un testo non modificabile; con `setWordWrap(True)` va a capo da solo.
cerca: label etichetta testo QLabel setText allineamento a capo wordwrap scritta
concetto: gui.etichetta
livello: base
vedi: pyside.pixmap

Il testo può contenere un po’ di HTML (`<b>`, `<i>`, `<a>`): Qt lo riconosce da solo.

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QApplication, QLabel

app = QApplication(sys.argv)
etichetta = QLabel('Anna Bianchi')
etichetta.setAlignment(Qt.AlignmentFlag.AlignCenter)
etichetta.setText('Anna Bianchi (Famiglia)')
etichetta.setWordWrap(True)
print(etichetta.text(), etichetta.wordWrap())
```

```uscita
Anna Bianchi (Famiglia) True
```

## Creare un pulsante {#pulsante}
sintassi: QPushButton(testo) · pulsante.clicked.connect(funzione)
cosa: `QPushButton` emette `clicked` a ogni clic; con `setCheckable(True)` resta premuto e il segnale porta lo stato.
cerca: button pulsante bottone QPushButton clicked click setCheckable toggle premuto
concetto: gui.pulsante
livello: base
vedi: pyside.connect

`click()` simula il clic da codice, comodo per provare uno slot.

```python
import sys
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication(sys.argv)
pulsante = QPushButton('Preferito')
pulsante.setCheckable(True)
pulsante.clicked.connect(lambda attivo: print('attivo:', attivo))
pulsante.click()
pulsante.click()
print(pulsante.isChecked())
```

```uscita
attivo: True
attivo: False
False
```

## Campo di testo su una riga {#campo-testo}
sintassi: QLineEdit() · text() · setText(testo) · setPlaceholderText(testo)
cosa: `QLineEdit` è il campo di una riga: `text()` legge, `setText()` scrive, `setPlaceholderText()` mostra un suggerimento grigio quando è vuoto.
cerca: lineedit input campo testo text setText placeholder maxlength clear password echomode
concetto: gui.campo-testo
livello: base
vedi: pyside.validatore, pyside.testo-cambiato

Per una password usa `setEchoMode(QLineEdit.EchoMode.Password)`.

```python
import sys
from PySide6.QtWidgets import QApplication, QLineEdit

app = QApplication(sys.argv)
campo = QLineEdit()
campo.setPlaceholderText('Nome del contatto')
campo.setMaxLength(10)
campo.setText('Giulia Amato')
print(campo.text(), len(campo.text()))
campo.clear()
print(repr(campo.text()), campo.placeholderText())
```

```uscita
Giulia Ama 10
'' Nome del contatto
```

## Reagire alla digitazione in un campo {#testo-cambiato}
sintassi: campo.textChanged.connect(slot) · campo.textEdited.connect(slot)
cosa: `textChanged` parte a ogni cambio del testo, anche da codice; `textEdited` solo quando scrive l’utente, e arriva un attimo prima.
cerca: textChanged textEdited digitazione ogni lettera tasto QLineEdit ricerca live setText segnale
concetto: web.evento-input
livello: base
vedi: pyside.campo-testo, pyside.timer-debounce, tkinter.trace-add

Per non reagire alle modifiche fatte da codice collega `textEdited` al posto di `textChanged`. L’esempio simula la digitazione con `QTest.keyClicks`.

```python
import sys
from PySide6.QtTest import QTest
from PySide6.QtWidgets import QApplication, QLineEdit

app = QApplication(sys.argv)
campo = QLineEdit()
campo.textChanged.connect(lambda testo: print('textChanged:', testo))
campo.textEdited.connect(lambda testo: print('textEdited:', testo))
campo.setText('Anna')
QTest.keyClicks(campo, 'B')
```

```uscita
textChanged: Anna
textEdited: AnnaB
textChanged: AnnaB
```

## Accettare solo certi valori con un validatore {#validatore}
sintassi: campo.setValidator(QRegularExpressionValidator(QRegularExpression(modello)))
cosa: Il validatore impedisce di digitare caratteri non ammessi; `hasAcceptableInput()` dice se il testo è completo e valido.
cerca: validator validazione regex QIntValidator QRegularExpressionValidator hasAcceptableInput telefono input
concetto: gui.validazione-campo
livello: medio
vedi: pyside.campo-testo

Un testo parziale (`333 000 01`) è «intermedio»: si può scrivere, ma non è ancora accettabile. Per i numeri esistono `QIntValidator` e `QDoubleValidator`.

```python
import sys
from PySide6.QtCore import QRegularExpression
from PySide6.QtGui import QRegularExpressionValidator
from PySide6.QtWidgets import QApplication, QLineEdit

app = QApplication(sys.argv)
campo = QLineEdit()
campo.setValidator(QRegularExpressionValidator(QRegularExpression(r'333 000 \d{4}')))
campo.setText('333 000 0101')
print(campo.hasAcceptableInput())
campo.setText('333 000 01')
print(campo.hasAcceptableInput())
```

```uscita
True
False
```

## Area di testo su più righe {#area-testo}
sintassi: QPlainTextEdit() · toPlainText() · appendPlainText(testo)
cosa: `QPlainTextEdit` modifica testo semplice su più righe; `QTextEdit` aggiunge formattazione e HTML.
cerca: textedit plaintextedit multiriga note memo toPlainText append righe setReadOnly
concetto: gui.area-testo
livello: base

`setReadOnly(True)` la trasforma in una finestra di sola lettura, utile per i log.

```python
import sys
from PySide6.QtWidgets import QApplication, QPlainTextEdit

app = QApplication(sys.argv)
note = QPlainTextEdit()
note.setPlainText('Chiamare Marco')
note.appendPlainText('Portare i documenti')
print(note.toPlainText().splitlines())
print(note.document().blockCount())
```

```uscita
['Chiamare Marco', 'Portare i documenti']
2
```

## Casella di spunta {#casella}
sintassi: QCheckBox(testo) · isChecked() · setChecked(valore) · toggled
cosa: `QCheckBox` è una scelta sì o no; il segnale `toggled(bool)` parte a ogni cambio, anche da codice.
cerca: checkbox casella spunta flag toggled isChecked stateChanged tristate booleano
concetto: gui.casella-spunta
livello: base

Con `setTristate(True)` la casella ha un terzo stato «parziale»; in quel caso usa `checkState()`.

```python
import sys
from PySide6.QtWidgets import QApplication, QCheckBox

app = QApplication(sys.argv)
casella = QCheckBox('Preferito')
casella.toggled.connect(lambda stato: print('preferito:', stato))
casella.setChecked(True)
casella.click()
print(casella.isChecked())
```

```uscita
preferito: True
preferito: False
False
```

## Scelta fra opzioni esclusive {#scelta-singola}
sintassi: QRadioButton(testo) · QButtonGroup().addButton(pulsante)
cosa: I `QRadioButton` di un gruppo si escludono a vicenda; `QButtonGroup.checkedButton()` dice quale è attivo.
cerca: radio button radiobutton opzione esclusiva gruppo QButtonGroup checkedButton scelta unica
concetto: gui.scelta-singola
livello: base

Senza `QButtonGroup` si escludono solo i radio che hanno lo stesso genitore.

```python
import sys
from PySide6.QtWidgets import QApplication, QButtonGroup, QRadioButton

app = QApplication(sys.argv)
gruppo = QButtonGroup()
famiglia, amici, lavoro = QRadioButton('Famiglia'), QRadioButton('Amici'), QRadioButton('Lavoro')
for opzione in (famiglia, amici, lavoro):
    gruppo.addButton(opzione)
amici.setChecked(True)
lavoro.setChecked(True)
print(gruppo.checkedButton().text(), amici.isChecked())
```

```uscita
Lavoro False
```

## Menu a tendina {#combo}
sintassi: QComboBox() · addItem(testo, dati) · currentText() · currentData()
cosa: `QComboBox` sceglie una voce da un elenco; con il secondo argomento di `addItem` ogni voce porta un valore nascosto.
cerca: combobox tendina dropdown select addItem currentIndex currentText currentData currentIndexChanged
concetto: gui.menu-tendina
livello: base

`currentIndexChanged` parte anche quando riempi la lista la prima volta: collegalo dopo.

```python
import sys
from PySide6.QtWidgets import QApplication, QComboBox

app = QApplication(sys.argv)
gruppo = QComboBox()
gruppo.addItem('Famiglia', 1)
gruppo.addItem('Amici', 2)
gruppo.addItem('Lavoro', 3)
gruppo.currentIndexChanged.connect(lambda indice: print('indice', indice))
gruppo.setCurrentIndex(2)
print(gruppo.currentText(), gruppo.currentData(), gruppo.count())
```

```uscita
indice 2
Lavoro 3 3
```

## Selettore di numeri {#spinbox}
sintassi: QSpinBox() · setRange(minimo, massimo) · setValue(n) · value()
cosa: `QSpinBox` limita un numero intero a un intervallo; un valore fuori misura viene riportato al limite.
cerca: spinbox numero intero QDoubleSpinBox decimali range minimo massimo suffix step valueChanged
concetto: gui.selettore-numero
livello: base

Per i decimali usa `QDoubleSpinBox` con `setDecimals()`.

```python
import sys
from PySide6.QtWidgets import QApplication, QSpinBox

app = QApplication(sys.argv)
eta = QSpinBox()
eta.setRange(0, 120)
eta.setSuffix(' anni')
eta.setValue(150)
print(eta.value(), eta.text())
```

```uscita
120 120 anni
```

## Cursore a scorrimento {#cursore}
sintassi: QSlider(Qt.Orientation.Horizontal) · setRange(minimo, massimo) · valueChanged
cosa: `QSlider` sceglie un intero trascinando una maniglia; `valueChanged` parte solo se il valore cambia davvero.
cerca: slider cursore scorrimento volume range valueChanged orizzontale verticale sliderMoved
concetto: gui.cursore
livello: base
vedi: pyside.segnale-widget

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QApplication, QSlider

app = QApplication(sys.argv)
cursore = QSlider(Qt.Orientation.Horizontal)
cursore.setRange(0, 100)
cursore.valueChanged.connect(lambda valore: print('volume', valore))
cursore.setValue(40)
cursore.setValue(40)
print(cursore.value())
```

```uscita
volume 40
40
```

## Barra di avanzamento {#barra-progresso}
sintassi: QProgressBar() · setRange(minimo, massimo) · setValue(n) · setFormat(modello)
cosa: Mostra a che punto è un lavoro; nel formato `%v` è il valore, `%m` il massimo, `%p` la percentuale.
cerca: progress bar avanzamento percentuale progressbar setFormat indeterminata caricamento
concetto: gui.progresso
livello: base
vedi: pyside.thread-worker

Con `setRange(0, 0)` la barra diventa indeterminata: scorre senza indicare un valore.

```python
import sys
from PySide6.QtWidgets import QApplication, QProgressBar

app = QApplication(sys.argv)
barra = QProgressBar()
barra.setRange(0, 8)
barra.setValue(2)
barra.setFormat('%v di %m contatti')
print(barra.text(), barra.value())
```

```uscita
2 di 8 contatti 2
```

## Elenco di voci {#elenco}
sintassi: QListWidget() · addItems(elenco) · currentItem() · takeItem(riga)
cosa: `QListWidget` è un elenco già pronto: aggiungi testi, leggi la voce scelta, togli le righe con `takeItem`.
cerca: listwidget lista elenco QListWidgetItem currentItem currentRow addItem selezione itemClicked
concetto: gui.elenco
livello: base
vedi: pyside.modello-standard

Per molti dati o per più viste sugli stessi dati usa un modello con `QListView`.

```python
import sys
from PySide6.QtWidgets import QApplication, QListWidget

app = QApplication(sys.argv)
elenco = QListWidget()
elenco.addItems(['Anna Bianchi', 'Marco Conti', 'Giulia Amato'])
elenco.setCurrentRow(1)
print(elenco.currentItem().text(), elenco.count())
elenco.takeItem(0)
print(elenco.item(0).text(), elenco.count())
```

```uscita
Marco Conti 3
Marco Conti 2
```

## Organizzare in schede {#schede}
sintassi: QTabWidget() · addTab(widget, titolo) · setCurrentIndex(n) · currentChanged
cosa: `QTabWidget` mostra una pagina alla volta, scelta da linguette; ogni scheda è un widget qualsiasi.
cerca: tab schede linguette QTabWidget addTab currentChanged pagina pannello tabbed
concetto: gui.schede
livello: base

```python
import sys
from PySide6.QtWidgets import QApplication, QLabel, QTabWidget

app = QApplication(sys.argv)
schede = QTabWidget()
schede.addTab(QLabel('Marco, Luca'), 'Amici')
schede.addTab(QLabel('Sara, Paolo'), 'Lavoro')
schede.currentChanged.connect(lambda indice: print('scheda', schede.tabText(indice)))
schede.setCurrentIndex(1)
print(schede.count())
```

```uscita
scheda Lavoro
2
```

## Scegliere una data {#data}
sintassi: QDateEdit() · setDate(QDate(anno, mese, giorno)) · date() · setDisplayFormat(formato)
cosa: `QDateEdit` è un campo per le date; `date()` restituisce un `QDate`, che con `toPython()` diventa un `datetime.date`.
cerca: date edit calendario QDate QCalendarWidget setCalendarPopup data nascita datetime toPython
livello: medio

Con `setCalendarPopup(True)` il campo apre un calendario a tendina.

```python
import sys
from PySide6.QtCore import QDate
from PySide6.QtWidgets import QApplication, QDateEdit

app = QApplication(sys.argv)
nascita = QDateEdit()
nascita.setDisplayFormat('dd/MM/yyyy')
nascita.setCalendarPopup(True)
nascita.setDate(QDate(1990, 3, 14))
print(nascita.text(), nascita.date().year(), nascita.date().toPython())
```

```uscita
14/03/1990 1990 1990-03-14
```

## Abilitare un pulsante solo quando serve {#abilita}
sintassi: widget.setEnabled(bool) · campo.textChanged
cosa: Un widget disabilitato è grigio e non risponde: collega `setEnabled` a un segnale per bloccare azioni non valide.
cerca: abilitare disabilitare setEnabled isEnabled grigio textChanged validazione pulsante salva
livello: base
vedi: pyside.campo-testo, pyside.segnale-widget

Lo slot può essere una lambda che calcola la condizione.

```python
import sys
from PySide6.QtWidgets import QApplication, QLineEdit, QPushButton

app = QApplication(sys.argv)
campo = QLineEdit()
salva = QPushButton('Salva')
salva.setEnabled(False)
campo.textChanged.connect(lambda testo: salva.setEnabled(bool(testo.strip())))
campo.setText('Anna Bianchi')
print(salva.isEnabled())
campo.clear()
print(salva.isEnabled())
```

```uscita
True
False
```
