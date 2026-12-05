---
argomento: sottoquery
titolo: Sottoquery
intro: Una query dentro un’altra: con IN, EXISTS, come valore singolo, correlata o nel FROM.
---

## Filtrare con un elenco da un’altra query {#sottoquery-in}
sintassi: WHERE colonna IN (SELECT colonna FROM altra)
cosa: `IN` con una sottoquery tiene le righe il cui valore compare nell’elenco prodotto dalla query interna.
cerca: in sottoquery subquery elenco valori annidata subselect
concetto: sql.sottoquery
livello: base
vedi: sql.sottoquery-not-in, sql.sottoquery-exists

La sottoquery deve restituire una sola colonna.

```sql
SELECT nome
FROM contatti
WHERE id IN (SELECT contatto_id FROM chiamate)
ORDER BY nome;
```

```uscita
nome
Anna
Giulia
Luca
Marco
Paolo
```

## Cercare per nome in un’altra tabella {#sottoquery-in-gruppo}
sintassi: WHERE chiave_esterna IN (SELECT id FROM altra WHERE condizione)
cosa: Cerca una riga per nome in un’altra tabella e usa la sua chiave, senza scrivere un `JOIN`.
cerca: in sottoquery gruppo lavoro chiave esterna senza join filtro
livello: base
vedi: sql.sottoquery-in

```sql
SELECT nome
FROM contatti
WHERE gruppo_id IN (SELECT id FROM gruppi WHERE nome = 'Lavoro')
ORDER BY nome;
```

```uscita
nome
Luca
Marco
```

## Escludere con NOT IN {#sottoquery-not-in}
sintassi: WHERE colonna NOT IN (SELECT colonna FROM altra)
cosa: `NOT IN` tiene le righe il cui valore non compare nell’elenco della sottoquery.
cerca: not in escludere assenti non presenti mai chiamati
livello: base
vedi: sql.sottoquery-not-in-null, sql.sottoquery-not-exists

Se la sottoquery può restituire `NULL`, usa `NOT EXISTS`: vedi la trappola nella voce collegata.

```sql
SELECT nome
FROM contatti
WHERE id NOT IN (SELECT contatto_id FROM chiamate)
ORDER BY id;
```

```uscita
nome
Sara
Elena
Davide
```

## La trappola di NOT IN con i NULL {#sottoquery-not-in-null}
sintassi: NOT IN (…) … WHERE colonna IS NOT NULL
cosa: Se l’elenco di `NOT IN` contiene un `NULL`, la condizione non è mai vera e il risultato è vuoto.
cerca: not in null trappola risultato vuoto tre valori unknown errore
livello: avanzato
vedi: sql.sottoquery-not-exists

Il primo conteggio vale 0 perché `gruppo_id` contiene un `NULL` (Davide). Il secondo toglie i `NULL` dalla sottoquery ed è corretto.

```sql
SELECT
  (SELECT COUNT(*) FROM contatti
   WHERE id NOT IN (SELECT gruppo_id FROM contatti)) AS con_null,
  (SELECT COUNT(*) FROM contatti
   WHERE id NOT IN (SELECT gruppo_id FROM contatti
                    WHERE gruppo_id IS NOT NULL)) AS senza_null;
```

```uscita
con_null | senza_null
0        | 5
```

## Controllare se esiste una riga {#sottoquery-exists}
sintassi: WHERE EXISTS (SELECT 1 FROM altra WHERE altra.chiave = tabella.id)
cosa: `EXISTS` è vero se la sottoquery restituisce almeno una riga; non importa quali colonne selezioni.
cerca: exists esiste almeno una riga correlata esistenza controllo
livello: base
vedi: sql.sottoquery-not-exists, sql.sottoquery-in

Il database si ferma alla prima riga trovata. Per escludere righe usa `NOT EXISTS`, non `NOT IN`: i `NULL` non lo rompono.

```sql
SELECT nome
FROM contatti c
WHERE EXISTS (SELECT 1 FROM chiamate h
              WHERE h.contatto_id = c.id)
ORDER BY nome;
```

```uscita
nome
Anna
Giulia
Luca
Marco
Paolo
```

## Escludere le righe collegate con NOT EXISTS {#sottoquery-not-exists}
sintassi: WHERE NOT EXISTS (SELECT 1 FROM altra WHERE altra.chiave = tabella.id)
cosa: `NOT EXISTS` tiene le righe per cui la sottoquery non trova nulla: i contatti mai chiamati.
cerca: not exists anti join senza chiamate mai orfani assenti
livello: base
vedi: sql.sottoquery-exists, sql.join-senza-corrispondenza

