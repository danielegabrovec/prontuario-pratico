---
argomento: python-sqlalchemy-core
titolo: SQLAlchemy 2 Core
intro: Il livello Core di SQLAlchemy 2: tabelle e query costruite con funzioni Python, transazioni, upsert e pool, su SQLite in memoria e su PostgreSQL.
---

## Collegarsi con create_engine {#sa-core-connetti}
sintassi: create_engine('dialetto+driver://utente:password@host/database') · engine.connect()
cosa: L’`Engine` tiene l’indirizzo e un pool di connessioni; `connect()` ne presta una. `text()` esegue SQL scritto a mano. Il dialetto sta all’inizio dell’indirizzo.
cerca: create_engine engine connessione url dialetto driver text scalar sqlalchemy connect collegarsi connettersi
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.sa-core-pool, dbcodice.py-pg-apri, dbcodice.py-sqlite-apri

L’engine si crea una volta per programma. Per PostgreSQL con psycopg 3: `postgresql+psycopg://utente:password@host/database`; per SQLite in memoria: `sqlite://`.

```python
from sqlalchemy import create_engine, text

engine = create_engine('sqlite://')
with engine.connect() as conn:
    print(conn.execute(text('SELECT 1 + 1')).scalar())
print(engine.dialect.name)
```

```uscita
2
sqlite
```

## Descrivere le tabelle con MetaData {#sa-core-tabelle}
sintassi: Table('nome', metadata, Column('col', Tipo, …)) · metadata.create_all(engine)
cosa: Le tabelle sono oggetti Python in un `MetaData`. `create_all` crea quelle che mancano e lascia stare le altre; con `inspect` si controlla che cosa c’è nel database.
cerca: Table Column MetaData create_all ForeignKey primary_key nullable unique inspect tabelle schema
concetto: dbcodice.crea-tabella
livello: base
vedi: dbcodice.sa-orm-modello, dbcodice.py-sqlite-crea-tabella

`create_all` non modifica le tabelle esistenti: per cambiare le colonne servono le migrazioni.

```python
from sqlalchemy import Boolean, Column, ForeignKey, Integer, MetaData, String, Table, create_engine, inspect

engine = create_engine('sqlite://')
metadata = MetaData()
gruppi = Table('gruppi', metadata, Column('id', Integer, primary_key=True), Column('nome', String, nullable=False, unique=True))
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False),
    Column('gruppo_id', ForeignKey('gruppi.id')), Column('preferito', Boolean, default=False),
)
metadata.create_all(engine)
print(inspect(engine).get_table_names())
```

```uscita
['contatti', 'gruppi']
```

## Inserire una riga {#sa-core-inserisci}
sintassi: conn.execute(insert(tabella).values(colonna=valore)) · risultato.inserted_primary_key
cosa: `insert().values()` costruisce il comando e i valori viaggiano come parametri. `inserted_primary_key` restituisce l’`id` generato, in una tupla.
cerca: insert values inserted_primary_key rowcount returning inserire riga nuova scrivere
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.py-sqlite-inserisci, dbcodice.sa-core-blocchi

Con PostgreSQL e SQLite recenti `.returning(contatti.c.id)` restituisce l’`id` in una sola andata e ritorno.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False),
    Column('cognome', String), Column('citta', String),
)
metadata.create_all(engine)
```

```python
from sqlalchemy import insert

with engine.begin() as conn:
    risultato = conn.execute(insert(contatti).values(nome='Elena', citta='Bologna'))
    print(risultato.inserted_primary_key, risultato.rowcount)
```

```uscita
(1,) 1
```

## Inserire molte righe insieme {#sa-core-blocchi}
sintassi: conn.execute(insert(tabella), [{…}, {…}, …])
cosa: Passando una lista di dizionari come secondo argomento, SQLAlchemy esegue l’inserimento in blocco (`executemany`): un comando per tutte le righe, tutte con gli stessi campi.
cerca: insert executemany lista dizionari bulk batch molte righe importare caricare dati insertmanyvalues
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.py-sqlite-blocchi, dbcodice.py-pg-blocchi

Tutti i dizionari devono avere le stesse chiavi: se una riga ha una chiave in più, SQLAlchemy dà errore invece di ignorarla.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False), Column('citta', String),
)
metadata.create_all(engine)
```

