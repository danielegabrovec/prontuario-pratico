---
argomento: python-sqlalchemy-orm
titolo: SQLAlchemy 2 ORM
intro: L’ORM di SQLAlchemy 2: modelli con Mapped, Session, relazioni, cascata, JSON e vincoli, su SQLite in memoria e su PostgreSQL.
---

## Definire un modello con Mapped {#sa-orm-modello}
sintassi: class Contatto(Base): __tablename__ = '…' · campo: Mapped[tipo] = mapped_column(…)
cosa: Ogni classe che eredita da `DeclarativeBase` è una tabella. Il tipo in `Mapped[…]` decide la colonna: `Mapped[str]` è obbligatoria, `Mapped[str | None]` può essere vuota.
cerca: DeclarativeBase Mapped mapped_column modello tabella classe orm sqlalchemy __tablename__ create_all
concetto: dbcodice.modello
livello: base
vedi: dbcodice.sa-core-tabelle, dbcodice.orm-drizzle-modello, dbcodice.cs-ef-modello

`mapped_column` serve solo quando servono opzioni (`primary_key`, `String(100)`, `default`, `ForeignKey`); altrimenti il solo tipo è sufficiente.

```python prepara
from sqlalchemy import String, create_engine, inspect
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass
```

```python
class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]
    preferito: Mapped[bool] = mapped_column(default=False)


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
print([colonna['name'] for colonna in inspect(engine).get_columns('contatti')])
```

```uscita
['id', 'nome', 'citta', 'preferito']
```

## Lavorare con una Session {#sa-orm-sessione}
sintassi: with Session(engine) as sessione: … sessione.commit() · with Session(engine) as s, s.begin(): …
cosa: La `Session` raccoglie le modifiche agli oggetti e le scrive con `commit`. Con `s.begin()` il commit è automatico a fine blocco e c’è un rollback se esce un’eccezione.
cerca: Session commit rollback begin sessione unit of work flush transazione sqlalchemy
concetto: dbcodice.transazione
livello: base
vedi: dbcodice.sa-core-transazione, dbcodice.py-sqlite-transazione

Una sessione non è thread-safe e non va tenuta aperta a lungo: una per richiesta o per operazione, chiusa dal `with`.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
```

```python
from sqlalchemy import select

with Session(engine) as sessione:
    sessione.add(Contatto(nome='Anna', citta='Roma'))
    sessione.commit()

with Session(engine) as sessione, sessione.begin():
    sessione.add(Contatto(nome='Marco', citta='Milano'))
    print(sessione.scalars(select(Contatto.nome).order_by(Contatto.id)).all())
```

```uscita
['Anna', 'Marco']
```

## Inserire oggetti con add {#sa-orm-inserisci}
sintassi: sessione.add(oggetto) · sessione.add_all([…]) · sessione.commit()
cosa: `add` mette l’oggetto in coda; la riga viene scritta al `commit` (o al `flush`) e solo allora l’oggetto riceve l’`id` assegnato dal database.
cerca: add add_all flush commit id generato insert oggetto nuovo sessione inserire riga
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.sa-core-inserisci, dbcodice.orm-drizzle-inserisci

Per avere l’`id` prima del commit, ad esempio per collegare altri oggetti, usa `sessione.flush()`: scrive nella transazione, ma senza confermarla.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
```

```python
with Session(engine) as sessione:
    anna = Contatto(nome='Anna', citta='Roma')
    print('prima:', anna.id)
    sessione.add(anna)
    sessione.commit()
    print('dopo:', anna.id)
```

```uscita
prima: None
dopo: 1
```

## Leggere oggetti con select {#sa-orm-leggi}
sintassi: sessione.scalars(select(Classe).where(…).order_by(…)).all()
cosa: `select` con la classe restituisce oggetti interi. `scalars` toglie le righe intorno ai risultati: `.all()` dà la lista, `.first()` il primo o `None`, `.one()` esattamente uno.
cerca: select scalars all first one where order_by leggere oggetti query orm
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.sa-core-leggi, dbcodice.py-sqlite-tutte

