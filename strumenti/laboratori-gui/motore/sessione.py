"""Applica un gesto sullo stato precedente e conserva la bozza dopo un rifiuto."""
from archivio import Conflitto
from dominio import NonValido, destinazione, prepara, valida


def gestisci(db, comando):
    azione = comando["azione"]
    stato = comando.get("stato") or prepara([])
    correnti = {k: stato[k] for k in ("nome","pezzi","prezzo")}
    id = stato["id"]
    sporco = correnti != stato["originale"]
    if azione == "annulla":
        return {**stato, **stato["originale"], "filtro": stato["applicato"],
                "esito":"annullato","campo":"","messaggio":"Bozza annullata."}
    if sporco and azione not in ("salva","rileggi"):
        return dict(stato, esito="bozza",campo="",
                    messaggio="Prima salva o annulla le modifiche.")
    try:
        if azione == "salva":
            if not id:
                raise NonValido("filtro","Seleziona un prodotto.")
            dati = valida(correnti)
            aggiornato = db.salva(id,stato["versione"],dati)
            # La PUT è confermata. Un errore di rilettura non deve far ripetere la scrittura.
            try:
                elenco = db.elenco()
                nuovo = prepara(elenco,stato["applicato"],id)
                if nuovo["id"] != id:
                    nuovo = prepara(elenco,"",id)
            except Exception:
                nuovo = prepara([aggiornato],"",id)
                return dict(nuovo, esito="parziale",messaggio="Salvato. Rileggi per aggiornare la lista.")
            return dict(nuovo, esito="salvato",messaggio="Modifiche salvate.")
        if azione == "cerca":
            return prepara(db.elenco(),stato["filtro"].strip()[:80],id)
        if azione == "tutti" or azione == "avvio":
            return prepara(db.elenco(),"",id)
        if azione in ("precedente","successivo","seleziona"):
            id = destinazione(stato,azione,comando.get("codice"))
        elif azione != "rileggi":
            raise NonValido("", "Comando non riconosciuto.")
        return prepara(db.elenco(),stato["applicato"],id)
    except NonValido as errore:
        return dict(stato, esito="invalido",campo=errore.campo,messaggio=str(errore))
    except Conflitto:
        return dict(stato, esito="conflitto",campo="",
                    messaggio="Versione superata. Rileggi per scartare la bozza e vedere i nuovi dati.")


if __name__ == "__main__":
    import json
    import sys
    from archivio import archivio
    richiesta = json.loads(sys.stdin.buffer.read())
    try:
        risultato = gestisci(archivio(), richiesta)
    except Exception:
        risultato = dict(richiesta.get("stato") or prepara([]),esito="errore",campo="",
                         messaggio="Operazione non confermata. Controlla il servizio e rileggi.")
    sys.stdout.buffer.write(json.dumps(risultato,ensure_ascii=False).encode("utf-8"))
