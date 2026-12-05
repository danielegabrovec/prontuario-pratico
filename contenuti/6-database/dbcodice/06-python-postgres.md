---
argomento: python-postgres
titolo: Python con PostgreSQL (psycopg)
intro: psycopg 3 a fondo: segnaposto %s, blocchi with e transaction, row factory, COPY, upsert, JSONB, ricerca testuale, cursori sul server, comandi preparati, decimali, timeout, migrazioni e errori SQLSTATE.
---

## Collegarsi a PostgreSQL {#py-pg-apri}
sintassi: psycopg.connect(indirizzo)
cosa: `connect` apre la connessione. Usata con `with`, la conferma (commit) a fine blocco se va bene, annulla se c’è un’eccezione, e poi la chiude.
cerca: psycopg connect connessione postgres DATABASE_URL conninfo collegarsi connettersi with
concetto: dbcodice.connetti
livello: base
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
livello: base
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
cerca: insert returning parametri %s tupla riga id nuovo query parametrizzata sql injection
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
cerca: fetchone where id riga singola None non trovata parametro %s query parametrizzata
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
livello: medio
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
livello: base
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

## Trasformare le righe in oggetti del programma {#py-pg-oggetti}
sintassi: conn.cursor(row_factory=class_row(Classe)) · dict_row · namedtuple_row
cosa: `class_row` costruisce un oggetto della tua classe per ogni riga, con i nomi delle colonne come campi; `dict_row` dà dizionari. Il risultato è già tipato per l’editor.
cerca: class_row dict_row namedtuple_row row_factory dataclass mappare oggetti modello mapping psycopg.rows
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.py-pg-tutte, dbcodice.py-sqlite-oggetti, dbcodice.node-pg-oggetti

Le colonne dell’`SELECT` devono combaciare con i campi della classe: una in più o in meno dà `TypeError`. I valori sono già convertiti (`bool`, `date`).

```python prepara
import os
from dataclasses import dataclass

import psycopg
from psycopg.rows import class_row

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
@dataclass
class Contatto:
    id: int
    nome: str
    preferito: bool


with conn.cursor(row_factory=class_row(Contatto)) as cur:
    cur.execute('SELECT id, nome, preferito FROM contatti ORDER BY id LIMIT 2')
    print(cur.fetchall())
```

```uscita
[Contatto(id=1, nome='Anna', preferito=True), Contatto(id=2, nome='Marco', preferito=False)]
```

## Capire i tipi che psycopg restituisce {#py-pg-tipi}
sintassi: conn.execute('SELECT …').fetchone() → int, Decimal, date, bool, list, dict
cosa: psycopg converte i tipi di PostgreSQL in tipi Python veri: `count` in `int`, `numeric` in `Decimal`, `date` in `date`, array in `list`, `jsonb` in `dict`. Niente testo da riconvertire.
cerca: tipi decimal date datetime timestamptz array jsonb conversione adattamento tipo restituito
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-pg-tipi, dbcodice.py-sqlite-date

`timestamptz` torna con il fuso orario (`datetime` consapevole del fuso), `timestamp` senza: scegli il tipo giusto per le colonne con data e ora.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
riga = conn.execute("""
    SELECT count(*), min(nato), avg(id), true, ARRAY[1, 2], '{"a": 1}'::jsonb FROM contatti
""").fetchone()
print([type(valore).__name__ for valore in riga])
```

```uscita
['int', 'date', 'Decimal', 'bool', 'list', 'dict']
```

## Inserire molte righe con executemany {#py-pg-blocchi}
sintassi: cur.executemany('INSERT … VALUES (%s, %s)', lista_di_tuple)
cosa: `executemany` manda tutte le righe in una sola andata e ritorno verso il server (modalità pipeline). `rowcount` è il totale delle righe inserite.
cerca: executemany bulk insert batch molte righe pipeline importare caricare dati lista tuple
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.py-pg-copy, dbcodice.py-sqlite-blocchi, dbcodice.node-pg-blocchi

Per migliaia di righe `COPY` è ancora più veloce: vedi la voce collegata.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
nuovi = [('Marta', 'Roma'), ('Nicola', 'Milano'), ('Olga', 'Torino')]
with conn.cursor() as cur:
    cur.executemany('INSERT INTO contatti (nome, citta) VALUES (%s, %s)', nuovi)
    print(cur.rowcount, 'righe inserite')
conn.commit()
```

