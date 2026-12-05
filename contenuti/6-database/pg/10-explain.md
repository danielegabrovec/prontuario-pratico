---
argomento: explain
titolo: Piani di esecuzione con EXPLAIN
intro: Capire come PostgreSQL esegue una query e perché è lenta.
---

## Vedere il piano di una query {#explain-base}
concetto: sql.piano-query
sintassi: EXPLAIN istruzione
cosa: Mostra come PostgreSQL pensa di eseguire la query, senza eseguirla: i nodi del piano, il costo stimato e il numero di righe previste.
cerca: explain piano esecuzione costo stima query plan lenta ottimizzare
livello: base
uscita: varia
vedi: pg.explain-analyze

In `cost=0.00..1.10` il primo numero è il costo prima della prima riga, il secondo il costo totale: unità arbitrarie, utili solo per confrontare.

```sql
EXPLAIN SELECT * FROM contatti WHERE cognome = 'Conti';
```

## Eseguire davvero e misurare con EXPLAIN ANALYZE {#explain-analyze}
ex: rp:postgresql/7#1
sintassi: EXPLAIN ANALYZE istruzione
cosa: Esegue la query e affianca ai valori stimati quelli reali: tempi in millisecondi e righe effettive di ogni nodo.
cerca: analyze tempo reale esecuzione misura millisecondi actual time righe effettive
livello: base
uscita: varia
vedi: pg.explain-analyze-rollback

Se la stima e il valore reale delle righe sono molto diversi, le statistiche sono vecchie: lancia `ANALYZE`.

```sql
EXPLAIN ANALYZE SELECT count(*) FROM chiamate WHERE minuti > 5;
```

## Un piano stabile con COSTS OFF {#explain-costs-off}
sintassi: EXPLAIN (COSTS OFF) istruzione
cosa: Toglie costi e stime dal piano: resta solo la struttura, leggibile e uguale a ogni esecuzione.
cerca: costs off piano pulito struttura nodi sort filter leggere albero
livello: base

Ogni `->` è un nodo figlio: si legge dal più rientrato verso l’alto.

```sql
EXPLAIN (COSTS OFF)
SELECT nome FROM contatti WHERE citta = 'Roma' ORDER BY nome;
```

```uscita
QUERY PLAN
Sort
  Sort Key: nome
  ->  Seq Scan on contatti
        Filter: (citta = 'Roma'::text)
```

## Seq Scan: lettura di tutta la tabella {#explain-seq-scan}
sintassi: Seq Scan on tabella
cosa: Il nodo `Seq Scan` legge tutte le righe e applica il filtro: va bene per tabelle piccole, è un campanello per quelle grandi.
cerca: seq scan sequential scan lettura completa tabella senza indice lenta full scan
livello: base
vedi: pg.indice-btree

Su una colonna senza indice un `Seq Scan` è l’unica strada.

```sql
EXPLAIN (COSTS OFF) SELECT * FROM chiamate WHERE minuti > 10;
```

```uscita
QUERY PLAN
Seq Scan on chiamate
  Filter: (minuti > 10)
```

## Index Scan: lettura tramite indice {#explain-index-scan}
sintassi: Index Scan using indice on tabella
cosa: Il nodo `Index Scan` trova le righe passando dall’indice. Su tabelle minuscole il planner preferisce comunque `Seq Scan`: qui lo si vieta per mostrarlo.
cerca: index scan indice usato ricerca veloce index cond bitmap index only
livello: base
vedi: pg.indice-btree

`SET enable_seqscan = off` serve solo per provare, mai in produzione.

```sql
SET enable_seqscan = off;
EXPLAIN (COSTS OFF) SELECT * FROM contatti WHERE id = 3;
```

```uscita
QUERY PLAN
Index Scan using contatti_pkey on contatti
  Index Cond: (id = 3)
```

## Contare le pagine lette con BUFFERS {#explain-buffers}
ex: pl:sql/sql-cli-diagnostica#4
sintassi: EXPLAIN (ANALYZE, BUFFERS) istruzione
cosa: Aggiunge al piano quante pagine di memoria (`shared hit`) e di disco (`read`) ha toccato ogni nodo.
cerca: buffers shared hit read pagine cache disco memoria io analyze
livello: avanzato
uscita: varia

Molte `read` indicano dati non in cache: la seconda esecuzione sarà più veloce.

```sql
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM chiamate WHERE contatto_id = 1;
```

## Misurare UPDATE e DELETE senza modificare i dati {#explain-analyze-rollback}
sintassi: BEGIN; EXPLAIN ANALYZE … ; ROLLBACK;
cosa: `EXPLAIN ANALYZE` esegue davvero la modifica: dentro una transazione annullata con `ROLLBACK` si misura senza cambiare niente.
cerca: analyze update delete rollback transazione sicuro misurare scrittura prova
livello: medio
vedi: pg.explain-analyze

Qui l’ultima query mostra che nessuna chiamata è stata eliminata.

```sql
BEGIN;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF) DELETE FROM chiamate;
ROLLBACK;
SELECT count(*) AS chiamate FROM chiamate;
```

```uscita
chiamate
7
```

## Il piano in formato JSON {#explain-json}
sintassi: EXPLAIN (FORMAT JSON) istruzione
cosa: Restituisce il piano come JSON, pensato per strumenti che lo disegnano o lo confrontano; esistono anche `YAML` e `XML`.
cerca: explain json formato piano strumenti visualizzare yaml xml machine readable
livello: avanzato
uscita: varia

Molti visualizzatori online accettano proprio questo formato.

```sql
EXPLAIN (FORMAT JSON, COSTS OFF) SELECT * FROM chiamate WHERE minuti > 10;
```

## Aggiornare le statistiche con ANALYZE {#explain-statistiche}
sintassi: ANALYZE [tabella]
cosa: Raccoglie le statistiche sui dati che il planner usa per stimare le righe e scegliere il piano: dopo grandi caricamenti conviene lanciarlo.
cerca: analyze statistiche planner stime righe reltuples vacuum manutenzione autovacuum
livello: medio
vedi: pg.explain-base

Di solito lo fa da solo l’autovacuum; a mano serve dopo un grande `INSERT` o un `COPY`.

```sql
ANALYZE contatti;
SELECT relname, reltuples::int AS righe FROM pg_class WHERE relname = 'contatti';
```

```uscita
relname  | righe
contatti | 8
```
