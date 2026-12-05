---
argomento: tipi
titolo: Tipi di dato
intro: I tipi di colonna di MySQL e MariaDB: interi, decimali, testi, date, ENUM, SET e JSON.
---

## INT e UNSIGNED: interi senza segno {#tipo-int-unsigned}
sintassi: colonna INT UNSIGNED
cosa: `UNSIGNED` toglie i numeri negativi e raddoppia il massimo: un `INT` arriva a 2,1 miliardi, un `INT UNSIGNED` a 4,2 miliardi.
cerca: intero senza segno positivo negativo range massimo 4294967295 contatore id unsigned
livello: base
vedi: mysql.tipo-interi-dimensioni, sql.tipo-integer

Un valore fuori intervallo, come `-1` in una colonna `UNSIGNED`, dà errore «Out of range» se è attivo lo `STRICT` mode.

```sql
CREATE TABLE ordini (id INT, quantita INT UNSIGNED);
INSERT INTO ordini VALUES (1, 4000000000);
SELECT id, quantita, quantita + 1 AS dopo FROM ordini;
```

```uscita
id | quantita   | dopo
1  | 4000000000 | 4000000001
```

## Scegliere la dimensione di un intero {#tipo-interi-dimensioni}
sintassi: TINYINT · SMALLINT · MEDIUMINT · INT · BIGINT
cosa: Cinque tipi interi occupano da 1 a 8 byte: scegli il più piccolo che contiene i tuoi valori.
cerca: tinyint smallint mediumint bigint byte intervallo massimo dimensione numeri grandi
livello: medio
vedi: mysql.tipo-int-unsigned

Massimi con segno: 127, 32767, 8388607, 2147483647 e 9223372036854775807. Le `PRIMARY KEY` di tabelle che crescono tanto vanno in `BIGINT UNSIGNED`.

```sql
CREATE TABLE misure (a TINYINT, b TINYINT UNSIGNED, c SMALLINT, d MEDIUMINT, e BIGINT);
INSERT INTO misure VALUES (127, 255, 32767, 8388607, 9223372036854775807);
SELECT * FROM misure;
```

```uscita
a   | b   | c     | d       | e
127 | 255 | 32767 | 8388607 | 9223372036854775807
```

## DECIMAL per importi di denaro {#tipo-decimal}
sintassi: colonna DECIMAL(cifre, decimali)
cosa: Numero esatto con un numero fisso di cifre: `DECIMAL(8, 2)` ha 8 cifre in tutto, di cui 2 dopo la virgola.
cerca: decimale denaro prezzo importo esatto precisione numeric euro valuta somma
livello: base
vedi: sql.tipo-numeric

Un valore con troppe cifre intere dà errore. Salvare i prezzi in `FLOAT` introduce errori di arrotondamento.

```sql
CREATE TABLE listino (prezzo DECIMAL(8, 2));
INSERT INTO listino VALUES (19.90), (0.10);
SELECT SUM(prezzo) AS totale FROM listino;
```

```uscita
totale
20.00
```

## FLOAT e DOUBLE sono approssimati {#tipo-float-double}
sintassi: colonna FLOAT · DOUBLE
cosa: Numeri in virgola mobile: veloci ma con piccoli errori, perché molti decimali non si scrivono esattamente in binario.
cerca: virgola mobile floating approssimazione errore arrotondamento 0.1 0.2 double precisione
livello: medio
vedi: mysql.tipo-decimal

Un numero senza notazione scientifica, come `0.1`, è un `DECIMAL`; con `e0` diventa `DOUBLE`.

```sql
SELECT 0.1 + 0.2 AS esatto, 0.1e0 + 0.2e0 AS approssimato;
```

```uscita
esatto | approssimato
0.3    | 0.30000000000000004
```

## VARCHAR con lunghezza massima {#tipo-varchar}
sintassi: colonna VARCHAR(n)
cosa: Testo lungo fino a `n` caratteri. Se provi a inserirne di più, in modalità `STRICT` ottieni un errore invece di un taglio silenzioso.
cerca: stringa testo lunghezza massima caratteri troppo lungo data too long varchar limite
livello: base
atteso: errore
vedi: sql.tipo-varchar

