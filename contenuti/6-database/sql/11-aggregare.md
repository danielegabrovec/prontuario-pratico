---
argomento: aggregare
titolo: Aggregare e raggruppare
intro: COUNT, SUM, AVG, MIN, MAX, GROUP BY e HAVING: riassumere molte righe in pochi valori.
---

## Contare le righe {#agg-conta-righe}
sintassi: SELECT COUNT(*) FROM tabella
cosa: `COUNT(*)` conta tutte le righe del risultato, anche quelle con valori mancanti.
cerca: count totale numero righe quante conteggio
concetto: sql.conta
livello: base
vedi: sql.agg-conta-colonna, sql.agg-conta-mancanti

```sql
SELECT COUNT(*) AS totale FROM contatti;
```

```uscita
totale
8
```

## Contare i valori di una colonna {#agg-conta-colonna}
sintassi: COUNT(colonna)
cosa: `COUNT(colonna)` salta le righe in cui la colonna è `NULL`; `COUNT(*)` le conta tutte.
cerca: count null ignora valori presenti email vuoti
livello: base
vedi: sql.agg-conta-righe, sql.agg-conta-mancanti

Davide non ha l’email e Sara non ha la città: per questo i due conteggi sono più bassi di 8.

```sql
SELECT COUNT(*) AS contatti,
  COUNT(email) AS con_email,
  COUNT(citta) AS con_citta
FROM contatti;
```

```uscita
contatti | con_email | con_citta
8        | 7         | 7
```

## Contare i valori diversi {#agg-conta-distinti}
sintassi: COUNT(DISTINCT colonna)
cosa: Conta quanti valori distinti ci sono in una colonna, senza contare i doppioni né i `NULL`.
cerca: count distinct unici diversi doppioni quante città
livello: base

Roma e Milano compaiono due volte, ma contano uno: le città sono 5, non 7.

```sql
SELECT COUNT(DISTINCT citta) AS citta_diverse
FROM contatti;
```

```uscita
citta_diverse
5
```

## Contare i valori mancanti {#agg-conta-mancanti}
sintassi: COUNT(*) - COUNT(colonna)
cosa: La differenza tra `COUNT(*)` e `COUNT(colonna)` dà il numero di righe in cui la colonna è `NULL`.
cerca: null mancanti vuoti senza valore quanti conteggio
livello: medio
vedi: sql.agg-conta-colonna, sql.agg-filter

```sql
SELECT COUNT(*) - COUNT(email) AS senza_email
FROM contatti;
```

```uscita
senza_email
1
```

## Sommare una colonna {#agg-somma}
sintassi: SELECT SUM(colonna) FROM tabella
cosa: `SUM` somma i valori di una colonna numerica e ignora i `NULL`.
cerca: sum somma totale minuti addizione
concetto: sql.somma
livello: base

```sql
SELECT SUM(minuti) AS totale_minuti
FROM chiamate;
```

```uscita
totale_minuti
78
```

## Calcolare la media {#agg-media}
sintassi: SELECT ROUND(AVG(colonna), decimali) FROM tabella
cosa: `AVG` calcola la media dei valori non `NULL`; `ROUND` la porta a un numero fisso di decimali.
cerca: avg media aritmetica arrotondare round decimali
concetto: sql.media
livello: base

Arrotonda sempre il risultato: SQLite e PostgreSQL mostrerebbero un numero diverso di cifre decimali.

```sql
SELECT ROUND(AVG(minuti), 2) AS media
FROM chiamate;
```

```uscita
media
11.14
```

## Trovare il valore minimo e massimo {#agg-minimo-massimo}
sintassi: SELECT MIN(colonna), MAX(colonna) FROM tabella
cosa: `MIN` e `MAX` restituiscono il valore più piccolo e il più grande di una colonna.
cerca: min max minimo massimo piccolo grande estremi
livello: base

```sql
SELECT MIN(minuti) AS corta,
  MAX(minuti) AS lunga
FROM chiamate;
```

```uscita
corta | lunga
3     | 25
```

## Trovare la data più vecchia e più recente {#agg-minimo-data}
sintassi: SELECT MIN(colonna_data), MAX(colonna_data) FROM tabella
cosa: `MIN` e `MAX` funzionano anche su date e testi: danno la prima e l’ultima in ordine.
cerca: min max data nascita più vecchio giovane primo ultimo
livello: base

Per le date scritte come `AAAA-MM-GG` l’ordine alfabetico coincide con quello cronologico.

