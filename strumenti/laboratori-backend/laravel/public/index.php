<?php
declare(strict_types=1);

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Risorsa;

$base = dirname(__DIR__);
require $base.'/vendor/autoload.php';
foreach (['bootstrap/cache','storage/logs','storage/framework/views'] as $cartella) {
    if (!is_dir("$base/$cartella")) mkdir("$base/$cartella",0700,true);
}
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

$kernel = $app->make(Kernel::class);
$request = Request::capture();
$request->headers->set('Accept','application/json');
$response = $kernel->handle($request);
$response->sendHeaders();
// Symfony può aggiungere direttive implicite. Il contratto del laboratorio richiede no-store.
header('Cache-Control: no-store',true);
$response->sendContent();
$kernel->terminate($request,$response);
