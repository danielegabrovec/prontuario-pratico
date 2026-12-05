---
argomento: avvio
titolo: Avvio e struttura di un file
intro: Il tag di apertura, stampare, eseguire da riga di comando, argomenti e input.
---

## Struttura minima di un file PHP {#file-minimo}
sintassi: <?php declare(strict_types=1);
cosa: Un file PHP parte dal tag `<?php`; non esiste `main`, il codice gira dall’alto in basso. `declare` attiva i tipi stretti per quel file.
cerca: tag apertura strict_types struttura script punto ingresso
concetto: avvio.punto-ingresso
livello: base
vedi: php.funzione

`declare(strict_types=1)` deve essere la prima istruzione del file. Nei file con solo codice PHP non si scrive il tag di chiusura `?>`.

```php
<?php

declare(strict_types=1);

function raddoppia(int $n): int
{
    return $n * 2;
}

echo raddoppia(21) . PHP_EOL;
```

```uscita
42
```

## Stampare un messaggio {#stampa}
sintassi: echo $a, $b; printf($formato, …$valori)
cosa: `echo` scrive uno o più valori senza andare a capo; `PHP_EOL` è l’a capo del sistema. `printf` formatta con segnaposto come `%s` e `%d`.
cerca: stampare output printf print messaggio console
concetto: avvio.ciao-mondo
livello: base

Per ispezionare array e oggetti usa `var_dump` o `print_r`: `echo` su un array stampa solo `Array` con un avviso.

```php
<?php
$nome = 'Anna';
echo 'Ciao, ', $nome, '!', PHP_EOL;
printf('%s ha %d anni' . PHP_EOL, $nome, 30);
```

```uscita
Ciao, Anna!
Anna ha 30 anni
```

## Eseguire uno script {#esegui}
sintassi: php [opzioni] file.php
cosa: `php file.php` esegue uno script; `-l` controlla solo la sintassi; `-S` avvia il server integrato di sviluppo.
cerca: cli terminale lint server integrato avviare comando
concetto: avvio.eseguire
livello: base

Il server integrato serve per lo sviluppo, non per la produzione.

```bash
php app.php
php -l app.php
php -S 127.0.0.1:8000 -t public
```

## Leggere gli argomenti del programma {#argomenti}
sintassi: $argv, $argc
cosa: Da riga di comando `$argv` è l’array degli argomenti: la posizione 0 è il nome dello script.
cerca: parametri riga comando argv argc cli
concetto: avvio.argomenti
livello: medio

Nel web gli input arrivano da `$_GET` e `$_POST`, non da `$argv`.

```php
<?php
$argomenti = array_slice($argv, 1);
$nome = $argomenti[0] ?? 'ospite';
echo count($argomenti) . ' argomenti, nome: ' . $nome . PHP_EOL;
```

## Leggere una riga dalla tastiera {#leggi-riga}
sintassi: fgets(STDIN)
cosa: Legge una riga compreso l’a capo; `trim` lo toglie. Restituisce `false` quando l’input è finito.
cerca: input tastiera stdin readline utente prompt
concetto: avvio.leggi-input
livello: medio

L’estensione `readline` offre anche `readline('Nome: ')`, ma non è sempre installata.

```php
<?php
echo 'Nome: ';
$riga = fgets(STDIN);
$nome = $riga === false ? 'sconosciuto' : trim($riga);
echo "Ciao, $nome" . PHP_EOL;
```
