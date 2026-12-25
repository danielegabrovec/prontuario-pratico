---
argomento: servizi-regole
titolo: API · Regole e filtri
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs laravel e apri il collegamento locale mostrato nella console.
---

## Validare le proprietà prima di usare Eloquent {#servizi-valida-php}
sintassi: is_int
cosa: Accetta soltanto un codice, un nome, la quantità e il prezzo in centesimi.
cerca: laravel php api backend is_int valida sqlite crud database scorte
livello: medio
prova: esegui

Rifiuta una quantità numerica inviata come stringa per evitare conversioni implicite.

```php
public static function dati(Request $r): array
{
    abort_unless($r->isJson(),415);
    $p = $r->json()->all();
    abort_unless(count($p)===4 && is_string($p['nome']??null),422);
    foreach (['id'=>2147483647,'pezzi'=>1000000,'centesimi'=>100000000] as $k=>$massimo) {
        abort_unless(is_int($p[$k]??null) && $p[$k]>=($k==='id'?1:0) && $p[$k]<=$massimo,422);
    }
    $p['nome'] = preg_replace('/^\s+|\s+$/u','',$p['nome']);
    abort_if($p['nome']==='' || mb_strlen($p['nome'])>80 || preg_match('/\p{C}/u',$p['nome']),422);
    $p['versione'] = bin2hex(random_bytes(16));
    return $p;
}
```

## Estrarre If-Match in PHP {#servizi-token-php}
sintassi: preg_match
cosa: Controlla il formato dell’intera intestazione prima di rimuovere le virgolette.
cerca: laravel php api backend preg_match token sqlite crud database scorte
livello: medio
prova: esegui

Il valore viene passato come parametro al filtro Eloquent.

```php
public static function attesa(Request $r): string
{
    $v = $r->header('If-Match');
    abort_if($v===null,428);
    abort_unless(preg_match('/\A"[a-f0-9]{32}"\z/',$v),400);
    return substr($v,1,32);
}
```

## Validare filtri e paginazione in Laravel {#servizi-query-php}
sintassi: Request::query
cosa: Confronta le quantità dopo la conversione in interi.
cerca: laravel php api backend request query sqlite crud database scorte
livello: medio
prova: esegui

Mantieni separati il limite di pagina e il massimo numero di pezzi consentito.

```php
public static function filtri(Request $r): array
{
    $f = [];
    foreach (['limite'=>[20,100],'dopo'=>[0,2147483647],'minimo'=>[0,1000000],'massimo'=>[1000000,1000000]] as $k=>[$inizio,$fine]) {
        $s = $r->query($k,(string)$inizio);
        abort_unless(is_string($s) && preg_match('/\A[0-9]{1,10}\z/',$s) && (int)$s<=$fine,422);
        $f[$k] = (int)$s;
    }
    $f['modo'] = $r->query('modo','prefisso');
    abort_unless(in_array($f['modo'],['prefisso','contiene','simile','parole'],true),422);
    abort_if(!$f['limite'] || $f['minimo']>$f['massimo'],422);
    $q = $r->query('q','');
    abort_unless(is_string($q) && mb_strlen($q)<=80,422);
    $f['q'] = self::chiave(preg_replace('/^\s+|\s+$/u','',$q));
    return $f;
```

## Cercare parole e lettere accentate in PHP {#servizi-normalizza-php}
sintassi: Normalizer::normalize
cosa: Usa intl per scomporre il testo e mbstring per la conversione in minuscolo.
cerca: laravel php api backend normalizer normalize normalizza sqlite crud database scorte
livello: medio
prova: esegui

Il nome scritto nel database non viene alterato dalla ricerca.

```php
public static function accetta(string $testo,array $f): bool
{
    $nome = self::chiave($testo);
    $q = $f['q'];
    return match ($f['modo']) {
        'contiene' => str_contains($nome,$q),
        'parole' => $q==='' || !array_diff(preg_split('/\s+/u',$q),preg_split('/\s+/u',$nome)),
        'simile' => self::distanza($nome,$q)<=1,
        default => str_starts_with($nome,$q)
    };
}
```

## Misurare la distanza fra parole in PHP {#servizi-distanza-php}
sintassi: mb_str_split
cosa: Confronta caratteri multibyte con due righe di distanze.
cerca: laravel php api backend mb_str_split distanza sqlite crud database scorte
livello: medio
prova: esegui

Prova pena per trovare Penna con una sola inserzione.

```php
private static function distanza(string $a,string $b): int
{
    $x = mb_str_split($a);
    $y = mb_str_split($b);
    $prima = range(0,count($y));
    foreach ($x as $i=>$c) {
        $riga = [$i+1];
        foreach ($y as $j=>$d) {
            $riga[] = min($riga[$j]+1,$prima[$j+1]+1,$prima[$j]+($c===$d?0:1));
        }
        $prima = $riga;
    }
    return $prima[count($y)];
}
```
