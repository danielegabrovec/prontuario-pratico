---
argomento: funzioni
titolo: Funzioni di MySQL e MariaDB
intro: Le funzioni per testi, date, valori mancanti, JSON ed espressioni regolari che tutti usano.
---

## Unire testi con CONCAT {#concat}
sintassi: CONCAT(testo1, testo2, …)
cosa: Unisce due o più valori in un solo testo; se uno qualsiasi è `NULL`, anche il risultato è `NULL`.
cerca: concatenare unire stringhe testo nome cognome attaccare concat null
concetto: testo.concatena
livello: base
vedi: mysql.concat-ws, sql.select-concatena, mysql.differenza-concat

In MySQL e MariaDB l’operatore `||` non unisce testi, vedi la differenza con gli altri database.

```sql
SELECT CONCAT(nome, ' ', cognome) AS completo
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
completo
Anna Bianchi
Marco Conti
Giulia Amato
```

## Unire testi con un separatore {#concat-ws}
sintassi: CONCAT_WS(separatore, testo1, testo2, …)
cosa: Mette il separatore tra i valori e salta quelli `NULL`, senza perdere tutto il risultato.
cerca: separatore virgola unire concat_ws indirizzo etichetta saltare null elenco campi
livello: base
vedi: mysql.concat

Il separatore è il primo argomento. Se è `NULL`, il risultato è `NULL`.

```sql
SELECT CONCAT_WS(', ', cognome, nome, citta) AS riga
FROM contatti
WHERE id IN (1, 5)
ORDER BY id;
```

```uscita
riga
Bianchi, Anna, Roma
Bruni, Sara
```

## Unire i valori di un gruppo con GROUP_CONCAT {#group-concat}
sintassi: GROUP_CONCAT([DISTINCT] colonna [ORDER BY colonna] [SEPARATOR 'testo'])
cosa: Funzione di aggregazione che unisce i valori di un gruppo in un testo; salta i `NULL`.
cerca: aggregare testo elenco valori gruppo virgola distinct group_concat lista cella separator
concetto: testo.unisci-lista
livello: medio
vedi: mysql.ricetta-elenco-per-gruppo, sql.agg-group-by

Il risultato viene tagliato a `group_concat_max_len` caratteri: il limite è 1024 in MySQL e circa un milione in MariaDB.

```sql
SELECT gruppo_id,
       GROUP_CONCAT(DISTINCT citta ORDER BY citta SEPARATOR ', ') AS citta
FROM contatti
WHERE gruppo_id IS NOT NULL
GROUP BY gruppo_id
ORDER BY gruppo_id;
```

```uscita
gruppo_id | citta
1         | Napoli, Roma
2         | Bologna, Torino
3         | Milano
```

## Formattare una data con DATE_FORMAT {#date-format}
sintassi: DATE_FORMAT(data, 'formato')
cosa: Trasforma una data in testo secondo un formato: `%d` giorno, `%m` mese, `%Y` anno a quattro cifre, `%H:%i` ore e minuti.
cerca: formato data stringa giorno mese anno formattare strftime to_char date_format italiano
concetto: data.formatta
livello: base
vedi: mysql.str-to-date

I nomi di mesi e giorni escono in inglese, a meno di cambiare `lc_time_names` (per esempio `'it_IT'`).

```sql
SELECT nome, DATE_FORMAT(nato, '%d/%m/%Y') AS nascita
FROM contatti
WHERE id IN (1, 3)
ORDER BY id;
```

```uscita
nome   | nascita
Anna   | 12/05/1990
Giulia | 21/02/1998
```

## La data e l’ora correnti {#now-curdate}
sintassi: NOW() · CURDATE() · CURTIME()
cosa: `NOW()` dà data e ora, `CURDATE()` solo la data, `CURTIME()` solo l’ora, tutte nel fuso della sessione.
cerca: adesso oggi data corrente ora attuale current_timestamp now curdate curtime utc_timestamp
concetto: data.adesso
livello: base
uscita: varia
vedi: mysql.time-zone, mysql.ricetta-oggi

`CURRENT_TIMESTAMP` e `CURRENT_DATE` sono i nomi standard, validi anche senza parentesi. `UTC_TIMESTAMP()` dà sempre l’ora UTC.

```sql
SELECT NOW() AS adesso, CURDATE() AS oggi, CURTIME() AS ora;
```

## Contare i giorni tra due date {#datediff}
sintassi: DATEDIFF(data_finale, data_iniziale)
cosa: Restituisce la differenza in giorni, ignorando l’ora; il risultato è negativo se la prima data viene prima.
cerca: giorni di differenza intervallo tra date scadenza giorni mancanti datediff sottrarre
concetto: data.differenza
livello: base

