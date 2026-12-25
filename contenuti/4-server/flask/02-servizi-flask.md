---
argomento: servizi-flask
titolo: API · Flask
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs flask e apri il collegamento locale mostrato nella console.
---

## Configurare Flask, SQLite e SQLAlchemy {#servizi-connessione}
sintassi: create_engine
cosa: Crea un motore per il processo e registra l’attivazione dei vincoli per ogni nuova connessione.
cerca: flask python api backend create_engine connessione sqlite crud database scorte
livello: medio
prova: esegui

URL.create accetta il percorso del file separatamente dalla sintassi dell’URL.

```python
app = Flask(__name__,static_folder=None)
app.config.update(MAX_CONTENT_LENGTH=16384,TRUSTED_HOSTS=["127.0.0.1"])
motore = create_engine(URL.create("sqlite",database=str(archivio())),connect_args={"timeout":5})


@event.listens_for(motore,"connect")
def vincoli(connessione,_):
    connessione.execute("PRAGMA foreign_keys=ON")
```

## Descrivere la tabella con Mapped {#servizi-modello}
sintassi: DeclarativeBase
cosa: Indica i tipi dei campi e la chiave primaria nel modello.
cerca: flask python api backend declarativebase modello sqlite crud database scorte
livello: medio
prova: esegui

Esporta esplicitamente le cinque proprietà pubbliche invece di serializzare lo stato interno della sessione.

```python
class Articolo(Base):
    __tablename__ = "articoli"
    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]
    pezzi: Mapped[int]
    centesimi: Mapped[int]
    versione: Mapped[str]

    def dati(self):
        return {k:getattr(self,k) for k in ("id","nome","pezzi","centesimi","versione")}
```

## Associare metodi e URL in Flask {#servizi-rotte}
sintassi: app.route
cosa: La raccolta riceve GET e POST, la risorsa riceve GET, PUT e DELETE.
cerca: flask python api backend app route rotte sqlite crud database scorte
livello: medio
prova: esegui

Consegna al dominio il metodo, i parametri e una funzione che legge il corpo solo se richiesto.

```python
@app.route("/articoli",methods=["GET","POST"])
@app.route("/articoli/<int:codice>",methods=["GET","PUT","DELETE"])
def vista(codice=None):
    try:
        stato,dati = operazione(sys.modules[__name__],request.method,codice,request.headers,
                                request.args,request.get_data)
```

## Autorizzare prima della lettura in Flask {#servizi-accesso}
sintassi: request.headers
cosa: Controlla la chiave all’ingresso della funzione comune.
cerca: flask python api backend request headers accesso sqlite crud database scorte
livello: medio
prova: esegui

Anche una richiesta di sola lettura deve superare il controllo prima di interrogare il database.

```python
def operazione(db,metodo,codice,headers,parametri,leggi):
    autorizza(headers)
    if codice is not None and not 1 <= codice <= 2147483647:
        raise Rifiuto(422)
    if metodo=="GET":
        if codice is None:
            return 200,ricerca(parametri,db.elenco)
        p = db.leggi(codice)
        if p is None:
            raise Rifiuto(404)
        return 200,p
```

## Comporre select e filtri SQLAlchemy {#servizi-filtro}
sintassi: Session.scalars
cosa: Applica la soglia dell’ID e l’intervallo di quantità nella query.
cerca: flask python api backend session scalars filtro sqlite crud database scorte
livello: medio
prova: esegui

Trasforma ogni entità in dati indipendenti mentre la sessione è ancora aperta.

```python
def elenco(minimo,massimo,dopo):
    q = select(Articolo).where(Articolo.id>dopo,Articolo.pezzi.between(minimo,massimo)).order_by(Articolo.id)
    with Session(motore) as sessione:
        return [r.dati() for r in sessione.scalars(q)]
```

## Recuperare un record con Session.get {#servizi-lettura}
sintassi: Session.get
cosa: Passa il tipo mappato e la chiave alla sessione.
cerca: flask python api backend session get lettura sqlite crud database scorte
livello: medio
prova: esegui

Estrai i valori prima della chiusura per non dover riaprire la connessione durante la risposta.

```python
def leggi(codice):
    with Session(motore) as sessione:
        p = sessione.get(Articolo,codice)
        return p.dati() if p else None
```

## Salvare con commit e rollback automatici {#servizi-creazione}
sintassi: session.begin
cosa: Alla fine del blocco SQLAlchemy tenta il commit.
cerca: flask python api backend session begin creazione sqlite crud database scorte
livello: medio
prova: esegui

Se la chiave esiste già, verifica il conflitto dopo l’uscita dalla transazione fallita.

```python
def crea(p):
    try:
        with Session(motore) as sessione, sessione.begin():
            sessione.add(Articolo(**p))
    except IntegrityError:
        if leggi(p["id"]):
            raise Rifiuto(409)
        raise
```

## Scrivere una bozza con SQLAlchemy {#servizi-modifica}
sintassi: update().where
cosa: Costruisci un UPDATE con la versione letta e non modificare l’ID.
cerca: flask python api backend update where modifica sqlite crud database scorte
livello: medio
prova: esegui

Il conteggio delle righe distingue un aggiornamento valido da una bozza superata.

```python
def modifica(p,attesa):
    q = update(Articolo).where(Articolo.id==p["id"],Articolo.versione==attesa)
    with Session(motore) as sessione, sessione.begin():
        if sessione.execute(q.values(**{k:v for k,v in p.items() if k!="id"})).rowcount!=1:
            raise Rifiuto(412)
```

## Eliminare con una condizione sulla versione {#servizi-elimina}
sintassi: delete().where
cosa: Esegui DELETE dentro una transazione breve.
cerca: flask python api backend delete where elimina sqlite crud database scorte
livello: medio
prova: esegui

Se un altro client ha già aggiornato il prodotto il filtro non trova righe e la richiesta è rifiutata.

```python
def elimina(codice,attesa):
    q = delete(Articolo).where(Articolo.id==codice,Articolo.versione==attesa)
    with Session(motore) as sessione, sessione.begin():
        if sessione.execute(q).rowcount!=1:
            raise Rifiuto(412)
```

## Impostare ETag nel JSON di Flask {#servizi-risposta}
sintassi: set_etag
cosa: Passa il token senza virgolette a set_etag, che prepara l’intestazione.
cerca: flask python api backend set_etag risposta sqlite crud database scorte
livello: medio
prova: esegui

Quando l’operazione è una cancellazione riuscita restituisci un corpo vuoto.

```python
    if dati is None:
        return "",204
    r = jsonify(dati)
    if isinstance(dati,dict):
        r.set_etag(dati["versione"])
    return r,stato
except Rifiuto as e:
    return jsonify(errore=e.stato),e.stato
```