```uscita
3 righe inserite
```

## Caricare moltissime righe con COPY {#py-pg-copy}
sintassi: with cur.copy('COPY tabella (col1, col2) FROM STDIN') as copia: copia.write_row(riga)
cosa: `COPY` è il canale di caricamento massivo di PostgreSQL: le righe arrivano come flusso, senza un comando per ognuna. Con `write_row` passi tuple Python, convertite per te.
cerca: copy from stdin write_row import massivo bulk caricamento veloce csv flusso
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.py-pg-blocchi

`COPY` si ferma alla prima riga sbagliata e annulla tutto; non permette `ON CONFLICT`. Per gestire i duplicati carica in una tabella temporanea e poi inserisci da lì.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
nuovi = [('Marta', 'Roma'), ('Nicola', 'Milano'), ('Olga', 'Torino')]
with conn.cursor() as cur:
    with cur.copy('COPY contatti (nome, citta) FROM STDIN') as copia:
        for riga in nuovi:
            copia.write_row(riga)
    print(cur.rowcount, 'righe copiate')
conn.commit()
```

```uscita
3 righe copiate
```

## Leggere una pagina con il totale {#py-pg-pagina}
sintassi: SELECT …, count(*) OVER () FROM … ORDER BY … LIMIT %s OFFSET %s
cosa: La funzione finestra `count(*) OVER ()` aggiunge a ogni riga il totale delle righe del filtro: una sola query dà la pagina e il numero di pagine.
cerca: paginazione pagination limit offset totale pagine count over window pagina successiva
concetto: dbcodice.pagina
livello: medio
vedi: dbcodice.node-pg-pagina, dbcodice.py-sqlite-pagina

`LIMIT` e `OFFSET` ricevono i numeri come parametri `%s`, come qualunque altro valore.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
righe = conn.execute(
    'SELECT nome, count(*) OVER () FROM contatti ORDER BY id LIMIT %s OFFSET %s',
    (3, 3),
).fetchall()
print([riga[0] for riga in righe], 'su', righe[0][1])
```

```uscita
['Luca', 'Sara', 'Paolo'] su 8
```

## Inserire oppure aggiornare con ON CONFLICT {#py-pg-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET … RETURNING …
cosa: Se la chiave c’è già, invece di un errore esegue l’aggiornamento. `RETURNING` restituisce la riga finale in entrambi i casi. Qui un contatore di visite.
cerca: upsert on conflict do update excluded returning insert or update merge contatore
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.py-sqlite-upsert, dbcodice.node-pg-upsert

Dentro `DO UPDATE` il nome della tabella indica il valore vecchio, `excluded` quello che volevi inserire.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
conn.execute('CREATE TABLE iscritti (email TEXT PRIMARY KEY, visite INTEGER NOT NULL DEFAULT 1)')
sql = """
    INSERT INTO iscritti (email) VALUES (%s)
    ON CONFLICT (email) DO UPDATE SET visite = iscritti.visite + 1 RETURNING visite
"""
conn.execute(sql, ('anna@example.com',))
print('visite:', conn.execute(sql, ('anna@example.com',)).fetchone()[0])
```

```uscita
visite: 2
```

## Salvare e interrogare una colonna JSONB {#py-pg-json}
sintassi: Jsonb(oggetto) · colonna @> %s · colonna ->> 'chiave'
cosa: `Jsonb` avvolge un dizionario o una lista per salvarlo come JSON; in lettura la colonna torna già come dizionario. `@>` cerca i documenti che contengono il frammento dato.
cerca: jsonb json Jsonb psycopg.types.json colonna contiene @> dizionario documento semi strutturati
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-pg-json, dbcodice.py-sqlite-json

Senza `Jsonb` un dizionario Python non viene accettato come parametro; una lista invece sarebbe presa per un array PostgreSQL.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
from psycopg.types.json import Jsonb

conn.execute('CREATE TABLE profili (id INTEGER PRIMARY KEY, dati JSONB NOT NULL)')
conn.execute('INSERT INTO profili VALUES (%s, %s)', (1, Jsonb({'lingue': ['it', 'en'], 'newsletter': True})))
conn.execute('INSERT INTO profili VALUES (%s, %s)', (2, Jsonb({'lingue': ['it'], 'newsletter': False})))
riga = conn.execute('SELECT id, dati FROM profili WHERE dati @> %s', (Jsonb({'newsletter': True}),)).fetchone()
print(riga[0], riga[1]['lingue'])
```