Il vecchio `session.query(Classe)` funziona ancora, ma la forma con `select` è quella documentata per la 2.0 e uguale al Core.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add_all([
        Contatto(nome='Anna', citta='Roma'), Contatto(nome='Marco', citta='Milano'),
        Contatto(nome='Giulia', citta='Torino'), Contatto(nome='Luca', citta='Milano'),
    ])
    sessione.commit()
```

```python
from sqlalchemy import select

with Session(engine) as sessione:
    consulta = select(Contatto).where(Contatto.citta == 'Milano').order_by(Contatto.nome)
    for contatto in sessione.scalars(consulta):
        print(contatto.id, contatto.nome)
```

```uscita
4 Luca
2 Marco
```

## Leggere un oggetto per chiave primaria {#sa-orm-per-id}
sintassi: sessione.get(Classe, id) · sessione.scalar_one_or_none(select(…))
cosa: `get` cerca per chiave primaria e restituisce l’oggetto o `None`. Se l’oggetto è già nella sessione non fa nemmeno la query. Per altri campi si usa `select` con `scalar_one_or_none`.
cerca: get chiave primaria primary key id scalar_one_or_none None non trovato identity map
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.py-sqlite-per-id, dbcodice.sa-orm-leggi

`scalar_one_or_none()` dà errore se trova più di una riga: è un controllo utile quando il campo deve essere unico.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add_all([Contatto(nome='Anna', citta='Roma'), Contatto(nome='Marco', citta='Milano')])
    sessione.commit()
```

```python
from sqlalchemy import select

with Session(engine) as sessione:
    print(sessione.get(Contatto, 2).nome, sessione.get(Contatto, 99))
    marco = sessione.scalar(select(Contatto).where(Contatto.nome == 'Marco'))
    print(marco.citta)
```

```uscita
Marco None
Milano
```

## Aggiornare un oggetto cambiando i suoi campi {#sa-orm-aggiorna}
sintassi: oggetto.campo = valore · sessione.commit()
cosa: Cambi l’attributo e la sessione si accorge della modifica e al `commit` scrive l’`UPDATE`, solo per i campi cambiati. `sessione.dirty` elenca gli oggetti modificati.
cerca: update modificare attributo dirty unit of work commit aggiornare oggetto orm sqlalchemy
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.sa-core-aggiorna, dbcodice.orm-drizzle-aggiorna

Per aggiornare molte righe senza caricarle usa `sessione.execute(update(Contatto).where(…).values(…))`: una sola query, ma gli oggetti già in memoria non si aggiornano.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add_all([Contatto(nome='Anna', citta='Roma'), Contatto(nome='Marco', citta='Milano')])
    sessione.commit()
```

```python
with Session(engine) as sessione:
    marco = sessione.get(Contatto, 2)
    marco.citta = 'Torino'
    print('modificato:', marco in sessione.dirty)
    sessione.commit()
    print(sessione.get(Contatto, 2).citta)
```

```uscita
modificato: True
Torino
```

## Eliminare un oggetto {#sa-orm-elimina}
sintassi: sessione.delete(oggetto) · sessione.commit()
cosa: `delete` segna l’oggetto da eliminare; il `DELETE` parte al `commit`. Prima va letto dalla sessione, per esempio con `get`.
cerca: delete eliminare cancellare oggetto sessione commit orm sqlalchemy rimuovere riga
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.sa-core-elimina, dbcodice.sa-orm-cascata

Per eliminare molte righe senza leggerle: `sessione.execute(delete(Contatto).where(…))`.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add_all([Contatto(nome='Anna', citta='Roma'), Contatto(nome='Marco', citta='Milano')])
    sessione.commit()
```

```python
from sqlalchemy import func, select

with Session(engine) as sessione:
    sessione.delete(sessione.get(Contatto, 2))
    sessione.commit()
    print(sessione.scalar(select(func.count()).select_from(Contatto)), 'contatto rimasto')
```

```uscita
1 contatto rimasto
```

