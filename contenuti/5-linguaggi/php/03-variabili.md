---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: Dichiarare, convertire e controllare i valori.
---

## Dichiarare una variabile {#variabile}
sintassi: $nome = valore;
cosa: Le variabili iniziano con `$` e non si dichiarano: nascono alla prima assegnazione. Il tipo si scrive solo su parametri, proprietà e valori di ritorno.
cerca: assegnare dollaro scalare int float string bool
concetto: variabile.dichiara
livello: base
vedi: php.tipo-di

I nomi distinguono maiuscole e minuscole: `$Nome` e `$nome` sono variabili diverse.

```php
<?php
$nome = 'Anna';
$eta = 31;
$altezza = 1.68;
$attiva = true;
var_dump($eta);
```

```uscita
int(31)
```

## Dichiarare una costante {#costante}
sintassi: const NOME = valore; define('NOME', valore);
cosa: `const` definisce una costante a livello di file o di classe; `define` lo fa a runtime, anche con un nome calcolato.
cerca: define costante immutabile valore fisso maiuscolo
concetto: variabile.costante
livello: base

Le costanti si usano senza il simbolo `$`, per esempio `IVA`.

```php
<?php
const IVA = 0.22;
define('REGIONE', 'Lazio');
echo IVA . PHP_EOL;
echo REGIONE . PHP_EOL;
```

```uscita
0.22
Lazio
```

## Conoscere il tipo di un valore {#tipo-di}
sintassi: get_debug_type($valore) · gettype($valore)
cosa: `get_debug_type` dà un nome leggibile e, per gli oggetti, il nome della classe; `gettype` usa i nomi storici come `integer`.
cerca: typeof tipo dinamico var_dump verificare
concetto: variabile.tipo-di
livello: medio
da: PHP 8.0

Per controllare un tipo preciso usa `is_int`, `is_string`, `is_array` e simili.

```php
<?php
echo get_debug_type(42) . PHP_EOL;
echo get_debug_type(1.5) . PHP_EOL;
echo get_debug_type('ciao') . PHP_EOL;
echo get_debug_type([1, 2]) . PHP_EOL;
echo get_debug_type(new DateTime()) . PHP_EOL;
```

```uscita
int
float
string
array
DateTime
```

## Convertire un testo in numero {#testo-in-numero}
sintassi: filter_var($testo, FILTER_VALIDATE_INT)
cosa: Restituisce l’intero oppure `false` se il testo non è valido; il cast `(int)` invece non segnala niente e dà `0`.
cerca: intval cast parse convertire stringa validare numero
concetto: variabile.testo-in-numero
livello: medio

Confronta il risultato con `=== false`, perché `0` è un valore valido.

```php
<?php
foreach (['42', 'abc', '7.5'] as $testo) {
    $n = filter_var($testo, FILTER_VALIDATE_INT);
    echo var_export($n, true) . PHP_EOL;
}
```

```uscita
42
false
false
```

## Usare un valore di riserva {#valore-riserva}
sintassi: $valore ?? $riserva
cosa: Restituisce il primo operando se esiste e non è `null`, altrimenti il secondo. Non genera avvisi se la variabile o la chiave non esistono.
cerca: null coalescing isset default predefinito assente chiave
concetto: variabile.valore-riserva
livello: base
vedi: php.chiave-esiste

Per controllare soltanto se un valore manca usa `isset($x)`. `empty` tratta come vuoti anche `0` e `'0'`.

```php
<?php
$config = ['porta' => 8080];
$porta = $config['porta'] ?? 80;
$host = $config['host'] ?? 'localhost';
echo "$host:$porta" . PHP_EOL;
```

```uscita
localhost:8080
```