Le date vanno in ordine «finale, iniziale»: è il contrario di quel che molti si aspettano.

```sql
SELECT DATEDIFF('2027-12-25', '2027-06-15') AS giorni,
       DATEDIFF('2027-06-15', '2027-12-25') AS al_contrario;
```

```uscita
giorni | al_contrario
193    | -193
```

## Differenza in mesi, ore o minuti {#timestampdiff}
sintassi: TIMESTAMPDIFF(unità, data_iniziale, data_finale)
cosa: Conta le unità complete (`YEAR`, `MONTH`, `DAY`, `HOUR`, `MINUTE`…) tra due date o istanti.
cerca: differenza anni mesi ore minuti età timestampdiff unità intervallo completi
livello: medio
vedi: mysql.ricetta-eta, mysql.datediff

Qui l’ordine è «iniziale, finale». Un mese conta solo quando è passato per intero: da 31 gennaio a 15 marzo ne passa uno.

```sql
SELECT TIMESTAMPDIFF(MONTH, '2027-01-31', '2027-03-15') AS mesi,
       TIMESTAMPDIFF(HOUR, '2027-03-01 08:00:00', '2027-03-02 10:30:00') AS ore;
```

```uscita
mesi | ore
1    | 26
```

## Sommare o togliere un intervallo a una data {#date-add}
sintassi: DATE_ADD(data, INTERVAL n unità) · data - INTERVAL n unità
cosa: Sposta una data avanti o indietro di giorni, mesi, anni, ore; con l’operatore `+` o `-` si scrive più corto.
cerca: aggiungere giorni sottrarre mesi interval date_add date_sub scadenza tra una settimana
concetto: data.aggiungi
livello: base

L’aritmetica rispetta i mesi corti: `'2027-01-31' + INTERVAL 1 MONTH` dà il 28 febbraio.

```sql
SELECT giorno,
       DATE_ADD(giorno, INTERVAL 7 DAY) AS tra_una_settimana,
       giorno - INTERVAL 1 MONTH AS un_mese_prima
FROM chiamate
WHERE id = 3;
```

```uscita
giorno     | tra_una_settimana | un_mese_prima
2027-06-10 | 2027-06-17        | 2027-05-10
```

## Leggere una data scritta come testo {#str-to-date}
sintassi: STR_TO_DATE(testo, 'formato')
cosa: Converte un testo in data usando gli stessi codici di `DATE_FORMAT`; il contrario di quella funzione.
cerca: convertire stringa in data parse importare formato italiano gg/mm/aaaa str_to_date
concetto: data.leggi
livello: medio
vedi: mysql.date-format

Se il testo non corrisponde al formato, il risultato è `NULL` (con un avviso).

```sql
SELECT STR_TO_DATE('25/12/2027', '%d/%m/%Y') AS data;
```

```uscita
data
2027-12-25
```

## Sostituire NULL con IFNULL {#ifnull}
sintassi: IFNULL(valore, alternativa)
cosa: Restituisce il valore, o l’alternativa se il valore è `NULL`.
cerca: null sostituire valore predefinito mancante vuoto ifnull coalesce nvl default
concetto: sql.sostituisci-null
livello: base
vedi: sql.join-sinistro-coalesce

`IFNULL` prende due argomenti; per più alternative usa `COALESCE`, che è standard.

```sql
SELECT nome, IFNULL(citta, 'sconosciuta') AS citta
FROM contatti
WHERE id IN (1, 5)
ORDER BY id;
```

```uscita
nome | citta
Anna | Roma
Sara | sconosciuta
```

## Scegliere un valore con IF {#if-funzione}
sintassi: IF(condizione, valore_se_vero, valore_se_falso)
cosa: Funzione che restituisce uno di due valori in base a una condizione; è la forma breve di un `CASE`.
cerca: condizione if funzione ternario se allora altrimenti case vero falso scelta
livello: base
vedi: mysql.tipo-boolean

Non confonderla con l’istruzione `IF` delle procedure memorizzate: questa si usa dentro una `SELECT`.

```sql
SELECT nome, IF(preferito, 'si', 'no') AS preferito
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
nome   | preferito
Anna   | si
Marco  | no
Giulia | si
```

## Estrarre un valore con JSON_EXTRACT {#json-extract}
sintassi: JSON_EXTRACT(documento, '$.percorso')
cosa: Legge una parte di un documento JSON indicata da un percorso: `$.chiave` per gli oggetti, `$[0]` per gli array.
cerca: json estrarre percorso path campo oggetto array json_extract documento chiave
livello: medio
vedi: mysql.json-value, mysql.tipo-json

Un testo estratto resta tra virgolette doppie: per averlo senza usa `JSON_UNQUOTE` o `JSON_VALUE`.