## Collegare due modelli con relationship {#sa-orm-relazione}
sintassi: relationship(back_populates='…') · select(Gruppo).options(selectinload(Gruppo.contatti))
cosa: `relationship` permette di passare da un oggetto ai collegati (`gruppo.contatti`, `contatto.gruppo`). Per leggere molti gruppi con i loro contatti usa `selectinload`: evita una query per ogni gruppo.
cerca: relationship back_populates selectinload joinedload lazy loading N+1 uno a molti
concetto: dbcodice.relazione
livello: medio
vedi: dbcodice.drizzle-relazioni, dbcodice.py-sqlite-join

Senza `selectinload` ogni accesso a `gruppo.contatti` lancia una nuova query (il problema «N+1»): con cento gruppi sono cento query.

```python prepara
from sqlalchemy import ForeignKey, String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Gruppo(Base):
    __tablename__ = 'gruppi'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    contatti: Mapped[list['Contatto']] = relationship(back_populates='gruppo', order_by='Contatto.id')


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    gruppo_id: Mapped[int | None] = mapped_column(ForeignKey('gruppi.id'))
    gruppo: Mapped['Gruppo | None'] = relationship(back_populates='contatti')


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    famiglia, amici, lavoro = Gruppo(nome='Famiglia'), Gruppo(nome='Amici'), Gruppo(nome='Lavoro')
    sessione.add_all([famiglia, amici, lavoro])
    sessione.add_all([
        Contatto(nome='Anna', gruppo=famiglia), Contatto(nome='Marco', gruppo=lavoro),
        Contatto(nome='Giulia', gruppo=amici), Contatto(nome='Luca', gruppo=lavoro),
    ])
    sessione.commit()
```

```python
from sqlalchemy import select
from sqlalchemy.orm import selectinload

with Session(engine) as sessione:
    consulta = select(Gruppo).options(selectinload(Gruppo.contatti)).order_by(Gruppo.id)
    for gruppo in sessione.scalars(consulta):
        print(gruppo.nome, [contatto.nome for contatto in gruppo.contatti])
```

```uscita
Famiglia ['Anna']
Amici ['Giulia']
Lavoro ['Marco', 'Luca']
```

## Eliminare un gruppo con i suoi contatti {#sa-orm-cascata}
sintassi: relationship(cascade='all, delete-orphan')
cosa: Con `cascade='all, delete-orphan'` eliminare il gruppo elimina anche i contatti collegati, e un contatto tolto dalla lista del gruppo viene eliminato. Senza, i contatti restano con `gruppo_id` vuoto.
cerca: cascade delete-orphan all relationship eliminare figli cascata orfani passive_deletes
concetto: dbcodice.elimina
livello: avanzato
vedi: dbcodice.sa-orm-relazione, dbcodice.sa-orm-elimina

La cascata dell’ORM agisce sugli oggetti caricati. Per delegarla al database (più veloce) dichiara `ondelete='CASCADE'` sulla chiave esterna e `passive_deletes=True` sulla relazione.

```python prepara
from sqlalchemy import ForeignKey, String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Gruppo(Base):
    __tablename__ = 'gruppi'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    contatti: Mapped[list['Contatto']] = relationship(back_populates='gruppo', cascade='all, delete-orphan')


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    gruppo_id: Mapped[int | None] = mapped_column(ForeignKey('gruppi.id'))
    gruppo: Mapped['Gruppo | None'] = relationship(back_populates='contatti')


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    lavoro = Gruppo(nome='Lavoro', contatti=[Contatto(nome='Marco'), Contatto(nome='Luca')])
    sessione.add_all([lavoro, Gruppo(nome='Amici', contatti=[Contatto(nome='Giulia')])])
    sessione.commit()
```

```python
from sqlalchemy import func, select

with Session(engine) as sessione:
    lavoro = sessione.scalars(select(Gruppo).where(Gruppo.nome == 'Lavoro')).one()
    sessione.delete(lavoro)
    sessione.commit()
    print(sessione.scalar(select(func.count()).select_from(Contatto)), 'contatto rimasto')
```

