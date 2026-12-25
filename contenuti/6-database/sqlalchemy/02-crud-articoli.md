---
argomento: crud-articoli
titolo: Dati · Operazioni con SQLAlchemy
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Configurare SQLAlchemy {#crud-apri}
sintassi: create_engine
cosa: Imposta l’evento di apertura prima di creare una sessione.
cerca: sqlalchemy python crud orm apri create_engine articoli
livello: medio
prova: esegui

Le chiavi esterne vanno abilitate su ogni connessione SQLite.

```python
if not __debug__:
    raise RuntimeError("Avvia il collaudo senza -O")
db = create_engine(URL.create("sqlite", database=str(Path(file).resolve(strict=True))))
event.listen(db, "connect", lambda conn, _: conn.execute("PRAGMA foreign_keys=ON"))
prima, dopo = uuid4().hex, uuid4().hex
```

## Inserire un prodotto con SQLAlchemy {#crud-crea}
sintassi: Session.add
cosa: Inserire con SQLAlchemy.
cerca: sqlalchemy python crud orm crea session add articoli
livello: medio
prova: esegui

Usa il blocco begin per confermare al termine o annullare in caso di eccezione.

```python
with Session(db) as s, s.begin():
    s.add(Articolo(id=20, nome="Agenda", pezzi=1, centesimi=125, reparto_id=2, versione=prima))
```

## Leggere un prodotto con SQLAlchemy {#crud-leggi}
sintassi: scalars
cosa: Richiedi un solo risultato e segui la relazione verso il reparto Carta.
cerca: sqlalchemy python crud orm leggi scalars articoli
livello: medio
prova: esegui

Controlla che la sessione sia ancora attiva.

```python
with Session(db) as s, s.begin():
    q = select(Articolo).where(Articolo.id == 20)
    p = s.scalars(q).one()
    assert p.nome == "Agenda" and p.reparto.nome == "Carta"
```

## Aggiornare un prodotto con SQLAlchemy {#crud-modifica}
sintassi: update
cosa: Associa la versione al filtro.
cerca: sqlalchemy python crud orm modifica update articoli
livello: medio
prova: esegui

La seconda esecuzione con il vecchio valore non modifica righe.

```python
comando = update(Articolo).where(Articolo.id == 20, Articolo.versione == prima)
assert s.execute(comando.values(pezzi=3, versione=dopo)).rowcount == 1
assert s.execute(comando.values(pezzi=8)).rowcount == 0
```

## Eseguire il rollback con SQLAlchemy {#crud-annulla}
sintassi: begin_nested
cosa: Annulla solo il salvataggio interno.
cerca: sqlalchemy python crud orm annulla begin_nested articoli
livello: medio
prova: esegui

La transazione esterna rimane utilizzabile e legge tre pezzi.

```python
with Session(db) as s:
    with s.begin():
        with s.begin_nested() as salva:
            s.execute(update(Articolo).where(Articolo.id == 20).values(pezzi=99))
            salva.rollback()
        assert s.get(Articolo, 20).pezzi == 3
```

## Eliminare un prodotto con SQLAlchemy {#crud-elimina}
sintassi: delete
cosa: La DELETE include la versione corretta.
cerca: sqlalchemy python crud orm elimina delete articoli
livello: medio
prova: esegui

Una nuova sessione controlla l’assenza del prodotto.

```python
            r = s.execute(delete(Articolo).where(Articolo.id == 20, Articolo.versione == dopo))
            assert r.rowcount == 1
    with Session(db) as s:
        assert s.get(Articolo, 20) is None
    print("SQLAlchemy OK")
finally:
    db.dispose()
```
