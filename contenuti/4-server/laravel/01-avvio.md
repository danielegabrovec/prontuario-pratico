---
argomento: avvio
titolo: Rotte web
intro: Nel file routes/web.php del progetto Laravel, con la facciata Route importata.
---

## Registrare una rotta di stato {#esempio}
sintassi: Route::get(percorso, funzione)
cosa: Restituisci un oggetto JSON dalla funzione associata a una richiesta GET.
cerca: Laravel Registrare una rotta di stato Rotte web
livello: base
prova: doc

Avvia php artisan serve in locale e visita /stato. Verifica sia la risposta JSON sia il codice HTTP 200.

```php
Route::get('/stato', function () {
    return response()->json(['pronto' => true]);
});
```
