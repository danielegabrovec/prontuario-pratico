---
argomento: scorte-py
titolo: Scorte · Regole e sessione
intro: Apri il laboratorio Scorte desktop e segui la bozza dalla finestra fino alla conferma nell’archivio.
---

## Cercare ignorando maiuscole e accenti {#scorte-accenti}
sintassi: unicodedata.normalize
cosa: Normalizza il filtro e i nomi per la ricerca.
cerca: regole e sessione python scorte unicodedata normalize accenti desktop database inventario gui
livello: medio
prova: esegui

Il nome salvato conserva il testo originale, quindi caffe ritrova Caffè.

```python
def chiave(s):
    testo = unicodedata.normalize("NFD", s.strip().casefold())
    return "".join(c for c in testo if not unicodedata.combining(c))
```

## Convalidare nome e quantità della bozza {#scorte-valida}
sintassi: re.fullmatch
cosa: Rifiuta un nome di soli spazi e una quantità negativa.
cerca: regole e sessione python scorte re fullmatch valida desktop database inventario gui
livello: medio
prova: esegui

L’errore identifica il campo da correggere.

```python
def valida(campi):
    nome = campi["nome"].strip()
    if not 1 <= len(nome) <= 80 or not nome.isprintable():
        raise NonValido("nome", "Indica un nome da 1 a 80 caratteri.")
    n = campi["pezzi"].strip()
    if not re.fullmatch(r"[0-9]{1,7}", n) or int(n) > 1_000_000:
        raise NonValido("pezzi", "Inserisci una quantità intera tra 0 e 1.000.000.")
```

## Trasformare euro in centesimi senza float {#scorte-prezzo}
sintassi: Decimal
cosa: Accetta il punto oppure la virgola e limita i decimali a due.
cerca: regole e sessione python scorte decimal prezzo desktop database inventario gui
livello: medio
prova: esegui

Confronta 1.50 e 1,001 per osservare conferma e rifiuto.

```python
valore = campi["prezzo"].strip()
if not re.fullmatch(r"[0-9]{1,7}([,.][0-9]{1,2})?", valore):
    raise NonValido("prezzo", "Prezzo non valido. Usa ad esempio 2,50.")
centesimi = int(Decimal(valore.replace(",", ".")) * 100)
if centesimi > 100_000_000:
    raise NonValido("prezzo", "Il prezzo supera il limite di un milione di euro.")
return {"nome": nome, "pezzi": int(n), "centesimi": centesimi}
```

## Calcolare il totale delle righe visibili {#scorte-totale}
sintassi: sum
cosa: Mantieni la selezione se il prodotto supera il filtro.
cerca: regole e sessione python scorte sum totale desktop database inventario gui
livello: medio
prova: esegui

Con PEN resta una sola riga e il valore iniziale scende a 2,40 euro.

```python
def prepara(dati, filtro="", preferito=0):
    visibili = [p for p in dati if chiave(filtro) in chiave(p["nome"])]
    attivo = next((p for p in visibili if p["id"] == preferito), None)
    if not attivo and visibili:
        attivo = visibili[0]
    righe = [{"id": p["id"], **scheda(p)} for p in visibili]
    somma = sum(p["pezzi"] * p["centesimi"] for p in visibili)
    origine = scheda(attivo)
```

## Scorrere una lista in modo circolare {#scorte-ciclo}
sintassi: destinazione
cosa: Calcola la posizione sui soli codici visibili.
cerca: regole e sessione python scorte destinazione ciclo desktop database inventario gui
livello: medio
prova: esegui

Indietro dal primo elemento porta all’ultimo e una lista vuota restituisce zero.

```python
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
```

## Proteggere la bozza durante la navigazione {#scorte-bozza}
sintassi: gestisci
cosa: Confronta i tre campi con la copia originale prima di cambiare selezione.
cerca: regole e sessione python scorte gestisci bozza desktop database inventario gui
livello: medio
prova: esegui

Annulla ripristina anche il filtro applicato.

```python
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
```

## Distinguere salvataggio e rilettura {#scorte-salva}
sintassi: db.salva
cosa: Dopo una scrittura confermata aggiorna la lista e rimuovi il filtro se nasconde il prodotto.
cerca: regole e sessione python scorte db salva desktop database inventario gui
livello: medio
prova: esegui

Se la rilettura fallisce conserva il record confermato.

```python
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
```

## Tenere i valori errati a disposizione {#scorte-rifiuto}
sintassi: NonValido
cosa: Restituisci lo stato precedente con un messaggio e il campo da correggere.
cerca: regole e sessione python scorte nonvalido rifiuto desktop database inventario gui
livello: medio
prova: esegui

Un conflitto di versione richiede invece una nuova lettura.

```python
except NonValido as errore:
    return dict(stato, esito="invalido",campo=errore.campo,messaggio=str(errore))
except Conflitto:
    return dict(stato, esito="conflitto",campo="",
                messaggio="Versione superata. Rileggi per scartare la bozza e vedere i nuovi dati.")
```

## Evitare il blocco della GUI in Python {#scorte-lavoro}
sintassi: ThreadPoolExecutor.submit
cosa: Copia i valori dalla finestra e passa il comando al thread di lavoro.
cerca: regole e sessione python scorte threadpoolexecutor submit lavoro desktop database inventario gui
livello: medio
prova: esegui

Il thread non accede ai controlli grafici.

```python
def invia(self, azione, codice=0):
    if self.attivo:
        return
    valori = {k:self.vista.leggi(k) for k in campi} if self.stato else {}
    comando = dict(azione=azione,codice=codice,stato={**self.stato,**valori})
    self.attivo = True
    self.vista.attendi(True)
    self.operazione = self.lavoro.submit(lambda: gestisci(archivio(),comando))
    self.vista.dopo(self.controlla)
```

## Aggiornare la GUI nel suo ciclo eventi {#scorte-risposta}
sintassi: Future.done
cosa: Riprogramma il controllo se il risultato non è pronto.
cerca: regole e sessione python scorte future done risposta desktop database inventario gui
livello: medio
prova: esegui

Ripristina l’interazione prima di presentare dati o errori.

```python
def controlla(self):
    if not self.operazione.done():
        self.vista.dopo(self.controlla)
        return
    self.attivo = False
    self.vista.attendi(False)
    try:
        self.stato = self.operazione.result()
    except Exception:
        self.vista.scrivi("messaggio","Risposta mancante. Controlla il servizio e rileggi.")
        if self.prova or self.foto:
            self.vista.fine(1)
        return
    self.vista.mostra(self.stato)
```
