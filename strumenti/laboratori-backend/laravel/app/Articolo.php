<?php
namespace App;

use Illuminate\Database\Eloquent\Model;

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