```uscita
1 contatto rimasto
```

## Salvare un dizionario in una colonna JSON {#sa-orm-json}
sintassi: dati: Mapped[dict] = mapped_column(JSON) · flag_modified(oggetto, 'dati')
cosa: Una colonna `JSON` salva dizionari e liste. La sessione si accorge solo se riassegni il campo: una modifica sul posto (`dati['lingue'].append(…)`) va segnalata con `flag_modified`.
cerca: JSON colonna dict Mapped flag_modified MutableDict mutazione modifica sul posto dati orm
concetto: dbcodice.json
livello: avanzato
vedi: dbcodice.sa-core-json, dbcodice.drizzle-json

Più comodo: riassegna un dizionario nuovo (`profilo.dati = {**profilo.dati, 'lingue': […]}`), oppure dichiara il tipo con `MutableDict.as_mutable(JSON)`.

```python prepara
from sqlalchemy import JSON, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Profilo(Base):
    __tablename__ = 'profili'

    id: Mapped[int] = mapped_column(primary_key=True)
    dati: Mapped[dict] = mapped_column(JSON)


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
```

```python
from sqlalchemy.orm.attributes import flag_modified

with Session(engine) as sessione:
    profilo = Profilo(dati={'lingue': ['it']})
    sessione.add(profilo)
    sessione.commit()
    profilo.dati['lingue'].append('en')
    flag_modified(profilo, 'dati')
    sessione.commit()
    print(sessione.get(Profilo, 1).dati)
```

```uscita
{'lingue': ['it', 'en']}
```

## Inserire o aggiornare con merge {#sa-orm-upsert}
sintassi: sessione.merge(oggetto)
cosa: `merge` cerca nel database un oggetto con la stessa chiave primaria: se c’è copia su di lui i campi, altrimenti lo inserisce. Restituisce l’oggetto gestito dalla sessione.
cerca: merge upsert insert or update chiave primaria get or create orm
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.sa-core-upsert

`merge` funziona solo con la chiave primaria. Per un campo unico diverso, come l’email, usa `on_conflict_do_update` del Core.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add(Contatto(nome='Anna', citta='Roma'))
    sessione.commit()
```

```python
from sqlalchemy import select

with Session(engine) as sessione:
    sessione.merge(Contatto(id=1, nome='Anna B.', citta='Torino'))
    sessione.merge(Contatto(id=2, nome='Marco', citta='Milano'))
    sessione.commit()
    print([(c.id, c.nome) for c in sessione.scalars(select(Contatto).order_by(Contatto.id))])
```

```uscita
[(1, 'Anna B.'), (2, 'Marco')]
```

## Mappare una tabella già esistente su PostgreSQL {#sa-orm-postgres}
sintassi: create_engine('postgresql+psycopg://…') · __tablename__ = 'tabella_esistente'
cosa: Per usare una tabella che esiste già dichiari il modello con lo stesso nome e le colonne che ti servono: non serve elencarle tutte. L’indirizzo del database sta in una variabile d’ambiente.
cerca: postgresql psycopg engine tabella esistente mapping legacy PG_SQLALCHEMY_URL orm modello parziale
concetto: dbcodice.modello
livello: medio
vedi: dbcodice.sa-core-pool, dbcodice.py-pg-apri

Non chiamare `create_all` su un database di produzione: le tabelle esistono già e vanno cambiate con le migrazioni.

```python prepara
import os

from sqlalchemy import create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]
    citta: Mapped[str | None]
```

```python
engine = create_engine(os.environ['PG_SQLALCHEMY_URL'])
with Session(engine) as sessione:
    consulta = select(Contatto).where(Contatto.citta == 'Roma').order_by(Contatto.nome)
    print([contatto.nome for contatto in sessione.scalars(consulta)])