È la forma sicura di `NOT IN`: non ha problemi con i `NULL`.

```sql
SELECT nome
FROM contatti c
WHERE NOT EXISTS (SELECT 1 FROM chiamate h
                  WHERE h.contatto_id = c.id)
ORDER BY c.id;
```

```uscita
nome
Sara
Elena
Davide
```

## Rispondere sì o no con EXISTS {#sottoquery-exists-si-no}
sintassi: SELECT CASE WHEN EXISTS (SELECT …) THEN 'si' ELSE 'no' END
cosa: Trasforma `EXISTS` in un testo con `CASE`, così SQLite e PostgreSQL mostrano lo stesso risultato.
cerca: exists case booleano vero falso controllo presenza si no
livello: medio
vedi: sql.sottoquery-exists

SQLite scrive `1` e PostgreSQL scrive `true` se selezioni `EXISTS` da solo.

```sql
SELECT CASE
  WHEN EXISTS (SELECT 1 FROM contatti WHERE citta = 'Roma')
  THEN 'si' ELSE 'no' END AS ci_sono_romani;
```

```uscita
ci_sono_romani
si
```

## Confrontare con un valore calcolato {#sottoquery-confronto-media}
sintassi: WHERE colonna > (SELECT AVG(colonna) FROM tabella)
cosa: Una sottoquery che restituisce un solo valore si usa come numero in un confronto: qui le chiamate sopra la media.
cerca: sottoquery scalare valore singolo media confronto sopra la media
livello: base
vedi: sql.sottoquery-select

La sottoquery deve restituire una riga e una colonna: PostgreSQL dà errore se ne trova di più, SQLite prende la prima.

```sql
SELECT contatto_id, minuti
FROM chiamate
WHERE minuti > (SELECT AVG(minuti) FROM chiamate)
ORDER BY id;
```

```uscita
contatto_id | minuti
1           | 12
3           | 25
2           | 18
```

## Trovare la riga con il valore minimo o massimo {#sottoquery-minimo}
sintassi: WHERE colonna = (SELECT MIN(colonna) FROM tabella)
cosa: Per sapere chi ha il valore estremo, calcola `MIN` o `MAX` in una sottoquery e confrontalo con la colonna.
cerca: più vecchio massimo minimo riga estrema chi ha il valore max min
livello: base
vedi: sql.sottoquery-confronto-media

Se più righe hanno lo stesso valore estremo, le ottieni tutte.

```sql
SELECT nome
FROM contatti
WHERE nato = (SELECT MIN(nato) FROM contatti);
```

```uscita
nome
Paolo
```

## Mettere una sottoquery nel SELECT {#sottoquery-select}
sintassi: SELECT colonna, (SELECT valore FROM …) AS alias FROM tabella
cosa: Una sottoquery scalare nel `SELECT` aggiunge una colonna con lo stesso valore su ogni riga.
cerca: sottoquery select colonna calcolata valore ripetuto totale accanto
livello: medio
vedi: sql.sottoquery-correlata-select

```sql
SELECT id, minuti,
  (SELECT SUM(minuti) FROM chiamate) AS totale
FROM chiamate
ORDER BY id
LIMIT 3;
```

```uscita
id | minuti | totale
1  | 12     | 78
2  | 4      | 78
3  | 7      | 78
```

## Calcolare una colonna per ogni riga {#sottoquery-correlata-select}
sintassi: SELECT colonna, (SELECT COUNT(*) FROM altra WHERE altra.chiave = t.id) FROM t
cosa: Una sottoquery correlata usa una colonna della query esterna e viene ricalcolata per ogni riga.
cerca: sottoquery correlata conteggio per riga colonna calcolata subquery select
livello: medio
vedi: sql.sottoquery-select, sql.join-sinistro-conta

Qui conta le chiamate di ogni contatto, anche di chi non ne ha.

```sql
SELECT nome,
  (SELECT COUNT(*) FROM chiamate h
   WHERE h.contatto_id = c.id) AS chiamate
FROM contatti c
ORDER BY id;
```

```uscita
nome   | chiamate
Anna   | 2
Marco  | 2
Giulia | 1
Luca   | 1
Sara   | 0
Paolo  | 1
Elena  | 0
Davide | 0
```

