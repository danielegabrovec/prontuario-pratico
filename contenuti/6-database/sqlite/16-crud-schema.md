---
argomento: crud-schema
titolo: Dati · Schema e migrazioni
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Separare i reparti dai prodotti {#crud-reparto}
sintassi: normalizzazione
cosa: Assegna un codice stabile al reparto.
cerca: sqlite sql crud schema reparto normalizzazione
livello: medio
prova: esegui

Il vincolo univoco conserva il nome una sola volta e impedisce due reparti uguali.

```sql
PRAGMA foreign_keys=ON;
BEGIN IMMEDIATE;
CREATE TABLE reparti(
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
) STRICT;
```

## Collegare gli articoli al reparto {#crud-relazione}
sintassi: FOREIGN KEY
cosa: La riga conserva il codice del reparto.
cerca: sqlite sql crud schema relazione foreign key
livello: medio
prova: esegui

Attiva le chiavi esterne su ogni connessione e verifica l’ordine di creazione delle tabelle.

```sql
CREATE TABLE articoli(
  id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 2147483647),
  nome TEXT NOT NULL CHECK(length(trim(nome)) BETWEEN 1 AND 80),
  pezzi INTEGER NOT NULL CHECK(pezzi BETWEEN 0 AND 1000000),
  centesimi INTEGER NOT NULL CHECK(centesimi BETWEEN 0 AND 100000000),
  reparto_id INTEGER NOT NULL DEFAULT 1 REFERENCES reparti(id)
) STRICT;
```

## Caricare i dati della versione iniziale {#crud-campione}
sintassi: user_version
cosa: Inserisci prima i reparti e poi i tre prodotti.
cerca: sqlite sql crud schema campione user_version
livello: medio
prova: esegui

Il numero di versione appartiene allo schema e viene salvato nella transazione.

```sql
INSERT INTO reparti VALUES (1,'Varie'),(2,'Carta'),(3,'Scrittura');
INSERT INTO articoli VALUES (1,'Quaderno',4,250,2),(2,'Penna',2,120,3),(3,'Gomma',0,80,3);
PRAGMA user_version=1;
COMMIT;
```

## Aggiungere la versione senza perdere dati {#crud-migrazione}
sintassi: ALTER TABLE
cosa: Aggiungi il token di revisione e valorizza tutte le righe già presenti.
cerca: sqlite sql crud schema migrazione alter table
livello: medio
prova: esegui

Il programma genera un token nuovo anche per gli inserimenti successivi.

```sql
BEGIN IMMEDIATE;
ALTER TABLE articoli ADD COLUMN versione TEXT NOT NULL DEFAULT '';
UPDATE articoli SET versione=lower(hex(randomblob(16)));
CREATE INDEX ix_articoli_reparto ON articoli(reparto_id,pezzi,id);
```

## Impedire movimenti senza prodotto {#crud-movimenti}
sintassi: ON DELETE RESTRICT
cosa: La relazione impedisce di cancellare un articolo con movimenti.
cerca: sqlite sql crud schema movimenti on delete restrict
livello: medio
prova: esegui

Il caso di cancellazione HTTP del laboratorio usa un prodotto appena creato senza movimenti.

```sql
CREATE TABLE movimenti(
  id INTEGER PRIMARY KEY,
  articolo_id INTEGER NOT NULL REFERENCES articoli(id) ON DELETE RESTRICT,
  delta INTEGER NOT NULL CHECK(delta<>0),
  causale TEXT NOT NULL
) STRICT;
CREATE INDEX ix_movimenti_articolo ON movimenti(articolo_id,id);
```

## Aprire un file esistente in modo esplicito {#crud-apri}
sintassi: mode rw
cosa: Un percorso errato deve produrre un errore.
cerca: sqlite python crud schema apri mode rw
livello: medio
prova: esegui

La modalità rw impedisce la creazione involontaria di un archivio vuoto.

```python
def apri(file, modo="rw"):
    uri = Path(file).resolve().as_uri() + "?mode=" + modo
    db = sqlite3.connect(uri, uri=True, timeout=5)
    db.execute("PRAGMA foreign_keys=ON")
    return db
```

## Applicare una migrazione una sola volta {#crud-ordine}
sintassi: executescript
cosa: Leggi user_version e rifiuta versioni sconosciute.
cerca: sqlite python crud schema ordine executescript
livello: medio
prova: esegui

Una seconda chiamata sullo schema aggiornato non esegue nuovamente ALTER TABLE.

```python
def migra(db):
    versione = db.execute("PRAGMA user_version").fetchone()[0]
    if versione == 2:
        return
    if versione != 1:
        raise ValueError("Versione di partenza non supportata")
    try:
        db.executescript((BASE/"schema/02-versioni.sql").read_text(encoding="utf8"))
    except sqlite3.Error:
        db.rollback()
        raise
```

## Creare un nuovo archivio con WAL {#crud-crea}
sintassi: journal_mode WAL
cosa: Richiedi un nome libero e applica i due passaggi in ordine.
cerca: sqlite python crud schema crea journal_mode wal
livello: medio
prova: esegui

Il controllo finale comprende integrità, relazioni e indice testuale.

```python
def crea(file):
    Path(file).touch(exist_ok=False)
    with closing(apri(file)) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript((BASE/"schema/01-base.sql").read_text(encoding="utf8"))
        migra(db)
        verifica(db)
```

## Registrare uscita e saldo insieme {#crud-scarico}
sintassi: transazione
cosa: Sottrai solo quando la giacenza è sufficiente.
cerca: sqlite python crud schema scarico transazione
livello: medio
prova: esegui

Scrivi il movimento nella stessa transazione e cambia la versione per invalidare eventuali letture precedenti.

```python
def scarica(db, codice, quantita):
    if type(quantita) is not int or quantita <= 0:
        raise ValueError("Richiesta non valida")
    with db:
        cmd = db.execute("UPDATE articoli SET pezzi=pezzi-?,versione=lower(hex(randomblob(16))) "
                         "WHERE id=? AND pezzi>=?", (quantita, codice, quantita))
        if cmd.rowcount != 1:
            raise ValueError("Scorta insufficiente o articolo assente")
        db.execute("INSERT INTO movimenti(articolo_id,delta,causale) VALUES(?,?,'uscita')",
                   (codice, -quantita))
```
