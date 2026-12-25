---
argomento: lab-sqlite
titolo: Laboratorio · Archivi SQLite
intro: Dai parametri SQL alle transazioni e alla persistenza su disco.
---

## Inserire un contatto in SQLite {#lab-sql-inserisci}
sintassi: INSERT INTO contatti(nome) VALUES (?)
cosa: Inserisci un nome con un parametro SQL e leggi la chiave generata. Il vincolo UNIQUE impedisce un secondo inserimento identico.
cerca: PySide6 sqlite insert parametro apostrofo duplicato sql QtWidgets
livello: medio
concetto: gui.modulo
prova: esegui

Prova due volte D’Angelo e poi Leo. L’apostrofo è un dato e non richiede una concatenazione della query.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Inserire un contatto in SQLite")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Nome"))
nome = QtWidgets.QLineEdit("D'Angelo")
pannello.addWidget(nome)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
```

```python
from vista import esito, nome, azione
from archivio import db, sqlite3
def aggiorna(*_):
    nome_pulito = nome.text().strip()
    try:
        with db:
            cur = db.execute("INSERT INTO contatti(nome) VALUES (?)", (nome_pulito,))
        messaggio = f"ID: {cur.lastrowid}"
    except sqlite3.IntegrityError:
        messaggio = "Nome già presente"
    esito.setText(messaggio)
azione.clicked.connect(aggiorna)
```

```uscita
ID: 1
Nome già presente
ID: 2
```

## Leggere una riga di SQLite per ID {#lab-sql-leggi}
sintassi: SELECT nome FROM contatti WHERE id = ?
cosa: Cerca il contatto in base alla chiave primaria e gestisci il risultato assente.
cerca: PySide6 sqlite select chiave primaria id fetchone QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Prova 1 e poi 99. fetchone restituisce None quando la selezione non contiene righe.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Leggere una riga di SQLite per ID")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("1")
pannello.addWidget(campo)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, campo, azione
from archivio import db, sqlite3
def aggiorna(*_):
    riga = db.execute("SELECT nome FROM contatti WHERE id = ?", (campo.text(),)).fetchone()
    esito.setText(riga[0] if riga else "Non trovato")
azione.clicked.connect(aggiorna)
```

```uscita
Ada
Non trovato
```

## Modificare un contatto per chiave {#lab-sql-modifica}
sintassi: UPDATE contatti SET nome = ? WHERE id = ?
cosa: Aggiorna il record indicato dal codice. Controlla quante righe corrispondono alla condizione.
cerca: PySide6 sqlite update aggiornare modificare rowcount QtWidgets
livello: medio
concetto: gui.modulo
prova: esegui

Prova prima il codice 2 con Nora e poi il codice 9. Infine riprova il codice 2 con Ada, già presente nel database in memoria.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Modificare un contatto per chiave")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Codice"))
codice = QtWidgets.QLineEdit("2")
pannello.addWidget(codice)
pannello.addWidget(QtWidgets.QLabel("Nome"))
nome = QtWidgets.QLineEdit("Nora")
pannello.addWidget(nome)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, codice, nome, azione
from archivio import db, sqlite3
def aggiorna(*_):
    try:
        with db:
            cur = db.execute("UPDATE contatti SET nome = ? WHERE id = ?",
                         (nome.text().strip(), codice.text()))
        testo = f"Righe aggiornate: {cur.rowcount}"
    except sqlite3.IntegrityError:
        testo = "Nome già presente"
    esito.setText(testo)
azione.clicked.connect(aggiorna)
```

```uscita
Righe aggiornate: 1
Righe aggiornate: 0
Nome già presente
```

## Eliminare una riga solo dopo conferma {#lab-sql-elimina}
sintassi: DELETE FROM contatti WHERE id = ?
cosa: Richiedi una spunta prima di rimuovere un singolo record dalla tabella temporanea.
cerca: PySide6 sqlite delete rimozione conferma record chiave QtWidgets
livello: medio
concetto: gui.conferma
prova: esegui

Premi Esegui senza spunta, attivala e premi altre due volte. La seconda cancellazione dello stesso ID non trova righe.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Eliminare una riga solo dopo conferma")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Codice"))
codice = QtWidgets.QLineEdit("1")
pannello.addWidget(codice)
spunta = QtWidgets.QCheckBox("Confermo la rimozione")
pannello.addWidget(spunta)
azione = QtWidgets.QPushButton("Esegui")
pannello.addWidget(azione)
esito = QtWidgets.QLabel()
pannello.addWidget(esito)
esito.setWordWrap(True)
pannello.addStretch()
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, codice, spunta, azione
from archivio import db, sqlite3
def aggiorna(*_):
    messaggio = "Conferma richiesta"
    if spunta.isChecked():
        with db:
            cur = db.execute("DELETE FROM contatti WHERE id = ?", (codice.text(),))
        messaggio = f"Eliminate: {cur.rowcount}"
    esito.setText(messaggio)
azione.clicked.connect(aggiorna)
```

