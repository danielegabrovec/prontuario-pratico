---
argomento: finestre
titolo: Funzioni finestra
intro: Numerare, classificare, sommare in modo cumulativo e guardare le righe vicine senza perdere le righe del risultato.
---

## Numerare le righe {#finestra-row-number}
sintassi: ROW_NUMBER() OVER (ORDER BY colonna)
cosa: `ROW_NUMBER` assegna 1, 2, 3… alle righe nell’ordine indicato dentro `OVER`, senza raggrupparle.
cerca: row number numerare progressivo numero riga window over posizione
concetto: sql.numera-righe
livello: base
vedi: sql.finestra-row-number-gruppo, sql.finestra-top-n

Il `ORDER BY` dentro `OVER` decide la numerazione; quello finale decide solo l’ordine di stampa.

```sql
SELECT nome,
  ROW_NUMBER() OVER (ORDER BY nome) AS n
FROM contatti
ORDER BY n;
```

```uscita
nome   | n
Anna   | 1
Davide | 2
Elena  | 3
Giulia | 4
Luca   | 5
Marco  | 6
Paolo  | 7
Sara   | 8
```

## Ricominciare la numerazione in ogni gruppo {#finestra-row-number-gruppo}
sintassi: ROW_NUMBER() OVER (PARTITION BY colonna ORDER BY colonna)
cosa: `PARTITION BY` divide le righe in gruppi: la finestra ricomincia da 1 in ognuno, senza ridurre le righe.
cerca: partition by gruppo numerare per contatto ricomincia finestra
livello: base
vedi: sql.finestra-row-number

Qui le chiamate di ogni contatto, numerate dalla più vecchia.

```sql
SELECT contatto_id, giorno,
  ROW_NUMBER() OVER (PARTITION BY contatto_id ORDER BY giorno) AS n
FROM chiamate
ORDER BY contatto_id, n;
```

```uscita
contatto_id | giorno     | n
1           | 2027-05-03 | 1
1           | 2027-06-10 | 2
2           | 2027-05-04 | 1
2           | 2027-07-01 | 2
3           | 2027-06-11 | 1
4           | 2027-07-02 | 1
6           | 2027-06-12 | 1
```

## Prendere la prima riga di ogni gruppo {#finestra-top-n}
sintassi: SELECT … FROM (SELECT …, ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) AS pos FROM …) WHERE pos = 1
cosa: Numera le righe di ogni gruppo e tieni solo la numero 1: la chiamata più lunga di ogni contatto.
cerca: top n per gruppo prima riga maggiore per gruppo classifica massimo
livello: medio
vedi: sql.finestra-row-number-gruppo

Una funzione finestra non si può usare nel `WHERE`: per questo serve la sottoquery.

```sql
SELECT contatto_id, minuti
FROM (SELECT contatto_id, minuti,
        ROW_NUMBER() OVER (PARTITION BY contatto_id
                           ORDER BY minuti DESC) AS pos
      FROM chiamate) AS ordinate
WHERE pos = 1
ORDER BY contatto_id;
```

```uscita
contatto_id | minuti
1           | 12
2           | 18
3           | 25
4           | 9
6           | 3
```

## Classificare con pari merito {#finestra-rank}
sintassi: RANK() OVER (ORDER BY colonna DESC)
cosa: `RANK` dà lo stesso posto ai pari merito e salta i posti successivi: 1, 2, 2, 4.
cerca: rank classifica posizione pari merito ex aequo salta posti ranking
livello: medio
vedi: sql.finestra-dense-rank, sql.finestra-confronto-posti

```sql
WITH punti (nome, punti) AS (
  VALUES ('Anna', 90), ('Luca', 85), ('Sara', 85), ('Elena', 70)
)
SELECT nome, punti,
  RANK() OVER (ORDER BY punti DESC) AS posto
FROM punti
ORDER BY posto, nome;
```

```uscita
nome  | punti | posto
Anna  | 90    | 1
Luca  | 85    | 2
Sara  | 85    | 2
Elena | 70    | 4
```

## Classificare senza saltare i posti {#finestra-dense-rank}
sintassi: DENSE_RANK() OVER (ORDER BY colonna DESC)
cosa: `DENSE_RANK` dà lo stesso posto ai pari merito ma non lascia buchi: 1, 2, 2, 3.
cerca: dense rank classifica senza buchi pari merito posizione consecutiva
livello: medio
vedi: sql.finestra-rank, sql.finestra-confronto-posti

