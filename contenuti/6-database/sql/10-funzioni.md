---
argomento: funzioni
titolo: Funzioni su testi, numeri e date
intro: Le funzioni che hanno lo stesso nome e lo stesso risultato in SQLite e PostgreSQL.
---

## UPPER: testo in maiuscolo {#funzione-upper}
sintassi: UPPER(testo)
cosa: Restituisce il testo con tutte le lettere maiuscole; il valore salvato nella tabella non cambia.
cerca: maiuscolo maiuscole uppercase convertire caso testo funzione
concetto: testo.maiuscolo
livello: base

```sql
SELECT UPPER(nome) AS nome
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
nome
ANNA
MARCO
GIULIA
```

## LOWER: testo in minuscolo {#funzione-lower}
sintassi: LOWER(testo)
cosa: Restituisce il testo con tutte le lettere minuscole; serve per confrontare senza badare alle maiuscole.
cerca: minuscolo minuscole lowercase confronto insensibile al caso ricerca email
concetto: testo.minuscolo
livello: base

Con `LOWER` da entrambi i lati, il confronto ignora le maiuscole anche in PostgreSQL.

```sql
SELECT nome FROM contatti WHERE LOWER(cognome) = 'bianchi';
```

```uscita
nome
Anna
```

## LENGTH: lunghezza di un testo {#funzione-length}
sintassi: LENGTH(testo)
cosa: Conta i caratteri del testo; per un testo `NULL` il risultato è `NULL`.
cerca: lunghezza caratteri contare lettere len size numero di caratteri
concetto: testo.lunghezza
livello: base

In MySQL e MariaDB `LENGTH` conta i byte, non i caratteri: per le lettere accentate serve `CHAR_LENGTH`.

```sql
SELECT nome, LENGTH(nome) AS lettere
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
nome   | lettere
Anna   | 4
Marco  | 5
Giulia | 6
```

## SUBSTR: una parte di un testo {#funzione-substr}
sintassi: SUBSTR(testo, inizio, lunghezza)
cosa: Estrae `lunghezza` caratteri a partire dalla posizione `inizio`; la prima posizione è 1.
cerca: sottostringa estrarre taglio porzione substring iniziali primi caratteri
concetto: testo.sottostringa
livello: base
vedi: sql.funzione-substr-fine

```sql
SELECT nome, SUBSTR(nome, 1, 3) AS sigla
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
nome   | sigla
Anna   | Ann
Marco  | Mar
Giulia | Giu
```

## SUBSTR fino alla fine del testo {#funzione-substr-fine}
sintassi: SUBSTR(testo, inizio)
cosa: Senza la lunghezza, restituisce tutto il testo dalla posizione `inizio` fino in fondo.
cerca: sottostringa resto del testo ultimi caratteri coda taglio posizione
livello: medio

Qui il numero interno è la parte del telefono che comincia al nono carattere.

```sql
SELECT nome, SUBSTR(telefono, 9) AS interno
FROM contatti
WHERE id <= 2
ORDER BY id;
```

```uscita
nome  | interno
Anna  | 0101
Marco | 0102
```

## TRIM: togliere gli spazi ai bordi {#funzione-trim}
sintassi: TRIM(testo)
cosa: Toglie gli spazi all’inizio e alla fine del testo, lasciando quelli interni.
cerca: spazi bianchi pulire strip normalizzare input utente bordi
concetto: testo.rimuovi-spazi
livello: base

`LTRIM` e `RTRIM` lavorano su un solo lato.

```sql
SELECT TRIM('  ciao  ') AS pulito, LENGTH(TRIM('  ciao  ')) AS lettere;
```

```uscita
pulito | lettere
ciao   | 4
```

## REPLACE: sostituire un testo {#funzione-replace}
sintassi: REPLACE(testo, cercato, nuovo)
cosa: Sostituisce ogni occorrenza di `cercato` con `nuovo`; se `nuovo` è `''`, la parte cercata viene tolta.
cerca: sostituire cambiare rimuovere togliere carattere stringa occorrenze trova e sostituisci
concetto: testo.sostituisci
livello: base

```sql
SELECT REPLACE(telefono, ' ', '') AS telefono
FROM contatti
WHERE id = 1;
```

```uscita
telefono
3330000101
```

## COALESCE: evitare il NULL in un testo unito {#funzione-coalesce}
sintassi: nome || ' - ' || COALESCE(colonna, 'ripiego')
cosa: Dentro una concatenazione `COALESCE` sostituisce il valore mancante con un testo di ripiego, così la riga intera non diventa `NULL`.
cerca: null concatenare ifnull nvl ripiego fallback mancante testo unito
livello: base
vedi: sql.select-concatena-null, sql.coalesce-valore-predefinito

Il primo valore non `NULL` vince: con `''` al posto del ripiego la parte mancante sparisce.

```sql
SELECT nome || ' - ' || COALESCE(citta, 'sconosciuta') AS riga
FROM contatti
WHERE id IN (4, 5)
ORDER BY id;
```

