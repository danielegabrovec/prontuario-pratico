"""Confronta la stessa query prima e dopo l'indice. Non cambia la tabella del campione."""
import json
import os
from pathlib import Path
from statistics import median
import sys
from time import perf_counter_ns

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "python"))
from connessioni import connessione, segno

motore = os.environ["ATLANTE_MOTORE"]
marcatore = segno(motore)
valori = [(i, f"AB-{i:06}") for i in range(1, 20001)]


def misura(cur):
    tempi = []
    for i in range(55):
        codice = (i * 331) % len(valori) + 1
        inizio = perf_counter_ns()
        cur.execute("SELECT id FROM atlante_misure WHERE codice=" + marcatore, (f"AB-{codice:06}",))
        risultato = cur.fetchall()
        ms = (perf_counter_ns() - inizio) / 1e6
        if [r[0] for r in risultato] != [codice]:
            raise ValueError("Risposta diversa")
        if i >= 5:
            tempi.append(ms)
    return {"mediana": round(median(tempi), 4), "p95": round(sorted(tempi)[47], 4)}


with connessione(motore) as db:
    c = db.cursor()
    tipo = "NVARCHAR(24)" if motore == "sqlserver" else "VARCHAR(24)"
    c.execute("CREATE TABLE atlante_misure (id INT PRIMARY KEY, codice " + tipo + " NOT NULL)")
    if motore == "sqlserver":
        c.fast_executemany = True
    c.executemany(f"INSERT INTO atlante_misure VALUES ({marcatore},{marcatore})", valori)
    db.commit()
    prima = misura(c)
    c.execute("CREATE UNIQUE INDEX ix_atlante_codice ON atlante_misure (codice)")
    db.commit()
    dopo = misura(c)
    c.close()
    print(json.dumps({"motore": motore, "righe": len(valori), "prima": prima, "dopo": dopo}))
