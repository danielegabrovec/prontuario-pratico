---
argomento: python-postgres
titolo: Python con PostgreSQL (psycopg)
intro: Le stesse operazioni con psycopg 3: segnaposto %s, il blocco with per commit e chiusura, errori con il codice SQLSTATE.
---

## Collegarsi a PostgreSQL {#py-pg-apri}
sintassi: psycopg.connect(indirizzo)
cosa: `connect` apre la connessione. Usata con `with`, la conferma (commit) a fine blocco se va bene, annulla se c’è un’eccezione, e poi la chiude.
cerca: psycopg connect connessione postgres DATABASE_URL conninfo collegarsi with
concetto: dbcodice.connetti
livello: medio
vedi: dbcodice.py-sqlite-apri, dbcodice.node-pg-apri

Il pacchetto si installa con `pip install "psycopg[binary]"`. L’indirizzo con la password sta in una variabile d’ambiente.

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    print(conn.execute('SELECT version()').fetchone()[0][:10])
```

```uscita
PostgreSQL
```

## Creare la tabella {#py-pg-crea-tabella}
sintassi: conn.execute('CREATE TABLE IF NOT EXISTS …')
cosa: `execute` esegue anche i comandi senza risultato. La chiave automatica si scrive `GENERATED ALWAYS AS IDENTITY`.
cerca: create table identity serial schema if not exists ddl inizializzare postgres
concetto: dbcodice.crea-tabella
livello: medio
vedi: dbcodice.node-pg-crea-tabella, dbcodice.py-sqlite-crea-tabella

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS appunti (
            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            testo TEXT NOT NULL
        )
    """)
    print('tabella pronta')
```

```uscita
tabella pronta
```

## Inserire una riga con parametri {#py-pg-inserisci}
sintassi: conn.execute('INSERT … VALUES (%s, %s) RETURNING id', (valore1, valore2))
cosa: Il segnaposto è sempre `%s`, qualunque sia il tipo, e i valori passano in una tupla separata. `RETURNING` restituisce l’id nuovo.
cerca: insert returning parametri %s tupla scrivere riga nuova id nuovo fetchone
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.node-pg-inserisci, dbcodice.py-sqlite-inserisci

Mai un f-string al posto di `%s`: aprirebbe la strada alla SQL injection.

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    riga = conn.execute(
        'INSERT INTO contatti (nome, cognome, citta) VALUES (%s, %s, %s) RETURNING id',
        ('Chiara', 'Neri', 'Padova'),
    ).fetchone()
    print('id nuovo:', riga[0])
```

```uscita
id nuovo: 9
```

## Leggere tutte le righe {#py-pg-tutte}
sintassi: conn.execute(sql, parametri).fetchall()
cosa: `fetchall` restituisce una lista di tuple. Con `row_factory=dict_row` ogni riga diventa un dizionario con i nomi delle colonne.
cerca: fetchall select leggere elenco righe lista tuple dict_row row_factory query
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.node-pg-tutte, dbcodice.py-sqlite-tutte

```python
import os
import psycopg
from psycopg.rows import dict_row

with psycopg.connect(os.environ['DATABASE_URL'], row_factory=dict_row) as conn:
    righe = conn.execute('SELECT nome, citta FROM contatti WHERE citta = %s ORDER BY nome', ('Milano',)).fetchall()
    for riga in righe:
        print(riga['nome'], riga['citta'])
```

```uscita
Luca Milano
Marco Milano
```

## Leggere una riga per id {#py-pg-per-id}
sintassi: conn.execute('… WHERE id = %s', (id,)).fetchone()
cosa: `fetchone` restituisce la prima riga, oppure `None` se non c’è. Con un solo valore la tupla ha la virgola finale.
cerca: fetchone where id riga singola None non trovata parametro %s
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.node-pg-per-id, dbcodice.py-sqlite-per-id

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    cerca = 'SELECT nome, telefono FROM contatti WHERE id = %s'
    print(conn.execute(cerca, (3,)).fetchone())
    print(conn.execute(cerca, (99,)).fetchone())
```

