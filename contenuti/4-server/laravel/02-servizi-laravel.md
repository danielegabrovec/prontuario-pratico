---
argomento: servizi-laravel
titolo: API · Laravel
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs laravel e apri il collegamento locale mostrato nella console.
---

## Aprire SQLite nella configurazione Laravel {#servizi-connessione}
sintassi: connections.sqlite
cosa: Usa un percorso fornito dal processo e abilita i vincoli.
cerca: laravel php api backend connections sqlite connessione crud database scorte
livello: medio
prova: esegui

busy_timeout è espresso in millisecondi, quindi 5000 corrisponde a cinque secondi.

```php
return [
    'default' => 'sqlite',
    'connections' => [
        'sqlite' => [
            'driver' => 'sqlite',
            'database' => getenv('ATLANTE_FILE'),
            'foreign_key_constraints' => true,
            'busy_timeout' => 5000,
            'transaction_mode' => 'IMMEDIATE',
        ],
    ],
];
```

## Mappare gli articoli con Eloquent {#servizi-modello}
sintassi: extends Model
cosa: La tabella non usa i timestamp automatici e l’ID è assegnato dal chiamante.
cerca: laravel php api backend extends model modello sqlite crud database scorte
livello: medio
prova: esegui

Limita sia i campi assegnabili sia quelli restituiti e conserva i numeri come interi.

```php
final class Articolo extends Model
{
    protected $table = 'articoli';
    public $timestamps = false;
    public $incrementing = false;
    protected $fillable = ['id','nome','pezzi','centesimi','versione'];
    protected $visible = ['id','nome','pezzi','centesimi','versione'];

    protected function casts(): array
    {
        return ['id'=>'integer','pezzi'=>'integer','centesimi'=>'integer'];
    }
}
```

## Definire le rotte API in Laravel {#servizi-rotte}
sintassi: withRouting
cosa: Registra le cinque operazioni con verbi distinti.
cerca: laravel php api backend withrouting rotte sqlite crud database scorte
livello: medio
prova: esegui

whereNumber restringe il segmento del codice e il middleware è comune a tutte le richieste.

```php
$app = Application::configure(basePath: $base)
    ->withRouting(using: static function () {
        Route::get('/articoli',[Risorsa::class,'elenco']);
        Route::post('/articoli',[Risorsa::class,'crea']);
        Route::get('/articoli/{id}',[Risorsa::class,'leggi'])->whereNumber('id');
        Route::put('/articoli/{id}',[Risorsa::class,'modifica'])->whereNumber('id');
        Route::delete('/articoli/{id}',[Risorsa::class,'elimina'])->whereNumber('id');
    })
    ->withMiddleware(static function (Middleware $m) {
        $m->use([\App\Accesso::class]);
    })
    ->withExceptions()
    ->create();
```

## Proteggere le rotte con un middleware Laravel {#servizi-accesso}
sintassi: hash_equals
cosa: Ferma la richiesta quando la chiave manca o è errata.
cerca: laravel php api backend hash_equals accesso sqlite crud database scorte
livello: medio
prova: esegui

Il laboratorio usa una credenziale di servizio locale e non gestisce identità personali.

```php
public function handle(Request $r, Closure $prossimo)
{
    $chiave = (string) getenv('ATLANTE_API_KEY');
    if (strlen($chiave)<32 || !hash_equals($chiave,(string)$r->header('X-Laboratorio'))) {
        return response()->json(['errore'=>401],401);
    }
    return $prossimo($r);
}
```

## Scorrere i risultati Eloquent per cursore {#servizi-filtro}
sintassi: cursor
cosa: Restringi prima l’intervallo di quantità e ordina per ID.
cerca: laravel php api backend cursor filtro sqlite crud database scorte
livello: medio
prova: esegui

Applica il limite alle corrispondenze e reindicizza l’elenco per produrre un array JSON.

```php
public function elenco(Request $r)
{
    $f = Regole::filtri($r);
    $righe = Articolo::query()->where('id','>',$f['dopo'])
        ->whereBetween('pezzi',[$f['minimo'],$f['massimo']])
        ->orderBy('id')->cursor();
    return response()->json($righe->filter(fn($p)=>Regole::accetta($p->nome,$f))
        ->take($f['limite'])->values()->all());
}
```

## Trovare per ID o rispondere 404 {#servizi-lettura}
sintassi: findOrFail
cosa: Rifiuta un ID fuori intervallo prima della query.
cerca: laravel php api backend findorfail lettura sqlite crud database scorte
livello: medio
prova: esegui

Se il codice è valido e non esiste, Laravel trasforma l’eccezione del modello nella risposta di risorsa assente.

```php
public function leggi(int $id)
{
    abort_unless($id>0 && $id<=2147483647,422);
    return $this->risposta(Articolo::findOrFail($id));
}
```

## Creare un modello dentro una transazione {#servizi-creazione}
sintassi: DB::transaction
cosa: Dopo la validazione usa create nella transazione e intercetta il conflitto univoco.
cerca: laravel php api backend db transaction creazione sqlite crud database scorte
livello: medio
prova: esegui

La risposta di creazione include il prodotto e la sua prima versione.

```php
public function crea(Request $r)
{
    $dati = Regole::dati($r);
    try {
        $p = DB::transaction(fn()=>Articolo::create($dati));
    } catch (UniqueConstraintViolationException) {
        abort(409);
    }
    return $this->risposta($p,201);
}
```

## Aggiornare con Eloquent e If-Match {#servizi-modifica}
sintassi: whereKey
cosa: Confronta prima ID del corpo e percorso.
cerca: laravel php api backend wherekey modifica sqlite crud database scorte
livello: medio
prova: esegui

Vincola poi il comando al token atteso e restituisci la versione nuova soltanto dopo il commit.

```php
public function modifica(Request $r,int $id)
{
    $dati = Regole::dati($r);
    abort_if($id!==$dati['id'],400);
    $attesa = Regole::attesa($r);
    DB::transaction(function () use ($id,$attesa,$dati) {
        $n = Articolo::whereKey($id)->where('versione',$attesa)->update($dati);
        abort_unless($n===1,412);
    });
    return $this->risposta(new Articolo($dati));
}
```

## Cancellare una riga Eloquent in sicurezza {#servizi-elimina}
sintassi: whereKey()->delete
cosa: La condizione SQL contiene anche la versione.
cerca: laravel php api backend wherekey delete elimina sqlite crud database scorte
livello: medio
prova: esegui

Un conteggio diverso da uno interrompe la transazione e impedisce di confermare una cancellazione mai avvenuta.

```php
public function elimina(Request $r,int $id)
{
    abort_unless($id>0 && $id<=2147483647,422);
    $attesa = Regole::attesa($r);
    DB::transaction(function () use ($id,$attesa) {
        $n = Articolo::whereKey($id)->where('versione',$attesa)->delete();
        abort_unless($n===1,412);
    });
    return response()->noContent();
}
```

## Restituire il modello Laravel con ETag {#servizi-risposta}
sintassi: setEtag
cosa: Serializza solo le proprietà visibili e usa come ETag la versione dell’articolo.
cerca: laravel php api backend setetag risposta sqlite crud database scorte
livello: medio
prova: esegui

Dopo il salvataggio il client sostituisce la copia precedente del token.

```php
private function risposta(Articolo $articolo,int $stato=200)
{
    return response()->json($articolo,$stato)->setEtag($articolo->versione);
}
```
