---
argomento: lab-elenchi
titolo: Laboratorio · Elenchi e ricerca
intro: Filtra e aggiorna le righe senza perdere il dato originale.
---

## Filtrare un elenco mentre si scrive {#lab-filtro}
sintassi: campo.textChanged.connect(aggiorna)
cosa: Aggiorna l’elenco senza perdere i nomi originali e mostra il numero di righe trovate.
cerca: PySide6 filtro ricerca live lista digitazione QtWidgets
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Scrivi AN, poi zz e cancella tutto. Il filtro confronta versioni normalizzate dei nomi e mantiene la grafia originale.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Filtrare un elenco mentre si scrive")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("")
pannello.addWidget(campo)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, elenco
nomi = ["Anna", "Leo", "Gianni"]
def aggiorna(*_):
    q = campo.text().strip().casefold()
    righe = [n for n in nomi if q in n.casefold()]
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(str(len(righe)))
campo.textChanged.connect(aggiorna)
```

```uscita
2
0
3
```

## Aggiungere un nome senza doppioni {#lab-aggiungi}
sintassi: azione.clicked.connect(aggiorna)
cosa: Aggiungi il nome soltanto se non è vuoto e non compare già nell’elenco.
cerca: PySide6 inserire lista duplicati aggiungere elemento QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Inserisci Ada, ADA e Leo. Il primo inserimento determina la grafia del nome.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Aggiungere un nome senza doppioni")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("Ada")
pannello.addWidget(campo)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, elenco, azione
righe = []
def aggiorna(*_):
    nome = campo.text().strip()
    if nome and nome.casefold() not in {x.casefold() for x in righe}:
        righe.append(nome)
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Ada
Ada
Ada, Leo
```

## Togliere l’ultimo elemento {#lab-rimuovi}
sintassi: azione.clicked.connect(aggiorna)
cosa: Rimuovi l’ultima voce e aggiorna il controllo anche quando l’elenco è già vuoto.
cerca: PySide6 eliminare ultimo elemento rimuovere pop QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui tre volte. Il controllo della lista prima di pop evita IndexError.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Togliere l’ultimo elemento")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, elenco, azione
righe = ["Ada", "Leo"]
def aggiorna(*_):
    if righe:
        righe.pop()
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(str(len(righe)))
azione.clicked.connect(aggiorna)
```

```uscita
1
0
0
```

## Alternare ordine crescente e decrescente {#lab-ordina}
sintassi: azione.clicked.connect(aggiorna)
cosa: Inverti il criterio a ogni clic conservando la sequenza originale.
cerca: PySide6 ordine alfabetico ordinare lista sort reverse QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui due volte. Il flag resta nel modulo e cambia dopo ogni ordinamento.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Alternare ordine crescente e decrescente")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, elenco, azione
nomi = ["Leo", "Ugo", "Ada"]
inverso = False
def aggiorna(*_):
    global inverso
    righe = sorted(nomi, key=str.casefold, reverse=inverso)
    inverso = not inverso
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Ada, Leo, Ugo
Ugo, Leo, Ada
```

## Mostrare due risultati alla volta {#lab-pagine}
sintassi: azione.clicked.connect(aggiorna)
cosa: Estrai una pagina con lo slicing e torna all’inizio dopo l’ultima voce.
cerca: PySide6 paginazione elenco pagina successiva slicing QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Premi tre volte. La seconda pagina ha una sola riga perché i nomi sono tre.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Mostrare due risultati alla volta")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, elenco, azione
nomi = ["Ada", "Leo", "Nora"]
inizio = 0
def aggiorna(*_):
    global inizio
    righe = nomi[inizio:inizio + 2]
    inizio = 0 if inizio + 2 >= len(nomi) else inizio + 2
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Ada, Leo
Nora
Ada, Leo
```

## Ricavare etichette uniche {#lab-unici}
sintassi: azione.clicked.connect(aggiorna)
cosa: Separa le etichette alla virgola ed elimina i doppioni mantenendo l’ordine di inserimento.
cerca: PySide6 togliere doppioni lista virgola ordine QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui e poi inserisci B, , B, D. Gli elementi vuoti vengono scartati prima di costruire il dizionario.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Ricavare etichette uniche")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("A, B, A, C")
pannello.addWidget(campo)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, elenco, azione
def aggiorna(*_):
    valori = [x.strip() for x in campo.text().split(",")]
    righe = list(dict.fromkeys(x for x in valori if x))
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
A, B, C
B, D
```

## Trovare un elemento tramite codice {#lab-cerca-id}
sintassi: azione.clicked.connect(aggiorna)
cosa: Recupera il valore associato a una chiave testuale senza generare KeyError.
cerca: PySide6 dizionario codice chiave ricerca get QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Confronta 07 con 7. Il dizionario considera diverse le due stringhe.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Trovare un elemento tramite codice")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("07")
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
nomi = {"07": "Ada", "09": "Leo"}
def aggiorna(*_):
    codice = campo.text().strip()
    esito.setText(nomi.get(codice, "Non trovato"))
azione.clicked.connect(aggiorna)
```

```uscita
Ada
Non trovato
```

## Contare le righe per categoria {#lab-raggruppa}
sintassi: azione.clicked.connect(aggiorna)
cosa: Conta le ripetizioni delle etichette separate da spazi e mostra il riepilogo ordinato.
cerca: PySide6 gruppi counter contare occorrenze categorie QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui, poi sostituisci tutto con B B B. A ogni richiesta viene costruito un nuovo conteggio.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Contare le righe per categoria")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("B A A")
pannello.addWidget(campo)
elenco = QtWidgets.QListWidget()
pannello.addWidget(elenco)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, campo, elenco, azione
from collections import Counter
def aggiorna(*_):
    frequenze = Counter(campo.text().split())
    righe = [f"{k}: {v}" for k, v in sorted(frequenze.items())]
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
A: 2, B: 1
B: 3
```