```sql
SELECT MIN(CAST(nato AS TEXT)) AS piu_vecchio,
  MAX(CAST(nato AS TEXT)) AS piu_giovane
FROM contatti;
```

```uscita
piu_vecchio | piu_giovane
1965-12-01  | 2001-09-15
```

## Aggregare una colonna senza righe {#agg-vuoto}
sintassi: SELECT COUNT(*), SUM(colonna) FROM tabella WHERE falso
cosa: Su zero righe `COUNT` vale 0, ma `SUM`, `AVG`, `MIN` e `MAX` restituiscono `NULL`.
cerca: null vuoto nessuna riga somma zero coalesce
livello: medio
vedi: sql.agg-somma

Se ti serve 0 al posto di `NULL`, scrivi `COALESCE(SUM(minuti), 0)`.

```sql
SELECT COUNT(*) AS n,
  SUM(minuti) AS totale
FROM chiamate
WHERE minuti > 100;
```

```uscita
n | totale
0 | NULL
```

## Raggruppare le righe {#agg-group-by}
sintassi: SELECT colonna, COUNT(*) FROM tabella GROUP BY colonna
cosa: `GROUP BY` crea un gruppo per ogni valore della colonna e calcola l’aggregato su ciascuno.
cerca: group by raggruppa città conteggio column must appear GROUP BY clause
concetto: sql.raggruppa
livello: base
vedi: sql.agg-group-by-null, sql.agg-group-by-piu-colonne, sql.ricetta-contatti-per-citta, mysql.differenza-group-by

Una colonna del `SELECT` fuori dal `GROUP BY` e da un aggregato dà in PostgreSQL l’errore «must appear in the GROUP BY clause»; SQLite la accetta e sceglie un valore a caso del gruppo.

```sql
SELECT citta, COUNT(*) AS quanti
FROM contatti
WHERE citta IS NOT NULL
GROUP BY citta
ORDER BY quanti DESC, citta;
```

```uscita
citta   | quanti
Milano  | 2
Roma    | 2
Bologna | 1
Napoli  | 1
Torino  | 1
```

## Raggruppare i valori NULL {#agg-group-by-null}
sintassi: GROUP BY colonna ORDER BY colonna NULLS LAST
cosa: I `NULL` formano un gruppo a parte. Con `NULLS LAST` finisce in fondo, sia in SQLite sia in PostgreSQL.
cerca: null gruppo mancanti ordine nulls last first
livello: medio
vedi: sql.agg-group-by

Senza `NULLS LAST`, SQLite mette il gruppo `NULL` all’inizio e PostgreSQL alla fine.

```sql
SELECT citta, COUNT(*) AS quanti
FROM contatti
GROUP BY citta
ORDER BY citta NULLS LAST;
```

```uscita
citta   | quanti
Bologna | 1
Milano  | 2
Napoli  | 1
Roma    | 2
Torino  | 1
NULL    | 1
```

## Raggruppare per più colonne {#agg-group-by-piu-colonne}
sintassi: GROUP BY colonna1, colonna2
cosa: Con più colonne ogni combinazione diversa di valori forma un gruppo.
cerca: group by più colonne combinazioni gruppo multiplo coppia
livello: medio
vedi: sql.agg-group-by

```sql
SELECT gruppo_id, citta, COUNT(*) AS quanti
FROM contatti
WHERE gruppo_id IS NOT NULL AND citta IS NOT NULL
GROUP BY gruppo_id, citta
ORDER BY gruppo_id, citta;
```

```uscita
gruppo_id | citta   | quanti
1         | Napoli  | 1
1         | Roma    | 1
2         | Bologna | 1
2         | Torino  | 1
3         | Milano  | 2
```

## Sommare per gruppo {#agg-somma-gruppo}
sintassi: SELECT colonna, SUM(altra) FROM tabella GROUP BY colonna
cosa: Un totale per ogni valore di una colonna: qui i minuti di telefonata per ogni contatto.
cerca: somma per gruppo totale per contatto minuti sum group by
livello: base
vedi: sql.agg-group-by, sql.agg-join-aggrega

Nel `SELECT` puoi mettere solo colonne del `GROUP BY` e funzioni di aggregazione.

```sql
SELECT contatto_id, SUM(minuti) AS totale
FROM chiamate
GROUP BY contatto_id
ORDER BY contatto_id;
```

```uscita
contatto_id | totale
1           | 19
2           | 22
3           | 25
4           | 9
6           | 3
```

