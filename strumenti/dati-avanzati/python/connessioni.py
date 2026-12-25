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
    return httpx.Client(base_url=f"http://127.0.0.1:{int(env['ATLANTE_PORTA'])}/", timeout=5,
                        trust_env=False, headers={"Authorization": "Bearer " + env["ATLANTE_SESSIONE"]})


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
