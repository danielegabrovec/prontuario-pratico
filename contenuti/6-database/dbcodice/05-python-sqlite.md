---
argomento: python-sqlite
titolo: Python con SQLite (sqlite3)
intro: Dal modulo sqlite3 della libreria standard: le operazioni di base, poi date, executemany, upsert, JSON, FTS5, join, vincoli, savepoint, migrazioni e repository.
---

## Aprire il database {#py-sqlite-apri}
sintassi: sqlite3.connect(percorso | ':memory:')
cosa: `connect` apre il file del database, o lo crea se non esiste; con `':memory:'` il database vive solo finché il programma gira.
cerca: sqlite3 connect connessione connettersi collegarsi file memory aprire database python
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
cerca: insert execute lastrowid parametri tupla riga nuova commit query parametrizzata sql injection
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
cerca: fetchone where id riga singola None non trovata parametro segnaposto query parametrizzata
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

## Trasformare le righe in oggetti del programma {#py-sqlite-oggetti}
sintassi: Contatto(**riga) con row_factory = sqlite3.Row
cosa: Con `sqlite3.Row` ogni riga si comporta come un dizionario: `Contatto(**riga)` la trasforma in una dataclass, con i nomi delle colonne uguali a quelli dei campi.
cerca: dataclass row_factory Row mappare oggetti mapping classe modello entity dict riga
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.py-sqlite-tutte, dbcodice.node-sqlite-oggetti, dbcodice.py-sqlite-repository

Le colonne dell’`SELECT` devono corrispondere ai campi della classe: se ne manca una, o ce n’è una in più, `Contatto(**riga)` dà `TypeError`.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0, nato TEXT);
    INSERT INTO contatti (nome, cognome, citta, preferito, nato) VALUES
        ('Anna', 'Bianchi', 'Roma', 1, '1990-05-12'), ('Marco', 'Conti', 'Milano', 0, '1985-11-03'),
        ('Giulia', 'Amato', 'Torino', 1, '1998-02-21'), ('Luca', 'Ferri', 'Milano', 0, '1979-07-30'),
        ('Sara', 'Bruni', NULL, 0, NULL);
""")
```

```python
from dataclasses import dataclass


@dataclass
class Contatto:
    id: int
    nome: str
    citta: str | None


conn.row_factory = sqlite3.Row
righe = conn.execute('SELECT id, nome, citta FROM contatti ORDER BY id LIMIT 2').fetchall()
contatti = [Contatto(**riga) for riga in righe]
print(contatti)
```

```uscita
[Contatto(id=1, nome='Anna', citta='Roma'), Contatto(id=2, nome='Marco', citta='Milano')]
```

## Salvare e leggere le date {#py-sqlite-date}
sintassi: date.fromisoformat(testo) · date.isoformat() · WHERE nato BETWEEN ? AND ?
cosa: SQLite non ha un tipo data: si salva il testo ISO (`1990-05-12`), che si ordina e si confronta come una data. In Python lo si converte con `date.fromisoformat` e `isoformat`.
cerca: date datetime fromisoformat isoformat strftime iso8601 data nascita between conversione
concetto: dbcodice.date
livello: base
vedi: dbcodice.py-sqlite-adattatori, dbcodice.node-sqlite-date, dbcodice.py-pg-tipi

Salva sempre il formato `aaaa-mm-gg`: con `12/05/1990` l’ordine alfabetico non coincide con quello delle date.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, nato TEXT);
    INSERT INTO contatti (nome, nato) VALUES
        ('Anna', '1990-05-12'), ('Marco', '1985-11-03'), ('Giulia', '1998-02-21'), ('Luca', '1979-07-30');
""")
```

```python
from datetime import date

