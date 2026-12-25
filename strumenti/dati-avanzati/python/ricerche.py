"""Ricerca parametrizzata, paginazione stabile e distanza di Levenshtein."""
import re
import unicodedata


def normalizza(testo):
    s = unicodedata.normalize("NFD", testo.casefold())
    return "".join(c for c in s if not unicodedata.combining(c))


def distanza(a, b):
    precedente = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        nuova = [i]
        for j, cb in enumerate(b, 1):
            nuova.append(min(nuova[-1]+1, precedente[j]+1, precedente[j-1]+(ca != cb)))
        precedente = nuova
    return precedente[-1]


def filtra(righe, q, modo, minimo, massimo, dopo, limite):
    termine = normalizza(q.strip())
    risultati = []
    for p in righe:
        if p["id"] <= dopo or not minimo <= p["pezzi"] <= massimo:
            continue
        nome = normalizza(p["nome"])
        if modo == "prefisso":
            valido = nome.startswith(termine)
        elif modo == "contiene":
            valido = termine in nome
        elif modo == "simile":
            valido = distanza(nome, termine) <= 1
        else:
            valido = all(t in nome.split() for t in termine.split())
        if valido:
            risultati.append(p)
    return sorted(risultati, key=lambda p: p["id"])[:limite]


def testo_libero(db, testo, minimo=0, limite=20):
    parole = re.findall(r"[^\W_]+", testo[:100])
    if not parole or not 1 <= limite <= 100:
        raise ValueError("Indica parole e limite valido")
    espressione = " AND ".join('"' + p + '"*' for p in parole)
    return db.execute("""
        SELECT a.id, a.nome, bm25(nomi_fts) AS punteggio
        FROM nomi_fts JOIN articoli a ON a.id=nomi_fts.rowid
        WHERE nomi_fts MATCH ? AND a.pezzi>=?
        ORDER BY punteggio, a.id LIMIT ?
    """, (espressione, minimo, limite)).fetchall()


def dinamica(db, reparto=None, minimo=None, dopo=0, limite=20, ordine="codice"):
    ordinamenti = {"codice":"id", "prezzo":"centesimi, id", "nome":"nome COLLATE NOCASE, id"}
    if ordine not in ordinamenti or not 1 <= limite <= 100 or dopo < 0:
        raise ValueError("Filtro non ammesso")
    if dopo and ordine != "codice":
        raise ValueError("Il cursore numerico richiede ordinamento per codice")
    condizioni, valori = ["id > ?"], [dopo]
    for colonna, dato in [("reparto_id = ?", reparto), ("pezzi >= ?", minimo)]:
        if dato is not None:
            condizioni.append(colonna)
            valori.append(dato)
    query = "SELECT id,nome FROM articoli WHERE " + " AND ".join(condizioni)
    return db.execute(query+" ORDER BY "+ordinamenti[ordine]+" LIMIT ?", [*valori, limite]).fetchall()