```uscita
1 ['it', 'en']
```

## Cercare nel testo con tsvector {#py-pg-ricerca-testo}
sintassi: to_tsvector('italian', testo) @@ websearch_to_tsquery('italian', %s)
cosa: PostgreSQL scompone il testo in radici di parole secondo la lingua: `treni` trova anche `treno`. `websearch_to_tsquery` accetta il testo dell’utente così com’è, anche con `or` e virgolette.
cerca: full text search tsvector tsquery websearch ricerca testuale italian stemming gin indice
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.node-pg-ricerca-testo, dbcodice.py-sqlite-fts

Per tabelle grandi crea un indice `GIN` sulla stessa espressione che usi nella query: altrimenti PostgreSQL non lo usa.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
conn.execute('CREATE TABLE appunti (id INTEGER PRIMARY KEY, titolo TEXT, testo TEXT)')
conn.execute("""INSERT INTO appunti VALUES (1, 'Spesa', 'comprare pane e latte'),
    (2, 'Viaggio', 'prenotare il treno per Roma'), (3, 'Riunione', 'preparare le slide del progetto')""")
righe = conn.execute(
    "SELECT titolo FROM appunti WHERE to_tsvector('italian', testo) @@ websearch_to_tsquery('italian', %s) ORDER BY id",
    ('treni or pane',),
)
print([riga[0] for riga in righe])
```

```uscita
['Spesa', 'Viaggio']
```

## Sommare e contare con GROUP BY {#py-pg-conta}
sintassi: SELECT …, sum(colonna) FROM … JOIN … GROUP BY … ORDER BY …
cosa: Somme e conteggi si fanno nel database. A differenza di Node, psycopg restituisce `count` e `sum` di interi come `int` normali: nessun cast da fare.
cerca: group by sum count aggregazione join totale minuti classifica avg
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-pg-conta, dbcodice.py-sqlite-conta

`avg` e le somme di `numeric` tornano come `Decimal`: per calcoli precisi lascialo così, per un `float` convertilo con `float()`.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
righe = conn.execute("""
    SELECT c.nome, sum(ch.minuti) FROM contatti c
    JOIN chiamate ch ON ch.contatto_id = c.id
    GROUP BY c.id ORDER BY 2 DESC LIMIT 3
""").fetchall()
print(righe)
```

```uscita
[('Giulia', 25), ('Marco', 22), ('Anna', 19)]
```

## Leggere righe con i figli già annidati {#py-pg-join}
sintassi: json_agg(colonna ORDER BY …) … GROUP BY …
cosa: `json_agg` raccoglie i valori del gruppo in un array JSON, che psycopg restituisce già come lista Python: un gruppo e i suoi membri arrivano in una sola riga.
cerca: json_agg join annidati uno a molti array gruppo membri nested aggregazione
concetto: dbcodice.relazione
livello: avanzato
vedi: dbcodice.node-pg-join, dbcodice.py-sqlite-join

Con `LEFT JOIN` i gruppi vuoti ricompaiono con `[None]`: filtra con `FILTER (WHERE c.id IS NOT NULL)`.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
righe = conn.execute("""
    SELECT g.nome, json_agg(c.nome ORDER BY c.nome) FROM gruppi g
    JOIN contatti c ON c.gruppo_id = g.id GROUP BY g.id ORDER BY g.id
""")
for gruppo, membri in righe:
    print(gruppo, membri)
```

```uscita
Famiglia ['Anna', 'Paolo']
Amici ['Elena', 'Giulia', 'Sara']
Lavoro ['Luca', 'Marco']
```

## Riconoscere il vincolo violato {#py-pg-vincolo}
sintassi: except errors.UniqueViolation | ForeignKeyViolation | NotNullViolation as errore: errore.diag.constraint_name
cosa: psycopg ha una classe di eccezione per ogni vincolo (`psycopg.errors`); `sqlstate` dà il codice e `diag.constraint_name` il nome del vincolo violato.
cerca: errors UniqueViolation ForeignKeyViolation NotNullViolation sqlstate diag constraint_name 23505 23503
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.py-pg-errore, dbcodice.py-sqlite-vincolo, dbcodice.node-pg-vincolo

Dopo un errore la transazione corrente è abortita: devi fare `conn.rollback()` prima di eseguire altri comandi sulla stessa connessione.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
from psycopg import errors

try:
    conn.execute('INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (%s, %s, %s)', (99, '2027-05-03', 5))
except errors.ForeignKeyViolation as errore:
    conn.rollback()
    print(errore.sqlstate, errore.diag.constraint_name)
```

