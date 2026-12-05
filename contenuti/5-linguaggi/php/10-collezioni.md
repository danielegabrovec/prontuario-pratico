---
argomento: collezioni
titolo: Array: liste e mappe
intro: In PHP l’array è liste e mappe insieme: chiavi, aggiunte, scorrimento, trasformazioni e ordine.
---

## Creare un array associativo {#array-associativo}
sintassi: ['chiave' => valore, …]
cosa: Un array PHP associa chiavi, intere o testuali, a valori e conserva l’ordine di inserimento: fa da lista e da mappa.
cerca: dizionario mappa hash chiave valore lista array_is_list
concetto: mappa.crea
livello: base
vedi: php.chiave-esiste, php.scorri

Una lista è un array con chiavi 0, 1, 2…: `array_is_list` (PHP 8.1) lo verifica.

```php
<?php
$rubrica = [
    'Anna' => '333 000 0101',
    'Marco' => '333 000 0102',
];
$rubrica['Giulia'] = '333 000 0103';
echo count($rubrica) . PHP_EOL;
echo $rubrica['Marco'] . PHP_EOL;
```

```uscita
3
333 000 0102
```

## Aggiungere in fondo a un array {#aggiungi}
sintassi: $array[] = $valore; array_push($array, …$valori)
cosa: Le parentesi quadre vuote aggiungono un elemento con la prima chiave intera libera; `array_push` ne aggiunge più d’uno.
cerca: append push aggiungere elemento coda lista
concetto: lista.aggiungi-fondo
livello: base

Per un solo elemento `$a[] = x` è più diretto di `array_push`. Per unire due array usa `array_merge` o l’operatore `...`.

```php
<?php
$nomi = ['Anna', 'Marco'];
$nomi[] = 'Giulia';
array_push($nomi, 'Luca', 'Sara');
echo implode(', ', $nomi) . PHP_EOL;
```

```uscita
Anna, Marco, Giulia, Luca, Sara
```

## Verificare se esiste una chiave {#chiave-esiste}
sintassi: array_key_exists($chiave, $array) · isset($array[$chiave])
cosa: `array_key_exists` è vero anche se il valore è `null`; `isset` è falso per `null`. Per una riserva usa `??`.
cerca: isset chiave esiste contiene key null verificare
concetto: mappa.contiene-chiave
livello: base
vedi: php.valore-riserva

Con `in_array($valore, $array, true)` cerchi invece tra i valori, e il terzo parametro attiva il confronto stretto.

```php
<?php
$dati = ['a' => 1, 'b' => null];
var_dump(array_key_exists('b', $dati));
var_dump(isset($dati['b']));
var_dump(isset($dati['c']));
```

```uscita
bool(true)
bool(false)
bool(false)
```

## Scorrere chiavi e valori {#scorri}
sintassi: foreach ($array as $chiave => $valore)
cosa: `foreach` percorre l’array in ordine di inserimento; senza `=> $valore` ottieni solo i valori.
cerca: ciclo iterare foreach each coppie chiave valore
concetto: mappa.scorri
livello: base

Con `foreach ($a as &$v)` modifichi gli elementi per riferimento: dopo il ciclo chiama `unset($v)` per non toccarli per sbaglio.

```php
<?php
$punti = ['Anna' => 12, 'Marco' => 9];
foreach ($punti as $nome => $p) {
    echo "$nome: $p" . PHP_EOL;
}
```

```uscita
Anna: 12
Marco: 9
```

## Trasformare ogni elemento {#trasforma}
sintassi: array_map($funzione, $array)
cosa: Applica la funzione a ogni elemento e restituisce un nuovo array. Con un solo array conserva le chiavi.
cerca: map trasformare callback applicare ogni elemento
concetto: lista.trasforma
livello: medio
vedi: php.freccia, php.filtra

L’ordine dei parametri è opposto a `array_filter`: in `array_map` prima la funzione, poi l’array.

```php
<?php
$prezzi = [10, 20, 30];
$scontati = array_map(fn(int $p): float => $p * 0.5, $prezzi);
echo implode(', ', $scontati) . PHP_EOL;
```

```uscita
5, 10, 15
```

## Filtrare gli elementi di un array {#filtra}
sintassi: array_filter($array, $funzione, $modo)
cosa: Tiene gli elementi per cui la funzione restituisce un valore vero. Conserva le chiavi originali.
cerca: filter selezionare callback tenere condizione where
concetto: lista.filtra
livello: medio
vedi: php.trasforma

Senza funzione elimina i valori «falsi» (`0`, `''`, `null`, `false`). Con `array_values` rinumeri le chiavi.

```php
<?php
$numeri = [1, 2, 3, 4, 5, 6];
$pari = array_filter($numeri, fn(int $n): bool => $n % 2 === 0);
echo implode(', ', $pari) . PHP_EOL;
echo implode(', ', array_keys($pari)) . PHP_EOL;
```

```uscita
2, 4, 6
1, 3, 5
```

## Ordinare un array {#ordina}
sintassi: sort($array) · usort($array, $confronto)
cosa: `sort` ordina sul posto e rinumera le chiavi; `usort` usa una funzione di confronto che restituisce un intero, di solito con `<=>`. `asort` e `ksort` mantengono le chiavi.
cerca: sort usort asort ksort ordinare confronto comparatore
concetto: lista.ordina
livello: medio
vedi: php.confronto-stretto

`sort` modifica l’array e restituisce `true`: non scrivere `$a = sort($a)`. Dalla 8.0 l’ordinamento è stabile.

```php
<?php
$nomi = ['Marco', 'Anna', 'Giulia'];
sort($nomi);
echo implode(', ', $nomi) . PHP_EOL;
usort($nomi, fn(string $a, string $b): int => strlen($a) <=> strlen($b));
echo implode(', ', $nomi) . PHP_EOL;
```

```uscita
Anna, Giulia, Marco
Anna, Marco, Giulia
```
