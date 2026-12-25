"""Stessa operazione logica, primitive atomiche diverse. Il token è assegnato dal server."""
import json
import os
import sqlite3

import psycopg
import pyodbc
import mysql.connector
from pymongo.errors import DuplicateKeyError
from connessioni import connessione, sql, segno

campi = "id,nome,pezzi,centesimi,versione"
motore = os.getenv("ATLANTE_MOTORE", "sqlite")


def relazionale(db, op, p, attesa):
    c = db.cursor()
    try:
        if op == "lista":
            c.execute("SELECT " + campi + " FROM articoli ORDER BY id")
            return [dict(zip(campi.split(","), r)) for r in c.fetchall()]
        if op == "crea":
            query = "INSERT INTO articoli (" + campi + ") VALUES (?,?,?,?,?)"
            valori = tuple(p[k] for k in campi.split(","))
        elif op == "modifica":
            query = "UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?"
            valori = (p["nome"], p["pezzi"], p["centesimi"], p["versione"], p["id"], attesa)
        else:
            query = "DELETE FROM articoli WHERE id=? AND versione=?"
            valori = (p["id"], attesa)
        c.execute(query.replace("?", segno(motore)), valori)
        return c.rowcount == 1
    except (sqlite3.IntegrityError, psycopg.errors.UniqueViolation,
            mysql.connector.IntegrityError, pyodbc.IntegrityError) as e:
        if op == "crea" and (isinstance(e, psycopg.errors.UniqueViolation)
                or getattr(e, "sqlite_errorcode", None) in (1555, 2067)
                or getattr(e, "errno", None) == 1062 or any(x in str(e) for x in ("(2627)", "(2601)"))):
            return False
        raise
    finally:
        c.close()


def documenti(db, op, p, attesa):
    c = db[os.environ["ATLANTE_DB"]].articoli
    if op == "lista":
        return list(c.find({}, {"_id": 0}))
    if op == "crea":
        try:
            c.insert_one({"_id": p["id"], **p})
            return True
        except DuplicateKeyError:
            return False
    filtro = {"_id": p["id"], "versione": attesa}
    if op == "modifica":
        return c.replace_one(filtro, p).matched_count == 1
    return c.delete_one(filtro).deleted_count == 1


def cache(db, op, p, attesa):
    if op == "lista":
        return [json.loads(r) for r in db.hvals("inventario:v2")]
    if op == "crea":
        return bool(db.hsetnx("inventario:v2", str(p["id"]), json.dumps(p)))
    script = """
    local r = redis.call('HGET', KEYS[1], ARGV[1])
    if not r or cjson.decode(r).versione ~= ARGV[2] then return 0 end
    if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[4])
    return 1
    """
    return bool(db.eval(script, 1, "inventario:v2", str(p["id"]), attesa, op, json.dumps(p)))


def remoto(db, op, p, attesa):
    if op == "lista":
        r = db.get("articoli", params={"select": campi, "order": "id"})
        r.raise_for_status()
        return r.json()
    verbo = {"crea": "POST", "modifica": "PATCH", "elimina": "DELETE"}[op]
    filtro = {} if op == "crea" else {"id": f"eq.{p['id']}", "versione": "eq." + attesa}
    r = db.request(verbo, "articoli", params=filtro, headers={"Prefer": "return=representation"},
                   json=None if op == "elimina" else p)
    if r.status_code == 409 and op == "crea":
        return False
    r.raise_for_status()
    return len(r.json()) == 1


def esegui(op, p=None, attesa=None):
    if op not in ("lista", "crea", "modifica", "elimina"):
        raise ValueError("Operazione sconosciuta")
    funzione = relazionale if motore in sql else {
        "mongo": documenti, "redis": cache, "supabase": remoto
    }[motore]
    with connessione(motore) as db:
        return funzione(db, op, p, attesa)
