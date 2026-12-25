"""Redis 8 con hash, insiemi ordinati, Search e stream. Le chiavi sono di laboratorio."""
import json


def crea(db):
    db.execute_command("FT.CREATE", "ix_atlante", "ON", "HASH",
                       "PREFIX", 1, "atlante:", "SCHEMA",
                       "nome", "TEXT", "reparto", "TAG", "pezzi", "NUMERIC")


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


def cerca(db, codice):
    return db.hmget(f"atlante:{codice}", "nome", "pezzi", "centesimi")


def prefisso(db, testo):
    inizio = testo.strip().casefold().encode()
    estremi = (b"[" + inizio, b"[" + inizio + b"\xff")
    nomi = db.zrangebylex("indici:nomi", *estremi, start=0, num=50)
    return [voce.rsplit("\0", 1)[1] for voce in nomi]


def pagina(db, ultimo):
    return db.zrangebyscore("indici:codici", f"({ultimo}", "+inf", start=0, num=2)


def intervallo(db):
    return db.execute_command("FT.SEARCH", "ix_atlante",
                              "@reparto:{Scrittura} @pezzi:[1 10]", "NOCONTENT", "DIALECT", 2)


def testo(db):
    return db.execute_command("FT.SEARCH", "ix_atlante", "@nome:pen*",
                              "NOCONTENT", "DIALECT", 2)


def gruppo(db, reparto):
    return sorted(db.smembers("reparto:" + reparto))


def totale(db):
    codici = db.zrange("indici:codici", 0, -1)
    with db.pipeline(transaction=False) as batch:
        for codice in codici:
            batch.hmget("atlante:" + codice, "pezzi", "centesimi")
        return sum(int(n) * int(prezzo) for n, prezzo in batch.execute())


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


def memoria(db, codice):
    chiave = f"cache:prodotto:{codice}"
    db.set(chiave, json.dumps(cerca(db, codice)), ex=60)
    return json.loads(db.get(chiave)), db.ttl(chiave)


def messaggio(db, codice):
    evento = db.xadd("eventi:scorte", {"prodotto": codice, "azione": "lettura"})
    return db.xrange("eventi:scorte", min=evento, max=evento, count=1)


def esauriti(db):
    return db.execute_command("FT.SEARCH", "ix_atlante", "@pezzi:[0 0]",
                              "NOCONTENT", "DIALECT", 2)


def inventario(db):
    return sorted(k for k in db.scan_iter(match="atlante:*", count=100))
