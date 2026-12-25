---
argomento: lab-validazione
titolo: Laboratorio · Validazione dei dati
intro: Verifica numeri, date e campi vuoti prima di procedere.
---

## Accettare solo quantità positive {#lab-intero}
sintassi: azione.clicked.connect(aggiorna)
cosa: Distingui un intero valido, un valore fuori intervallo e un testo non convertibile.
cerca: PySide6 quantità positiva intero conversione errore QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 12, 0 e xyz. Cattura solo ValueError per non nascondere altri errori.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Accettare solo quantità positive")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("12")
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
    try:
        n = int(campo.text())
        testo = str(n) if n > 0 else "Non positiva"
    except ValueError:
        testo = "Non numerica"
    esito.setText(testo)
azione.clicked.connect(aggiorna)
```

```uscita
12
Non positiva
Non numerica
```

## Leggere un prezzo con la virgola {#lab-decimale}
sintassi: azione.clicked.connect(aggiorna)
cosa: Accetta prezzi positivi o nulli senza separatore delle migliaia e con al massimo due decimali.
cerca: PySide6 importi euro decimale prezzo formato italiano QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 12,50, poi 12.50 e infine 7. Decimal conserva i valori decimali senza passare per float.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Leggere un prezzo con la virgola")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("12,50")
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
import re
from decimal import Decimal
def aggiorna(*_):
    s = campo.text().strip()
    if re.fullmatch(r"[0-9]+(?:,[0-9]{1,2})?", s):
        n = Decimal(s.replace(",", "."))
        testo = f"{n:.2f}".replace(".", ",")
    else:
        testo = "Formato errato"
    esito.setText(testo)
azione.clicked.connect(aggiorna)
```

```uscita
12,50
Formato errato
7,00
```

## Controllare una data italiana {#lab-data}
sintassi: azione.clicked.connect(aggiorna)
cosa: Controlla se il giorno inserito esiste nel calendario e trasformalo in una data ISO.
cerca: PySide6 data calendario validare anno bisestile giorno QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova il 29 febbraio del 2024 e quello del 2025. La conversione controlla anche gli anni bisestili.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Controllare una data italiana")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("29/02/2024")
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
from datetime import datetime
def aggiorna(*_):
    s = campo.text().strip()
    try:
        giorno = datetime.strptime(s, "%d/%m/%Y")
        testo = giorno.date().isoformat()
    except ValueError:
        testo = "Data non valida"
    esito.setText(testo)
azione.clicked.connect(aggiorna)
```

```uscita
2024-02-29
Data non valida
```

## Trasformare un orario in minuti {#lab-ora}
sintassi: azione.clicked.connect(aggiorna)
cosa: Calcola il numero di minuti trascorsi dalla mezzanotte.
cerca: PySide6 ore minuti orario validazione tempo QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 09:30 e poi 24:00. In questo formato la nuova giornata inizia alle 00:00.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Trasformare un orario in minuti")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("09:30")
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
from datetime import datetime
def aggiorna(*_):
    try:
        ora = datetime.strptime(campo.text().strip(), "%H:%M")
        testo = str(ora.hour * 60 + ora.minute)
    except ValueError:
        testo = "Ora non valida"
    esito.setText(testo)
azione.clicked.connect(aggiorna)
```

```uscita
570
Ora non valida
```

## Conservare gli zeri iniziali {#lab-codice}
sintassi: azione.clicked.connect(aggiorna)
cosa: Convalida un identificatore testuale di quattro cifre ASCII senza convertirlo in un numero.
cerca: PySide6 codice numerico cifre zeri iniziali QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Inserisci 0042, 42 e 00A2. La conversione in int farebbe perdere gli zeri iniziali.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Conservare gli zeri iniziali")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("0042")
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
    codice = campo.text().strip()
    valido = len(codice) == 4 and codice.isascii() and codice.isdigit()
    esito.setText(codice if valido else "Servono quattro cifre")
azione.clicked.connect(aggiorna)
```

```uscita
0042
Servono quattro cifre
Servono quattro cifre
```

## Limitare un numero tra minimo e massimo {#lab-intervallo}
sintassi: azione.clicked.connect(aggiorna)
cosa: Riporta un intero nell’intervallo da 1 a 10 e mostra il valore adottato.
cerca: PySide6 range limite massimo minimo numero QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova -2, 4 e 15. Il campo mantiene il dato originale per rendere evidente la correzione.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Limitare un numero tra minimo e massimo")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("-2")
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
    try:
        valore = min(10, max(1, int(campo.text())))
        testo = str(valore)
    except ValueError:
        testo = "Numero richiesto"
    esito.setText(testo)
azione.clicked.connect(aggiorna)
```

```uscita
1
4
10
```

## Segnalare quali campi mancano {#lab-obbligatori}
sintassi: azione.clicked.connect(aggiorna)
cosa: Raccogli in un solo messaggio tutti i dati obbligatori ancora da compilare.
cerca: PySide6 campi obbligatori errori form modulo QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Premi Esegui prima senza dati, poi con Leo e infine aggiungi Pisa. Ogni pressione ricostruisce l’elenco.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Segnalare quali campi mancano")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Nome"))
nome = QtWidgets.QLineEdit("")
pannello.addWidget(nome)
pannello.addWidget(QtWidgets.QLabel("Citta"))
citta = QtWidgets.QLineEdit("")
pannello.addWidget(citta)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python
from vista import esito, nome, citta, azione
def aggiorna(*_):
    valori = {"nome": nome.text(), "città": citta.text()}
    mancanti = [k for k, v in valori.items() if not v.strip()]
    esito.setText(", ".join(mancanti) if mancanti else "Completo")
azione.clicked.connect(aggiorna)
```

```uscita
nome, città
città
Completo
```

## Controllare la lunghezza minima {#lab-soglia}
sintassi: azione.clicked.connect(aggiorna)
cosa: Indica quanti caratteri servono ancora per raggiungere il minimo richiesto.
cerca: PySide6 minimo lunghezza caratteri validare QtWidgets
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova ab, Ada e infine svuota la casella. Gli spazi alle estremità non contribuiscono alla lunghezza.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Controllare la lunghezza minima")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("ab")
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
    mancanti = max(0, 3 - len(campo.text().strip()))
    esito.setText(f"Mancano: {mancanti}" if mancanti else "Valido")
azione.clicked.connect(aggiorna)
```

```uscita
Mancano: 1
Valido
Mancano: 3
```