Senza lo `STRICT` mode il testo viene tagliato in silenzio: è uno dei motivi per tenerlo acceso.

```sql
CREATE TABLE codici (codice VARCHAR(5));
INSERT INTO codici VALUES ('abcdefg');
```

## TEXT, MEDIUMTEXT e LONGTEXT {#tipo-text}
sintassi: colonna TEXT · MEDIUMTEXT · LONGTEXT
cosa: Testi lunghi senza dichiarare la lunghezza: `TEXT` arriva a 64 KB, `MEDIUMTEXT` a 16 MB, `LONGTEXT` a 4 GB.
cerca: testo lungo articolo descrizione blob limite 65535 byte lunghezza grande
livello: base
vedi: sql.tipo-text

Con `TEXT` un testo di 80.000 caratteri viene rifiutato. Una colonna `TEXT` non può avere un valore predefinito.

```sql
CREATE TABLE articoli (id INT, corpo MEDIUMTEXT);
INSERT INTO articoli VALUES (1, REPEAT('ab', 40000));
SELECT id, CHAR_LENGTH(corpo) AS caratteri FROM articoli;
```

```uscita
id | caratteri
1  | 80000
```

## DATE e DATETIME {#tipo-date-datetime}
sintassi: colonna DATE · DATETIME(frazioni)
cosa: `DATE` tiene solo il giorno; `DATETIME` giorno e ora, con frazioni di secondo se scrivi `DATETIME(3)`.
cerca: data ora giorno timestamp millisecondi frazioni formato anno mese datetime date
livello: base
vedi: mysql.tipo-timestamp-fuso, sql.tipo-date

Il formato è sempre `AAAA-MM-GG HH:MM:SS`. Le frazioni oltre quelle dichiarate vengono arrotondate.

```sql
CREATE TABLE eventi (giorno DATE, inizio DATETIME(3));
INSERT INTO eventi VALUES ('2027-03-01', '2027-03-01 10:00:00.123456');
SELECT giorno, inizio FROM eventi;
```

```uscita
giorno     | inizio
2027-03-01 | 2027-03-01 10:00:00.123
```

## DATETIME e TIMESTAMP: la differenza {#tipo-timestamp-fuso}
sintassi: colonna TIMESTAMP · colonna DATETIME
cosa: `TIMESTAMP` salva l’istante in UTC e lo mostra nel fuso della sessione; `DATETIME` salva i numeri così come li scrivi.
cerca: fuso orario time zone utc differenza timestamp datetime converte sessione 2038
livello: medio
vedi: mysql.time-zone

Nell’esempio il fuso passa da `+00:00` a `+02:00`: cambia solo il `TIMESTAMP`. Un `TIMESTAMP` ha un limite (il 2038 in MySQL 8.4, il 2106 in MariaDB 12), un `DATETIME` arriva all’anno 9999.

```sql
CREATE TABLE riunioni (inizio DATETIME, creata TIMESTAMP);
SET time_zone = '+00:00';
INSERT INTO riunioni VALUES ('2027-03-01 10:00:00', '2027-03-01 10:00:00');
SET time_zone = '+02:00';
SELECT inizio, creata FROM riunioni;
```

```uscita
inizio              | creata
2027-03-01 10:00:00 | 2027-03-01 12:00:00
```

## Data di creazione e modifica automatiche {#tipo-timestamp-auto}
sintassi: colonna TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
cosa: La colonna si riempie da sola con l’ora attuale all’inserimento e, con `ON UPDATE`, si aggiorna a ogni modifica della riga.
cerca: creato modificato updated_at created_at automatico current_timestamp ora riga audit
livello: medio

`DEFAULT CURRENT_TIMESTAMP` da solo dà la data di creazione; `ON UPDATE` aggiunge quella di ultima modifica.

