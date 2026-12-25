---
argomento: lab-eventi
titolo: Laboratorio · Eventi e stato
intro: Osserva il comportamento del programma dopo più cambiamenti.
---

## Contare i clic sul pulsante {#lab-contatore}
sintassi: azione.clicked.connect(aggiorna)
cosa: Mantieni il contatore tra un clic e il successivo.
cerca: PySide6 click clic incremento pulsante evento QtWidgets
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte Esegui. Se il valore fosse inizializzato nel gestore tornerebbe sempre a uno.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Contare i clic sul pulsante")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, azione
totale = 0
def aggiorna(*_):
    global totale
    totale += 1
    esito.setText(f"Totale: {totale}")
azione.clicked.connect(aggiorna)
```

```uscita
Totale: 1
Totale: 2
```

## Alternare due stati {#lab-alterna}
sintassi: azione.clicked.connect(aggiorna)
cosa: Usa un valore booleano per alternare due stati al clic senza leggere il testo dell’etichetta.
cerca: PySide6 stato booleano attiva disattiva pausa QtWidgets
livello: medio
concetto: gui.clic
prova: esegui

Premi Esegui due volte. Il testo visualizzato è una conseguenza dello stato e può essere tradotto indipendentemente.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Alternare due stati")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, azione
attivo = False
def aggiorna(*_):
    global attivo
    attivo = not attivo
    esito.setText("Attivo" if attivo else "In pausa")
azione.clicked.connect(aggiorna)
```

```uscita
Attivo
In pausa
```

## Mostrare il valore precedente {#lab-annulla}
sintassi: azione.clicked.connect(aggiorna)
cosa: Conserva una copia del testo precedente e mostrala al clic senza alterare ciò che si sta scrivendo.
cerca: PySide6 stato cronologia valore precedente annulla QtWidgets
livello: medio
concetto: gui.campo-testo
prova: esegui

Premi Esegui con Ada, poi con Nora e infine Ugo. La memoria contiene una sola versione precedente.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Mostrare il valore precedente")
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
precedente = "Nessun valore"
def aggiorna(*_):
    global precedente
    attuale = campo.text()
    risultato = precedente
    precedente = attuale
    esito.setText(risultato)
azione.clicked.connect(aggiorna)
```

```uscita
Nessun valore
Ada
Nora
```

## Comporre il riepilogo di un modulo {#lab-riepilogo}
sintassi: azione.clicked.connect(aggiorna)
cosa: Combina una casella di testo, un menu e una spunta in un’unica anteprima.
cerca: PySide6 form riepilogo checkbox scelta esportazione QtWidgets
livello: medio
concetto: gui.modulo
prova: esegui

Mantieni il nome iniziale, scegli CSV e attiva la casella. L’esempio mostra soltanto il riepilogo e non genera file.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Comporre il riepilogo di un modulo")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Nome"))
nome = QtWidgets.QLineEdit("Anna")
pannello.addWidget(nome)
scelta = QtWidgets.QComboBox()
pannello.addWidget(scelta)
scelta.addItems(["PDF","CSV"])
spunta = QtWidgets.QCheckBox("Includi intestazione")
pannello.addWidget(spunta)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, nome, scelta, spunta, azione
def aggiorna(*_):
    extra = "con titolo" if spunta.isChecked() else "senza titolo"
    esito.setText(f"{nome.text().strip()} · {scelta.currentText()} · {extra}")
azione.clicked.connect(aggiorna)
```

```uscita
Anna · PDF · senza titolo
Anna · CSV · con titolo
```

## Ripetere un testo un numero di volte {#lab-ripeti}
sintassi: azione.clicked.connect(aggiorna)
cosa: Usa una scelta limitata per stabilire il numero di ripetizioni del testo.
cerca: PySide6 ripetizioni menu testo opzione QtWidgets
livello: medio
concetto: gui.menu-tendina
prova: esegui

Scegli 2, poi 3 e premi Esegui dopo ogni scelta. Le alternative del menu sono stringhe numeriche predefinite.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Ripetere un testo un numero di volte")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("Ciao")
pannello.addWidget(campo)
scelta = QtWidgets.QComboBox()
pannello.addWidget(scelta)
scelta.addItems(["1","2","3"])
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, scelta, azione
def aggiorna(*_):
    volte = int(scelta.currentText())
    esito.setText(" · ".join([campo.text()] * volte))
azione.clicked.connect(aggiorna)
```

```uscita
Ciao · Ciao
Ciao · Ciao · Ciao
```

## Calcolare lo sconto da un cursore {#lab-percentuale}
sintassi: azione.clicked.connect(aggiorna)
cosa: Applica una percentuale scelta con il cursore a un prezzo dimostrativo di 80.
cerca: PySide6 sconto percentuale scala cursore slider QtWidgets
livello: medio
concetto: gui.cursore
prova: esegui

Imposta 25 e poi 50. Per il calcolo contabile usa Decimal e definisci la regola di arrotondamento.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Calcolare lo sconto da un cursore")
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
    sconto = scala.value()
    netto = 80 * (100 - sconto) / 100
    esito.setText(f"{netto:.2f}".replace(".", ","))
azione.clicked.connect(aggiorna)
```

```uscita
60,00
40,00
```

## Mostrare il numero di parole in tempo reale {#lab-parole}
sintassi: campo.textChanged.connect(aggiorna)
cosa: Aggiorna il numero di parole quando varia il contenuto del campo.
cerca: PySide6 contare parole modifica evento digitazione QtWidgets
livello: medio
concetto: gui.campo-testo
prova: esegui

Scrivi Una prova separando le parole con più spazi, poi cancella. split senza argomenti non crea parole vuote.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Mostrare il numero di parole in tempo reale")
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
    esito.setText(str(len(campo.text().split())))
campo.textChanged.connect(aggiorna)
```

```uscita
2
0
```

## Mostrare un’etichetta in base alla scelta {#lab-identita}
sintassi: azione.clicked.connect(aggiorna)
cosa: Cambia il saluto in base alla lingua scelta nel menu mantenendo invariato il nome.
cerca: PySide6 lingua etichetta saluto scelta menu QtWidgets
livello: medio
concetto: gui.menu-tendina
prova: esegui

Premi Esegui in italiano e poi in inglese. Aggiungi un dizionario di traduzioni quando servono più lingue.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Mostrare un’etichetta in base alla scelta")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
scelta = QtWidgets.QComboBox()
pannello.addWidget(scelta)
scelta.addItems(["Italiano","English"])
pannello.addWidget(QtWidgets.QLabel("Nome"))
nome = QtWidgets.QLineEdit("Ada")
pannello.addWidget(nome)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, scelta, nome, azione
def aggiorna(*_):
    saluto = "Ciao" if scelta.currentText() == "Italiano" else "Hello"
    esito.setText(f"{saluto}, {nome.text().strip()}!")
azione.clicked.connect(aggiorna)
```

```uscita
Ciao, Ada!
Hello, Ada!
```