engine.dispose()
```

```uscita
['Anna', 'Davide']
```

## Contare e raggruppare con l’ORM {#sa-orm-aggregazione}
sintassi: select(Classe.campo, func.count(Classe.id)).group_by(Classe.campo)
cosa: Con `select` puoi chiedere singole colonne e funzioni, non solo oggetti interi. Il risultato sono righe, da leggere con `sessione.execute(…).all()`.
cerca: group_by func count sum avg aggregazione orm select colonne conteggio raggruppare
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.sa-core-aggregazione, dbcodice.py-sqlite-conta

Usa `sessione.execute` quando selezioni colonne o funzioni; `sessione.scalars` quando selezioni una sola cosa, come un oggetto intero.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add_all([
        Contatto(nome='Anna', citta='Roma'), Contatto(nome='Marco', citta='Milano'),
        Contatto(nome='Giulia', citta='Torino'), Contatto(nome='Luca', citta='Milano'),
    ])
    sessione.commit()
```

```python
from sqlalchemy import func, select

consulta = (
    select(Contatto.citta, func.count(Contatto.id).label('n'))
    .group_by(Contatto.citta).order_by(func.count(Contatto.id).desc(), Contatto.citta)
)
with Session(engine) as sessione:
    print(sessione.execute(consulta).all())
```

```uscita
[('Milano', 2), ('Roma', 1), ('Torino', 1)]
```

## Gestire un vincolo violato {#sa-orm-vincolo}
sintassi: except IntegrityError: sessione.rollback()
cosa: Se un vincolo salta durante il `commit`, la sessione resta in uno stato inutilizzabile finché non chiami `rollback()`. Dopo il rollback puoi usarla di nuovo.
cerca: IntegrityError rollback PendingRollbackError unique vincolo sessione commit errore orm sqlalchemy
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.sa-core-vincolo, dbcodice.py-pg-vincolo

Dimenticare il `rollback()` dà un secondo errore, `PendingRollbackError`, alla query successiva: è il segno che la sessione era già rotta.

```python prepara
from sqlalchemy import String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Gruppo(Base):
    __tablename__ = 'gruppi'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100), unique=True)


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
```

```python
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

with Session(engine) as sessione:
    sessione.add_all([Gruppo(nome='Famiglia'), Gruppo(nome='Famiglia')])
    try:
        sessione.commit()
    except IntegrityError:
        sessione.rollback()
        print('duplicato: rollback eseguito')
    print(sessione.scalar(select(func.count()).select_from(Gruppo)), 'gruppi')
```

```uscita
duplicato: rollback eseguito
0 gruppi
```

## Incapsulare l’accesso ai dati in un repository {#sa-orm-repository}
sintassi: class RepositorioContatti: def __init__(self, sessione) · def trova(self, id)
cosa: Una classe sola conosce le query e restituisce oggetti del modello. Riceve la sessione dal costruttore: chi la chiama decide quando confermare, e nei test passa una sessione su SQLite in memoria.
cerca: repository dao pattern classe sessione accesso dati incapsulare unit of work servizio
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.py-sqlite-repository, dbcodice.py-pg-repository

Il repository non fa `commit`: la transazione appartiene al caso d’uso, che può usare più repository nello stesso `with Session`.

```python prepara
from sqlalchemy import String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Contatto(Base):
    __tablename__ = 'contatti'

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    citta: Mapped[str | None]


engine = create_engine('sqlite://')
Base.metadata.create_all(engine)
with Session(engine) as sessione:
    sessione.add_all([
        Contatto(nome='Anna', citta='Roma'), Contatto(nome='Marco', citta='Milano'), Contatto(nome='Luca', citta='Milano'),
    ])
    sessione.commit()
```

```python
class RepositorioContatti:
    def __init__(self, sessione):
        self.sessione = sessione

    def trova(self, id):
        return self.sessione.get(Contatto, id)

    def per_citta(self, citta):
        return self.sessione.scalars(select(Contatto).where(Contatto.citta == citta)).all()


with Session(engine) as sessione:
    repo = RepositorioContatti(sessione)
    print(repo.trova(1).nome, [c.nome for c in repo.per_citta('Milano')])
```

```uscita
Anna ['Marco', 'Luca']
```
