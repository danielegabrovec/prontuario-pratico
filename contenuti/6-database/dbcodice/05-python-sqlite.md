---
argomento: python-sqlite
titolo: Python con SQLite (sqlite3)
intro: Le dieci operazioni di base con il modulo sqlite3 della libreria standard: niente da installare, segnaposto ?.
---

## Aprire il database {#py-sqlite-apri}
sintassi: sqlite3.connect(percorso | ':memory:')
cosa: `connect` apre il file del database, o lo crea se non esiste; con `':memory:'` il database vive solo finché il programma gira.
cerca: sqlite3 connect connessione file memory aprire database python
concetto: dbcodice.connetti
livello: base
vedi: py.sqlite3-connetti, dbcodice.node-sqlite-apri, dbcodice.cs-ado-apri

La connessione non apre una transazione da sola: la apre alla prima scrittura e la chiude con `commit()`.

```python
import sqlite3

conn = sqlite3.connect(':memory:')
print('aperto, SQLite', sqlite3.sqlite_version_info[0])
conn.close()
```

```uscita
aperto, SQLite 3
```

## Creare la tabella {#py-sqlite-crea-tabella}
sintassi: conn.execute('CREATE TABLE …') · conn.executescript(sql)
cosa: `execute` lancia un solo comando; `executescript` più comandi separati da `;`. Con `IF NOT EXISTS` si può rieseguire a ogni avvio.
cerca: create table executescript schema if not exists ddl inizializzare struttura
concetto: dbcodice.crea-tabella
livello: base
vedi: py.sqlite3-script, dbcodice.node-sqlite-crea-tabella

```python
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute("""
    CREATE TABLE IF NOT EXISTS contatti (
        id INTEGER PRIMARY KEY,
        nome TEXT NOT NULL,
        telefono TEXT
    )
""")
print(conn.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
```

```uscita
0
```

## Inserire una riga con parametri {#py-sqlite-inserisci}
sintassi: cur.execute('INSERT … VALUES (?, ?)', (valore1, valore2)) · cur.lastrowid
cosa: I valori passano in una tupla, al posto dei `?`. `lastrowid` è l’id della riga appena inserita.
cerca: insert execute lastrowid parametri tupla scrivere riga nuova commit
concetto: dbcodice.inserisci
livello: base
vedi: py.sqlite3-inserisci, dbcodice.node-sqlite-inserisci

Con un solo valore la tupla ha la virgola finale: `(nome,)`. Senza `commit()` (o `with conn`) la riga non resta nel file.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT)')
```

```python
cur = conn.execute(
    'INSERT INTO contatti (nome, telefono) VALUES (?, ?)',
    ('Anna', '333 000 0101'),
)
conn.commit()
print('id nuovo:', cur.lastrowid)
```

```uscita
id nuovo: 1
```

## Leggere tutte le righe {#py-sqlite-tutte}
sintassi: conn.execute(sql).fetchall()
cosa: `fetchall` restituisce una lista con una riga per elemento; ogni riga è una tupla. Con `row_factory = sqlite3.Row` si legge anche per nome di colonna.
cerca: fetchall select leggere elenco righe lista tuple row_factory Row query
concetto: dbcodice.interroga
livello: base
vedi: py.sqlite3-fetchall, dbcodice.node-sqlite-tutte

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
    INSERT INTO contatti (nome, telefono, citta) VALUES
        ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
""")
```

```python
conn.row_factory = sqlite3.Row
righe = conn.execute('SELECT nome, citta FROM contatti ORDER BY nome').fetchall()
for riga in righe:
    print(riga['nome'], riga['citta'])
```

```uscita
Anna Roma
Giulia Torino
Marco Milano
```

## Leggere una riga per id {#py-sqlite-per-id}
sintassi: conn.execute('… WHERE id = ?', (id,)).fetchone()
cosa: `fetchone` restituisce la prima riga, oppure `None` se non c’è. Il valore va nel `?`: non incollarlo mai nel testo SQL con un f-string.
cerca: fetchone where id riga singola None non trovata parametro segnaposto
concetto: dbcodice.parametri
livello: base
vedi: py.sqlite3-fetchone, dbcodice.sicurezza-injection

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
    INSERT INTO contatti (nome, telefono, citta) VALUES
        ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