```sql
SELECT JSON_EXTRACT('{"prezzo": 19.9, "colori": ["rosso", "blu"]}', '$.prezzo') AS prezzo;
```

```uscita
prezzo
19.9
```

## Estrarre un testo da JSON con ->> {#json-freccia}
sintassi: colonna ->> '$.percorso'
cosa: Operatore di MySQL che estrae un valore da un JSON e ne toglie le virgolette: abbreviazione di `JSON_UNQUOTE(JSON_EXTRACT(…))`.
cerca: operatore freccia json unquote testo colonna ->> mysql abbreviazione estrarre senza virgolette
livello: medio
prova: doc
vedi: mysql.json-value

Esiste solo in MySQL: MariaDB non lo riconosce e dà errore di sintassi. In MariaDB usa `JSON_VALUE`.

```sql
SELECT dati ->> '$.colore' AS colore
FROM prodotti
WHERE id = 1;
```

## Leggere un valore JSON con JSON_VALUE {#json-value}
sintassi: JSON_VALUE(documento, '$.percorso')
cosa: Estrae un valore scalare da un JSON già senza virgolette, pronto per confronti e calcoli.
cerca: json value scalare estrarre numero testo percorso senza virgolette json_value json_unquote
concetto: json.leggi-campo
livello: medio
vedi: mysql.json-extract, mysql.json-freccia

Funziona in MariaDB e in MySQL (da 8.0.21): è la scelta più portabile tra i due.

```sql
SELECT JSON_VALUE('{"prezzo": 19.9, "colori": ["rosso", "blu"]}', '$.colori[1]') AS colore,
       JSON_VALUE('{"prezzo": 19.9}', '$.prezzo') + 1 AS prezzo_piu_uno;
```

```uscita
colore | prezzo_piu_uno
blu    | 20.9
```

## Cercare con un’espressione regolare {#regexp}
sintassi: colonna REGEXP 'espressione'
cosa: Vero se il testo corrisponde all’espressione regolare; non distingue maiuscole e minuscole con le collation `_ci`.
cerca: espressione regolare regex rlike pattern corrisponde ricerca avanzata inizio cognome
concetto: regex.corrisponde
livello: medio
vedi: sql.where-like

`REGEXP` cerca ovunque nel testo: per l’inizio usa `^`, per la fine `$`. `RLIKE` è un sinonimo.

```sql
SELECT nome
FROM contatti
WHERE cognome REGEXP '^[A-C]'
ORDER BY id;
```

```uscita
nome
Anna
Marco
Giulia
Sara
Elena
```

## Sostituire con un’espressione regolare {#regexp-replace}
sintassi: REGEXP_REPLACE(testo, 'espressione', 'sostituzione')
cosa: Sostituisce tutte le parti di testo che corrispondono all’espressione; utile per ripulire numeri di telefono o codici.
cerca: sostituire regex pulire telefono rimuovere caratteri non numerici regexp_replace normalizzare
concetto: regex.sostituisci
livello: medio
vedi: mysql.regexp

Per togliere un solo carattere fisso è più semplice e veloce `REPLACE(testo, ' ', '')`.

```sql
SELECT nome, REGEXP_REPLACE(telefono, '[^0-9]', '') AS cifre
FROM contatti
WHERE id <= 2
ORDER BY id;
```

```uscita
nome  | cifre
Anna  | 3330000101
Marco | 3330000102
```

## Formattare un numero con le migliaia {#format-numero}
sintassi: FORMAT(numero, decimali [, 'locale'])
cosa: Restituisce il numero come testo con separatore delle migliaia e i decimali indicati; il terzo argomento sceglie la lingua.
cerca: formattare numero migliaia separatore decimali virgola punto format locale it_IT
livello: medio

Il risultato è un testo, non un numero: non lo usare nei calcoli né in un `ORDER BY`.

```sql
SELECT FORMAT(1234567.891, 2) AS inglese,
       FORMAT(1234567.891, 2, 'it_IT') AS italiano;
```

```uscita
inglese      | italiano
1,234,567.89 | 1.234.567,89
```

## Cercare in un elenco separato da virgole {#find-in-set}
sintassi: FIND_IN_SET(valore, 'a,b,c')
cosa: Restituisce la posizione di un valore in un testo con elementi separati da virgole, 0 se manca; si usa con le colonne `SET`.
cerca: elenco virgole posizione cerca valore lista set csv find_in_set appartiene
livello: avanzato
vedi: mysql.tipo-set

Un elenco in una colonna di testo si legge male e non usa gli indici: meglio una tabella collegata.

```sql
SELECT FIND_IN_SET('b', 'a,b,c') AS posizione,
       FIND_IN_SET('z', 'a,b,c') AS assente;
```

```uscita
posizione | assente
2         | 0
```
