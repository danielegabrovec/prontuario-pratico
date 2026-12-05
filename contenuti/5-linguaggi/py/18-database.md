---
argomento: database
titolo: Database con sqlite3
intro: sqlite3 della libreria standard (gli esempi usano una connessione db con la tabella contatti già creata), psycopg come nota.
---

## Aprire un database SQLite {#sqlite3-connetti}
sintassi: sqlite3.connect(percorso | ':memory:')
cosa: `connect` apre (o crea) un file di database e restituisce la connessione; con `':memory:'` il database vive solo in memoria.
cerca: sqlite3 connect connessione database aprire memory file db sqlite file .db
concetto: dbcodice.connetti
livello: base
vedi: py.sqlite3-chiudi, py.sqlite3-script

`sqlite3` è nella libreria standard: non si installa niente.

```python
import sqlite3
from pathlib import Path

memoria = sqlite3.connect(':memory:')
file = sqlite3.connect('rubrica.db')
file.execute('CREATE TABLE prova (x)')
print(Path('rubrica.db').exists())
memoria.close()
file.close()
```

```uscita
True
```

## Creare tabelle ed eseguire più comandi {#sqlite3-script}
sintassi: db.executescript(sql)
cosa: `executescript` esegue più comandi SQL separati da `;` in una volta: serve per creare lo schema e caricare i dati iniziali.
cerca: executescript create table schema script sql inizializzare più istruzioni
concetto: dbcodice.crea-tabella
livello: base
vedi: py.sqlite3-parametri

Per valori che arrivano dall’esterno non usarlo: usa `execute` con i parametri.

```python
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
    INSERT INTO gruppi (nome) VALUES ('Famiglia'), ('Amici'), ('Lavoro');
""")
print(db.execute('SELECT COUNT(*) FROM gruppi').fetchone()[0])
```

```uscita
3
```

## Eseguire una query con parametri {#sqlite3-parametri}
sintassi: db.execute('… WHERE colonna = ?', (valore,))
cosa: Ogni `?` viene sostituito da un valore della tupla: SQLite li tratta come dati e mai come codice, e così si evita la SQL injection.
cerca: parametri placeholder ? sql injection sicurezza execute tupla query sicura
concetto: dbcodice.parametri
livello: base
vedi: py.sqlite3-nominati

Non costruire mai la query con `f'…{valore}…'`. Con un solo parametro la tupla ha la virgola: `(nome,)`.

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
nome = 'Anna'
riga = db.execute('SELECT nome, citta FROM contatti WHERE nome = ?', (nome,)).fetchone()
print(riga)
```

```uscita
('Anna', 'Roma')
```

## Usare parametri con il nome {#sqlite3-nominati}
sintassi: db.execute('… WHERE colonna = :nome', {'nome': valore})
cosa: Con i segnaposto `:nome` passi un dizionario: l’ordine non conta e lo stesso valore si può usare più volte.
cerca: parametri nominati named placeholder dizionario :nome execute query
livello: base
vedi: py.sqlite3-parametri

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
righe = db.execute(
    'SELECT nome FROM contatti WHERE citta = :citta AND preferito = :pref ORDER BY nome',
    {'citta': 'Milano', 'pref': 0},
).fetchall()
print(righe)
```

```uscita
[('Luca',), ('Marco',)]
```

## Inserire una riga e leggere il nuovo id {#sqlite3-inserisci}
sintassi: cursore = db.execute('INSERT …', valori); cursore.lastrowid
cosa: `execute` restituisce un cursore: `lastrowid` è l’id dell’ultima riga inserita e `rowcount` il numero di righe toccate.
cerca: insert inserire lastrowid id nuovo rowcount autoincrement riga
concetto: dbcodice.inserisci
livello: base

Le modifiche diventano permanenti solo con `db.commit()`, oppure dentro un `with db:`.

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
cursore = db.execute(
    'INSERT INTO contatti (nome, cognome, citta) VALUES (?, ?, ?)',
    ('Sara', 'Bruni', 'Napoli'),
)
print(cursore.lastrowid, cursore.rowcount)
```

```uscita
5 1
```

## Inserire molte righe con executemany {#sqlite3-executemany}
sintassi: db.executemany(sql, lista_di_tuple)
cosa: `executemany` esegue lo stesso comando una volta per ogni tupla della lista: è più rapido e più pulito di un ciclo di `execute`.
cerca: executemany inserire molte righe bulk batch lista tuple insert multiplo
livello: base

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
nuovi = [('Paolo', 'Galli', 'Napoli'), ('Elena', 'Costa', 'Bologna')]
db.executemany('INSERT INTO contatti (nome, cognome, citta) VALUES (?, ?, ?)', nuovi)
print(db.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
```

