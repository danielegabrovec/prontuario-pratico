---
argomento: avvio
titolo: Viste e URL
intro: Modulo urls.py di una app Django già inclusa nel progetto.
---

## Restituire JSON con una vista {#esempio}
sintassi: JsonResponse(dati)
cosa: Definisci una vista che restituisce lo stato del servizio in JSON.
cerca: Django Restituire JSON con una vista Viste e URL
livello: base
prova: doc

Apri il percorso stato/ sotto il prefisso dell’app. La risposta contiene pronto con valore true. Il percorso termina con una barra.

```python
from django.http import JsonResponse
from django.urls import path

def stato(request):
    return JsonResponse({"pronto": True})

urlpatterns = [path("stato/", stato)]
```
