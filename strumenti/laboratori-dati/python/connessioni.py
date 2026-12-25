"""Driver sincroni di laboratorio. Nessuna stringa di connessione proviene dalla richiesta HTTP."""
from contextlib import contextmanager
import os
import sqlite3

import httpx
import mysql.connector
import psycopg
import pyodbc
from pymongo import MongoClient
from redis import Redis

env = os.environ
host = "127.0.0.1"


def apri_sqlite():
    db = sqlite3.connect(env["ATLANTE_FILE"], timeout=5)
    db.execute("PRAGMA foreign_keys=ON")
    return db


def apri_pg():
    return psycopg.connect(host=host, port=int(env["ATLANTE_PORTA"]),
                           dbname=env["ATLANTE_DB"], user=env["ATLANTE_UTENTE"],
                           password=env.get("ATLANTE_PASSWORD", ""), connect_timeout=5)


def apri_mysql():
    return mysql.connector.connect(host=host, port=int(env["ATLANTE_PORTA"]),
                                   database=env["ATLANTE_DB"], user=env["ATLANTE_UTENTE"],
                                   password=env["ATLANTE_PASSWORD"], charset="utf8mb4",
                                   connection_timeout=5, use_pure=True)


def apri_sqlserver():
    istanza = env["ATLANTE_ISTANZA"]
    if not istanza.replace("_", "").isalnum():
        raise ValueError("Nome istanza non valido")
    return pyodbc.connect("Driver={ODBC Driver 17 for SQL Server};"
                          f"Server=(localdb)\\{istanza};Database=tempdb;Trusted_Connection=yes;",
                          timeout=5)


def apri_mongo():
    return MongoClient(host, int(env["ATLANTE_PORTA"]), serverSelectionTimeoutMS=5000,
                       connectTimeoutMS=5000, socketTimeoutMS=5000)


def apri_redis():
    return Redis(protocol=2, host=host, port=int(env["ATLANTE_PORTA"]), decode_responses=True,
                 socket_timeout=5, socket_connect_timeout=5)


def apri_supabase():
    return httpx.Client(base_url="http://127.0.0.1:58421/rest/v1/", timeout=5,
                        trust_env=False, headers={"apikey": env["ATLANTE_PUBBLICA"],
                        "Authorization": "Bearer " + env["ATLANTE_SESSIONE"]})


driver = {"sqlite": apri_sqlite, "pg": apri_pg, "mysql": apri_mysql,
          "sqlserver": apri_sqlserver, "redis": apri_redis,
          "mongo": apri_mongo, "supabase": apri_supabase}
sql = ("sqlite", "mysql", "sqlserver", "pg")


@contextmanager
def connessione(motore):
    db = driver[motore]()
    try:
        yield db
        if motore in sql:
            db.commit()
    except Exception:
        if motore in sql:
            db.rollback()
        raise
    finally:
        db.close()


def segno(motore):
    return "%s" if motore in ("pg", "mysql") else "?"


def cerca(db, motore, codice):
    if motore == "mongo":
        p = db[env["ATLANTE_DB"]].prodotti.find_one({"_id": codice}, {"nome": 1})
        return p["nome"] if p else None
    if motore == "redis":
        return db.hget(f"atlante:{codice}", "nome")
    if motore == "supabase":
        r = db.get("scorte_atlante", params={"select": "nome", "id": f"eq.{codice}"})
        r.raise_for_status()
        righe = r.json()
        return righe[0]["nome"] if righe else None
    cursore = db.cursor()
    try:
        cursore.execute("SELECT nome FROM atlante_prodotti WHERE id = " + segno(motore), (codice,))
        riga = cursore.fetchone()
        return riga[0] if riga else None
    finally:
        cursore.close()


if __name__ == "__main__":
    motore = env["ATLANTE_MOTORE"]
    with connessione(motore) as db:
        print(cerca(db, motore, 2))