riga = conn.execute('SELECT nato FROM contatti WHERE id = 1').fetchone()
nato = date.fromisoformat(riga[0])
print(nato.year, nato.strftime('%d/%m/%Y'))
da, a = date(1980, 1, 1).isoformat(), date(1995, 12, 31).isoformat()
print(conn.execute('SELECT nome FROM contatti WHERE nato BETWEEN ? AND ? ORDER BY nato', (da, a)).fetchall())
```

```uscita
1990 12/05/1990
[('Marco',), ('Anna',)]
```

## Convertire le date in automatico {#py-sqlite-adattatori}
sintassi: sqlite3.register_adapter(tipo, funzione) · register_converter('NOME', funzione) · detect_types=PARSE_DECLTYPES
cosa: Un adattatore trasforma un oggetto Python in un valore SQLite quando scrivi; un convertitore fa il contrario in lettura, per le colonne dichiarate con quel tipo. Così passi e ricevi `date` vere.
cerca: register_adapter register_converter detect_types PARSE_DECLTYPES date adattatore convertitore tipo personalizzato
concetto: dbcodice.date
livello: avanzato
vedi: dbcodice.py-sqlite-date

Dalla 3.12 gli adattatori e i convertitori predefiniti per `date` e `datetime` sono deprecati: registrane di tuoi, come qui, così non cambia niente nelle versioni future.

```python
import sqlite3
from datetime import date

sqlite3.register_adapter(date, lambda giorno: giorno.isoformat())
sqlite3.register_converter('DATE', lambda testo: date.fromisoformat(testo.decode()))
conn = sqlite3.connect(':memory:', detect_types=sqlite3.PARSE_DECLTYPES)
conn.execute('CREATE TABLE chiamate (giorno DATE, minuti INTEGER)')
conn.execute('INSERT INTO chiamate VALUES (?, ?)', (date(2027, 5, 3), 12))
giorno = conn.execute('SELECT giorno FROM chiamate').fetchone()[0]
print(type(giorno).__name__, giorno.year)
```

```uscita
date 2027
```

## Inserire molte righe in un colpo solo {#py-sqlite-blocchi}
sintassi: with conn: conn.executemany('INSERT … VALUES (?, ?)', lista)
cosa: `executemany` esegue lo stesso comando per ogni tupla della lista. Dentro `with conn` tutte le righe entrano in una sola transazione: molto più veloce, e tutte o nessuna.
cerca: executemany bulk insert batch molte righe importare caricare dati lista tuple performance
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: py.sqlite3-executemany, dbcodice.node-sqlite-blocchi, dbcodice.py-pg-blocchi

`executemany` accetta anche un generatore: puoi leggere un file enorme riga per riga senza caricarlo tutto in memoria.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT)')
```

```python
nuovi = [('Elena', 'Costa'), ('Paolo', 'Galli'), ('Davide', 'Marini')]
with conn:
    conn.executemany('INSERT INTO contatti (nome, cognome) VALUES (?, ?)', nuovi)
print(conn.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
```

```uscita
3
```

## Leggere i risultati a pagine {#py-sqlite-pagina}
sintassi: SELECT … ORDER BY … LIMIT ? OFFSET ?
cosa: `LIMIT` dice quante righe leggere, `OFFSET` quante saltarne: `(pagina - 1) * grandezza`. Senza `ORDER BY` l’ordine delle pagine non è garantito.
cerca: paginazione pagination limit offset pagina successiva skip fetchmany elenco lungo
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina, dbcodice.py-pg-pagina

Per scorrere un risultato enorme senza paginare nel SQL c’è `cursore.fetchmany(n)`, che legge un blocco alla volta dallo stesso cursore.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
    INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia'), ('Luca'), ('Sara');
""")
```

```python
def pagina(numero, grandezza=2):
    salto = (numero - 1) * grandezza
    righe = conn.execute('SELECT nome FROM contatti ORDER BY id LIMIT ? OFFSET ?', (grandezza, salto))
    return [riga[0] for riga in righe]


print(pagina(1))
print(pagina(3))
```

```uscita
['Anna', 'Marco']
['Sara']
```

## Inserire oppure aggiornare {#py-sqlite-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET … = excluded.…
cosa: Se la riga con quella chiave unica non c’è la inserisce, se c’è la aggiorna. `excluded` è la riga che hai provato a inserire.
cerca: upsert on conflict do update excluded insert or replace merge duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert, dbcodice.py-pg-upsert

`INSERT OR REPLACE` cancella e riscrive la riga: l’`id` cambia e le chiavi esterne si rompono. Per aggiornare usa `ON CONFLICT`.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT UNIQUE, citta TEXT);
    INSERT INTO contatti (nome, email, citta) VALUES ('Anna', 'anna@example.com', 'Roma');
""")
```

```python
salva = """
    INSERT INTO contatti (nome, email, citta) VALUES (?, ?, ?)
    ON CONFLICT (email) DO UPDATE SET nome = excluded.nome, citta = excluded.citta
"""
with conn:
    conn.execute(salva, ('Anna B.', 'anna@example.com', 'Torino'))
    conn.execute(salva, ('Marco', 'marco@example.com', 'Milano'))
