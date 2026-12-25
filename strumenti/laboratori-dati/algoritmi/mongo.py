"""Operazioni su documenti. Il collaudo usa un database isolato senza replica."""
import re
from pymongo import ASCENDING, DESCENDING, ReturnDocument


def crea(db):
    db.create_collection("prodotti", validator={"$jsonSchema": {
        "bsonType": "object",
        "required": ["_id", "nome", "pezzi", "centesimi"],
        "properties": {
            "_id": {"bsonType": "int", "minimum": 1},
            "nome": {"bsonType": "string", "minLength": 1},
            "pezzi": {"bsonType": "int", "minimum": 0, "maximum": 1000000},
            "centesimi": {"bsonType": "int", "minimum": 0, "maximum": 100000000}
        }
    }})


def indicizza(c):
    c.create_index("nome", unique=True)
    c.create_index("chiave")
    c.create_index([("reparto", ASCENDING), ("pezzi", ASCENDING), ("_id", ASCENDING)])
    c.create_index([("nome", "text")], default_language="italian")


def inserisci(c, p):
    nuovo = {**p, "_id": p["id"], "chiave": p["nome"].casefold()}
    del nuovo["id"]
    c.insert_one(nuovo)


def cerca(c, codice):
    return c.find_one({"_id": codice}, {"nome": 1, "pezzi": 1})


def prefisso(c, testo):
    valore = "^" + re.escape(testo.strip().casefold())
    return list(c.find({"chiave": {"$regex": valore}}, {"nome": 1}).sort("_id", 1))


def intervallo(c, reparto, minimo, massimo):
    filtro = {"reparto": reparto, "pezzi": {"$gte": minimo, "$lte": massimo}}
    return list(c.find(filtro).sort([("pezzi", ASCENDING), ("_id", ASCENDING)]))


def pagina(c, ultimo):
    return list(c.find({"_id": {"$gt": ultimo}}).sort("_id", ASCENDING).limit(2))


def testo(c, termine):
    return list(c.find({"$text": {"$search": termine}},
                       {"nome": 1, "punteggio": {"$meta": "textScore"}})
                .sort([("punteggio", {"$meta": "textScore"}), ("_id", ASCENDING)]))


def json(c):
    return list(c.find({"extra.colore": "blu"}, {"nome": 1}).sort("_id", ASCENDING))


def totale(c):
    aggregazione = [{"$group": {
        "_id": None, "pezzi": {"$sum": "$pezzi"},
        "valore": {"$sum": {"$multiply": [{"$toLong": "$pezzi"}, "$centesimi"]}}
    }}]
    return next(c.aggregate(aggregazione), {"pezzi": 0, "valore": 0})


def gruppi(c):
    return list(c.aggregate([
        {"$group": {"_id": "$reparto", "pezzi": {"$sum": "$pezzi"}}},
        {"$sort": {"_id": 1}}
    ]))


def preleva(c, codice, n):
    if type(n) is not int or n <= 0:
        raise ValueError("Quantità non valida")
    return c.find_one_and_update({"_id": codice, "pezzi": {"$gte": n}},
                                 {"$inc": {"pezzi": -n}},
                                 return_document=ReturnDocument.AFTER)


def piano(c):
    return c.find({"chiave": {"$regex": "^pen"}}).explain()["executionStats"]


def esauriti(c):
    return list(c.find({"pezzi": 0}, {"nome": 1}).sort("_id", ASCENDING))


def classifica(c):
    return list(c.aggregate([
        {"$set": {"ordine": {"negativo": {"$multiply": [-1, "$pezzi"]}, "id": "$_id"}}},
        {"$setWindowFields": {"partitionBy": "$reparto",
                              "sortBy": {"ordine": 1},
                              "output": {"posto": {"$documentNumber": {}}}}},
        {"$sort": {"_id": 1}}
    ]))
