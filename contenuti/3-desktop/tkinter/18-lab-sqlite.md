---
argomento: lab-sqlite
titolo: Laboratorio · Archivi SQLite
intro: Dai parametri SQL alle transazioni e alla persistenza su disco.
---

## Inserire un contatto in SQLite {#lab-sql-inserisci}
sintassi: INSERT INTO contatti(nome) VALUES (?)
cosa: Inserisci un nome con un parametro SQL e leggi la chiave generata. Il vincolo UNIQUE impedisce un secondo inserimento identico.
cerca: Tkinter sqlite insert parametro apostrofo duplicato sql ttk
livello: medio
concetto: gui.modulo
prova: esegui

Prova due volte D’Angelo e poi Leo. L’apostrofo è un dato e non richiede una concatenazione della query.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Inserire un contatto in SQLite")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
nome.insert(0, "D'Angelo")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
    nome_pulito = nome.get().strip()
    try:
        with db:
            cur = db.execute("INSERT INTO contatti(nome) VALUES (?)", (nome_pulito,))
        messaggio = f"ID: {cur.lastrowid}"
    except sqlite3.IntegrityError:
        messaggio = "Nome già presente"
    esito.configure(text=messaggio)
azione.configure(command=aggiorna)
```

```uscita
ID: 1
Nome già presente
ID: 2
```

## Leggere una riga di SQLite per ID {#lab-sql-leggi}
sintassi: SELECT nome FROM contatti WHERE id = ?
cosa: Cerca il contatto in base alla chiave primaria e gestisci il risultato assente.
cerca: Tkinter sqlite select chiave primaria id fetchone ttk
livello: medio
concetto: gui.elenco
prova: esegui

Prova 1 e poi 99. fetchone restituisce None quando la selezione non contiene righe.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Leggere una riga di SQLite per ID")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "1")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
    riga = db.execute("SELECT nome FROM contatti WHERE id = ?", (campo.get(),)).fetchone()
    esito.configure(text=riga[0] if riga else "Non trovato")
azione.configure(command=aggiorna)
```

```uscita
Ada
Non trovato
```

## Modificare un contatto per chiave {#lab-sql-modifica}
sintassi: UPDATE contatti SET nome = ? WHERE id = ?
cosa: Aggiorna il record indicato dal codice. Controlla quante righe corrispondono alla condizione.
cerca: Tkinter sqlite update aggiornare modificare rowcount ttk
livello: medio
concetto: gui.modulo
prova: esegui

Prova prima il codice 2 con Nora e poi il codice 9. Infine riprova il codice 2 con Ada, già presente nel database in memoria.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Modificare un contatto per chiave")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Codice").pack(anchor="w")
codice = ttk.Entry(pannello)
codice.pack(fill="x", pady=4)
codice.insert(0, "2")
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
nome.insert(0, "Nora")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
                         (nome.get().strip(), codice.get()))
        testo = f"Righe aggiornate: {cur.rowcount}"
    except sqlite3.IntegrityError:
        testo = "Nome già presente"
    esito.configure(text=testo)
azione.configure(command=aggiorna)
```

```uscita
Righe aggiornate: 1
Righe aggiornate: 0
Nome già presente
```

## Eliminare una riga solo dopo conferma {#lab-sql-elimina}
sintassi: DELETE FROM contatti WHERE id = ?
cosa: Richiedi una spunta prima di rimuovere un singolo record dalla tabella temporanea.
cerca: Tkinter sqlite delete rimozione conferma record chiave ttk
livello: medio
concetto: gui.conferma
prova: esegui

Premi Esegui senza spunta, attivala e premi altre due volte. La seconda cancellazione dello stesso ID non trova righe.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Eliminare una riga solo dopo conferma")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Codice").pack(anchor="w")
codice = ttk.Entry(pannello)
codice.pack(fill="x", pady=4)
codice.insert(0, "1")
scelto = tk.BooleanVar(value=False)
spunta = ttk.Checkbutton(pannello, text="Confermo la rimozione", variable=scelto)
spunta.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
from vista import esito, codice, scelto, azione
from archivio import db, sqlite3
def aggiorna(*_):
    messaggio = "Conferma richiesta"
    if scelto.get():
        with db:
            cur = db.execute("DELETE FROM contatti WHERE id = ?", (codice.get(),))
        messaggio = f"Eliminate: {cur.rowcount}"
    esito.configure(text=messaggio)
azione.configure(command=aggiorna)
```