```uscita
6
```

## Leggere tutte le righe {#sqlite3-fetchall}
sintassi: db.execute('SELECT …').fetchall()
cosa: `fetchall` restituisce tutte le righe del risultato come lista di tuple, nell’ordine delle colonne richieste.
cerca: fetchall select leggere righe lista tuple risultati query elenco
concetto: dbcodice.interroga
livello: base
vedi: py.sqlite3-fetchone, py.sqlite3-row

Senza `ORDER BY` l’ordine delle righe non è garantito.

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
righe = db.execute('SELECT nome, citta FROM contatti ORDER BY nome').fetchall()
print(righe)
```

```uscita
[('Anna', 'Roma'), ('Giulia', 'Torino'), ('Luca', 'Milano'), ('Marco', 'Milano')]
```

## Leggere una sola riga {#sqlite3-fetchone}
sintassi: db.execute('SELECT …').fetchone()
cosa: `fetchone` restituisce la prima riga del risultato, oppure `None` se non ce ne sono; è l’ideale per `COUNT(*)` e per le ricerche per id.
cerca: fetchone una riga count none nessun risultato primo
livello: base
vedi: py.sqlite3-fetchall

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
totale = db.execute('SELECT COUNT(*) FROM contatti').fetchone()[0]
nessuno = db.execute('SELECT * FROM contatti WHERE nome = ?', ('Zoe',)).fetchone()
print(totale, nessuno)
```

```uscita
4 None
```

## Leggere le righe per nome di colonna {#sqlite3-row}
sintassi: db.row_factory = sqlite3.Row
cosa: Con `row_factory = sqlite3.Row` ogni riga si legge per nome colonna (`riga['nome']`) oltre che per posizione, e si converte con `dict(riga)`.
cerca: row_factory sqlite3.Row dizionario nome colonna riga dict accesso per nome
livello: medio
vedi: py.sqlite3-fetchall

Il cursore è iterabile: il `for` legge le righe una alla volta.

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
db.row_factory = sqlite3.Row
for riga in db.execute('SELECT nome, citta FROM contatti ORDER BY nome LIMIT 2'):
    print(riga['nome'], riga['citta'], dict(riga))
```

```uscita
Anna Roma {'nome': 'Anna', 'citta': 'Roma'}
Giulia Torino {'nome': 'Giulia', 'citta': 'Torino'}
```

## Aggiornare righe e contarle {#sqlite3-aggiorna}
sintassi: cursore = db.execute('UPDATE …', valori); cursore.rowcount
cosa: `rowcount` dice quante righe ha modificato l’`UPDATE`: se è 0 la condizione non ha trovato niente.
cerca: update aggiornare modificare righe rowcount where cambiare valore
concetto: dbcodice.aggiorna
livello: base

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
cursore = db.execute('UPDATE contatti SET citta = ? WHERE nome = ?', ('Firenze', 'Luca'))
print(cursore.rowcount)
print(db.execute('SELECT citta FROM contatti WHERE nome = ?', ('Luca',)).fetchone()[0])
```

```uscita
1
Firenze
```

## Eliminare righe {#sqlite3-elimina}
sintassi: db.execute('DELETE FROM tabella WHERE …', valori)
cosa: `DELETE` toglie le righe che soddisfano la condizione; senza `WHERE` svuota la tabella.
cerca: delete eliminare cancellare righe rowcount where tabella
concetto: dbcodice.elimina
livello: base

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
cursore = db.execute('DELETE FROM contatti WHERE citta = ?', ('Milano',))
print(cursore.rowcount)
```

```uscita
2
```

## Fare più scritture tutto o niente {#sqlite3-transazione}
sintassi: with db: …
cosa: Il blocco `with db:` fa il commit se finisce bene e il rollback se solleva un’eccezione: le scritture riescono tutte insieme o nessuna.
cerca: transazione commit rollback with connessione atomico IntegrityError annullare
concetto: dbcodice.transazione
livello: medio
vedi: py.sqlite3-chiudi

`with db:` non chiude la connessione: gestisce solo la transazione.

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
try:
    with db:
        db.execute('INSERT INTO contatti (nome) VALUES (?)', ('Davide',))
        db.execute('INSERT INTO contatti (nome) VALUES (?)', (None,))
except sqlite3.IntegrityError as errore:
    print('annullato:', errore)
print(db.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
```

