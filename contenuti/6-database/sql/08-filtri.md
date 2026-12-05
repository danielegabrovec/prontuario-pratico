---
argomento: filtri
titolo: Filtrare con WHERE
intro: Scegliere le righe: confronti, AND e OR, elenchi, intervalli, testo parziale, NULL e date.
---

## WHERE: filtrare le righe {#where-uguale}
sintassi: SELECT … FROM tabella WHERE colonna = valore
cosa: Tiene solo le righe per cui la condizione è vera; i testi si scrivono tra apici singoli.
cerca: filtro condizione uguale confronto selezionare righe cercare where
concetto: sql.filtra
livello: base

```sql
SELECT nome, cognome
FROM contatti
WHERE citta = 'Roma'
ORDER BY nome;
```

```uscita
nome   | cognome
Anna   | Bianchi
Davide | Marini
```

## Diverso da: <> {#where-diverso}
sintassi: WHERE colonna <> valore
cosa: Tiene le righe in cui il valore è diverso da quello indicato; `<>` è lo standard, `!=` funziona quasi ovunque.
cerca: diverso non uguale differente escludere operatore not equal disuguaglianza
livello: base
vedi: sql.where-uguale-null

Le righe con `NULL` non compaiono: Sara, che non ha città, manca dal risultato.

```sql
SELECT nome, citta
FROM contatti
WHERE citta <> 'Roma'
ORDER BY id;
```

```uscita
nome   | citta
Marco  | Milano
Giulia | Torino
Luca   | Milano
Paolo  | Napoli
Elena  | Bologna
```

## Confrontare numeri: <, >, <=, >= {#where-numeri}
sintassi: WHERE colonna >= numero
cosa: Confronta un valore numerico con una soglia: minore, maggiore, minore o uguale, maggiore o uguale.
cerca: maggiore minore soglia confronto numerico operatori relazionali limite
livello: base

```sql
SELECT id, minuti
FROM chiamate
WHERE minuti >= 12
ORDER BY id;
```

```uscita
id | minuti
1  | 12
4  | 25
6  | 18
```

## AND: tutte le condizioni insieme {#where-and}
sintassi: WHERE condizione1 AND condizione2
cosa: La riga passa solo se entrambe le condizioni sono vere.
cerca: e congiunzione entrambe combinare condizioni multiple restringere
livello: base

```sql
SELECT nome, cognome
FROM contatti
WHERE citta = 'Roma' AND preferito = TRUE;
```

```uscita
nome | cognome
Anna | Bianchi
```

## OR: almeno una condizione {#where-or}
sintassi: WHERE condizione1 OR condizione2
cosa: La riga passa se almeno una delle due condizioni è vera.
cerca: oppure alternativa disgiunzione una o l altra allargare condizioni
livello: base
vedi: sql.where-in

Per molti valori sulla stessa colonna `IN` è più breve.

```sql
SELECT nome, citta
FROM contatti
WHERE citta = 'Roma' OR citta = 'Napoli'
ORDER BY id;
```

```uscita
nome   | citta
Anna   | Roma
Paolo  | Napoli
Davide | Roma
```

## NOT: negare una condizione {#where-not}
sintassi: WHERE NOT condizione
cosa: Inverte il risultato della condizione: passano le righe per cui era falsa.
cerca: negazione contrario inverso escludere non condizione logica
livello: medio

Qui passano i contatti del gruppo Amici che non sono preferiti.

```sql
SELECT nome, cognome
FROM contatti
WHERE gruppo_id = 2 AND NOT preferito = TRUE
ORDER BY id;
```

```uscita
nome  | cognome
Sara  | Bruni
Elena | Costa
```

## Parentesi: AND e OR insieme {#where-parentesi}
sintassi: WHERE (condizione1 OR condizione2) AND condizione3
cosa: `AND` ha la precedenza su `OR`: le parentesi dicono quale gruppo di condizioni va valutato per primo.
cerca: precedenza raggruppare priorità logica condizioni miste errore classico
livello: medio

Senza parentesi la condizione si leggerebbe «Milano, oppure Roma e non preferito» e darebbe un risultato diverso.

```sql
SELECT nome, citta
FROM contatti
WHERE (citta = 'Milano' OR citta = 'Roma') AND preferito = FALSE
ORDER BY id;
```

```uscita
nome   | citta
Marco  | Milano
Luca   | Milano
Davide | Roma
```

## IN: uno tra molti valori {#where-in}
sintassi: WHERE colonna IN (valore1, valore2, …)
cosa: Tiene le righe in cui la colonna vale uno qualsiasi dei valori dell’elenco.
cerca: elenco lista valori appartiene uno tra molti più valori set
concetto: sql.filtra-lista
livello: base

```sql
SELECT nome, citta
FROM contatti
WHERE citta IN ('Roma', 'Napoli', 'Torino')
ORDER BY id;
```

```uscita
nome   | citta
Anna   | Roma
Giulia | Torino
Paolo  | Napoli
Davide | Roma
```

## NOT IN: nessuno tra i valori {#where-not-in}
sintassi: WHERE colonna NOT IN (valore1, valore2, …)
cosa: Esclude le righe in cui la colonna vale uno dei valori dell’elenco.
cerca: escludere elenco lista non appartiene fuori da valori complemento
livello: medio

