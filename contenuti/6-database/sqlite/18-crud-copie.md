---
argomento: crud-copie
titolo: Dati · Backup e ripristino
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Controllare database, vincoli e indice {#crud-verifica}
sintassi: integrity_check
cosa: Esegui i tre controlli su una connessione dedicata.
cerca: sqlite python crud backup verifica integrity_check copie
livello: medio
prova: esegui

L’ultimo comando verifica la coerenza di FTS5 con la tabella originale.

```python
def verifica(db):
    if db.execute("PRAGMA user_version").fetchone()[0] != 2:
        raise ValueError("Versione inattesa")
    if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise ValueError("Integrità non confermata")
    if db.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("Relazioni non valide")
    db.execute("INSERT INTO nomi_fts(nomi_fts,rank) VALUES('integrity-check',1)")
    db.rollback()
```

## Copiare un database SQLite aperto {#crud-copia}
sintassi: Connection.backup
cosa: Apri in sola lettura la sorgente e crea una destinazione nuova.
cerca: sqlite python crud backup copia connection copie
livello: medio
prova: esegui

Mantieni la stessa istantanea durante la lettura di controllo e la copia.

```python
def copia(sorgente, destinazione):
    with closing(apri(sorgente, "ro")) as origine:
        Path(destinazione).touch(exist_ok=False)
        with closing(apri(destinazione)) as nuova:
            origine.execute("BEGIN")
            riferimento = foto(origine)
            origine.backup(nuova, pages=64, sleep=0.05)
            verifica(nuova)
            if foto(nuova) != riferimento:
                raise ValueError("La copia non coincide con la lettura iniziale")
```

## Ripristinare in un nuovo file {#crud-ripristina}
sintassi: ripristina
cosa: Indica sorgente e destinazione distinte.
cerca: sqlite python crud backup ripristina copie
livello: medio
prova: esegui

La procedura non sostituisce un file già presente. Dopo il controllo apri la copia da un secondo processo.

```python
if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("azione", choices=["crea", "verifica", "copia", "ripristina", "migra"])
    parser.add_argument("file", type=Path)
    parser.add_argument("destinazione", type=Path, nargs="?")
    args = parser.parse_args()
    if args.azione == "crea":
        crea(args.file)
    elif args.azione in ("copia", "ripristina"):
        if not args.destinazione:
            parser.error("Indica un file di destinazione nuovo")
        copia(args.file, args.destinazione)
    else:
        with closing(apri(args.file)) as conn:
            if args.azione == "migra":
```

## Esportare gli articoli dei sette motori {#crud-esporta}
sintassi: JSON
cosa: Scrivi una copia logica dei campi comuni.
cerca: sqlite python crud backup esporta json copie
livello: medio
prova: esegui

Reparti, movimenti, policy e versioni tecniche non sono inclusi.

```python
def esporta(file):
    from deposito import esegui
    righe = sorted(esegui("lista"), key=lambda p: p["id"])
    dati = [{k: p[k] for k in CAMPI} for p in righe]
    convalida(dati)
    with Path(file).open("x", encoding="utf8") as f:
        json.dump({"formato": 1, "articoli": dati}, f, ensure_ascii=False, indent=2)
    return dati
```

## Rifiutare codici ripetuti nel backup {#crud-convalida}
sintassi: ValueError
cosa: Accetta solo la struttura e i tipi previsti.
cerca: sqlite python crud backup convalida valueerror copie
livello: medio
prova: esegui

Un codice doppio o una quantità negativa interrompe l’importazione prima di creare il file.

```python
def convalida(righe):
    if not isinstance(righe, list) or len(righe) > 5000:
        raise ValueError("Elenco non valido")
    visti = set()
    for p in righe:
        if not isinstance(p, dict) or set(p) != set(CAMPI):
            raise ValueError("Campi inattesi")
        if not isinstance(p["nome"], str) or not 1 <= len(p["nome"].strip()) <= 80:
            raise ValueError("Nome non valido")
        for k, minimo, massimo in [("id",1,2147483647),("pezzi",0,1000000),("centesimi",0,100000000)]:
            if type(p[k]) is not int or not minimo <= p[k] <= massimo:
                raise ValueError(k)
        if p["id"] in visti:
            raise ValueError("Codice duplicato")
        visti.add(p["id"])
```

## Verificare il formato prima di importare {#crud-formato}
sintassi: formato 1
cosa: Controlla peso del file e versione del formato.
cerca: sqlite python crud backup formato 1 copie
livello: medio
prova: esegui

La versione dello scambio è indipendente dallo schema SQLite e dai token delle righe.

```python
def importa(file, destinazione):
    if Path(file).stat().st_size > 8_000_000:
        raise ValueError("File troppo grande")
    dati = json.loads(Path(file).read_text(encoding="utf8"))
    if not isinstance(dati, dict) or type(dati.get("formato")) is not int or dati["formato"] != 1:
        raise ValueError("Versione sconosciuta")
    righe = dati.get("articoli")
    convalida(righe)
```

## Ricaricare e confrontare ogni riga {#crud-importa}
sintassi: executemany
cosa: Crea una destinazione nuova, sostituisci solo il suo campione e genera versioni nuove.
cerca: sqlite python crud backup importa executemany copie
livello: medio
prova: esegui

Verifica le quattro colonne di ciascun articolo dopo la scrittura.

```python
crea(destinazione)
with closing(apri(destinazione)) as db:
    with db:
        db.execute("DELETE FROM articoli")
        db.executemany("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)",
                       [(*(p[k] for k in CAMPI), uuid4().hex) for p in righe])
    verifica(db)
    lette = db.execute("SELECT id,nome,pezzi,centesimi FROM articoli ORDER BY id").fetchall()
    if lette != sorted(tuple(p[k] for k in CAMPI) for p in righe):
        raise ValueError("Il ripristino non coincide con la copia")
return len(righe)
```

## Controllare il valore dopo il recupero {#crud-atteso}
sintassi: 1240 centesimi
cosa: Prova lo scambio su una cartella temporanea.
cerca: sqlite python crud backup atteso 1240 centesimi copie
livello: medio
prova: esegui

Verifica tre articoli e il totale di 12,40 euro.

```python
if sys.argv[1:] == ["prova"]:
    with tempfile.TemporaryDirectory() as cartella:
        file = Path(cartella)/"prodotti.json"
        righe = esporta(file)
        if importa(file, Path(cartella)/"riletto.sqlite") != 3:
            raise ValueError("Controllare il campione")
        if sum(p["pezzi"]*p["centesimi"] for p in righe) != 1240:
            raise ValueError("Totale inatteso")
        print("Ripristino 1240 OK")
```