```python
from sqlalchemy import func, insert, select

nuovi = [{'nome': 'Marta', 'citta': 'Roma'}, {'nome': 'Nicola', 'citta': 'Milano'}, {'nome': 'Olga', 'citta': 'Torino'}]
with engine.begin() as conn:
    conn.execute(insert(contatti), nuovi)
    print(conn.execute(select(func.count()).select_from(contatti)).scalar())
```

```uscita
3
```

## Leggere righe con select {#sa-core-leggi}
sintassi: select(tabella.c.col, …).where(…).order_by(…) · conn.execute(consulta).all()
cosa: `select` costruisce la query a catena; `execute` la esegue. Le righe si leggono per nome (`riga.nome`) o come dizionari con `.mappings()`. Le colonne si chiamano con `tabella.c.nome`.
cerca: select where order_by all mappings scalars first riga colonne query builder leggere
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.py-sqlite-tutte, dbcodice.sa-orm-leggi

`.first()` restituisce la prima riga o `None`; `.scalar_one()` pretende esattamente una riga con una sola colonna e dà errore altrimenti.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, insert

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False),
    Column('cognome', String), Column('citta', String),
)
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(contatti), [
        {'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'},
        {'nome': 'Giulia', 'citta': 'Torino'}, {'nome': 'Luca', 'citta': 'Milano'}, {'nome': 'Sara', 'citta': None},
    ])
```

```python
from sqlalchemy import select

consulta = select(contatti.c.nome, contatti.c.citta).where(contatti.c.citta == 'Milano').order_by(contatti.c.nome)
with engine.connect() as conn:
    for riga in conn.execute(consulta):
        print(riga.nome, riga.citta)
    print(conn.execute(consulta).mappings().all())
```

```uscita
Luca Milano
Marco Milano
[{'nome': 'Luca', 'citta': 'Milano'}, {'nome': 'Marco', 'citta': 'Milano'}]
```

## Scrivere SQL a mano con parametri {#sa-core-parametri}
sintassi: conn.execute(text('… WHERE col = :nome'), {'nome': valore})
cosa: `text()` accetta SQL scritto da te; i segnaposto `:nome` sono parametri veri, che SQLAlchemy passa al driver senza incollarli nel testo. Funziona con qualunque database.
cerca: text bindparam :nome parametri sql grezzo raw query execute scalars sql injection
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.sicurezza-parametri, dbcodice.py-sqlite-per-id

Per un elenco di valori (`IN`) usa `bindparam('ids', expanding=True)`: crea un segnaposto per ogni elemento.

```python prepara
from sqlalchemy import create_engine, text

engine = create_engine('sqlite://')
with engine.begin() as conn:
    conn.execute(text('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, citta TEXT)'))
    conn.execute(text("INSERT INTO contatti (nome, citta) VALUES ('Anna', 'Roma'), ('Marco', 'Milano'), ('Luca', 'Milano')"))
```

```python
from sqlalchemy import text

with engine.connect() as conn:
    sql = text('SELECT nome FROM contatti WHERE citta = :citta ORDER BY nome')
    print(conn.execute(sql, {'citta': 'Milano'}).scalars().all())
```

```uscita
['Luca', 'Marco']
```

## Aggiornare righe con update {#sa-core-aggiorna}
sintassi: conn.execute(update(tabella).where(…).values(colonna=valore)) · risultato.rowcount
cosa: `update().where().values()` costruisce l’`UPDATE`; `rowcount` dice quante righe ha toccato. Senza `where` le modifica tutte.
cerca: update where values rowcount aggiornare modificare righe set sqlalchemy
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.py-sqlite-aggiorna, dbcodice.sa-orm-aggiorna

Per partire dal valore vecchio usa l’espressione della colonna: `.values(minuti=chiamate.c.minuti + 5)`.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, insert

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False), Column('citta', String),
)
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(contatti), [{'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Sara', 'citta': None}])
```