```uscita
Conferma richiesta
Eliminate: 1
Eliminate: 0
```

## Caricare una lista ordinata da SQLite {#lab-sql-elenco}
sintassi: SELECT nome FROM contatti ORDER BY nome DESC
cosa: Leggi i nomi dal database in ordine decrescente e aggiorna le righe della lista.
cerca: PySide6 sqlite select order by lista ordinata QtWidgets
livello: medio
concetto: gui.elenco
prova: esegui

Il comando Esegui può essere ripetuto senza duplicare righe. L’ordinamento è definito nella query.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Caricare una lista ordinata da SQLite")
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

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, elenco, azione
from archivio import db, sqlite3
def aggiorna(*_):
    query = "SELECT nome FROM contatti ORDER BY nome DESC, id"
    righe = [r[0] for r in db.execute(query)]
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Leo, Ada
```

## Cercare testo letterale in SQLite {#lab-sql-ricerca}
sintassi: instr(lower(nome), lower(?))
cosa: Cerca una sottostringa nel database senza interpretare il carattere % come jolly di LIKE.
cerca: PySide6 sqlite filtro ricerca instr percentuale like QtWidgets
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Prova a, %, poi il campo vuoto. La funzione lower standard di SQLite copre le lettere ASCII, non tutte le varianti Unicode.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Cercare testo letterale in SQLite")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("a")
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

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, campo, elenco, azione
from archivio import db, sqlite3
def aggiorna(*_):
    sql = "SELECT nome FROM contatti WHERE instr(lower(nome), lower(?)) > 0 ORDER BY id"
    righe = [r[0] for r in db.execute(sql, (campo.text(),))]
    elenco.clear()
    elenco.addItems(righe)
    esito.setText(str(len(righe)))
azione.clicked.connect(aggiorna)
```

```uscita
1
0
2
```

## Annullare due inserimenti in caso di errore {#lab-sql-rollback}
sintassi: with db: …
cosa: Tratta due inserimenti come un’unica transazione e verifica il numero di record dopo un conflitto.
cerca: PySide6 sqlite rollback transazione commit vincolo unique QtWidgets
livello: medio
concetto: gui.modulo
prova: esegui

Ada è già presente, quindi fallisce anche l’aggiunta di Nora nella stessa transazione. Ripeti con Ivo per salvare entrambe le righe.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Annullare due inserimenti in caso di errore")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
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

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, nome, azione
from archivio import db, sqlite3
def aggiorna(*_):
    try:
        with db:
            db.execute("INSERT INTO contatti(nome) VALUES (?)", ("Nora",))
            db.execute("INSERT INTO contatti(nome) VALUES (?)", (nome.text(),))
    except sqlite3.IntegrityError:
        pass  # Il blocco with ha già annullato entrambi gli inserimenti.
    n = db.execute("SELECT count(*) FROM contatti").fetchone()[0]
    esito.setText(f"Contatti: {n}")
azione.clicked.connect(aggiorna)
```

```uscita
Contatti: 2
Contatti: 4
```

## Salvare e rileggere una nota su disco {#lab-sql-riapri}
sintassi: closing(sqlite3.connect(file))
cosa: Scrivi in note-demo.sqlite, chiudi la connessione e leggi l’ultima nota con una seconda connessione.
cerca: PySide6 sqlite file persistenza riapertura note disco QtWidgets
livello: medio
concetto: gui.impostazioni
prova: esegui

Usa Prima nota e Seconda nota. Il file resta accanto a logica.py nella cartella estratta, mentre il collaudo scrive in un percorso temporaneo.

```python prepara
from PySide6 import QtCore, QtWidgets

app = QtWidgets.QApplication.instance() or QtWidgets.QApplication([])
finestra = QtWidgets.QWidget()
finestra.setWindowTitle("Salvare e rileggere una nota su disco")
finestra.resize(420, 360)
pannello = QtWidgets.QVBoxLayout(finestra)
pannello.addWidget(QtWidgets.QLabel("Campo"))
campo = QtWidgets.QLineEdit("Prima nota")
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
import os, sqlite3
from pathlib import Path
from contextlib import closing
file = Path(os.getenv("ATLANTE_ARCHIVIO", Path(__file__).parent)) / "note-demo.sqlite"
def aggiorna(*_):
    with closing(sqlite3.connect(file)) as db:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS note(testo TEXT)")
            db.execute("INSERT INTO note VALUES (?)", (campo.text(),))
    with closing(sqlite3.connect(file)) as lettura:
        riga = lettura.execute("SELECT testo FROM note ORDER BY rowid DESC LIMIT 1").fetchone()
    esito.setText(riga[0])
azione.clicked.connect(aggiorna)
```

```uscita
Prima nota
Seconda nota
```