```uscita
annullato: NOT NULL constraint failed: contatti.nome
4
```

## Chiudere la connessione {#sqlite3-chiudi}
sintassi: db.close()   /   with contextlib.closing(sqlite3.connect(…)) as db
cosa: `close()` libera il file; `contextlib.closing` lo chiama da solo all’uscita dal blocco, anche in caso di errore.
cerca: close chiudere connessione closing contextlib rilasciare file db
concetto: dbcodice.chiudi
livello: base
vedi: py.sqlite3-transazione

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(':memory:')) as conn:
    print(conn.execute('SELECT 1').fetchone()[0])
try:
    conn.execute('SELECT 1')
except sqlite3.ProgrammingError as errore:
    print(errore)
```

```uscita
1
Cannot operate on a closed database.
```

## Aggiungere una funzione Python a SQL {#sqlite3-funzione}
sintassi: db.create_function('nome', numero_parametri, funzione)
cosa: `create_function` registra una funzione Python che le query possono chiamare per nome, come se fosse integrata in SQLite.
cerca: create_function funzione personalizzata udf sql python registrare scalare
concetto: dbcodice.funzione-personale
livello: avanzato

```python prepara
import sqlite3

db = sqlite3.connect(':memory:')
db.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0);
    INSERT INTO contatti (nome, cognome, citta, preferito) VALUES
        ('Anna', 'Bianchi', 'Roma', 1), ('Marco', 'Conti', 'Milano', 0),
        ('Giulia', 'Amato', 'Torino', 1), ('Luca', 'Ferri', 'Milano', 0);
""")
```

```python
def iniziali(nome, cognome):
    return f'{nome[0]}.{cognome[0]}.'

db.create_function('iniziali', 2, iniziali)
print(db.execute('SELECT iniziali(nome, cognome) FROM contatti ORDER BY nome').fetchall())
```

```uscita
[('A.B.',), ('G.A.',), ('L.F.',), ('M.C.',)]
```

## Collegarsi a PostgreSQL con psycopg {#psycopg-connetti}
sintassi: psycopg.connect(stringa).cursor().execute('… %s', (valore,))
cosa: `psycopg` è il driver esterno per PostgreSQL: l’uso ricalca `sqlite3`, ma i segnaposto sono `%s` e `with conn:` fa commit e chiude.
cerca: psycopg postgresql postgres driver connect cursor execute %s libreria esterna
concetto: dbcodice.connetti
livello: medio
prova: fermo
vedi: py.sqlite3-parametri

Libreria esterna: `python -m pip install "psycopg[binary]"`. Serve un server PostgreSQL raggiungibile.

```python
import psycopg

with psycopg.connect('dbname=rubrica user=utente') as conn:
    with conn.cursor() as cur:
        cur.execute('SELECT nome FROM contatti WHERE citta = %s', ('Roma',))
        print(cur.fetchall())
```

## Riusare le connessioni con un pool {#psycopg-pool}
sintassi: ConnectionPool(stringa, min_size=1, max_size=n)
cosa: Un pool tiene aperte alcune connessioni e le presta a chi ne ha bisogno: evita di riaprirne una a ogni richiesta in un’app con più utenti.
cerca: pool connessioni psycopg_pool ConnectionPool riuso postgresql app web
concetto: dbcodice.pool
livello: avanzato
prova: fermo

Libreria esterna: `python -m pip install psycopg_pool`.

```python
from psycopg_pool import ConnectionPool

with ConnectionPool('dbname=rubrica user=utente', min_size=1, max_size=4) as pool:
    with pool.connection() as conn:
        print(conn.execute('SELECT count(*) FROM contatti').fetchone())
```