```sql
WITH punti (nome, punti) AS (
  VALUES ('Anna', 90), ('Luca', 85), ('Sara', 85), ('Elena', 70)
)
SELECT nome, punti,
  DENSE_RANK() OVER (ORDER BY punti DESC) AS posto
FROM punti
ORDER BY posto, nome;
```

```uscita
nome  | punti | posto
Anna  | 90    | 1
Luca  | 85    | 2
Sara  | 85    | 2
Elena | 70    | 3
```

## Scegliere tra ROW_NUMBER, RANK e DENSE_RANK {#finestra-confronto-posti}
sintassi: ROW_NUMBER() / RANK() / DENSE_RANK() OVER (ORDER BY …)
cosa: Con i pari merito `ROW_NUMBER` li distingue, `RANK` li appaia e salta, `DENSE_RANK` li appaia senza salti.
cerca: differenza row number rank dense rank confronto pari merito quale usare
livello: avanzato
vedi: sql.finestra-rank, sql.finestra-dense-rank

Aggiungi una seconda colonna all’`ORDER BY` di `ROW_NUMBER`: tra i pari merito l’ordine altrimenti non è garantito.

```sql
WITH punti (nome, punti) AS (
  VALUES ('Anna', 90), ('Luca', 85), ('Sara', 85), ('Elena', 70)
)
SELECT nome,
  ROW_NUMBER() OVER (ORDER BY punti DESC, nome) AS riga,
  RANK() OVER (ORDER BY punti DESC) AS posto_rank,
  DENSE_RANK() OVER (ORDER BY punti DESC) AS posto_denso
FROM punti
ORDER BY riga;
```

```uscita
nome  | riga | posto_rank | posto_denso
Anna  | 1    | 1          | 1
Luca  | 2    | 2          | 2
Sara  | 3    | 2          | 2
Elena | 4    | 4          | 3
```

## Mostrare il totale accanto a ogni riga {#finestra-somma-totale}
sintassi: SUM(colonna) OVER ()
cosa: `OVER ()` vuoto calcola l’aggregato su tutte le righe e lo ripete su ognuna, senza `GROUP BY`.
cerca: totale su ogni riga sum over aggregato senza raggruppare window
livello: base
vedi: sql.finestra-percentuale

```sql
SELECT id, minuti,
  SUM(minuti) OVER () AS totale
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | totale
1  | 12     | 78
2  | 4      | 78
3  | 7      | 78
4  | 25     | 78
5  | 3      | 78
6  | 18     | 78
7  | 9      | 78
```

## Mostrare il totale del proprio gruppo {#finestra-somma-gruppo}
sintassi: SUM(colonna) OVER (PARTITION BY colonna)
cosa: Con `PARTITION BY` ogni riga vede il totale del suo gruppo, e le righe restano tutte.
cerca: somma per gruppo partition by totale del contatto senza group by
livello: medio
vedi: sql.finestra-somma-totale

A differenza di `GROUP BY`, qui ogni chiamata resta nel risultato.

```sql
SELECT id, contatto_id, minuti,
  SUM(minuti) OVER (PARTITION BY contatto_id) AS totale_contatto
FROM chiamate
ORDER BY id;
```

```uscita
id | contatto_id | minuti | totale_contatto
1  | 1           | 12     | 19
2  | 2           | 4      | 22
3  | 1           | 7      | 19
4  | 3           | 25     | 25
5  | 6           | 3      | 3
6  | 2           | 18     | 22
7  | 4           | 9      | 9
```

## Calcolare la quota sul totale {#finestra-percentuale}
sintassi: ROUND(100.0 * colonna / SUM(colonna) OVER (), 2)
cosa: Dividi il valore di ogni riga per il totale calcolato con `OVER ()` per ottenere la sua percentuale.
cerca: percentuale quota peso su totale finestra incidenza arrotondare
livello: medio
vedi: sql.finestra-somma-totale

```sql
SELECT id, minuti,
  ROUND(100.0 * minuti / SUM(minuti) OVER (), 2) AS percentuale
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | percentuale
1  | 12     | 15.38
2  | 4      | 5.13
3  | 7      | 8.97
4  | 25     | 32.05
5  | 3      | 3.85
6  | 18     | 23.08
7  | 9      | 11.54
```

## Calcolare una somma cumulativa {#finestra-cumulativa}
sintassi: SUM(colonna) OVER (ORDER BY colonna)
cosa: Con un `ORDER BY` dentro `OVER` la somma è progressiva: ogni riga somma tutte quelle fino a lei.
cerca: somma cumulativa running total progressivo saldo totale parziale
concetto: sql.somma-cumulativa
livello: base
vedi: sql.finestra-cumulativa-gruppo, sql.finestra-somma-mobile