## Confrontare con i dati dello stesso gruppo {#sottoquery-correlata-where}
sintassi: WHERE colonna > (SELECT AVG(x.colonna) FROM tabella x WHERE x.gruppo = t.gruppo)
cosa: Una sottoquery correlata nel `WHERE` confronta ogni riga con un valore calcolato sulle righe che le somigliano.
cerca: correlata where media per gruppo sopra la media del contatto confronto
livello: avanzato
vedi: sql.sottoquery-confronto-media

Le chiamate più lunghe della media del proprio contatto. Chi ha una sola chiamata non supera mai la propria media.

```sql
SELECT h.id, h.contatto_id, h.minuti
FROM chiamate h
WHERE h.minuti > (SELECT AVG(x.minuti) FROM chiamate x
                  WHERE x.contatto_id = h.contatto_id)
ORDER BY h.id;
```

```uscita
id | contatto_id | minuti
1  | 1           | 12
6  | 2           | 18
```

## L’ultima riga di ogni gruppo {#sottoquery-ultima}
sintassi: WHERE data = (SELECT MAX(data) FROM tabella x WHERE x.chiave = t.chiave)
cosa: Una sottoquery correlata con `MAX` trova la riga più recente per ogni contatto.
cerca: ultima chiamata più recente per ogni contatto max data greatest-n-per-group
livello: medio
vedi: sql.sottoquery-correlata-where

Per le classifiche più complete guarda le funzioni finestra.

```sql
SELECT contatto_id, giorno, minuti
FROM chiamate h
WHERE giorno = (SELECT MAX(giorno) FROM chiamate x
                WHERE x.contatto_id = h.contatto_id)
ORDER BY contatto_id;
```

```uscita
contatto_id | giorno     | minuti
1           | 2027-06-10 | 7
2           | 2027-07-01 | 18
3           | 2027-06-11 | 25
4           | 2027-07-02 | 9
6           | 2027-06-12 | 3
```

## Usare una sottoquery come tabella {#sottoquery-from}
sintassi: SELECT … FROM (SELECT … ) AS alias
cosa: Una sottoquery nel `FROM` si comporta come una tabella temporanea: serve l’alias, e puoi aggregare un risultato già aggregato.
cerca: sottoquery from tabella derivata derived table inline view alias aggregato
livello: medio
vedi: sql.sottoquery-select

PostgreSQL richiede sempre l’alias. Qui la media dei totali per contatto.

```sql
SELECT ROUND(AVG(t.totale), 1) AS media_totali
FROM (SELECT contatto_id, SUM(minuti) AS totale
      FROM chiamate
      GROUP BY contatto_id) AS t;
```

```uscita
media_totali
15.6
```

## Confrontare con tutti i valori di un elenco {#sottoquery-tutti}
sintassi: WHERE colonna < (SELECT MIN(colonna) FROM …)
cosa: Per un confronto «con tutti» usa `MIN` o `MAX` nella sottoquery. È l’equivalente di `< ALL (…)`, che SQLite non ha.
cerca: all any confronto tutti qualsiasi minore di tutti maggiore sqlite
livello: avanzato
vedi: sql.sottoquery-minimo

I contatti nati prima di tutti i romani.

```sql
SELECT nome
FROM contatti
WHERE nato < (SELECT MIN(nato) FROM contatti
              WHERE citta = 'Roma')
ORDER BY nato;
```

```uscita
nome
Paolo
Luca
Marco
```

## Confrontare una coppia di colonne {#sottoquery-coppia}
sintassi: WHERE (colonna1, colonna2) IN (SELECT colonna1, colonna2 FROM …)
cosa: `IN` accetta anche una coppia di colonne: utile per riprendere la riga che ha prodotto un massimo di gruppo.
cerca: row value tupla coppia più colonne massimo gruppo chiamata più lunga
livello: avanzato
vedi: sql.sottoquery-ultima

La chiamata più lunga di ogni contatto.

```sql
SELECT id, contatto_id, minuti
FROM chiamate
WHERE (contatto_id, minuti) IN
  (SELECT contatto_id, MAX(minuti)
   FROM chiamate GROUP BY contatto_id)
ORDER BY id;
```

```uscita
id | contatto_id | minuti
1  | 1           | 12
4  | 3           | 25
5  | 6           | 3
6  | 2           | 18
7  | 4           | 9
```