```python
from sqlalchemy import select, update

with engine.begin() as conn:
    esito = conn.execute(update(contatti).where(contatti.c.nome == 'Sara').values(citta='Napoli'))
    print('righe modificate:', esito.rowcount)
    print(conn.execute(select(contatti.c.citta).where(contatti.c.nome == 'Sara')).scalar_one())
```

```uscita
righe modificate: 1
Napoli
```

## Eliminare righe con delete {#sa-core-elimina}
sintassi: conn.execute(delete(tabella).where(…)) · risultato.rowcount
cosa: `delete().where()` costruisce il `DELETE`; `rowcount` dice quante righe ha tolto. Senza `where` svuota la tabella.
cerca: delete where rowcount eliminare cancellare rimuovere righe sqlalchemy
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.py-sqlite-elimina, dbcodice.sa-orm-elimina

Una riga che altre tabelle richiamano con una chiave esterna non si può eliminare finché quelle righe esistono.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, insert

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False), Column('citta', String),
)
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(contatti), [
        {'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'}, {'nome': 'Luca', 'citta': 'Milano'},
    ])
```

```python
from sqlalchemy import delete, func, select

with engine.begin() as conn:
    esito = conn.execute(delete(contatti).where(contatti.c.citta == 'Milano'))
    rimaste = conn.execute(select(func.count()).select_from(contatti)).scalar()
    print('eliminate:', esito.rowcount, '- rimaste:', rimaste)
```

```uscita
eliminate: 2 - rimaste: 1
```

## Fare più scritture tutto o niente {#sa-core-transazione}
sintassi: with engine.begin() as conn: … (commit a fine blocco, rollback se c’è un’eccezione)
cosa: `engine.begin()` apre una connessione e una transazione: conferma se il blocco finisce bene, annulla se esce un’eccezione. Con `engine.connect()` il commit si chiama a mano: `conn.commit()`.
cerca: begin commit rollback transazione with engine.begin connect atomica tutto o niente
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.py-sqlite-transazione, dbcodice.sa-orm-sessione

In SQLAlchemy 2 una connessione con `connect()` che non chiama `commit()` annulla le scritture alla chiusura: è la differenza più comune con le versioni 1.x.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, insert

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table(
    'contatti', metadata,
    Column('id', Integer, primary_key=True), Column('nome', String, nullable=False), Column('citta', String),
)
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(contatti), [{'nome': 'Anna', 'citta': 'Roma'}])
```

```python
from sqlalchemy import insert, select, update
from sqlalchemy.exc import IntegrityError

try:
    with engine.begin() as conn:
        conn.execute(update(contatti).where(contatti.c.nome == 'Anna').values(citta='Torino'))
        conn.execute(insert(contatti).values(nome=None))
except IntegrityError:
    print('transazione annullata')
with engine.connect() as conn:
    print(conn.execute(select(contatti.c.citta)).scalar_one())
```

```uscita
transazione annullata
Roma
```

## Inserire oppure aggiornare {#sa-core-upsert}
sintassi: insert(tabella).values(…).on_conflict_do_update(index_elements=[…], set_={…})
cosa: Ogni dialetto ha il suo `insert` con `on_conflict_do_update`: se la chiave esiste già aggiorna invece di dare errore. Importa quello giusto: `sqlalchemy.dialects.sqlite` o `…postgresql`.
cerca: upsert on_conflict_do_update on_conflict_do_nothing index_elements set_ insert or update dialects
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.py-sqlite-upsert, dbcodice.py-pg-upsert

Con MariaDB e MySQL il metodo si chiama `on_duplicate_key_update`, in `sqlalchemy.dialects.mysql`.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine

engine = create_engine('sqlite://')
metadata = MetaData()
iscritti = Table('iscritti', metadata, Column('email', String, primary_key=True), Column('visite', Integer))
metadata.create_all(engine)
```

```python
from sqlalchemy import select
from sqlalchemy.dialects.sqlite import insert