```uscita
23503 chiamate_contatto_id_fkey
```

## Annullare solo una parte con transaction annidata {#py-pg-transazione-blocco}
sintassi: with conn.transaction(): … (annidato = SAVEPOINT)
cosa: `conn.transaction()` apre una transazione che si conferma a fine blocco e si annulla se esce un’eccezione. Un blocco dentro un altro diventa un SAVEPOINT: annulla solo la parte interna.
cerca: transaction blocco with savepoint annidata nested rollback parziale commit atomica psycopg
concetto: dbcodice.savepoint
livello: medio
vedi: dbcodice.py-pg-transazione, dbcodice.py-sqlite-savepoint, dbcodice.node-pg-transazione-funzione

È il modo consigliato da psycopg 3: più chiaro di `commit()` e `rollback()` a mano, e funziona anche con la connessione in `autocommit`.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
with conn.transaction():
    conn.execute('UPDATE contatti SET preferito = true WHERE id = 2')
    try:
        with conn.transaction():
            conn.execute("INSERT INTO gruppi (nome) VALUES ('Famiglia')")
    except psycopg.errors.UniqueViolation:
        print('gruppo già presente: annullato solo questo passo')
print(conn.execute('SELECT preferito FROM contatti WHERE id = 2').fetchone()[0])
```

```uscita
gruppo già presente: annullato solo questo passo
True
```

## Leggere un risultato enorme con un cursore {#py-pg-cursore}
sintassi: with conn.cursor(name='lettura') as cur: cur.itersize = n · for riga in cur
cosa: Un cursore con nome resta sul server e manda le righe a blocchi di `itersize`: la memoria del programma non cresce, anche con milioni di righe.
cerca: server side cursor named cursor itersize fetchmany stream grande risultato memoria iterare
livello: avanzato
vedi: dbcodice.py-pg-tutte

Il cursore con nome vive dentro una transazione: non usarlo con la connessione in `autocommit`, a meno che non lo apri con `withhold=True`.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
totale = 0
with conn.cursor(name='lettura') as cur:
    cur.itersize = 3
    cur.execute('SELECT id, nome FROM contatti ORDER BY id')
    for id, nome in cur:
        totale += id
print('somma degli id:', totale)
```

```uscita
somma degli id: 36
```

## Applicare le migrazioni in PostgreSQL {#py-pg-migrazioni}
sintassi: with conn.transaction(): conn.execute(migrazione); conn.execute('INSERT INTO migrazioni …')
cosa: Una tabella ricorda l’ultima versione applicata. Ogni migrazione e la sua registrazione stanno nella stessa transazione: in PostgreSQL anche `CREATE TABLE` e `ALTER TABLE` si annullano.
cerca: migrazioni migration schema versione alter table ddl transazionale aggiornare struttura
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.node-pg-migrazioni, dbcodice.py-sqlite-migrazioni

Se due istanze del programma partono insieme, proteggi le migrazioni con `SELECT pg_advisory_xact_lock(1)` all’inizio della transazione.

```python prepara
import os

import psycopg

conn = psycopg.connect(os.environ['DATABASE_URL'])
```

```python
migrazioni = [
    'CREATE TABLE appunti (id INTEGER PRIMARY KEY, testo TEXT NOT NULL)',
    'ALTER TABLE appunti ADD COLUMN creato TIMESTAMPTZ NOT NULL DEFAULT now()',
]
conn.execute('CREATE TABLE IF NOT EXISTS migrazioni (versione INTEGER PRIMARY KEY)')
corrente = conn.execute('SELECT coalesce(max(versione), 0) FROM migrazioni').fetchone()[0]
for numero in range(corrente, len(migrazioni)):
    with conn.transaction():
        conn.execute(migrazioni[numero])
        conn.execute('INSERT INTO migrazioni VALUES (%s)', (numero + 1,))
print('versione', conn.execute('SELECT max(versione) FROM migrazioni').fetchone()[0])
```

```uscita
versione 2
```

