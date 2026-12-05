---
argomento: funzioni
titolo: Funzioni
intro: Tipi, parametri predefiniti e nominati, funzioni freccia e argomenti variabili.
---

## Definire una funzione con i tipi {#funzione}
sintassi: function nome(tipo $parametro): tipoRitorno { … }
cosa: Una funzione dichiara parametri e ritorno tipizzati. Con `strict_types=1` un tipo sbagliato lancia `TypeError` invece di essere convertito.
cerca: function return parametri tipizzati void nullable strict_types
concetto: funzione.definisci
livello: base
vedi: php.file-minimo

Senza `strict_types`, PHP converte in silenzio `'2'` in `2` per un parametro `int`. Un tipo nullable si scrive `?int`.

```php
<?php
declare(strict_types=1);

function somma(int $a, int $b): int
{
    return $a + $b;
}

echo somma(2, 3) . PHP_EOL;
```

```uscita
5
```

## Dare un valore predefinito a un parametro {#predefinito}
sintassi: function f(tipo $a, tipo $b = valore)
cosa: Un parametro con valore predefinito diventa facoltativo: se la chiamata lo omette, vale il valore indicato.
cerca: default opzionale parametro facoltativo argomento omesso
concetto: funzione.parametri-predefiniti
livello: base
vedi: php.nominati

I parametri con valore predefinito vanno dopo quelli obbligatori.

```php
<?php
function saluta(string $nome, string $saluto = 'Ciao'): string
{
    return "$saluto, $nome!";
}

echo saluta('Anna') . PHP_EOL;
echo saluta('Marco', 'Buongiorno') . PHP_EOL;
```

```uscita
Ciao, Anna!
Buongiorno, Marco!
```

## Passare gli argomenti per nome {#nominati}
sintassi: nomeFunzione(parametro: valore)
cosa: Con i nomi puoi cambiare l’ordine degli argomenti e saltare quelli con valore predefinito.
cerca: named arguments argomenti nominati parametri per nome
concetto: funzione.parametri-nominati
livello: medio
da: PHP 8.0

Il nome del parametro diventa parte dell’interfaccia pubblica: rinominarlo rompe i chiamanti che lo usano.

```php
<?php
function area(float $base, float $altezza = 1.0): float
{
    return $base * $altezza;
}

echo area(altezza: 3.0, base: 4.0) . PHP_EOL;
```

```uscita
12
```

## Scrivere una funzione freccia {#freccia}
sintassi: fn(tipo $x): tipo => espressione
cosa: `fn` crea una funzione anonima su una sola espressione e cattura per valore le variabili del contesto, senza `use`.
cerca: arrow function lambda closure anonima callback use
concetto: funzione.anonima
livello: medio
vedi: php.trasforma
da: PHP 7.4

Per più istruzioni usa `function (…) use ($x) { … }`: la cattura per valore avviene alla creazione e le modifiche successive di `$x` non si vedono.

```php
<?php
$sconto = 0.25;
$scontato = fn(float $prezzo): float => $prezzo * (1 - $sconto);
echo $scontato(100.0) . PHP_EOL;
```

```uscita
75
```

## Accettare un numero variabile di argomenti {#variadica}
sintassi: function f(tipo ...$valori)
cosa: Il parametro con `...` raccoglie gli argomenti in un array. Nella chiamata, `...` davanti a un array lo espande in argomenti separati.
cerca: variadic spread splat varargs argomenti multipli
concetto: funzione.parametri-variabili
livello: medio

Il parametro variadico deve essere l’ultimo della lista.

```php
<?php
function somma(int ...$numeri): int
{
    return array_sum($numeri);
}

echo somma(1, 2, 3) . PHP_EOL;
echo somma(...[4, 5]) . PHP_EOL;
```

```uscita
6
9
```
