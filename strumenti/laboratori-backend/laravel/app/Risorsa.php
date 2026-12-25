<?php
namespace App;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\UniqueConstraintViolationException;

final class Risorsa
{
    private function risposta(Articolo $articolo,int $stato=200)
    {
        return response()->json($articolo,$stato)->setEtag($articolo->versione);
    }

    public function elenco(Request $r)
    {
        $f = Regole::filtri($r);
        $righe = Articolo::query()->where('id','>',$f['dopo'])
            ->whereBetween('pezzi',[$f['minimo'],$f['massimo']])
            ->orderBy('id')->cursor();
        return response()->json($righe->filter(fn($p)=>Regole::accetta($p->nome,$f))
            ->take($f['limite'])->values()->all());
    }

    public function leggi(int $id)
    {
        abort_unless($id>0 && $id<=2147483647,422);
        return $this->risposta(Articolo::findOrFail($id));
    }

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
}
