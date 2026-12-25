---
argomento: servizi-regole
titolo: API · Regole e filtri
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs django e apri il collegamento locale mostrato nella console.
---

## Controllare il file prima di aprire il database {#servizi-file}
sintassi: resolve(strict=True)
cosa: Parti da un file già creato con le tabelle del laboratorio.
cerca: regole e filtri python api backend resolve strict true file sqlite crud
livello: medio
prova: esegui

Una directory errata deve interrompere l’avvio invece di creare un archivio vuoto per errore.

```python
def archivio():
    file = Path(os.environ["ATLANTE_FILE"]).resolve(strict=True)
    if not file.is_file() or len(os.environ.get("ATLANTE_API_KEY","")) < 32:
        raise RuntimeError("Prepara archivio e chiave di laboratorio")
    return file
```

## Distinguere If-Match assente e malformato {#servizi-condizione}
sintassi: If-Match
cosa: In questo contratto l’assenza del token produce 428 e il formato sbagliato 400.
cerca: regole e filtri python api backend if match condizione sqlite crud database
livello: medio
prova: esegui

La verifica della versione sul database avviene solo dopo questi controlli.

```python
def versione(headers):
    valore = headers.get("If-Match")
    if valore is None:
        raise Rifiuto(428)
    if not re.fullmatch('"[a-f0-9]{32}"', valore):
        raise Rifiuto(400)
    return valore[1:-1]
```

## Validare un articolo JSON in Python {#servizi-payload}
sintassi: json.loads
cosa: Rifiuta campi inattesi, valori booleani scambiati per interi e prezzi fuori intervallo.
cerca: regole e filtri python api backend json loads payload sqlite crud database
livello: medio
prova: esegui

La chiave di versione viene generata sul server e non è accettata nel corpo.

```python
def articolo(raw):
    try:
        p = json.loads(raw.decode("utf8"))
    except (ValueError,RecursionError):
        raise Rifiuto(422)
    if type(p) is not dict or set(p) != {"id","nome","pezzi","centesimi"}:
        raise Rifiuto(422)
    for k, minimo, massimo in [("id",1,2147483647),("pezzi",0,1000000),("centesimi",0,100000000)]:
        if type(p[k]) is not int or not minimo <= p[k] <= massimo:
            raise Rifiuto(422)
    nome = p["nome"]
    if not isinstance(nome,str) or not 1 <= len(nome.strip()) <= 80 or not nome.strip().isprintable():
        raise Rifiuto(422)
    return {**p,"nome":nome.strip(),"versione":uuid4().hex}
```

## Verificare soglie e cursore prima della query {#servizi-parametri}
sintassi: ricerca
cosa: Tratta separatamente filtro di testo e numeri.
cerca: regole e filtri python api backend ricerca parametri sqlite crud database scorte
livello: medio
prova: esegui

Il limite accettato è da 1 a 100 e il cursore indica l’ultimo ID già mostrato.

```python
def ricerca(parametri, carica):
    def numero(k, predefinito, massimo=1000000):
        s = parametri.get(k,str(predefinito))
        if not re.fullmatch("[0-9]{1,10}",s) or int(s)>massimo:
            raise Rifiuto(422)
        return int(s)
    minimo, massimo = numero("minimo",0), numero("massimo",1000000)
    dopo, limite = numero("dopo",0,2147483647), numero("limite",20,100)
    modo, q = parametri.get("modo","prefisso"), parametri.get("q","")
    if minimo>massimo or not limite or len(q)>80 or modo not in ("prefisso","contiene","simile","parole"):
        raise Rifiuto(422)
    righe = carica(minimo,massimo,dopo)
    return filtra(righe, q, modo, minimo, massimo, dopo, limite)
```

## Associare il metodo alla modifica richiesta {#servizi-metodo}
sintassi: operazione
cosa: Separa DELETE dai comandi con corpo JSON.
cerca: regole e filtri python api backend operazione metodo sqlite crud database scorte
livello: medio
prova: esegui

Per una PUT confronta l’ID con il percorso e invia la versione attesa al deposito.

```python
if metodo=="DELETE" and codice is not None:
    db.elimina(codice,versione(headers))
    return 204,None
if (metodo,codice is None) not in [("POST",True),("PUT",False)]:
    raise Rifiuto(405)
if headers.get("Content-Type","").split(";")[0].strip().lower()!="application/json":
    raise Rifiuto(415)
p = articolo(leggi())
if metodo=="POST":
    db.crea(p)
    return 201,p
if codice!=p["id"]:
    raise Rifiuto(400)
db.modifica(p,versione(headers))
return 200,p
```