""")
```

```python
cerca = 'SELECT nome, telefono FROM contatti WHERE id = ?'
print(conn.execute(cerca, (2,)).fetchone())
print(conn.execute(cerca, (99,)).fetchone())
```

```uscita
('Marco', '333 000 0102')
None
```

## Aggiornare una riga {#py-sqlite-aggiorna}
sintassi: cur = conn.execute('UPDATE … WHERE id = ?', (…)) · cur.rowcount
cosa: `rowcount` è il numero di righe modificate: se vale 0 l’id non esisteva.
cerca: update rowcount righe modificate set where aggiornare commit
concetto: dbcodice.aggiorna
livello: base
vedi: py.sqlite3-aggiorna, dbcodice.node-sqlite-aggiorna

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
    INSERT INTO contatti (nome, citta) VALUES ('Anna', 'Roma'), ('Marco', 'Milano');
""")
```

```python
aggiorna = 'UPDATE contatti SET citta = ? WHERE id = ?'
print('modificate:', conn.execute(aggiorna, ('Torino', 1)).rowcount)
print('modificate:', conn.execute(aggiorna, ('Torino', 99)).rowcount)
conn.commit()
```

```uscita
modificate: 1
modificate: 0
```

## Eliminare una riga {#py-sqlite-elimina}
sintassi: conn.execute('DELETE FROM … WHERE id = ?', (id,)).rowcount
cosa: `DELETE` toglie le righe che rispettano `WHERE`; `rowcount` dice quante. Senza `WHERE` svuota la tabella.
cerca: delete cancella rimuovi righe rowcount where eliminare commit
concetto: dbcodice.elimina
livello: base
vedi: py.sqlite3-elimina, dbcodice.node-sqlite-elimina

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
    INSERT INTO contatti (nome, citta) VALUES ('Anna', 'Roma'), ('Marco', 'Milano');
""")
```

```python
eliminate = conn.execute('DELETE FROM contatti WHERE id = ?', (2,)).rowcount
conn.commit()
rimaste = conn.execute('SELECT COUNT(*) FROM contatti').fetchone()[0]
print('eliminate:', eliminate, '- rimaste:', rimaste)
```

```uscita
eliminate: 1 - rimaste: 1
```

## Fare più scritture tutto o niente {#py-sqlite-transazione}
sintassi: with conn: … (commit se va bene, rollback se c’è un’eccezione)
cosa: Usata come blocco `with`, la connessione conferma le scritture a fine blocco; se esce un’eccezione le annulla tutte.
cerca: transaction with commit rollback atomica tutto o niente eccezione context manager
concetto: dbcodice.transazione
livello: medio
vedi: py.sqlite3-transazione, dbcodice.node-sqlite-transazione

`with conn` non chiude la connessione: gestisce solo la transazione.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE)')
```

```python
try:
    with conn:
        for nome in ['Anna', 'Marco', 'Anna']:
            conn.execute('INSERT INTO contatti (nome) VALUES (?)', (nome,))
except sqlite3.IntegrityError as errore:
    print('annullato:', errore)
print(conn.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
```

```uscita
annullato: UNIQUE constraint failed: contatti.nome
0
```

## Gestire l’errore del database {#py-sqlite-errore}
sintassi: except sqlite3.IntegrityError | sqlite3.OperationalError | sqlite3.Error
cosa: Tutti gli errori ereditano da `sqlite3.Error`. `IntegrityError` indica un vincolo violato, `OperationalError` un problema del database o del comando SQL.
cerca: errore eccezione try except IntegrityError OperationalError sqlite_errorname vincolo
concetto: dbcodice.errore
livello: base
vedi: dbcodice.node-sqlite-errore, dbcodice.cs-ado-errore

Da Python 3.11 l’eccezione ha `sqlite_errorname`, il nome simbolico del codice SQLite.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)')
```

```python
try:
    conn.execute('INSERT INTO contatti (nome) VALUES (?)', (None,))
except sqlite3.IntegrityError as errore:
    print(type(errore).__name__, '-', errore)
    print(errore.sqlite_errorname)
```

```uscita
IntegrityError - NOT NULL constraint failed: contatti.nome
SQLITE_CONSTRAINT_NOTNULL
```

## Chiudere la connessione {#py-sqlite-chiudi}
sintassi: conn.close() · with contextlib.closing(sqlite3.connect(…)) as conn:
cosa: `close` libera il file. `contextlib.closing` lo chiama da solo a fine blocco, anche se esce un’eccezione.
cerca: close closing contextlib chiudere connessione rilasciare file with
concetto: dbcodice.chiudi
livello: base
vedi: py.sqlite3-chiudi, dbcodice.node-sqlite-chiudi

Un `commit()` mancante prima di `close()` fa perdere le scritture non confermate.

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(':memory:')) as conn:
    print(conn.execute('SELECT 1 + 1').fetchone()[0])

try:
    conn.execute('SELECT 1')
except sqlite3.ProgrammingError as errore:
    print(errore)
```

```uscita
2
Cannot operate on a closed database.
```