```uscita
riga
Luca - Milano
Sara - sconosciuta
```

## ROUND: arrotondare un numero {#funzione-round}
sintassi: ROUND(numero, decimali)
cosa: Arrotonda al numero di decimali indicato; senza il secondo argomento arrotonda all’intero.
cerca: arrotondamento decimali approssimare cifre dopo la virgola troncare numero
concetto: numero.decimali
livello: base
vedi: sql.funzione-round-colonne

Il valore `.5` viene arrotondato in su in entrambi i motori.

```sql
SELECT ROUND(3.14159, 2) AS pi, ROUND(2.5) AS intero;
```

```uscita
pi   | intero
3.14 | 3
```

## Arrotondare un rapporto tra colonne {#funzione-round-colonne}
sintassi: ROUND(colonna / 60.0, 1)
cosa: Dividere per un numero con il decimale (`60.0`) dà un risultato con la virgola; `ROUND` lo riporta a poche cifre.
cerca: divisione decimale ore minuti rapporto percentuale media calcolo arrotondato
livello: medio

Dividere due interi dà un intero in SQLite e PostgreSQL (`7 / 2` fa 3), ma 3.5 in MySQL e MariaDB. Scrivi almeno uno dei due numeri con il punto decimale.

```sql
SELECT minuti, ROUND(minuti / 60.0, 1) AS ore
FROM chiamate
WHERE id IN (1, 3, 4)
ORDER BY id;
```

```uscita
minuti | ore
12     | 0.2
7      | 0.1
25     | 0.4
```

## ABS: valore assoluto {#funzione-abs}
sintassi: ABS(numero)
cosa: Restituisce il numero senza segno: la distanza da zero.
cerca: assoluto modulo distanza scarto differenza senza segno negativo positivo
concetto: numero.assoluto
livello: base

```sql
SELECT id, minuti - 10 AS scarto, ABS(minuti - 10) AS distanza
FROM chiamate
ORDER BY id
LIMIT 4;
```

```uscita
id | scarto | distanza
1  | 2      | 2
2  | -6     | 6
3  | -3     | 3
4  | 15     | 15
```

## Il resto di una divisione {#funzione-resto}
sintassi: numero % divisore
cosa: L’operatore `%` dà il resto della divisione tra interi: utile per riconoscere pari e dispari.
cerca: modulo resto divisione pari dispari mod multiplo intero
livello: medio

```sql
SELECT id, minuti % 2 AS resto
FROM chiamate
ORDER BY id
LIMIT 3;
```

```uscita
id | resto
1  | 0
2  | 0
3  | 1
```

## CAST: convertire in testo {#funzione-cast-testo}
sintassi: CAST(valore AS TEXT)
cosa: Converte un valore in testo, per esempio per attaccare un numero a una frase.
cerca: conversione numero in stringa convertire tipo cast text unire numero
livello: medio

```sql
SELECT CAST(minuti AS TEXT) || ' min' AS durata
FROM chiamate
WHERE id = 1;
```

```uscita
durata
12 min
```

## CAST: convertire in numero intero {#funzione-cast-intero}
sintassi: CAST(testo AS INTEGER)
cosa: Converte un testo che contiene un numero intero in un vero numero, su cui si può calcolare.
cerca: conversione stringa in numero parse intero cast integer tipo
livello: medio

Un testo che non è un intero valido dà un errore in PostgreSQL e un risultato 0 in SQLite.

```sql
SELECT CAST('42' AS INTEGER) + 8 AS totale;
```

```uscita
totale
50
```

## CURRENT_DATE: confrontare con oggi {#funzione-current-date}
sintassi: CURRENT_DATE
cosa: Vale la data di oggi, quindi cambia ogni giorno; qui conta i contatti nati prima di oggi.
cerca: oggi data corrente now adesso attuale confronto giorno corrente
concetto: data.oggi
livello: medio

Il valore di `CURRENT_DATE` varia: SQLite usa la data UTC, PostgreSQL quella del suo fuso orario, e a cavallo della mezzanotte possono differire di un giorno. Per questo l’esempio mostra un conteggio che non cambia.

```sql
SELECT COUNT(*) AS gia_nati
FROM contatti
WHERE nato < CURRENT_DATE;
```

```uscita
gia_nati
7
```

## CONCAT: unire testi ignorando NULL {#funzione-concat}
sintassi: CONCAT(testo1, testo2, …)
cosa: Unisce i testi come `||`, ma tratta i `NULL` come testi vuoti invece di annullare tutto.
cerca: concatenare unire testi null ignora stringhe concat funzione
livello: medio

SQLite ha `CONCAT` dalla 3.44; MySQL e MariaDB, al contrario, restituiscono `NULL` se un pezzo è `NULL`. Per Sara il testo finisce con uno spazio, invisibile nella tabella.

```sql
SELECT CONCAT(nome, ' - ', citta) AS riga
FROM contatti
WHERE id IN (4, 5)
ORDER BY id;
```

```uscita
riga
Luca - Milano
Sara -
```
