---
argomento: oggetti
titolo: Oggetti, classi ed enum
intro: Classi con costruttore promosso, proprietà di sola lettura, ereditarietà ed enumerazioni.
---

## Definire una classe con un costruttore {#classe}
sintassi: class Nome { public function __construct(public tipo $campo) {} }
cosa: Una classe raggruppa dati e metodi. Con la promozione nel costruttore, un parametro con visibilità diventa subito una proprietà inizializzata.
cerca: class new costruttore __construct promozione proprietà metodo this
concetto: oggetto.classe
livello: base
vedi: php.readonly
da: PHP 8.0

La promozione evita di dichiarare i campi e di assegnarli uno per uno nel corpo del costruttore.

```php
<?php
class Contatto
{
    public function __construct(
        public string $nome,
        public string $email,
    ) {}

    public function descrizione(): string
    {
        return "{$this->nome} <{$this->email}>";
    }
}
$c = new Contatto('Anna Bianchi', 'anna@example.com');
echo $c->descrizione() . PHP_EOL;
```

```uscita
Anna Bianchi <anna@example.com>
```

## Rendere una proprietà di sola lettura {#readonly}
sintassi: public readonly tipo $campo
cosa: Una proprietà `readonly` si assegna una sola volta, di solito nel costruttore; ogni modifica successiva lancia un `Error`.
cerca: immutabile costante proprietà readonly modificare oggetto valore
concetto: oggetto.sola-lettura
livello: medio
da: PHP 8.1

`readonly` richiede una proprietà tipizzata e non rende immutabile un oggetto contenuto. Dalla 8.2 si può dichiarare una classe intera `readonly`.

```php
<?php
final class Punto
{
    public function __construct(public readonly int $x, public readonly int $y) {}
}

$p = new Punto(1, 2);
try {
    $p->x = 5;
} catch (Error $e) {
    echo 'Modifica rifiutata' . PHP_EOL;
}
```

```uscita
Modifica rifiutata
```

## Estendere una classe {#eredita}
sintassi: class Figlia extends Madre implements Interfaccia
cosa: `extends` eredita campi e metodi da una sola classe madre; `implements` aggiunge i contratti di una o più interfacce.
cerca: ereditarietà extends override parent interfaccia implements sottoclasse
concetto: oggetto.eredita
livello: medio

Per ridefinire un metodo riscrivilo con la stessa firma; `parent::verso()` richiama quello della madre. Da PHP 8.3 l’attributo `#[\Override]` segnala se la madre non ha quel metodo.

```php
<?php
class Animale
{
    public function verso(): string { return '...'; }
}

class Cane extends Animale
{
    public function verso(): string { return 'bau'; }
}

echo (new Cane())->verso() . PHP_EOL;
```

```uscita
bau
```

## Definire un’enumerazione {#enum}
sintassi: enum Nome: string { case Voce = 'valore'; }
cosa: Un’enum definisce un elenco chiuso di valori nominati; con il tipo `string` o `int` ogni caso ha un valore associato. `from` e `tryFrom` cercano il caso dal valore.
cerca: enum enumerazione backed case from tryFrom costanti valori fissi
concetto: variabile.enumerazione
livello: medio
da: PHP 8.1

`from` lancia `ValueError` se il valore non esiste; `tryFrom` restituisce `null`.

```php
<?php
enum Gruppo: string
{
    case Famiglia = 'famiglia';
    case Amici = 'amici';
    case Lavoro = 'lavoro';
}

$g = Gruppo::from('amici');
echo $g->name . PHP_EOL;
echo $g->value . PHP_EOL;
var_dump(Gruppo::tryFrom('sconosciuto'));
```

```uscita
Amici
amici
NULL
```
