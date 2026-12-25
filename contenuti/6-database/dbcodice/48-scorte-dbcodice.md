---
argomento: scorte-dbcodice
titolo: Scorte · SQLite e backend HTTP
intro: Apri il laboratorio Scorte desktop e segui la bozza dalla finestra fino alla conferma nell’archivio.
---

## Creare il primo archivio SQLite della GUI {#scorte-origine}
sintassi: BEGIN IMMEDIATE
cosa: Inizializza tabella e tre articoli nella stessa transazione.
cerca: sqlite e backend http python scorte begin immediate origine desktop database inventario
livello: medio
prova: esegui

Due finestre aperte insieme non devono duplicare il campione.

```python
def __init__(self, file):
    self.file = Path(file)
    self.file.parent.mkdir(parents=True, exist_ok=True)
    with closing(self.apri()) as db, db:
        db.execute("BEGIN IMMEDIATE")
        if not db.execute("SELECT 1 FROM sqlite_schema WHERE name='scorte_gui'").fetchone():
            db.execute("""CREATE TABLE scorte_gui (
                id INTEGER PRIMARY KEY, nome TEXT NOT NULL, pezzi INTEGER NOT NULL CHECK(pezzi>=0),
                centesimi INTEGER NOT NULL CHECK(centesimi>=0), versione TEXT NOT NULL)""")
            db.executemany("INSERT INTO scorte_gui VALUES (?,?,?,?,?)",
                           [(1,"Quaderno",4,250,uuid4().hex),
                            (2,"Penna",2,120,uuid4().hex),(3,"Gomma",0,80,uuid4().hex)])
```

## Aprire SQLite nel thread di lavoro {#scorte-lettura}
sintassi: sqlite3.connect
cosa: Apri una connessione breve per operazione e restituisci dizionari indipendenti.
cerca: sqlite e backend http python scorte sqlite3 connect lettura desktop database inventario
livello: medio
prova: esegui

La vista non conserva un cursore né una connessione.

```python
def apri(self):
    db = sqlite3.connect(self.file, timeout=3)
    db.row_factory = sqlite3.Row
    return db

def elenco(self):
    with closing(self.apri()) as db:
        return [dict(r) for r in db.execute("SELECT * FROM scorte_gui ORDER BY id")]
```

## Evitare aggiornamenti persi con SQLite {#scorte-versione}
sintassi: UPDATE WHERE versione
cosa: Controlla versione e codice nello stesso UPDATE parametrico.
cerca: sqlite e backend http python scorte update where versione desktop database inventario
livello: medio
prova: esegui

Se nessuna riga corrisponde l’utente deve rileggere i dati.

```python
def salva(self, id, versione, dati):
    nuovo = uuid4().hex
    with closing(self.apri()) as db, db:
        r = db.execute("""UPDATE scorte_gui SET nome=?, pezzi=?, centesimi=?, versione=?
                         WHERE id=? AND versione=?""",
                       (dati["nome"], dati["pezzi"], dati["centesimi"], nuovo, id, versione))
        if r.rowcount != 1:
            raise Conflitto()
    return dict(dati, id=id, versione=nuovo)
```

## Configurare il collegamento al backend locale {#scorte-configura}
sintassi: Remoto
cosa: Usa la porta assegnata al laboratorio e una chiave temporanea.
cerca: sqlite e backend http python scorte remoto configura desktop database inventario gui
livello: medio
prova: esegui

La lunghezza minima verifica la configurazione, il server controlla il valore.

```python
class Remoto:
    def __init__(self, porta, chiave):
        if not 1 <= porta <= 65535 or len(chiave) < 32:
            raise ValueError("Configurazione HTTP assente")
        self.porta = porta
        self.chiave = chiave
```

## Inviare If-Match e gestire HTTP 412 {#scorte-invia}
sintassi: HTTPConnection
cosa: Passa il token della lettura come versione fra virgolette.
cerca: sqlite e backend http python scorte httpconnection invia desktop database inventario gui
livello: medio
prova: esegui

Una versione superata conserva la bozza e richiede una scelta esplicita.

```python
def invia(self, metodo, percorso, corpo=None, versione=None):
    headers = {"X-Laboratorio": self.chiave, "Content-Type": "application/json"}
    if versione is not None:
        headers["If-Match"] = '"' + versione + '"'
    with closing(http.client.HTTPConnection("127.0.0.1", self.porta, timeout=5)) as rete:
        rete.request(metodo, percorso, json.dumps(corpo) if corpo else None, headers)
        r = rete.getresponse()
        if r.status == 412:
            raise Conflitto()
        if r.status != 200:
            raise OSError("Risposta non valida")
```

## Leggere le pagine HTTP con un cursore {#scorte-pagine}
sintassi: GET /articoli
cosa: Riparti dall’ultimo ID e controlla che ogni pagina avanzi.
cerca: sqlite e backend http python scorte get articoli pagine desktop database inventario
livello: medio
prova: esegui

Il limite di mille prodotti mantiene piccolo il messaggio trasferito alla vista.

```python
while len(righe) <= 1000:
    pagina = self.invia("GET", f"/articoli?limite=100&dopo={ultimo}")
    if not isinstance(pagina,list) or len(pagina)>100:
        raise ValueError("Pagina non valida")
    for r in pagina:
        if type(r["id"]) is not int or r["id"] <= ultimo:
            raise ValueError("Elenco non ordinato")
        ultimo = r["id"]
        righe.append(r)
    if len(righe) > 1000:
        break
    if len(pagina) < 100:
        return righe
raise ValueError("Limite del laboratorio superato")
```

## Usare SQLite o una API dallo stesso editor {#scorte-provider}
sintassi: archivio
cosa: Il comando --http rende disponibile la porta del backend alla sessione.
cerca: sqlite e backend http python scorte archivio provider desktop database inventario gui
livello: medio
prova: esegui

Senza questa opzione il programma di avvio seleziona il file SQLite.

```python
    def salva(self, id, versione, dati):
        return self.invia("PUT", f"/articoli/{id}", dict(dati,id=id), versione)


def archivio():
    if "ATLANTE_HTTP" in os.environ:
        return Remoto(int(os.environ["ATLANTE_HTTP"]), os.getenv("ATLANTE_API_KEY",""))
    file = os.getenv("SCORTE_FILE", str(Path.home() / ".atlante-scorte" / "inventario.sqlite"))
    return Locale(file)
```

## Riprodurre un conflitto fra due finestre {#scorte-conflitto}
sintassi: gestisci
cosa: Prepara due bozze con la stessa versione e salva prima 8 poi 9.
cerca: sqlite e backend http python scorte gestisci conflitto desktop database inventario gui
livello: medio
prova: esegui

Il secondo salvataggio fallisce e Rileggi mostra 8.

```python
# Due finestre partono dal medesimo token, come due utenti distinti.
a = gestisci(db, {"azione":"avvio"})
b = dict(a)
nuovo = gestisci(db, {"azione":"salva","stato":dict(a,pezzi="8")})
rifiuto = gestisci(db, {"azione":"salva","stato":dict(b,pezzi="9")})
assert nuovo["esito"] == "salvato"
assert rifiuto["esito"] == "conflitto" and rifiuto["pezzi"] == "9"
corrente = gestisci(db, {"azione":"rileggi","stato":rifiuto})
assert corrente["pezzi"] == "8"
assert gestisci(db, {"azione":"salva","stato":dict(corrente,pezzi="4")})["esito"] == "salvato"
print("Conflitto, recupero e ripristino OK")
```
