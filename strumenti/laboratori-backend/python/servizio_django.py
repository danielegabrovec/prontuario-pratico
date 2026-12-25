"""Django ORM su una tabella già creata e gestita dallo schema del laboratorio."""
import sys
import django
from django.conf import settings
from regole import archivio, operazione, Rifiuto
from secrets import token_hex

settings.configure(
    DEBUG=False, SECRET_KEY=token_hex(32), ROOT_URLCONF=__name__,
    ALLOWED_HOSTS=["127.0.0.1"], INSTALLED_APPS=[], MIDDLEWARE=[],
    DATABASES={"default":{"ENGINE":"django.db.backends.sqlite3",
                           "NAME":archivio(),"OPTIONS":{"timeout":5,"transaction_mode":"IMMEDIATE"}}},
    DATA_UPLOAD_MAX_MEMORY_SIZE=16384
)
django.setup()
from django.core.wsgi import get_wsgi_application
from django.db import IntegrityError, transaction, models
from django.http import HttpResponse, JsonResponse
from django.urls import path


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


def elenco(minimo,massimo,dopo):
    return Articolo.objects.filter(id__gt=dopo,pezzi__range=(minimo,massimo)).order_by("id").values()


def leggi(codice):
    return Articolo.objects.filter(pk=codice).values().first()


def crea(p):
    try:
        with transaction.atomic():
            Articolo.objects.create(**p)
    except IntegrityError:
        if Articolo.objects.filter(pk=p["id"]).exists():
            raise Rifiuto(409)
        raise


@transaction.atomic
def modifica(p,attesa):
    riga = Articolo.objects.filter(pk=p["id"],versione=attesa)
    if riga.update(nome=p["nome"],pezzi=p["pezzi"],centesimi=p["centesimi"],versione=p["versione"])!=1:
        raise Rifiuto(412)


@transaction.atomic
def elimina(codice,attesa):
    numero,_ = Articolo.objects.filter(pk=codice,versione=attesa).delete()
    if numero!=1:
        raise Rifiuto(412)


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


urlpatterns = [path("articoli",vista),path("articoli/<int:codice>",vista)]
app = get_wsgi_application()
