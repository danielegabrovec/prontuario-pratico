---
argomento: net-modello
titolo: Magazzino · Validazione e dati
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Descrivere un prodotto con Pydantic {#net-modello}
sintassi: BaseModel
cosa: Dichiara i campi obbligatori in modalità rigorosa.
cerca: fastapi python magazzino modello BaseModel modello
livello: medio
prova: compila

I limiti dei numeri corrispondono a quelli del campione C#.

```python
class Prodotto(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    id: int = Field(gt=0, le=2**63 - 1)
    nome: str
    pezzi: int = Field(ge=0, le=1_000_000)
    centesimi: int = Field(ge=0, le=100_000_000)
```

## Normalizzare il nome del prodotto {#net-valida}
sintassi: field_validator
cosa: Elimina gli spazi esterni e rifiuta caratteri di controllo.
cerca: fastapi python magazzino valida field_validator modello
livello: medio
prova: compila

La validazione precede la scrittura.

```python
@field_validator("nome")
@classmethod
def normalizza(cls, nome):
    nome = nome.strip()
    if not 1 <= len(nome) <= 48 or any(category(c) == "Cc" for c in nome):
        raise ValueError("Nome non valido")
    return nome
```

## Limitare le scritture con Depends {#net-accesso}
sintassi: Depends
cosa: Una dipendenza controlla il ruolo prima di entrare nella funzione.
cerca: fastapi python magazzino accesso Depends modello
livello: medio
prova: compila

Le chiavi si impostano soltanto nell’ambiente locale.

```python
def autorizza(x_laboratorio: str = Header(default="")):
    for ruolo in ("lettore", "gestore"):
        attesa = os.getenv("Chiavi__" + ruolo, "")
        if len(attesa) >= 32 and compare_digest(attesa.encode(), x_laboratorio.encode()):
            if ruolo == "gestore":
                return
            raise HTTPException(403, "Operazione riservata")
    raise HTTPException(401, "Accesso richiesto")


scrittura = [Depends(autorizza)]
```

## Creare il campione SQLite {#net-sqlite}
sintassi: BEGIN IMMEDIATE
cosa: Apri una transazione prima di verificare la tabella.
cerca: fastapi python magazzino sqlite BEGIN IMMEDIATE modello
livello: medio
prova: compila

Una tabella vuota già esistente non viene ripopolata.

```python
def inizializza():
    with archivio() as db:
        db.execute("BEGIN IMMEDIATE")
        if not db.execute("SELECT 1 FROM sqlite_master WHERE name='prodotti'").fetchone():
            db.execute("CREATE TABLE prodotti(id INTEGER PRIMARY KEY,nome TEXT UNIQUE,pezzi INT,centesimi INT)")
            db.executemany("INSERT INTO prodotti VALUES(?,?,?,?)",
                           [(1, "Quaderno", 4, 250), (2, "Penna", 2, 120), (3, "Gomma", 0, 80)])
```

## Usare parametri SQL per nome {#net-parametri}
sintassi: model_dump
cosa: Converti i campi del modello in valori per i segnaposto.
cerca: fastapi python magazzino parametri model_dump modello
livello: medio
prova: compila

Un apostrofo nel nome viene trattato come dato.

```python
def inserisci(db, p):
    db.execute("INSERT INTO prodotti VALUES (:id,:nome,:pezzi,:centesimi)", p.model_dump())
```

## Avviare il servizio con Uvicorn {#net-avvio}
sintassi: uvicorn.run
cosa: Avvia l’applicazione dalla cartella Python.
cerca: fastapi python magazzino avvio uvicorn run modello
livello: medio
prova: compila

La porta predefinita è 5189 e il server ascolta solo in locale.

```python
if __name__ == "__main__":
    inizializza()
    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("Porta", "5189")))
```