Se più righe hanno lo stesso valore di ordinamento, finiscono nello stesso passo: scegli una colonna unica.

```sql
SELECT id, minuti,
  SUM(minuti) OVER (ORDER BY id) AS finora
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | finora
1  | 12     | 12
2  | 4      | 16
3  | 7      | 23
4  | 25     | 48
5  | 3      | 51
6  | 18     | 69
7  | 9      | 78
```

## Somma cumulativa per gruppo {#finestra-cumulativa-gruppo}
sintassi: SUM(colonna) OVER (PARTITION BY colonna ORDER BY colonna)
cosa: Unisce `PARTITION BY` e `ORDER BY`: il totale progressivo riparte da zero in ogni gruppo.
cerca: cumulativo per gruppo running total partition saldo per contatto
livello: medio
vedi: sql.finestra-cumulativa

```sql
SELECT contatto_id, giorno, minuti,
  SUM(minuti) OVER (PARTITION BY contatto_id
                    ORDER BY giorno) AS cumulativo
FROM chiamate
ORDER BY contatto_id, giorno;
```

```uscita
contatto_id | giorno     | minuti | cumulativo
1           | 2027-05-03 | 12     | 12
1           | 2027-06-10 | 7      | 19
2           | 2027-05-04 | 4      | 4
2           | 2027-07-01 | 18     | 22
3           | 2027-06-11 | 25     | 25
4           | 2027-07-02 | 9      | 9
6           | 2027-06-12 | 3      | 3
```

## Leggere la riga precedente {#finestra-lag}
sintassi: LAG(colonna, passi, valore_predefinito) OVER (ORDER BY colonna)
cosa: `LAG` restituisce il valore della riga che precede; sulla prima riga non c’è niente e il risultato è `NULL`.
cerca: lag riga precedente valore prima differenza variazione confronto
concetto: sql.riga-precedente
livello: medio
vedi: sql.finestra-lead

Per la variazione tra una riga e la precedente scrivi `minuti - LAG(minuti) OVER (ORDER BY id)`.

```sql
SELECT id, minuti,
  LAG(minuti) OVER (ORDER BY id) AS precedente
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | precedente
1  | 12     | NULL
2  | 4      | 12
3  | 7      | 4
4  | 25     | 7
5  | 3      | 25
6  | 18     | 3
7  | 9      | 18
```

## Leggere la riga successiva {#finestra-lead}
sintassi: LEAD(colonna, passi, valore_predefinito) OVER (ORDER BY colonna)
cosa: `LEAD` restituisce il valore della riga che segue; il terzo argomento è il valore da usare quando non c’è.
cerca: lead riga successiva prossimo valore dopo valore predefinito default
livello: medio
vedi: sql.finestra-lag

```sql
SELECT id, minuti,
  LEAD(minuti, 1, 0) OVER (ORDER BY id) AS successiva
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | successiva
1  | 12     | 4
2  | 4      | 7
3  | 7      | 25
4  | 25     | 3
5  | 3      | 18
6  | 18     | 9
7  | 9      | 0
```