Le righe con `NULL` non passano nemmeno qui: Sara non compare.

```sql
SELECT nome, citta
FROM contatti
WHERE citta NOT IN ('Roma', 'Milano')
ORDER BY id;
```

```uscita
nome   | citta
Giulia | Torino
Paolo  | Napoli
Elena  | Bologna
```

## BETWEEN: un intervallo di valori {#where-between}
sintassi: WHERE colonna BETWEEN minimo AND massimo
cosa: Tiene i valori compresi tra due estremi, estremi inclusi.
cerca: intervallo range compreso tra minimo massimo estremi inclusi fascia
livello: base

```sql
SELECT id, minuti
FROM chiamate
WHERE minuti BETWEEN 5 AND 12
ORDER BY id;
```

```uscita
id | minuti
1  | 12
3  | 7
7  | 9
```

## LIKE: cercare un testo parziale {#where-like}
sintassi: WHERE colonna LIKE 'modello'
cosa: Confronta un testo con un modello: `%` sostituisce qualsiasi sequenza di caratteri, anche vuota.
cerca: ricerca testo contiene inizia finisce wildcard percento jolly pattern
concetto: sql.filtra-testo
livello: base
vedi: sql.where-like-underscore

Il modello `'%a'` vuol dire «finisce con a», `'A%'` «inizia con A», `'%ar%'` «contiene ar». SQLite, MySQL e MariaDB ignorano le maiuscole nel `LIKE`, PostgreSQL no (lì c’è `ILIKE`).

```sql
SELECT nome FROM contatti WHERE nome LIKE '%a' ORDER BY id;
```

```uscita
nome
Anna
Giulia
Luca
Sara
Elena
```

## LIKE con _ per un solo carattere {#where-like-underscore}
sintassi: WHERE colonna LIKE 'a_b'
cosa: Nel modello, `_` sostituisce esattamente un carattere, mentre `%` ne sostituisce un numero qualsiasi.
cerca: carattere singolo underscore trattino basso jolly posizione pattern lunghezza fissa
livello: medio

Qui `_ar%` cerca una qualsiasi lettera, poi «ar», poi quello che segue.

```sql
SELECT nome FROM contatti WHERE nome LIKE '_ar%' ORDER BY nome;
```

```uscita
nome
Marco
Sara
```

## IS NULL: valori mancanti {#where-is-null}
sintassi: WHERE colonna IS NULL
cosa: Tiene le righe in cui la colonna non ha valore.
cerca: null vuoto mancante assente senza valore dato mancante is null
concetto: sql.filtra-null
livello: base
vedi: sql.where-uguale-null

```sql
SELECT nome, cognome FROM contatti WHERE citta IS NULL;
```

```uscita
nome | cognome
Sara | Bruni
```

## IS NOT NULL: valori presenti {#where-is-not-null}
sintassi: WHERE colonna IS NOT NULL
cosa: Tiene le righe in cui la colonna ha un valore, qualunque esso sia.
cerca: presente compilato valorizzato non nullo esclude mancanti is not null
livello: base

Qui i tre contatti più anziani tra quelli con una data di nascita.

```sql
SELECT nome, nato
FROM contatti
WHERE nato IS NOT NULL
ORDER BY nato
LIMIT 3;
```

```uscita
nome  | nato
Paolo | 1965-12-01
Luca  | 1979-07-30
Marco | 1985-11-03
```

## Perché = NULL non trova niente {#where-uguale-null}
sintassi: colonna = NULL → sconosciuto, non vero
cosa: Ogni confronto con `NULL` dà «sconosciuto», che `WHERE` tratta come falso: per i valori mancanti serve `IS NULL`.
cerca: errore classico null uguale non funziona nessun risultato tre valori logica
livello: medio

Sara ha la città `NULL`, eppure la query non la trova.

```sql
SELECT nome FROM contatti WHERE citta = NULL;
```

```uscita
nome
(nessuna riga)
```

## Confrontare le date {#where-date-confronto}
sintassi: WHERE colonna_data < 'AAAA-MM-GG'
cosa: Le date si confrontano con <, >, = come i numeri, scrivendole nel formato `AAAA-MM-GG` tra apici.
cerca: data prima dopo antecedente successivo nato scadenza confronto cronologico
concetto: data.confronta
livello: base

Il formato `AAAA-MM-GG` è l’unico che si ordina correttamente: non usare `GG/MM/AAAA`.

```sql
SELECT nome, nato
FROM contatti
WHERE nato < '1980-01-01'
ORDER BY nato;
```

```uscita
nome  | nato
Paolo | 1965-12-01
Luca  | 1979-07-30
```

## Date comprese tra due giorni {#where-date-intervallo}
sintassi: WHERE colonna_data BETWEEN 'giorno1' AND 'giorno2'
cosa: Tiene le righe con una data tra due giorni, entrambi inclusi.
cerca: periodo intervallo date range dal al tra due date filtro cronologico
livello: medio

```sql
SELECT id, giorno
FROM chiamate
WHERE giorno BETWEEN '2027-05-01' AND '2027-06-10'
ORDER BY giorno;
```

```uscita
id | giorno
1  | 2027-05-03
2  | 2027-05-04
3  | 2027-06-10
```
