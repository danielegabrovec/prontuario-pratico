"""Mappa il contratto di creazione e ricerca sui motori del laboratorio."""
import os
import re
import sqlite3

import mysql.connector
import psycopg
import pyodbc
from pymongo.errors import DuplicateKeyError

from connessioni import segno, sql


class Conflitto(Exception):
    pass


def inserisci_sql(db, motore, p):
    valori = (p.id, p.nome, p.pezzi, p.centesimi, "Varie", "{}")
    parametri = ",".join([segno(motore)] * len(valori))
    cursore = db.cursor()
    try:
        cursore.execute("INSERT INTO atlante_prodotti "
                        "(id,nome,pezzi,centesimi,reparto,extra) VALUES (" + parametri + ")", valori)
    except (sqlite3.IntegrityError, mysql.connector.IntegrityError,
            pyodbc.IntegrityError, psycopg.errors.UniqueViolation) as e:
        if (getattr(e, "sqlite_errorcode", None) in (1555, 2067)
                or getattr(e, "errno", None) == 1062
                or isinstance(e, psycopg.errors.UniqueViolation)
                or isinstance(e, pyodbc.IntegrityError) and re.search(r"\((2601|2627)\)", str(e))):
            raise Conflitto() from e
        raise
    finally:
        cursore.close()


def inserisci_redis(db, p):
    # Il controllo di esistenza e l'aggiornamento degli indici sono indivisibili.
    script = """
    if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
    redis.call('HSET', KEYS[1], 'id', ARGV[1], 'nome', ARGV[2],
               'pezzi', ARGV[3], 'centesimi', ARGV[4], 'reparto', 'Varie', 'extra', '{}')
    redis.call('ZADD', KEYS[2], ARGV[1], ARGV[1])
    redis.call('ZADD', KEYS[3], 0, ARGV[5])
    redis.call('SADD', KEYS[4], ARGV[1])
    return 1
    """
    if not db.eval(script, 4, f"atlante:{p.id}", "indici:codici", "indici:nomi",
                   "reparto:Varie", p.id, p.nome, p.pezzi, p.centesimi, p.nome.casefold()+"\0"+str(p.id)):
        raise Conflitto()


def inserisci(db, motore, p):
    if motore in sql:
        inserisci_sql(db, motore, p)
    elif motore == "redis":
        inserisci_redis(db, p)
    elif motore == "mongo":
        try:
            db[os.environ["ATLANTE_DB"]].prodotti.insert_one({
                "_id": p.id, "nome": p.nome, "chiave": p.nome.casefold(),
                "pezzi": p.pezzi, "centesimi": p.centesimi, "reparto": "Varie", "extra": {}
            })
        except DuplicateKeyError as e:
            raise Conflitto() from e
    elif motore == "supabase":
        r = db.post("scorte_atlante", json=p.model_dump())
        if r.status_code == 409:
            raise Conflitto()
        r.raise_for_status()
    else:
        raise ValueError("Motore sconosciuto")


def prefisso_sql(db, motore, testo):
    # I segnaposto proteggono la sintassi. ESCAPE rende letterali % e _.
    valore = testo.lower().replace("!", "!!").replace("%", "!%").replace("_", "!_")
    if motore == "sqlserver":
        valore = valore.replace("[", "![")
    limite = "TOP (50) " if motore == "sqlserver" else ""
    fine = "" if motore == "sqlserver" else " LIMIT 50"
    query = "SELECT " + limite + "id,nome FROM atlante_prodotti WHERE LOWER(nome) LIKE "
    query += segno(motore) + " ESCAPE '!' ORDER BY id" + fine
    c = db.cursor()
    try:
        c.execute(query, (valore + "%",))
        return [{"id": r[0], "nome": r[1]} for r in c.fetchall()]
    finally:
        c.close()


def prefisso(db, motore, testo):
    if motore in sql:
        return prefisso_sql(db, motore, testo)
    if motore == "mongo":
        c = db[os.environ["ATLANTE_DB"]].prodotti
        cursore = c.find({"chiave": {"$regex": "^" + re.escape(testo.casefold())}}, {"nome": 1})
        return [{"id": p["_id"], "nome": p["nome"]} for p in cursore.sort("_id", 1).limit(50)]
    if motore == "redis":
        inizio = testo.casefold().encode()
        voci = db.zrangebylex("indici:nomi", b"["+inizio, b"["+inizio+b"\xff", start=0, num=50)
        ids = [int(x.rsplit("\0", 1)[1]) for x in voci]
        return [{"id": k, "nome": db.hget(f"atlante:{k}", "nome")} for k in sorted(ids)]
    if motore == "supabase":
        r = db.post("rpc/prefisso_atlante", json={"termine": testo})
        r.raise_for_status()
        return r.json()
    raise ValueError("Motore sconosciuto")