## Incapsulare l’accesso ai dati in un repository {#py-pg-repository}
sintassi: class RepositorioContatti: def __init__(self, conn) · def trova(self, id)
cosa: Una classe sola contiene l’SQL e restituisce oggetti tipati con `class_row`. Riceve la connessione dal costruttore: nei test si passa quella di un database di prova.
cerca: repository dao pattern classe accesso dati incapsulare dataclass class_row servizio
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.py-sqlite-repository, dbcodice.node-pg-repository, dbcodice.py-pg-oggetti

```python prepara
import os
from dataclasses import dataclass

import psycopg
from psycopg.rows import class_row

conn = psycopg.connect(os.environ['DATABASE_URL'])


@dataclass
class Contatto:
    id: int
    nome: str
    citta: str | None
```

```python
class RepositorioContatti:
    def __init__(self, conn):
        self.conn = conn

    def trova(self, id):
        with self.conn.cursor(row_factory=class_row(Contatto)) as cur:
            return cur.execute('SELECT id, nome, citta FROM contatti WHERE id = %s', (id,)).fetchone()


repo = RepositorioContatti(conn)
print(repo.trova(5), repo.trova(99))
```

```uscita
Contatto(id=5, nome='Sara', citta=None) None
```

## Riusare un comando preparato in psycopg {#py-pg-preparato}
sintassi: conn.execute(sql, parametri, prepare=True) · conn.prepare_threshold = n
cosa: Con `prepare=True` psycopg prepara il comando sul server alla prima chiamata e lo riusa alle successive. Senza l’opzione lo fa da solo dopo 5 esecuzioni dello stesso testo (`prepare_threshold`).
cerca: prepared statement prepare prepare_threshold riusare comando preparato piano query ripetuta pg_prepared_statements prestazioni
concetto: dbcodice.comando-preparato
livello: avanzato
vedi: dbcodice.py-pg-per-id, dbcodice.node-pg-preparato

Il testo SQL deve essere sempre lo stesso: cambiano solo i parametri. Con `prepare=False` la preparazione automatica si disattiva, utile dietro un pooler come PgBouncer in modalità transazione.

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    sql = 'SELECT nome FROM contatti WHERE id = %s'
    for id in (1, 3, 99):
        riga = conn.execute(sql, (id,), prepare=True).fetchone()
        print(id, riga[0] if riga else 'non trovato')
    print(conn.execute('SELECT count(*) FROM pg_prepared_statements').fetchone()[0], 'comando preparato')
```

## Leggere importi numeric senza arrotondamenti {#py-pg-decimali}
sintassi: Decimal('0.10') + Decimal('0.20') · numeric(10, 2)
cosa: psycopg restituisce le colonne `numeric` come `Decimal`, che somma i decimali senza errori. Con un `float` di Python `0.1 + 0.2` dà `0.30000000000000004`: per gli importi non usarlo.
cerca: numeric decimal Decimal importi soldi denaro precisione float arrotondamento quantize
concetto: dbcodice.decimali
livello: medio
vedi: dbcodice.py-pg-tipi, dbcodice.node-pg-decimali

Passa i parametri come `Decimal('19.99')`, mai come `float`: psycopg li scrive come `numeric` senza perdere precisione.

```python
import os
import psycopg

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    riga = conn.execute('SELECT 0.10::numeric(10, 2) + 0.20::numeric(10, 2)').fetchone()
    print(riga[0], type(riga[0]).__name__, 0.1 + 0.2)
```

## Dare un tempo massimo a una query in psycopg {#py-pg-timeout}
sintassi: conn.execute('SET statement_timeout = millisecondi') · except errors.QueryCanceled
cosa: `statement_timeout` fa annullare al server ogni comando che dura più del limite. psycopg lancia `QueryCanceled` (SQLSTATE `57014`): il programma può rispondere invece di restare appeso.
cerca: timeout statement_timeout query lenta QueryCanceled 57014 pg_sleep tempo massimo interrompere annullare options
concetto: dbcodice.timeout
livello: medio
vedi: dbcodice.node-pg-timeout, dbcodice.java-timeout

Per fissare il limite già alla connessione: `psycopg.connect(url, options='-c statement_timeout=2000')`.

```python
import os
import psycopg
from psycopg import errors

with psycopg.connect(os.environ['DATABASE_URL']) as conn:
    conn.execute('SET statement_timeout = 200')
    try:
        conn.execute('SELECT pg_sleep(2)')
    except errors.QueryCanceled as errore:
        print(errore.sqlstate)
```