print(conn.execute('SELECT id, nome, citta FROM contatti').fetchall())
```

```uscita
[(1, 'Anna B.', 'Torino'), (2, 'Marco', 'Milano')]
```

## Salvare e interrogare una colonna JSON {#py-sqlite-json}
sintassi: json.dumps(valore) · colonna ->> '$.percorso' · json.loads(testo)
cosa: Salvi il testo prodotto da `json.dumps` in una colonna `TEXT`, lo interroghi in SQL con `->>` e in lettura torni a un dizionario con `json.loads`.
cerca: json colonna json_extract ->> dumps loads dizionario semi strutturati documento
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json, dbcodice.py-pg-json

Per cercare dentro un array usa `json_each(colonna, '$.lingue')` nella clausola `FROM`.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE profili (id INTEGER PRIMARY KEY, nome TEXT, dati TEXT)')
```

```python
import json

salva = 'INSERT INTO profili (nome, dati) VALUES (?, ?)'
conn.execute(salva, ('Anna', json.dumps({'lingue': ['it', 'en'], 'newsletter': True})))
conn.execute(salva, ('Marco', json.dumps({'lingue': ['it'], 'newsletter': False})))
riga = conn.execute("SELECT nome, dati ->> '$.lingue[1]', dati FROM profili WHERE dati ->> '$.newsletter' = 1").fetchone()
print(riga[0], riga[1], json.loads(riga[2])['newsletter'])
```

```uscita
Anna en True
```

## Cercare nel testo con FTS5 {#py-sqlite-fts}
sintassi: CREATE VIRTUAL TABLE t USING fts5(colonne) · WHERE t MATCH ?
cosa: Una tabella FTS5 indicizza il testo parola per parola: `MATCH` trova le righe che contengono le parole, molto meglio di `LIKE '%…%'`.
cerca: fts5 full text search ricerca testuale match rank highlight indice virtuale
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.node-sqlite-fts, dbcodice.py-pg-ricerca-testo

Il testo dell’utente va messo tra virgolette doppie, raddoppiando quelle interne: operatori come `AND`, `-` o `*` nel testo cambiano la ricerca o danno errore.

```python
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
    INSERT INTO appunti VALUES ('Spesa', 'comprare pane e latte'),
        ('Riunione', 'preparare le slide del progetto'), ('Viaggio', 'prenotare il treno per Roma');
""")
righe = conn.execute('SELECT titolo FROM appunti WHERE appunti MATCH ? ORDER BY titolo', ('treno OR pane',))
print([riga[0] for riga in righe])
```

```uscita
['Spesa', 'Viaggio']
```

## Contare e raggruppare nel database {#py-sqlite-conta}
sintassi: SELECT colonna, COUNT(*) AS n FROM … GROUP BY colonna
cosa: Conti, somme e medie si calcolano nella query con `GROUP BY`: il database restituisce poche righe già pronte, non l’intera tabella da contare in Python.
cerca: count group by sum avg aggregazione conteggio raggruppare statistiche totale having
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-sqlite-conta, dbcodice.py-pg-conta

`COUNT(*)` conta le righe, `COUNT(colonna)` salta i `NULL`.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT);
    INSERT INTO contatti (nome, citta) VALUES
        ('Anna', 'Roma'), ('Marco', 'Milano'), ('Giulia', 'Torino'), ('Luca', 'Milano'), ('Sara', NULL);
""")
```

```python
righe = conn.execute("""
    SELECT citta, COUNT(*) AS n FROM contatti WHERE citta IS NOT NULL
    GROUP BY citta ORDER BY n DESC, citta
