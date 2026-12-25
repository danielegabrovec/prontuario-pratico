---
argomento: arch-operazioni
titolo: Atlante dati · Aggregazioni e scritture
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Trovare gli articoli di un reparto {#arch-gruppo}
sintassi: SMEMBERS
cosa: Raccogli i codici di un reparto dal relativo insieme.
cerca: redis database gruppo smembers operazioni
livello: medio
prova: esegui

L’ordinamento avviene nel client. Per insiemi grandi usa una scansione incrementale e gestisci eventuali ripetizioni.

```python
def gruppo(db, reparto):
    return sorted(db.smembers("reparto:" + reparto))
```

## Leggere i prezzi con una pipeline {#arch-totale}
sintassi: pipeline
cosa: Raggruppa le letture per ridurre i viaggi di rete.
cerca: redis database totale pipeline operazioni
livello: medio
prova: esegui

La pipeline non transazionale non garantisce un’istantanea sotto modifiche concorrenti. Il totale è verificato a scritture terminate.

```python
def totale(db):
    codici = db.zrange("indici:codici", 0, -1)
    with db.pipeline(transaction=False) as batch:
        for codice in codici:
            batch.hmget("atlante:" + codice, "pezzi", "centesimi")
        return sum(int(n) * int(prezzo) for n, prezzo in batch.execute())
```

## Controllare e sottrarre in uno script Lua {#arch-preleva}
sintassi: EVAL HINCRBY
cosa: Verifica il saldo e sottrai i pezzi in un’unica esecuzione.
cerca: redis database preleva eval hincrby operazioni
livello: medio
prova: esegui

Il codice della chiave è separato dagli argomenti. Lo script è breve e restituisce un valore negativo per il rifiuto.

```python
def preleva(db, codice, quantita):
    if type(quantita) is not int or quantita <= 0:
        raise ValueError("Quantità non valida")
    script = """
    local n = tonumber(ARGV[1])
    local saldo = tonumber(redis.call('HGET', KEYS[1], 'pezzi'))
    if not saldo or saldo < n then return -1 end
    return redis.call('HINCRBY', KEYS[1], 'pezzi', -n)
    """
    return db.eval(script, 1, f"atlante:{codice}", quantita)
```

## Impostare e controllare la scadenza {#arch-memoria}
sintassi: SET EX TTL
cosa: Salva per un minuto il risultato di una lettura.
cerca: redis database memoria set ex ttl operazioni
livello: medio
prova: esegui

La copia può essere superata da una modifica prima della scadenza. Invalida la cache quando aggiorni la fonte autorevole.

```python
def memoria(db, codice):
    chiave = f"cache:prodotto:{codice}"
    db.set(chiave, json.dumps(cerca(db, codice)), ex=60)
    return json.loads(db.get(chiave)), db.ttl(chiave)
```

## Registrare e recuperare un evento {#arch-messaggio}
sintassi: XADD XRANGE
cosa: Aggiungi un evento allo stream e rileggilo per ID.
cerca: redis database messaggio xadd xrange operazioni
livello: medio
prova: esegui

Usa lo stesso identificativo ai due estremi della ricerca. Per consumatori durevoli aggiungi gruppi, conferme e un criterio di conservazione.

```python
def messaggio(db, codice):
    evento = db.xadd("eventi:scorte", {"prodotto": codice, "azione": "lettura"})
    return db.xrange("eventi:scorte", min=evento, max=evento, count=1)
```

## Cercare i valori numerici uguali a zero {#arch-esauriti}
sintassi: FT.SEARCH
cosa: Scegli un intervallo con estremi zero.
cerca: redis database esauriti ft search operazioni
livello: medio
prova: esegui

Solo gli articoli con quantità indicizzata uguale a zero entrano nei risultati. Attendi che Search abbia completato l’indicizzazione iniziale.

```python
def esauriti(db):
    return db.execute_command("FT.SEARCH", "ix_atlante", "@pezzi:[0 0]",
                              "NOCONTENT", "DIALECT", 2)
```

## Scorrere le chiavi del laboratorio {#arch-inventario}
sintassi: SCAN
cosa: Scorri le chiavi con prefisso atlante.
cerca: redis database inventario scan operazioni
livello: medio
prova: esegui

COUNT è un suggerimento. Una scansione durante le scritture può restituire duplicati. L’esempio ordina tre elementi in memoria.

```python
def inventario(db):
    return sorted(k for k in db.scan_iter(match="atlante:*", count=100))
```