## Sommare le ultime righe {#finestra-somma-mobile}
sintassi: SUM(colonna) OVER (ORDER BY colonna ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
cosa: `ROWS BETWEEN` restringe la finestra a un numero fisso di righe: qui la riga corrente e le due precedenti.
cerca: rows between preceding current row finestra mobile ultime tre somma frame
livello: avanzato
vedi: sql.finestra-media-mobile

Le prime righe hanno meno di tre valori da sommare.

```sql
SELECT id, minuti,
  SUM(minuti) OVER (ORDER BY id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS ultime_tre
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | ultime_tre
1  | 12     | 12
2  | 4      | 16
3  | 7      | 23
4  | 25     | 36
5  | 3      | 35
6  | 18     | 46
7  | 9      | 30
```

## Calcolare una media mobile {#finestra-media-mobile}
sintassi: AVG(colonna) OVER (ORDER BY colonna ROWS BETWEEN 1 PRECEDING AND CURRENT ROW)
cosa: Media della riga corrente e della precedente. Il `CAST` finale rende uguali i decimali di SQLite e PostgreSQL.
cerca: media mobile moving average avg rows between finestra scorrevole
livello: avanzato
vedi: sql.finestra-somma-mobile

PostgreSQL scrive `8.00` dove SQLite scrive `8`: convertendo in `DOUBLE PRECISION` entrambi stampano `8`.

```sql
SELECT id, minuti,
  CAST(ROUND(AVG(minuti) OVER (ORDER BY id
    ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 2)
    AS DOUBLE PRECISION) AS media
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | media
1  | 12     | 12
2  | 4      | 8
3  | 7      | 5.5
4  | 25     | 16
5  | 3      | 14
6  | 18     | 10.5
7  | 9      | 13.5
```

## Prendere il primo valore del gruppo {#finestra-primo-valore}
sintassi: FIRST_VALUE(colonna) OVER (PARTITION BY colonna ORDER BY colonna)
cosa: `FIRST_VALUE` ripete su ogni riga il valore della prima riga della finestra, qui la prima chiamata del contatto.
cerca: first value primo valore gruppo prima chiamata confronto con il primo
livello: avanzato
vedi: sql.finestra-ultimo-valore

```sql
SELECT contatto_id, giorno, minuti,
  FIRST_VALUE(minuti) OVER (PARTITION BY contatto_id
                            ORDER BY giorno) AS prima
FROM chiamate
ORDER BY contatto_id, giorno;
```

```uscita
contatto_id | giorno     | minuti | prima
1           | 2027-05-03 | 12     | 12
1           | 2027-06-10 | 7      | 12
2           | 2027-05-04 | 4      | 4
2           | 2027-07-01 | 18     | 4
3           | 2027-06-11 | 25     | 25
4           | 2027-07-02 | 9      | 9
6           | 2027-06-12 | 3      | 3
```

## Prendere l’ultimo valore del gruppo {#finestra-ultimo-valore}
sintassi: LAST_VALUE(colonna) OVER (… ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
cosa: Per vedere l’ultima riga del gruppo allarga la finestra fino in fondo; di base finisce sulla riga corrente.
cerca: last value ultimo valore gruppo unbounded following frame trappola
livello: avanzato
vedi: sql.finestra-primo-valore

Senza `ROWS BETWEEN … UNBOUNDED FOLLOWING`, `LAST_VALUE` restituisce il valore della riga stessa.

```sql
SELECT contatto_id, giorno, minuti,
  LAST_VALUE(minuti) OVER (PARTITION BY contatto_id ORDER BY giorno
    ROWS BETWEEN UNBOUNDED PRECEDING
    AND UNBOUNDED FOLLOWING) AS ultima
FROM chiamate
ORDER BY contatto_id, giorno;
```

```uscita
contatto_id | giorno     | minuti | ultima
1           | 2027-05-03 | 12     | 7
1           | 2027-06-10 | 7      | 7
2           | 2027-05-04 | 4      | 18
2           | 2027-07-01 | 18     | 18
3           | 2027-06-11 | 25     | 25
4           | 2027-07-02 | 9      | 9
6           | 2027-06-12 | 3      | 3
```

## Dividere le righe in fasce {#finestra-ntile}
sintassi: NTILE(n) OVER (ORDER BY colonna)
cosa: `NTILE(3)` divide le righe ordinate in tre fasce di dimensione quasi uguale e numera le fasce 1, 2, 3.
cerca: ntile quantili fasce terzili percentile gruppi uguali suddividere
livello: avanzato

Con 7 righe e 3 fasce, le prime fasce ne ricevono di più: 3, 2 e 2.

```sql
SELECT id, minuti,
  NTILE(3) OVER (ORDER BY minuti DESC) AS fascia
FROM chiamate
ORDER BY fascia, id;
```

```uscita
id | minuti | fascia
1  | 12     | 1
4  | 25     | 1
6  | 18     | 1
3  | 7      | 2
7  | 9      | 2
2  | 4      | 3
5  | 3      | 3
```

## Dare un nome a una finestra {#finestra-window-nome}
sintassi: SELECT … OVER nome … WINDOW nome AS (ORDER BY colonna)
cosa: La clausola `WINDOW` definisce la finestra una volta sola, per riusarla in più funzioni.
cerca: window clausola nome finestra riuso definire over w evitare ripetizioni
livello: avanzato
vedi: sql.finestra-cumulativa

```sql
SELECT id, minuti,
  SUM(minuti) OVER w AS somma,
  COUNT(*) OVER w AS quante
FROM chiamate
WINDOW w AS (ORDER BY id)
ORDER BY id;
```

```uscita
id | minuti | somma | quante
1  | 12     | 12    | 1
2  | 4      | 16    | 2
3  | 7      | 23    | 3
4  | 25     | 48    | 4
5  | 3      | 51    | 5
6  | 18     | 69    | 6
7  | 9      | 78    | 7
```