""").fetchall()
print(righe)
```

```uscita
[('Milano', 2), ('Roma', 1), ('Torino', 1)]
```

## Leggere dati di due tabelle con un JOIN {#py-sqlite-join}
sintassi: SELECT … FROM a LEFT JOIN b ON b.a_id = a.id · itertools.groupby(righe, key=…)
cosa: Un `JOIN` restituisce una riga piatta per ogni coppia. Con `ORDER BY` sulla colonna del gruppo, `itertools.groupby` le raccoglie in un gruppo con i suoi membri.
cerca: join left join relazione uno a molti groupby gruppi annidati foreign key
concetto: dbcodice.relazione
livello: medio
vedi: dbcodice.node-sqlite-join, dbcodice.py-pg-join, dbcodice.sa-orm-relazione

`groupby` raggruppa solo righe consecutive: l’`ORDER BY` sulla chiave del gruppo è indispensabile.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gruppo_id INTEGER REFERENCES gruppi (id));
    INSERT INTO gruppi VALUES (1, 'Famiglia'), (2, 'Amici'), (3, 'Lavoro');
    INSERT INTO contatti (nome, gruppo_id) VALUES ('Anna', 1), ('Marco', 3), ('Giulia', 2), ('Luca', 3);
""")
```

```python
from itertools import groupby

righe = conn.execute("""
    SELECT g.nome, c.nome FROM gruppi g LEFT JOIN contatti c ON c.gruppo_id = g.id ORDER BY g.id, c.id
""").fetchall()
for gruppo, membri in groupby(righe, key=lambda riga: riga[0]):
    print(gruppo, [membro[1] for membro in membri])
```

```uscita
Famiglia ['Anna']
Amici ['Giulia']
Lavoro ['Marco', 'Luca']
```

## Riconoscere il vincolo violato {#py-sqlite-vincolo}
sintassi: except sqlite3.IntegrityError as errore: errore.sqlite_errorname
cosa: Tutti i vincoli lanciano `IntegrityError`; l’attributo `sqlite_errorname` (da Python 3.11) dice quale: `SQLITE_CONSTRAINT_UNIQUE`, `…_NOTNULL`, `…_FOREIGNKEY`.
cerca: IntegrityError sqlite_errorname constraint unique not null foreign key violation vincolo errcode
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.py-sqlite-errore, dbcodice.node-sqlite-vincolo, dbcodice.py-pg-vincolo

In `sqlite3` le chiavi esterne sono spente di default: prima va dato `PRAGMA foreign_keys = ON`, a ogni connessione.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gruppo_id INTEGER REFERENCES gruppi (id));
    INSERT INTO gruppi VALUES (1, 'Famiglia');
""")
```

```python
conn.execute('PRAGMA foreign_keys = ON')
for nome, gruppo in [('Anna', 99), (None, 1)]:
    try:
        conn.execute('INSERT INTO contatti (nome, gruppo_id) VALUES (?, ?)', (nome, gruppo))
    except sqlite3.IntegrityError as errore:
        print(errore.sqlite_errorname, '-', errore)
```

```uscita
SQLITE_CONSTRAINT_FOREIGNKEY - FOREIGN KEY constraint failed
SQLITE_CONSTRAINT_NOTNULL - NOT NULL constraint failed: contatti.nome
```

## Annullare solo una parte con SAVEPOINT {#py-sqlite-savepoint}
sintassi: conn.isolation_level = None · BEGIN · SAVEPOINT nome · ROLLBACK TO nome · COMMIT
cosa: Dentro una transazione un `SAVEPOINT` segna un punto a cui tornare: se un passo fallisce annulli solo quello. Per controllarlo a mano si spegne la gestione automatica con `isolation_level = None`.
cerca: savepoint rollback to release transazione annidata nested parziale isolation_level autocommit
concetto: dbcodice.savepoint
livello: avanzato
vedi: dbcodice.py-sqlite-transazione, dbcodice.node-sqlite-savepoint

