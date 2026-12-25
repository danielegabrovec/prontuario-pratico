"""Regole indipendenti dalla finestra e dalla persistenza."""
from decimal import Decimal
import re
import unicodedata


def euro(c):
    return f"{c // 100},{c % 100:02d}"


def chiave(s):
    testo = unicodedata.normalize("NFD", s.strip().casefold())
    return "".join(c for c in testo if not unicodedata.combining(c))


class NonValido(ValueError):
    def __init__(self, campo, messaggio):
        self.campo = campo
        super().__init__(messaggio)


def valida(campi):
    nome = campi["nome"].strip()
    if not 1 <= len(nome) <= 80 or not nome.isprintable():
        raise NonValido("nome", "Indica un nome da 1 a 80 caratteri.")
    n = campi["pezzi"].strip()
    if not re.fullmatch(r"[0-9]{1,7}", n) or int(n) > 1_000_000:
        raise NonValido("pezzi", "Inserisci una quantità intera tra 0 e 1.000.000.")
    valore = campi["prezzo"].strip()
    if not re.fullmatch(r"[0-9]{1,7}([,.][0-9]{1,2})?", valore):
        raise NonValido("prezzo", "Prezzo non valido. Usa ad esempio 2,50.")
    centesimi = int(Decimal(valore.replace(",", ".")) * 100)
    if centesimi > 100_000_000:
        raise NonValido("prezzo", "Il prezzo supera il limite di un milione di euro.")
    return {"nome": nome, "pezzi": int(n), "centesimi": centesimi}


def scheda(p):
    if not p:
        return {"nome": "", "pezzi": "", "prezzo": ""}
    return {"nome": p["nome"], "pezzi": str(p["pezzi"]), "prezzo": euro(p["centesimi"])}


def prepara(dati, filtro="", preferito=0):
    visibili = [p for p in dati if chiave(filtro) in chiave(p["nome"])]
    attivo = next((p for p in visibili if p["id"] == preferito), None)
    if not attivo and visibili:
        attivo = visibili[0]
    righe = [{"id": p["id"], **scheda(p)} for p in visibili]
    somma = sum(p["pezzi"] * p["centesimi"] for p in visibili)
    origine = scheda(attivo)
    return {
        "id": attivo["id"] if attivo else 0,
        "versione": attivo["versione"] if attivo else "",
        "filtro": filtro, "applicato": filtro, "originale": origine,
        **origine, "righe": righe, "totale": f"{len(righe)} {'articolo' if len(righe)==1 else 'articoli'} · {euro(somma)} EUR",
        "esito": "ok" if righe else "vuoto", "campo": "",
        "messaggio": "Seleziona un articolo o modifica i campi." if righe else "Nessun risultato. Usa Tutti."
    }


def destinazione(stato, azione, codice):
    ids = [r["id"] for r in stato["righe"]]
    if azione == "seleziona":
        if codice not in ids:
            raise NonValido("filtro", "L’articolo non è nella lista.")
        return codice
    if not ids:
        return 0
    posizione = ids.index(stato["id"])
    delta = 1 if azione == "successivo" else -1
    return ids[(posizione + delta) % len(ids)]
