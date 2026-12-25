---
argomento: lab-campi
titolo: Laboratorio · Campi e controlli
intro: Leggi i valori dai controlli e modifica il testo in base alle scelte.
---

## Salutare con nome e cognome {#lab-saluto}
sintassi: azione.clicked.connect(aggiorna)
cosa: Leggi due campi al clic, elimina gli spazi esterni e mostra il saluto solo con dati completi.
cerca: PySide6 saluto nome cognome input trim QtWidgets
livello: base
concetto: gui.modulo
prova: esegui

Premi Esegui e poi ripeti cancellando il cognome. Un campo di soli spazi va considerato vuoto.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Salutare con nome e cognome")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Nome"))
nome = QtWidgets.QLineEdit(" Ada ")
pannello.addWidget(nome)
pannello.addWidget(QtWidgets.QLabel("Cognome"))
cognome = QtWidgets.QLineEdit("Rossi")
pannello.addWidget(cognome)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, nome, cognome, azione
def aggiorna(*_):
    n = nome.text().strip()
    c = cognome.text().strip()
    esito.setText(f"Ciao {n} {c}" if n and c else "Completa i campi")
azione.clicked.connect(aggiorna)
```

```uscita
Ciao Ada Rossi
Completa i campi
```

## Eliminare gli spazi superflui {#lab-testo}
sintassi: azione.clicked.connect(aggiorna)
cosa: Ricostruisci il nome separando le parole con un solo spazio.
cerca: PySide6 spazi multipli nome trim split QtWidgets
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Esegui. Confronta il risultato con strip(), che lascia invariati gli spazi interni.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Eliminare gli spazi superflui")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit(" Ada   Maria ")
pannello.addWidget(campo)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    esito.setText(" ".join(campo.text().split()))
azione.clicked.connect(aggiorna)
```

```uscita
Ada Maria
```

## Contare i caratteri mentre si scrive {#lab-lunghezza}
sintassi: campo.textChanged.connect(aggiorna)
cosa: Aggiorna il contatore a ogni modifica del testo senza usare un pulsante.
cerca: PySide6 digitazione textChanged trace_add lunghezza caratteri QtWidgets
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi Ada e poi cancella tutto. Il conteggio considera i punti di codice Unicode e può differire dal numero di simboli visibili.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Contare i caratteri mentre si scrive")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("")
pannello.addWidget(campo)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo
def aggiorna(*_):
    esito.setText(str(len(campo.text())))
campo.textChanged.connect(aggiorna)
```

```uscita
3
0
```

## Contare le righe non vuote {#lab-multiriga}
sintassi: azione.clicked.connect(aggiorna)
cosa: Elimina dal conteggio le righe vuote o contenenti solo spazi.
cerca: PySide6 text editor multiriga righe QtWidgets
livello: base
concetto: gui.area-testo
prova: esegui

Premi Esegui, poi sostituisci tutto con spazi e ripeti. Con Tkinter end-1c esclude il ritorno a capo finale aggiunto dal widget.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Contare le righe non vuote")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
note = QtWidgets.QPlainTextEdit()
pannello.addWidget(note)
note.setPlainText("Prima\n\nSeconda")
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, note, azione
def aggiorna(*_):
    righe = note.toPlainText().splitlines()
    esito.setText(str(sum(bool(r.strip()) for r in righe)))
azione.clicked.connect(aggiorna)
```

```uscita
2
0
```

## Svuotare il campo e verificare il valore {#lab-svuota}
sintassi: azione.clicked.connect(aggiorna)
cosa: Elimina il contenuto del controllo e leggi la nuova lunghezza.
cerca: PySide6 svuotare cancellare clear entry testo QtWidgets
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Esegui. La casella resta disponibile per il prossimo inserimento.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Svuotare il campo e verificare il valore")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("Ada")
pannello.addWidget(campo)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    campo.clear()
    esito.setText(str(len(campo.text())))
azione.clicked.connect(aggiorna)
```

```uscita
0
```

## Verificare la conferma {#lab-spunta}
sintassi: azione.clicked.connect(aggiorna)
cosa: Controlla se è stata selezionata la casella prima di procedere.
cerca: PySide6 checkbox checkbutton booleano conferma QtWidgets
livello: base
concetto: gui.casella-spunta
prova: esegui

Premi Esegui, attiva la casella e ripeti. La spunta ha uno stato booleano separato dal testo del controllo.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Verificare la conferma")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
spunta = QtWidgets.QCheckBox("Ho letto il riepilogo")
pannello.addWidget(spunta)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, spunta, azione
def aggiorna(*_):
    esito.setText("Confermato" if spunta.isChecked() else "Conferma richiesta")
azione.clicked.connect(aggiorna)
```

```uscita
Conferma richiesta
Confermato
```

## Leggere la scelta di un menu {#lab-menu}
sintassi: azione.clicked.connect(aggiorna)
cosa: Mostra il testo corrispondente all’opzione selezionata.
cerca: PySide6 combobox qcombobox menu tendina scelta QtWidgets
livello: base
concetto: gui.menu-tendina
prova: esegui

Prova il primo e il secondo formato. L’indice parte da zero, mentre la stringa restituita è quella visibile.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Leggere la scelta di un menu")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
scelta = QtWidgets.QComboBox()
pannello.addWidget(scelta)
scelta.addItems(["PDF","CSV","JSON"])
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, scelta, azione
def aggiorna(*_):
    esito.setText("Formato: " + scelta.currentText())
azione.clicked.connect(aggiorna)
```

```uscita
Formato: PDF
Formato: CSV
```

## Mostrare il valore di un cursore {#lab-scala}
sintassi: azione.clicked.connect(aggiorna)
cosa: Leggi una posizione compresa tra zero e cento e aggiungi il simbolo di percentuale.
cerca: PySide6 slider scala scale percentuale QtWidgets
livello: base
concetto: gui.cursore
prova: esegui

Sposta il cursore prima a 25 e poi a 100. Per una verifica esatta il laboratorio imposta i valori dal codice.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Mostrare il valore di un cursore")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
scala = QtWidgets.QSlider(QtCore.Qt.Orientation.Horizontal)
pannello.addWidget(scala)
scala.setRange(0, 100)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, scala, azione
def aggiorna(*_):
    valore = scala.value()
    esito.setText(f"{valore}%")
azione.clicked.connect(aggiorna)
```

```uscita
25%
100%
```