sql = insert(iscritti).values(email='anna@example.com', visite=1)
sql = sql.on_conflict_do_update(index_elements=['email'], set_={'visite': iscritti.c.visite + 1})
with engine.begin() as conn:
    conn.execute(sql)
    conn.execute(sql)
    print('visite:', conn.execute(select(iscritti.c.visite)).scalar_one())
```

```uscita
visite: 2
```

## Sommare e contare con join e group_by {#sa-core-aggregazione}
sintassi: select(col, func.sum(col2)).join(tabella, condizione).group_by(col).order_by(desc('etichetta'))
cosa: `func.sum`, `func.count`, `func.avg` generano le funzioni di aggregazione; `label` dà un nome alla colonna calcolata e `join` collega le tabelle con la condizione scritta da te.
cerca: func sum count avg group_by join label desc aggregazione totale classifica minuti
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.py-sqlite-conta, dbcodice.drizzle-aggregazione

Se la condizione di `join` coincide con una chiave esterna dichiarata, puoi ometterla: `.join(chiamate)` la ricava da solo.

```python prepara
from sqlalchemy import Column, ForeignKey, Integer, MetaData, String, Table, create_engine, insert

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table('contatti', metadata, Column('id', Integer, primary_key=True), Column('nome', String))
chiamate = Table(
    'chiamate', metadata,
    Column('id', Integer, primary_key=True), Column('contatto_id', ForeignKey('contatti.id')), Column('minuti', Integer),
)
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(contatti), [{'nome': 'Anna'}, {'nome': 'Marco'}, {'nome': 'Giulia'}])
    conn.execute(insert(chiamate), [
        {'contatto_id': 1, 'minuti': 12}, {'contatto_id': 2, 'minuti': 4}, {'contatto_id': 1, 'minuti': 7},
        {'contatto_id': 3, 'minuti': 25}, {'contatto_id': 2, 'minuti': 18},
    ])
```

```python
from sqlalchemy import desc, func, select

consulta = (
    select(contatti.c.nome, func.sum(chiamate.c.minuti).label('minuti'))
    .join(chiamate, chiamate.c.contatto_id == contatti.c.id)
    .group_by(contatti.c.id).order_by(desc('minuti'))
)
with engine.connect() as conn:
    print(conn.execute(consulta).all())
```

```uscita
[('Giulia', 25), ('Marco', 22), ('Anna', 19)]
```

## Leggere i risultati a pagine {#sa-core-pagina}
sintassi: select(…).order_by(…).limit(grandezza).offset((pagina - 1) * grandezza)
cosa: `limit` e `offset` si aggiungono in catena alla query; il numero della pagina diventa il salto. Serve sempre un `order_by`, altrimenti l’ordine delle pagine non è garantito.
cerca: paginazione pagination limit offset pagina successiva skip select order_by
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.py-sqlite-pagina, dbcodice.drizzle-pagina

Per tabelle grandi sostituisci `offset` con `where(tabella.c.id > ultimo_id)`: il costo non cresce con il numero della pagina.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine, insert

engine = create_engine('sqlite://')
metadata = MetaData()
contatti = Table('contatti', metadata, Column('id', Integer, primary_key=True), Column('nome', String))
metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(insert(contatti), [{'nome': nome} for nome in ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']])
```

```python
from sqlalchemy import select


def pagina(numero, grandezza=2):
    consulta = select(contatti.c.nome).order_by(contatti.c.id).limit(grandezza).offset((numero - 1) * grandezza)
    with engine.connect() as conn:
        return conn.execute(consulta).scalars().all()


print(pagina(1), pagina(3))
```

```uscita
['Anna', 'Marco'] ['Sara']
```

## Riconoscere il vincolo violato {#sa-core-vincolo}
sintassi: except IntegrityError as errore: errore.orig
cosa: SQLAlchemy avvolge ogni errore del driver in una sua eccezione: i vincoli violati sono `IntegrityError`. L’errore originale del driver, con i codici del database, sta in `errore.orig`.
cerca: IntegrityError orig sqlstate sqlite_errorname vincolo unique foreign key violation sqlalchemy.exc
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.py-sqlite-vincolo, dbcodice.py-pg-vincolo

