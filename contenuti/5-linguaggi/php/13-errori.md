---
argomento: errori
titolo: Errori ed eccezioni
intro: try/catch, throw, finally ed eccezioni proprie.
---

## Gestire un’eccezione {#try-catch}
sintassi: try { … } catch (Tipo $e) { … }
cosa: Se il codice nel `try` lancia un’eccezione del tipo indicato, l’esecuzione passa al `catch`; dopo il blocco il programma continua.
cerca: try catch exception errore gestire intercettare throwable
concetto: errore.cattura
livello: base
vedi: php.throw

Gli errori del motore sono `Error`, le eccezioni sono `Exception`: entrambe implementano `Throwable`, quindi `catch (Throwable $e)` prende tutto.

```php
<?php
function dividi(int $a, int $b): int
{
    return intdiv($a, $b);
}

try {
    echo dividi(10, 0);
} catch (DivisionByZeroError $e) {
    echo 'Errore: ' . $e->getMessage() . PHP_EOL;
}
```

```uscita
Errore: Division by zero
```

## Lanciare un’eccezione {#throw}
sintassi: throw new Tipo('messaggio')
cosa: `throw` interrompe la funzione e passa l’eccezione al chiamante. Dalla 8.0 è un’espressione: si usa anche con `??` o in una funzione freccia.
cerca: throw lanciare sollevare InvalidArgumentException eccezione errore
concetto: errore.lancia
livello: base
vedi: php.try-catch

Scegli il tipo più preciso, per esempio `InvalidArgumentException` per un argomento sbagliato.

```php
<?php
function radice(float $n): float
{
    if ($n < 0) {
        throw new InvalidArgumentException('Numero negativo');
    }
    return sqrt($n);
}

try {
    radice(-4);
} catch (InvalidArgumentException $e) {
    echo $e->getMessage() . PHP_EOL;
}
```

```uscita
Numero negativo
```

## Eseguire sempre una pulizia con finally {#finally}
sintassi: try { … } finally { … }
cosa: Il blocco `finally` si esegue sempre: dopo il `try`, dopo un `catch`, anche se c’è un `return` o un’eccezione non gestita.
cerca: finally pulizia chiudere risorsa cleanup sempre
concetto: errore.finalmente
livello: medio

Non mettere `return` dentro `finally`: sostituirebbe silenziosamente quello del `try` e annullerebbe le eccezioni in corso.

```php
<?php
$risorsa = fopen('php://memory', 'w+');
try {
    throw new RuntimeException('problema');
} catch (RuntimeException $e) {
    echo $e->getMessage() . PHP_EOL;
} finally {
    fclose($risorsa);
    echo 'risorsa chiusa' . PHP_EOL;
}
```

```uscita
problema
risorsa chiusa
```

## Definire un’eccezione personalizzata {#eccezione-propria}
sintassi: class MioErrore extends RuntimeException { … }
cosa: Una classe che estende `Exception` o una classe SPL, come `RuntimeException`, dà all’errore un nome e dati propri da catturare in modo mirato.
cerca: eccezione personalizzata custom exception extends spl previous
concetto: errore.personalizzato
livello: medio

Il terzo parametro del costruttore di `Exception` è l’eccezione precedente (`$previous`): passala per non perdere la causa originale.

```php
<?php
class ContattoNonTrovato extends RuntimeException
{
    public function __construct(public readonly string $nome)
    {
        parent::__construct("Contatto non trovato: $nome");
    }
}

try {
    throw new ContattoNonTrovato('Luca Ferri');
} catch (ContattoNonTrovato $e) {
    echo $e->getMessage() . PHP_EOL;
}
```

```uscita
Contatto non trovato: Luca Ferri
```
