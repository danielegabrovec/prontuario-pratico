---
argomento: condizioni
titolo: Condizioni
intro: elseif, match, confronto stretto e ternario.
---

## Scegliere tra più condizioni {#elseif}
sintassi: if (…) { … } elseif (…) { … } else { … }
cosa: Valuta le condizioni in ordine ed esegue il primo blocco vero. Con le graffe `elseif` e `else if` sono equivalenti.
cerca: if else condizione ramo alternativa controllo flusso
concetto: condizione.catena
livello: base

Con la sintassi a due punti (`if: … endif;`) devi scrivere `elseif` in una parola.

```php
<?php
$voto = 24;
if ($voto >= 28) {
    echo 'ottimo';
} elseif ($voto >= 18) {
    echo 'sufficiente';
} else {
    echo 'insufficiente';
}
echo PHP_EOL;
```

```uscita
sufficiente
```

## Scegliere in base a un valore con match {#match}
sintassi: match ($valore) { caso1 => risultato, default => riserva }
cosa: `match` è un’espressione: restituisce un valore, confronta in modo stretto e non ha bisogno di `break`. Senza un caso valido lancia `UnhandledMatchError`.
cerca: switch espressione selezione casi default
concetto: condizione.switch
livello: medio
da: PHP 8.0

Il vecchio `switch` usa il confronto debole `==` e prosegue nei casi successivi se manca `break`.

```php
<?php
$stato = 404;
$messaggio = match ($stato) {
    200, 201 => 'riuscito',
    404 => 'non trovato',
    default => 'altro',
};
echo $messaggio . PHP_EOL;
```

```uscita
non trovato
```

## Confrontare con === invece di == {#confronto-stretto}
sintassi: $a === $b · $a <=> $b
cosa: `===` confronta tipo e valore; `==` converte i tipi prima di confrontare. `<=>` restituisce -1, 0 o 1 ed è utile negli ordinamenti.
cerca: uguaglianza stretta debole spaceship coercizione uguale
concetto: operatore.confronto
livello: medio
vedi: php.ordina

Con `==` anche i testi numerici si confrontano come numeri: `'1' == '01'` è vero.

```php
<?php
var_dump(0 == 'a');
var_dump('1' == '01');
var_dump(100 == '1e2');
var_dump('abc' === 'abc');
var_dump(2 <=> 5);
```

```uscita
bool(false)
bool(true)
bool(true)
bool(true)
int(-1)
```

## Scegliere un valore in una riga {#ternario}
sintassi: $condizione ? $seVero : $seFalso · $a ?: $b
cosa: Il ternario sceglie tra due valori. La forma breve `?:` restituisce il primo valore se è «vero», altrimenti il secondo.
cerca: ternario operatore condizionale elvis inline if
concetto: operatore.ternario
livello: base
vedi: php.valore-riserva

Dalla 8.0 il ternario annidato senza parentesi è un errore: usa le parentesi o `match`.

```php
<?php
$eta = 20;
echo ($eta >= 18 ? 'maggiorenne' : 'minorenne') . PHP_EOL;
$nome = '';
echo ($nome ?: 'anonimo') . PHP_EOL;
```

```uscita
maggiorenne
anonimo
```