Con la gestione predefinita di `sqlite3`, che apre le transazioni da sola, i savepoint si confondono: se ne vuoi usare, gestisci tu BEGIN e COMMIT.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)')
```

```python
conn.isolation_level = None
conn.execute('BEGIN')
conn.execute("INSERT INTO contatti (nome) VALUES ('Elena')")
conn.execute('SAVEPOINT passo')
try:
    conn.execute('INSERT INTO contatti (nome) VALUES (NULL)')
except sqlite3.IntegrityError:
    conn.execute('ROLLBACK TO passo')
conn.execute('COMMIT')
print([riga[0] for riga in conn.execute('SELECT nome FROM contatti')])
```

```uscita
['Elena']
```

## Applicare le migrazioni con user_version {#py-sqlite-migrazioni}
sintassi: PRAGMA user_version · BEGIN; migrazione; PRAGMA user_version = n; COMMIT
cosa: SQLite conserva nel file un intero, `user_version`. Si legge la versione, si applicano le migrazioni mancanti ognuna in una transazione e si aggiorna il numero, tutto nello stesso passo.
cerca: migrazioni migration user_version pragma schema versione alter table aggiornare struttura
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.sicurezza-migrazioni, dbcodice.node-pg-migrazioni

`PRAGMA` non accetta parametri: il numero va nel testo, ma lo calcola il programma, mai l’utente. Le istruzioni DDL non aprono transazioni da sole: serve il `BEGIN` esplicito.

```python
import sqlite3

migrazioni = [
    'CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)',
    'ALTER TABLE contatti ADD COLUMN telefono TEXT',
    'CREATE INDEX contatti_nome ON contatti (nome)',
]
conn = sqlite3.connect(':memory:')
versione = conn.execute('PRAGMA user_version').fetchone()[0]
for numero in range(versione, len(migrazioni)):
    conn.execute('BEGIN')
    conn.execute(migrazioni[numero])
    conn.execute(f'PRAGMA user_version = {numero + 1}')
    conn.execute('COMMIT')
print(conn.execute('PRAGMA user_version').fetchone()[0], 'migrazioni applicate')
```

```uscita
3 migrazioni applicate
```

## Incapsulare l’accesso ai dati in un repository {#py-sqlite-repository}
sintassi: class RepositorioContatti: def __init__(self, conn) · def trova(self, id)
cosa: Una classe sola conosce l’SQL e restituisce dati ben formati. Riceve la connessione dal costruttore, così nei test si passa un database in memoria.
cerca: repository dao pattern classe accesso dati incapsulare data access layer servizio
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.node-sqlite-repository, dbcodice.py-sqlite-oggetti, dbcodice.py-pg-repository

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)')
```

```python
class RepositorioContatti:
    def __init__(self, conn):
        self.conn = conn

    def aggiungi(self, nome, citta):
        return self.conn.execute('INSERT INTO contatti (nome, citta) VALUES (?, ?)', (nome, citta)).lastrowid

    def trova(self, id):
        return self.conn.execute('SELECT id, nome, citta FROM contatti WHERE id = ?', (id,)).fetchone()


repo = RepositorioContatti(conn)
nuovo = repo.aggiungi('Anna', 'Roma')
print(repo.trova(nuovo), repo.trova(99))
```

```uscita
(1, 'Anna', 'Roma') None
```

## Copiare il database in un file {#py-sqlite-backup}
sintassi: conn.backup(altra_connessione)
cosa: `backup` copia l’intero database in un’altra connessione, anche mentre il programma lo usa. Con una connessione a un file serve a salvare un database in memoria.
cerca: backup copia salvare memoria su disco dump file esportare snapshot database
concetto: dbcodice.backup
livello: avanzato
vedi: dbcodice.py-sqlite-apri, dbcodice.node-sqlite-backup

Il comando `VACUUM INTO 'copia.db'` fa lo stesso in SQL e produce un file compatto.

```python prepara
import sqlite3

conn = sqlite3.connect(':memory:')
conn.executescript("""
    CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
    INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco');
""")
```

```python
copia = sqlite3.connect('copia.db')
conn.backup(copia)
copia.close()

salvato = sqlite3.connect('copia.db')
print(salvato.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
salvato.close()
```

```uscita
2
```