## Raggruppare per mese {#agg-per-mese}
sintassi: GROUP BY SUBSTR(CAST(data AS TEXT), 1, 7)
cosa: Prende anno e mese dal testo della data e li usa come chiave del gruppo; funziona uguale in SQLite e PostgreSQL.
cerca: mese anno data raggruppa substr cast totale mensile
livello: medio
vedi: sql.agg-somma-gruppo

Le funzioni di data (`strftime`, `to_char`) cambiano da un motore all’altro; `SUBSTR` su `AAAA-MM-GG` no.

```sql
SELECT SUBSTR(CAST(giorno AS TEXT), 1, 7) AS mese,
  SUM(minuti) AS totale
FROM chiamate
GROUP BY SUBSTR(CAST(giorno AS TEXT), 1, 7)
ORDER BY mese;
```

```uscita
mese    | totale
2027-05 | 16
2027-06 | 35
2027-07 | 27
```

## Filtrare i gruppi {#agg-having}
sintassi: GROUP BY colonna HAVING condizione_sull_aggregato
cosa: `HAVING` tiene solo i gruppi che rispettano una condizione su un aggregato; `WHERE` non può farlo.
cerca: having filtra gruppi condizione aggregato count maggiore
concetto: sql.filtra-gruppi
livello: base
vedi: sql.agg-where-having

```sql
SELECT contatto_id, COUNT(*) AS chiamate
FROM chiamate
GROUP BY contatto_id
HAVING COUNT(*) > 1
ORDER BY contatto_id;
```

```uscita
contatto_id | chiamate
1           | 2
2           | 2
```

## Usare WHERE e HAVING insieme {#agg-where-having}
sintassi: WHERE condizione_righe GROUP BY colonna HAVING condizione_gruppo
cosa: `WHERE` scarta le righe prima di raggruppare, `HAVING` scarta i gruppi dopo aver calcolato gli aggregati.
cerca: where having ordine esecuzione prima dopo gruppi righe differenza
livello: medio
vedi: sql.agg-having

Qui contano solo le chiamate da giugno in poi, e restano i contatti con almeno 10 minuti.

```sql
SELECT contatto_id, SUM(minuti) AS totale
FROM chiamate
WHERE giorno >= '2027-06-01'
GROUP BY contatto_id
HAVING SUM(minuti) >= 10
ORDER BY contatto_id;
```

```uscita
contatto_id | totale
2           | 18
3           | 25
```

## Aggregare dopo un JOIN {#agg-join-aggrega}
sintassi: SELECT a.colonna, SUM(b.valore) FROM a JOIN b ON … GROUP BY a.id, a.colonna
cosa: Unisce due tabelle e poi raggruppa: il nome del contatto accanto al totale dei suoi minuti.
cerca: join group by totale per nome unire aggregare due tabelle
livello: medio
vedi: sql.agg-somma-gruppo

```sql
SELECT c.nome, SUM(h.minuti) AS totale
FROM contatti c
JOIN chiamate h ON h.contatto_id = c.id
GROUP BY c.id, c.nome
ORDER BY totale DESC, c.nome;
```

```uscita
nome   | totale
Giulia | 25
Marco  | 22
Anna   | 19
Luca   | 9
Paolo  | 3
```

## Aggregare solo alcune righe {#agg-filter}
sintassi: COUNT(*) FILTER (WHERE condizione)
cosa: `FILTER` limita un aggregato alle righe che rispettano la condizione, accanto agli altri aggregati.
cerca: filter where condizionale contare alcune righe pivot
livello: medio
vedi: sql.agg-conta-mancanti

SQLite supporta `FILTER` dalla versione 3.30, PostgreSQL dalla 9.4; MySQL e MariaDB no: lì si scrive `SUM(CASE WHEN … THEN 1 ELSE 0 END)`.

```sql
SELECT COUNT(*) AS tutti,
  COUNT(*) FILTER (WHERE preferito = TRUE) AS preferiti
FROM contatti;
```

```uscita
tutti | preferiti
8     | 3
```

## Calcolare una percentuale {#agg-percentuale}
sintassi: ROUND(100.0 * parte / totale, 2)
cosa: Moltiplica per `100.0` (con la virgola) per evitare la divisione tra interi, poi arrotonda.
cerca: percentuale quota divisione intera decimali rapporto
livello: avanzato
vedi: sql.agg-filter

Con `100` al posto di `100.0` la divisione tra interi taglierebbe i decimali.

```sql
SELECT ROUND(100.0 * SUM(minuti) FILTER (WHERE contatto_id = 1) / SUM(minuti), 2) AS quota_anna
FROM chiamate;
```

```uscita
quota_anna
24.36
```
