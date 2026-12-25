---
argomento: avvio
titolo: Interrogazioni SQL
intro: SQLAlchemy 2 e SQLite in memoria. Salva il file come selezione.py.
---

## Leggere un valore scalare {#esempio}
sintassi: conn.scalar(select(...))
cosa: Esegui una selezione di un valore costante con una connessione a vita limitata.
cerca: SQLAlchemy Leggere un valore scalare Interrogazioni SQL
livello: base

Avvia python selezione.py. Vedi 42 anche senza creare tabelle. Il blocco with rilascia la connessione.

```python
from sqlalchemy import create_engine, literal, select

engine = create_engine("sqlite://")
with engine.connect() as conn:
    valore = conn.scalar(select(literal(42)))
    print(valore)
```

```uscita
42
```