```sql
CREATE TABLE doc (
  id INT PRIMARY KEY,
  v INT,
  creato TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  modificato TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
INSERT INTO doc (id, v) VALUES (1, 1);
UPDATE doc SET v = 2 WHERE id = 1;
SELECT id, v, modificato >= creato AS aggiornato FROM doc;
```

```uscita
id | v | aggiornato
1  | 2 | 1
```

## BOOLEAN è un TINYINT(1) {#tipo-boolean}
sintassi: colonna BOOLEAN · colonna TINYINT(1)
cosa: MySQL e MariaDB non hanno un vero tipo booleano: `BOOLEAN` è un altro nome per `TINYINT(1)` e `TRUE` e `FALSE` valgono 1 e 0.
cerca: booleano vero falso true false flag tinyint 1 0 si no
livello: base
vedi: sql.tipo-boolean, mysql.differenza-booleani

Qualsiasi numero entra nella colonna: `5` resta `5` e non è uguale a `TRUE`.

```sql
CREATE TABLE attivi (id INT, ok BOOLEAN);
INSERT INTO attivi VALUES (1, TRUE), (2, FALSE), (3, 5);
SELECT id, ok, ok = TRUE AS e_vero FROM attivi ORDER BY id;
```

```uscita
id | ok | e_vero
1  | 1  | 1
2  | 0  | 0
3  | 5  | 0
```

## ENUM: un valore tra quelli ammessi {#tipo-enum}
sintassi: colonna ENUM('a', 'b', 'c')
cosa: La colonna accetta solo i valori dell’elenco; internamente è un numero, quindi occupa poco e si ordina per posizione.
cerca: enumerazione valori ammessi elenco fisso stato scelta enum posizione
livello: medio

`ORDER BY` segue l’ordine dell’elenco (S, M, L), non quello alfabetico. Cambiare l’elenco più avanti richiede un `ALTER TABLE`.

```sql
CREATE TABLE magliette (id INT, taglia ENUM('S', 'M', 'L') NOT NULL);
INSERT INTO magliette VALUES (1, 'M'), (2, 'S');
SELECT id, taglia, taglia + 0 AS posizione FROM magliette ORDER BY taglia;
```

```uscita
id | taglia | posizione
2  | S      | 1
1  | M      | 2
```

## SET: più valori scelti da un elenco {#tipo-set}
sintassi: colonna SET('a', 'b', 'c')
cosa: Come `ENUM`, ma la colonna può contenere zero, uno o più valori dell’elenco, scritti separati da virgole.
cerca: insieme multi valore flag ruoli permessi lista virgole find_in_set bitmask
livello: avanzato
vedi: mysql.find-in-set

Per cercare un valore usa `FIND_IN_SET`. Se i valori crescono, una tabella collegata è quasi sempre meglio.

```sql
CREATE TABLE utenti (id INT, ruoli SET('lettore', 'autore', 'admin'));
INSERT INTO utenti VALUES (1, 'lettore,autore'), (2, 'admin');
SELECT id, ruoli, FIND_IN_SET('autore', ruoli) > 0 AS autore FROM utenti ORDER BY id;
```

```uscita
id | ruoli          | autore
1  | lettore,autore | 1
2  | admin          | 0
```

## JSON: documenti dentro una colonna {#tipo-json}
sintassi: colonna JSON
cosa: Tiene un documento JSON valido, che si interroga con `JSON_VALUE` e `JSON_EXTRACT`; un testo che non è JSON viene rifiutato.
cerca: json documento oggetto array dati semistrutturati json_valid colonna json_value
livello: medio
vedi: mysql.json-extract, mysql.json-value

In MariaDB `JSON` è un alias di `LONGTEXT` con un controllo di validità; in MySQL è un tipo binario vero.

```sql
CREATE TABLE prodotti (id INT, dati JSON);
INSERT INTO prodotti VALUES (1, '{"colore": "rosso", "taglie": [38, 40]}');
SELECT id, JSON_VALUE(dati, '$.colore') AS colore, JSON_VALUE(dati, '$.taglie[1]') AS taglia
FROM prodotti;
```

```uscita
id | colore | taglia
1  | rosso  | 40
```