```uscita
Conferma richiesta
Eliminate: 1
Eliminate: 0
```

## Caricare una lista ordinata da SQLite {#lab-sql-elenco}
sintassi: SELECT nome FROM contatti ORDER BY nome DESC
cosa: Leggi i nomi dal database in ordine decrescente e aggiorna le righe della lista.
cerca: Tkinter sqlite select order by lista ordinata ttk
livello: medio
concetto: gui.elenco
prova: esegui

Il comando Esegui può essere ripetuto senza duplicare righe. L’ordinamento è definito nella query.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Caricare una lista ordinata da SQLite")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=", ".join(righe))
azione.configure(command=aggiorna)
```

```uscita
Leo, Ada
```

## Cercare testo letterale in SQLite {#lab-sql-ricerca}
sintassi: instr(lower(nome), lower(?))
cosa: Cerca una sottostringa nel database senza interpretare il carattere % come jolly di LIKE.
cerca: Tkinter sqlite filtro ricerca instr percentuale like ttk
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Prova a, %, poi il campo vuoto. La funzione lower standard di SQLite copre le lettere ASCII, non tutte le varianti Unicode.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Cercare testo letterale in SQLite")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "a")
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
    righe = [r[0] for r in db.execute(sql, (campo.get(),))]
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=str(len(righe)))
azione.configure(command=aggiorna)
```

```uscita
1
0
2
```

## Annullare due inserimenti in caso di errore {#lab-sql-rollback}
sintassi: with db: …
cosa: Tratta due inserimenti come un’unica transazione e verifica il numero di record dopo un conflitto.
cerca: Tkinter sqlite rollback transazione commit vincolo unique ttk
livello: medio
concetto: gui.modulo
prova: esegui

Ada è già presente, quindi fallisce anche l’aggiunta di Nora nella stessa transazione. Ripeti con Ivo per salvare entrambe le righe.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Annullare due inserimenti in caso di errore")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
nome.insert(0, "Ada")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
            db.execute("INSERT INTO contatti(nome) VALUES (?)", (nome.get(),))
    except sqlite3.IntegrityError:
        pass  # Il blocco with ha già annullato entrambi gli inserimenti.
    n = db.execute("SELECT count(*) FROM contatti").fetchone()[0]
    esito.configure(text=f"Contatti: {n}")
azione.configure(command=aggiorna)
```

```uscita
Contatti: 2
Contatti: 4
```

## Salvare e rileggere una nota su disco {#lab-sql-riapri}
sintassi: closing(sqlite3.connect(file))
cosa: Scrivi in note-demo.sqlite, chiudi la connessione e leggi l’ultima nota con una seconda connessione.
cerca: Tkinter sqlite file persistenza riapertura note disco ttk
livello: medio
concetto: gui.impostazioni
prova: esegui

Usa Prima nota e Seconda nota. Il file resta accanto a logica.py nella cartella estratta, mentre il collaudo scrive in un percorso temporaneo.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Salvare e rileggere una nota su disco")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "Prima nota")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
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
            db.execute("INSERT INTO note VALUES (?)", (campo.get(),))
    with closing(sqlite3.connect(file)) as lettura:
        riga = lettura.execute("SELECT testo FROM note ORDER BY rowid DESC LIMIT 1").fetchone()
    esito.configure(text=riga[0])
azione.configure(command=aggiorna)
```

```uscita
Prima nota
Seconda nota
```
