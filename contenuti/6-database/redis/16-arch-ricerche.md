---
argomento: arch-ricerche
titolo: Atlante dati · Creazione e ricerche
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Creare un indice Search sugli hash {#arch-crea}
sintassi: FT.CREATE
cosa: Definisci un indice sugli hash con prefisso atlante.
cerca: redis database crea ft create ricerche
livello: medio
prova: esegui

Il nome è testo, il reparto è un tag e i pezzi sono numerici. Il laboratorio richiede Redis con Search disponibile.

```python
def crea(db):
    db.execute_command("FT.CREATE", "ix_atlante", "ON", "HASH",
                       "PREFIX", 1, "atlante:", "SCHEMA",
                       "nome", "TEXT", "reparto", "TAG", "pezzi", "NUMERIC")
```

## Creare hash e indici secondari {#arch-inserisci}
sintassi: HSET ZADD SADD
cosa: Scrivi insieme il prodotto e le chiavi per trovarlo.
cerca: redis database inserisci hset zadd sadd ricerche
livello: medio
prova: esegui

Il batch transazionale evita l’interleaving di altri client. Non annulla gli errori delle singole istruzioni. Usalo per l’inserimento iniziale in un archivio vuoto.

```python
def inserisci(db, p):
    codice = str(p["id"])
    chiave = "atlante:" + codice
    campi = {**p, "extra": json.dumps(p["extra"])}
    with db.pipeline(transaction=True) as batch:
        batch.hset(chiave, mapping=campi)
        batch.zadd("indici:codici", {codice: p["id"]})
        batch.zadd("indici:nomi", {p["nome"].casefold() + "\0" + codice: 0})
        batch.sadd("reparto:" + p["reparto"], codice)
        batch.execute()
```

## Leggere più campi di un hash {#arch-cerca}
sintassi: HMGET
cosa: Richiedi nome, pezzi e centesimi per codice.
cerca: redis database cerca hmget ricerche
livello: medio
prova: esegui

I valori sono stringhe decodificate e un campo assente produce None. Converti esplicitamente le quantità prima di calcolare.

```python
def cerca(db, codice):
    return db.hmget(f"atlante:{codice}", "nome", "pezzi", "centesimi")
```

## Ricercare un prefisso con un sorted set {#arch-prefisso}
sintassi: ZRANGEBYLEX
cosa: Individua la parte dell’indice che inizia con il testo scelto.
cerca: redis database prefisso zrangebylex ricerche
livello: medio
prova: esegui

I membri hanno tutti punteggio zero. Il separatore distingue nomi e identificativi. L’estremo superiore usa un byte successivo ai prefissi UTF-8 validi.

```python
def prefisso(db, testo):
    inizio = testo.strip().casefold().encode()
    estremi = (b"[" + inizio, b"[" + inizio + b"\xff")
    nomi = db.zrangebylex("indici:nomi", *estremi, start=0, num=50)
    return [voce.rsplit("\0", 1)[1] for voce in nomi]
```

## Paginare per punteggio crescente {#arch-pagina}
sintassi: ZRANGEBYSCORE
cosa: Usa il codice come punteggio e riprendi dal successivo.
cerca: redis database pagina zrangebyscore ricerche
livello: medio
prova: esegui

L’estremo inferiore è esclusivo. La strategia richiede punteggi univoci rappresentabili senza perdita.

```python
def pagina(db, ultimo):
    return db.zrangebyscore("indici:codici", f"({ultimo}", "+inf", start=0, num=2)
```

## Combinare un tag e un intervallo {#arch-intervallo}
sintassi: FT.SEARCH
cosa: Combina il reparto con i limiti sulla giacenza.
cerca: redis database intervallo ft search ricerche
livello: medio
prova: esegui

NOCONTENT restituisce le chiavi senza tutto il contenuto. I dati sono letti con il protocollo RESP2 nel client Python.

```python
def intervallo(db):
    return db.execute_command("FT.SEARCH", "ix_atlante",
                              "@reparto:{Scrittura} @pezzi:[1 10]", "NOCONTENT", "DIALECT", 2)
```

## Trovare parole con un dato prefisso {#arch-testo}
sintassi: FT.SEARCH
cosa: Cerca le parole del nome che iniziano per pen.
cerca: redis database testo ft search ricerche
livello: medio
prova: esegui

Il testo di esempio è fisso. Non concatenare direttamente input libero nella grammatica di Search. Per i nomi letterali usa il percorso lessicografico.

```python
def testo(db):
    return db.execute_command("FT.SEARCH", "ix_atlante", "@nome:pen*",
                              "NOCONTENT", "DIALECT", 2)
```