Con psycopg e PostgreSQL il codice è in `errore.orig.sqlstate` (`23505`, `23503`…); con `sqlite3`, in `errore.orig.sqlite_errorname`.

```python prepara
from sqlalchemy import Column, Integer, MetaData, String, Table, create_engine

engine = create_engine('sqlite://')
metadata = MetaData()
gruppi = Table('gruppi', metadata, Column('id', Integer, primary_key=True), Column('nome', String, nullable=False, unique=True))
metadata.create_all(engine)
```

```python
from sqlalchemy import insert
from sqlalchemy.exc import IntegrityError

try:
    with engine.begin() as conn:
        conn.execute(insert(gruppi), [{'nome': 'Famiglia'}, {'nome': 'Famiglia'}])
except IntegrityError as errore:
    print(type(errore.orig).__name__, errore.orig.sqlite_errorname)
```

```uscita
IntegrityError SQLITE_CONSTRAINT_UNIQUE
```

## Salvare e interrogare una colonna JSON {#sa-core-json}
sintassi: Column('dati', JSON) · colonna['chiave'].as_boolean() · colonna['lista'][1].as_string()
cosa: Il tipo `JSON` salva dizionari e liste e li restituisce come oggetti Python. Con le parentesi quadre si entra nel documento e `as_boolean`, `as_string` convertono il valore per i confronti.
cerca: JSON colonna as_boolean as_string as_integer json_extract dizionario documento semi strutturati JSONB
concetto: dbcodice.json
livello: medio
vedi: dbcodice.py-sqlite-json, dbcodice.py-pg-json, dbcodice.drizzle-json

Su PostgreSQL usa `sqlalchemy.dialects.postgresql.JSONB`: aggiunge `contains` (`@>`) e gli indici GIN.

```python prepara
from sqlalchemy import JSON, Column, Integer, MetaData, Table, create_engine

engine = create_engine('sqlite://')
metadata = MetaData()
profili = Table('profili', metadata, Column('id', Integer, primary_key=True), Column('dati', JSON))
metadata.create_all(engine)
```

```python
from sqlalchemy import insert, select

with engine.begin() as conn:
    conn.execute(insert(profili), [
        {'dati': {'lingue': ['it', 'en'], 'newsletter': True}},
        {'dati': {'lingue': ['it'], 'newsletter': False}},
    ])
    consulta = select(profili.c.id, profili.c.dati['lingue'][1].as_string()).where(profili.c.dati['newsletter'].as_boolean())
    print(conn.execute(consulta).all())
```

```uscita
[(1, 'en')]
```

## Limitare le connessioni dell’engine {#sa-core-pool}
sintassi: create_engine(url, pool_size=5, max_overflow=10, pool_pre_ping=True)
cosa: L’engine riusa le connessioni con un pool: `pool_size` ne tiene aperte, `max_overflow` ne permette di extra nei picchi, `pool_pre_ping` verifica che siano vive prima di prestarle.
cerca: pool_size max_overflow pool_pre_ping QueuePool connessioni limite dispose pool_recycle timeout
concetto: dbcodice.pool
livello: avanzato
vedi: dbcodice.node-pg-pool, dbcodice.sa-core-connetti

Con SQLite in memoria il pool è speciale (una sola connessione per thread) e queste opzioni non valgono. Con più processi (worker di un server) ogni processo ha il suo engine e il suo pool: il totale delle connessioni si moltiplica.

```python
import os

from sqlalchemy import create_engine, text

engine = create_engine(os.environ['PG_SQLALCHEMY_URL'], pool_size=3, max_overflow=2, pool_pre_ping=True)
with engine.connect() as conn:
    print(conn.execute(text('SELECT count(*) FROM contatti')).scalar())
print(engine.pool.size(), engine.pool.checkedin())
engine.dispose()
```

```uscita
8
3 1
```
