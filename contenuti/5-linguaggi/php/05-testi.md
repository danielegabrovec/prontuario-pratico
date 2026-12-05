---
argomento: testi
titolo: Testi (stringhe)
intro: Interpolazione, lunghezza, ricerca, divisione e sostituzione.
---

## Inserire valori in un testo {#interpola}
sintassi: "testo $variabile {$array['chiave']}"
cosa: Nei testi con doppi apici PHP sostituisce le variabili; le graffe servono per array e proprietà. Con gli apici singoli non c’è sostituzione.
cerca: interpolazione variabile printf formattare doppi apici concatenare
concetto: testo.interpola
livello: base

Gli apici singoli non interpolano e non interpretano nemmeno `\n`.

```php
<?php
$utente = ['nome' => 'Anna', 'punti' => 12];
echo "Ciao {$utente['nome']}, hai {$utente['punti']} punti" . PHP_EOL;
echo 'Con apici singoli: $nome resta uguale' . PHP_EOL;
printf("Totale: %.2f euro\n", 9.5);
```

```uscita
Ciao Anna, hai 12 punti
Con apici singoli: $nome resta uguale
Totale: 9.50 euro
```

## Contare i caratteri di un testo {#lunghezza}
sintassi: mb_strlen($testo) · strlen($testo)
cosa: `strlen` conta i byte, `mb_strlen` i caratteri Unicode. Con le lettere accentate i due valori sono diversi.
cerca: lunghezza length byte unicode utf-8 mbstring accenti
concetto: testo.lunghezza
livello: medio

Le funzioni `mb_*` richiedono l’estensione mbstring, quasi sempre attiva.

```php
<?php
$parola = 'città';
echo strlen($parola) . PHP_EOL;
echo mb_strlen($parola) . PHP_EOL;
```

```uscita
6
5
```

## Verificare se un testo ne contiene un altro {#contiene}
sintassi: str_contains($testo, $cerca)
cosa: Restituisce `true` se il secondo testo compare nel primo, distinguendo maiuscole e minuscole. Esistono anche `str_starts_with` e `str_ends_with`.
cerca: sottostringa includes startswith endswith inizia finisce strpos
concetto: testo.contiene
livello: base
da: PHP 8.0

Prima di PHP 8 si scriveva `strpos(...) !== false`: il confronto stretto è obbligatorio, perché la posizione 0 vale `false` con `==`.

```php
<?php
$email = 'anna@example.com';
var_dump(str_contains($email, '@'));
var_dump(str_starts_with($email, 'anna'));
var_dump(str_ends_with($email, '.org'));
```

```uscita
bool(true)
bool(true)
bool(false)
```

## Dividere un testo in parti {#dividi}
sintassi: explode($separatore, $testo, $limite)
cosa: Spezza il testo a ogni separatore e restituisce un array. Il separatore non può essere vuoto.
cerca: split separare tokenizzare csv spezzare array
concetto: testo.dividi
livello: base
vedi: php.unisci

Per dividere con un’espressione regolare usa `preg_split`; per i caratteri singoli `mb_str_split`.

```php
<?php
$riga = 'Anna,Marco,Giulia';
$nomi = explode(',', $riga);
echo count($nomi) . PHP_EOL;
echo $nomi[1] . PHP_EOL;
```

```uscita
3
Marco
```

## Unire gli elementi con un separatore {#unisci}
sintassi: implode($separatore, $array)
cosa: Concatena gli elementi di un array in un solo testo, mettendo il separatore tra uno e l’altro.
cerca: join concatenare array testo separatore lista
concetto: testo.unisci-lista
livello: base
vedi: php.dividi

Dalla versione 8.0 l’ordine dei parametri è sempre separatore e poi array.

```php
<?php
$nomi = ['Anna', 'Marco', 'Giulia'];
echo implode(' - ', $nomi) . PHP_EOL;
```

```uscita
Anna - Marco - Giulia
```

## Sostituire una parte di un testo {#sostituisci}
sintassi: str_replace($cerca, $sostituisci, $testo)
cosa: Sostituisce tutte le occorrenze. Con array di ricerca e di sostituzione applica più coppie, una dopo l’altra.
cerca: replace cambiare rimpiazzare str_ireplace preg_replace
concetto: testo.sostituisci
livello: base

Distingue maiuscole e minuscole: per ignorarle usa `str_ireplace`.

```php
<?php
$testo = 'rosso e rosso';
echo str_replace('rosso', 'blu', $testo) . PHP_EOL;
echo str_replace(['a', 'e'], ['4', '3'], 'casa verde') . PHP_EOL;
```

```uscita
blu e blu
c4s4 v3rd3
```
