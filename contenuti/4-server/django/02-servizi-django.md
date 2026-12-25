---
argomento: servizi-django
titolo: API · Django
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs django e apri il collegamento locale mostrato nella console.
---

## Collegare Django a SQLite {#servizi-connessione}
sintassi: settings.configure
cosa: Specifica il file già creato e un tempo massimo per il blocco.
cerca: django python api backend settings configure connessione sqlite crud database scorte
livello: medio
prova: esegui

IMMEDIATE acquisisce il diritto di scrittura all’apertura della transazione atomica e riduce i conflitti durante il passaggio da lettura a scrittura.

```python
settings.configure(
    DEBUG=False, SECRET_KEY=token_hex(32), ROOT_URLCONF=__name__,
    ALLOWED_HOSTS=["127.0.0.1"], INSTALLED_APPS=[], MIDDLEWARE=[],
    DATABASES={"default":{"ENGINE":"django.db.backends.sqlite3",
                           "NAME":archivio(),"OPTIONS":{"timeout":5,"transaction_mode":"IMMEDIATE"}}},
    DATA_UPLOAD_MAX_MEMORY_SIZE=16384
)
django.setup()
```

## Mappare una tabella con Django ORM {#servizi-modello}
sintassi: models.Model
cosa: Associa il modello alla tabella articoli con la sua chiave primaria.
cerca: django python api backend models model modello sqlite crud database scorte
livello: medio
prova: esegui

managed=False lascia la creazione dello schema al laboratorio e permette le normali operazioni sui record.

```python
class Articolo(models.Model):
    id = models.IntegerField(primary_key=True)
    nome = models.CharField(max_length=80)
    pezzi = models.IntegerField()
    centesimi = models.IntegerField()
    versione = models.CharField(max_length=32)

    class Meta:
        app_label = "scorte"
        db_table = "articoli"
        managed = False
```

## Registrare rotte e applicazione WSGI {#servizi-rotte}
sintassi: path
cosa: Usa due percorsi, uno per la raccolta e uno per il singolo articolo.
cerca: django python api backend path rotte sqlite crud database scorte
livello: medio
prova: esegui

Il convertitore int passa il codice come intero alla vista.

```python
urlpatterns = [path("articoli",vista),path("articoli/<int:codice>",vista)]
app = get_wsgi_application()
```

## Controllare X-Laboratorio nella vista Django {#servizi-accesso}
sintassi: compare_digest
cosa: Confronta l’intestazione con la chiave temporanea del processo.
cerca: django python api backend compare_digest accesso sqlite crud database scorte
livello: medio
prova: esegui

La stessa funzione viene usata da Flask e rifiuta con 401 sia la chiave assente sia quella errata.

```python
def autorizza(headers):
    chiave = os.environ["ATLANTE_API_KEY"].encode()
    if not compare_digest(headers.get("X-Laboratorio", "").encode(), chiave):
        raise Rifiuto(401)
```

## Filtrare e ordinare con QuerySet {#servizi-filtro}
sintassi: filter
cosa: Restringi le righe per quantità e codice prima di applicare il criterio testuale.
cerca: django python api backend filter filtro sqlite crud database scorte
livello: medio
prova: esegui

L’ordine crescente rende il cursore ripetibile a dati invariati.

```python
def elenco(minimo,massimo,dopo):
    return Articolo.objects.filter(id__gt=dopo,pezzi__range=(minimo,massimo)).order_by("id").values()
```

## Leggere un articolo per chiave primaria {#servizi-lettura}
sintassi: values().first()
cosa: Restituisci un dizionario pronto per JSON oppure None.
cerca: django python api backend values first lettura sqlite crud database scorte
livello: medio
prova: esegui

Il codice applicativo trasforma l’assenza in 404 senza intercettare errori di connessione.

```python
def leggi(codice):
    return Articolo.objects.filter(pk=codice).values().first()
```

## Inserire e riconoscere una chiave duplicata {#servizi-creazione}
sintassi: transaction.atomic
cosa: Esegui create nella transazione e intercetta IntegrityError fuori dal blocco.
cerca: django python api backend transaction atomic creazione sqlite crud database scorte
livello: medio
prova: esegui

Dopo il rollback verifica se il codice esiste prima di rispondere 409.

```python
def crea(p):
    try:
        with transaction.atomic():
            Articolo.objects.create(**p)
    except IntegrityError:
        if Articolo.objects.filter(pk=p["id"]).exists():
            raise Rifiuto(409)
        raise
```

## Aggiornare con Django ORM e If-Match {#servizi-modifica}
sintassi: QuerySet.update
cosa: Usa codice e versione nello stesso filtro SQL.
cerca: django python api backend queryset update modifica sqlite crud database scorte
livello: medio
prova: esegui

Se il conteggio è zero la bozza non è più attuale e il servizio restituisce 412.

```python
@transaction.atomic
def modifica(p,attesa):
    riga = Articolo.objects.filter(pk=p["id"],versione=attesa)
    if riga.update(nome=p["nome"],pezzi=p["pezzi"],centesimi=p["centesimi"],versione=p["versione"])!=1:
        raise Rifiuto(412)
```

## Cancellare solo la versione letta in Django {#servizi-elimina}
sintassi: QuerySet.delete
cosa: Filtra prima di cancellare e controlla il contatore restituito da delete.
cerca: django python api backend queryset delete elimina sqlite crud database scorte
livello: medio
prova: esegui

Il campione non include cancellazioni a cascata che aumenterebbero il totale.

```python
@transaction.atomic
def elimina(codice,attesa):
    numero,_ = Articolo.objects.filter(pk=codice,versione=attesa).delete()
    if numero!=1:
        raise Rifiuto(412)
```

## Restituire JsonResponse con ETag {#servizi-risposta}
sintassi: JsonResponse
cosa: Le liste richiedono safe=False e il singolo prodotto espone una versione fra virgolette.
cerca: django python api backend jsonresponse risposta sqlite crud database scorte
livello: medio
prova: esegui

Dopo DELETE invia 204 senza corpo e impedisci la memorizzazione della risposta.

```python
def vista(request,codice=None):
    try:
        request.get_host()
        stato,dati = operazione(sys.modules[__name__],request.method,codice,request.headers,
                                request.GET,lambda:request.body)
        r = HttpResponse(status=204) if dati is None else JsonResponse(dati,safe=isinstance(dati,dict),status=stato)
        if isinstance(dati,dict):
            r["ETag"] = '"'+dati["versione"]+'"'
    except Rifiuto as e:
        r = JsonResponse({"errore":e.stato},status=e.stato)
    except Exception:
        r = JsonResponse({"errore":503},status=503)
    r["Cache-Control"] = "no-store"
    return r
```
