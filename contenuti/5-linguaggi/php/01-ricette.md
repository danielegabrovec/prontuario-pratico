---
argomento: ricette
titolo: Ricette pronte
intro: Le operazioni più cercate sugli array e sui numeri, ognuna completa.
---

## Contare le parole di un testo {#conta-parole}
sintassi: array_count_values($valori)
cosa: Conta quante volte compare ogni valore di un array: la chiave è il valore, il numero è il conteggio.
cerca: occorrenze frequenza parole contatore istogramma
concetto: mappa.conta
livello: base
vedi: php.dividi

Le parole si ottengono con `explode`, che divide solo sul separatore indicato: punteggiatura e maiuscole vanno pulite prima.

```php
<?php
$parole = explode(' ', 'casa sole casa mare casa sole');
foreach (array_count_values($parole) as $parola => $volte) {
    echo "$parola: $volte" . PHP_EOL;
}
```

```uscita
casa: 3
sole: 2
mare: 1
```

## Togliere i doppioni da un array {#togli-doppioni}
sintassi: array_values(array_unique($elenco))
cosa: `array_unique` elimina i valori ripetuti ma conserva le chiavi; `array_values` le rinumera da zero.
cerca: duplicati univoci deduplicare ripetuti distinct
concetto: lista.unici
livello: base

`array_unique` confronta i valori come testi: `1` e `'1'` contano come doppioni.

```php
<?php
$citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano'];
$uniche = array_values(array_unique($citta));
echo implode(', ', $uniche) . PHP_EOL;
```

```uscita
Roma, Milano, Torino
```

## Raggruppare i contatti per gruppo {#raggruppa-contatti}
sintassi: $gruppi[$chiave][] = $elemento
cosa: Aggiungere con `[]` a una chiave che non esiste ancora crea l’array al volo: serve un solo ciclo per raggruppare.
cerca: group by gruppi categoria raccogliere array annidato
concetto: lista.raggruppa
livello: medio
vedi: php.array-associativo

Leggere `$gruppi[$chiave]` senza averla creata dà un avviso: scrivi sempre con `[]`.

```php
<?php
$contatti = [
    ['nome' => 'Anna Bianchi', 'gruppo' => 'Famiglia'],
    ['nome' => 'Marco Conti', 'gruppo' => 'Lavoro'],
    ['nome' => 'Giulia Amato', 'gruppo' => 'Famiglia'],
];
$perGruppo = [];
foreach ($contatti as $c) {
    $perGruppo[$c['gruppo']][] = $c['nome'];
}
echo json_encode($perGruppo) . PHP_EOL;
```

```uscita
{"Famiglia":["Anna Bianchi","Giulia Amato"],"Lavoro":["Marco Conti"]}
```

## Formattare un importo in euro {#importo-euro}
sintassi: number_format($numero, $decimali, $sepDecimale, $sepMigliaia)
cosa: Arrotonda ai decimali richiesti e usa i separatori indicati: qui il formato italiano 1.234,50.
cerca: formattare prezzo valuta decimali migliaia separatori
concetto: numero.formatta
livello: base

Per i calcoli con il denaro conserva interi in centesimi: i `float` non sono esatti.

```php
<?php
$totale = 1234.5;
echo number_format($totale, 2, ',', '.') . ' €' . PHP_EOL;
```

```uscita
1.234,50 €
```