```uscita
('Giulia', '333 000 0103')
None
```

## Aggiornare una riga {#py-pg-aggiorna}
sintassi: cur = conn.execute('UPDATE … WHERE id = %s', (…)) · cur.rowcount
cosa: `execute` sulla connessione restituisce un cursore: `rowcount` è il numero di righe modificate, 0 se l’id non esiste.
cerca: update rowcount righe modificate set where aggiornare cursor
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.node-pg-aggiorna, dbcodice.py-sqlite-aggiorna

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    cur = conn.execute('UPDATE contatti SET citta = %s WHERE id = %s', ('Torino', 5))
    print('modificate:', cur.rowcount)
```

```uscita
modificate: 1
```

## Eliminare una riga {#py-pg-elimina}
sintassi: conn.execute('DELETE FROM … WHERE id = %s', (id,)).rowcount
cosa: `DELETE` toglie le righe che rispettano `WHERE`; `rowcount` dice quante. Il commit avviene all’uscita del blocco `with`.
cerca: delete cancella rimuovi righe rowcount where eliminare
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.node-pg-elimina, dbcodice.py-sqlite-elimina

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    cur = conn.execute('DELETE FROM contatti WHERE id = %s', (8,))
    print('eliminate:', cur.rowcount)
```

```uscita
eliminate: 1
```

## Fare più scritture tutto o niente {#py-pg-transazione}
sintassi: with conn.transaction(): …
cosa: Il blocco `transaction()` conferma le scritture se finisce bene e le annulla se esce un’eccezione. Annidato, diventa un punto di salvataggio.
cerca: transaction with commit rollback atomica tutto o niente savepoint psycopg
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.node-pg-transazione, dbcodice.py-sqlite-transazione

Senza `transaction()`, psycopg apre una transazione al primo comando e la conferma solo a fine `with conn`.

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    with conn.transaction():
        conn.execute('UPDATE contatti SET preferito = true WHERE id = %s', (2,))
        conn.execute('UPDATE contatti SET preferito = true WHERE id = %s', (4,))
    print('confermato')
```

```uscita
confermato
```

## Gestire l’errore del database {#py-pg-errore}
sintassi: except psycopg.errors.UniqueViolation | psycopg.Error · errore.sqlstate
cosa: Ogni codice SQLSTATE ha una sua classe in `psycopg.errors`. L’attributo `sqlstate` dà il codice e `diag` i dettagli, come il nome del vincolo.
cerca: errore eccezione except UniqueViolation sqlstate 23505 diag constraint_name psycopg.errors
concetto: dbcodice.errore
livello: avanzato
vedi: dbcodice.node-pg-errore, dbcodice.py-sqlite-errore

Dopo un errore la transazione è inutilizzabile: per proseguire serve un `rollback()` o un blocco `conn.transaction()` attorno al comando.

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    try:
        conn.execute('INSERT INTO gruppi (nome) VALUES (%s)', ('Famiglia',))
    except psycopg.errors.UniqueViolation as errore:
        print(errore.sqlstate, errore.diag.constraint_name)
```

```uscita
23505 gruppi_nome_key
```

## Chiudere la connessione {#py-pg-chiudi}
sintassi: conn.close() · with psycopg.connect(…) as conn:
cosa: Il blocco `with` chiude la connessione all’uscita. Senza `with` chiama `close()` tu, in un `finally`.
cerca: close chiudere connessione rilasciare with finally psycopg connessione aperta
concetto: dbcodice.chiudi
livello: medio
vedi: dbcodice.node-pg-chiudi, dbcodice.py-sqlite-chiudi

In psycopg 3 `with conn` chiude davvero la connessione, a differenza di `sqlite3`, dove gestisce solo la transazione.

```python
import os
import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
try:
    print(conn.execute('SELECT count(*) FROM contatti').fetchone()[0])
finally:
    conn.close()
print('chiusa:', conn.closed)
```

```uscita
8
chiusa: True
```
