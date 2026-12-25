<?php
namespace App;

use Closure;
use Illuminate\Http\Request;

final class Accesso
{
    public function handle(Request $r, Closure $prossimo)
    {
        $chiave = (string) getenv('ATLANTE_API_KEY');
        if (strlen($chiave)<32 || !hash_equals($chiave,(string)$r->header('X-Laboratorio'))) {
            return response()->json(['errore'=>401],401);
        }
        return $prossimo($r);
    }
}
