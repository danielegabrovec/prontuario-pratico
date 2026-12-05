---
argomento: viste-materializzate
titolo: Viste e viste materializzate
intro: Salvare il risultato di una query pesante, aggiornarlo e indicizzarlo; le viste semplici sono nel catalogo sql.
---

## Salvare il risultato in una vista materializzata {#matview-crea}
ex: rp:postgresql/6#6
sintassi: CREATE MATERIALIZED VIEW nome AS SELECT …
cosa: Una vista materializzata conserva il risultato su disco: la lettura è veloce, ma i dati restano quelli del momento in cui è stata creata.
cerca: materialized view vista materializzata cache risultato pesante report salvato
livello: base
vedi: pg.matview-refresh, sql.vista-crea

Va bene per report e riepiloghi costosi che si leggono spesso e cambiano poco.

```sql
CREATE MATERIALIZED VIEW minuti_per_contatto AS
  SELECT contatto_id, sum(minuti) AS totale FROM chiamate GROUP BY contatto_id;
SELECT contatto_id, totale FROM minuti_per_contatto ORDER BY contatto_id;
```

```uscita
contatto_id | totale
1           | 19
2           | 22
3           | 25
4           | 9
6           | 3
```

## Aggiornare una vista materializzata {#matview-refresh}
sintassi: REFRESH MATERIALIZED VIEW nome
cosa: Ricalcola la query e sostituisce i dati salvati. Durante l’aggiornamento la vista è bloccata in lettura.
cerca: refresh aggiornare materialized view ricalcolare dati vecchi ricarica
livello: medio
vedi: pg.matview-concurrently

Non si aggiorna da sola: va pianificata, per esempio con un lavoro periodico.

```sql prepara
CREATE MATERIALIZED VIEW totale_chiamate AS SELECT sum(minuti) AS minuti FROM chiamate;
```

```sql
INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', 22);
REFRESH MATERIALIZED VIEW totale_chiamate;
SELECT (SELECT sum(minuti) FROM chiamate) AS reale, minuti AS vista
FROM totale_chiamate;
```

```uscita
reale | vista
100   | 100
```

## Aggiornare senza bloccare chi legge {#matview-concurrently}
sintassi: REFRESH MATERIALIZED VIEW CONCURRENTLY nome
cosa: Aggiorna la vista in modo che le letture continuino a funzionare: richiede almeno un indice `UNIQUE` sulla vista.
cerca: refresh concurrently senza blocco indice unique materialized view lettura online
livello: avanzato

È più lento di un aggiornamento normale: usalo solo se la vista è letta di continuo.

```sql prepara
CREATE MATERIALIZED VIEW per_gruppo AS
  SELECT gruppo_id, count(*) AS quanti FROM contatti
  WHERE gruppo_id IS NOT NULL GROUP BY gruppo_id;
CREATE UNIQUE INDEX per_gruppo_idx ON per_gruppo (gruppo_id);
```

```sql
UPDATE contatti SET gruppo_id = 1 WHERE id = 8;
REFRESH MATERIALIZED VIEW CONCURRENTLY per_gruppo;
SELECT gruppo_id, quanti FROM per_gruppo ORDER BY gruppo_id;
```

```uscita
gruppo_id | quanti
1         | 3
2         | 3
3         | 2
```

## Creare la vista senza riempirla {#matview-no-data}
sintassi: CREATE MATERIALIZED VIEW nome AS SELECT … WITH NO DATA
cosa: Crea la struttura senza calcolare i dati: fino al primo `REFRESH` leggerla dà errore. Il catalogo `pg_matviews` dice se è popolata.
cerca: with no data vuota non popolata ispopulated pg_matviews materialized view
livello: avanzato

Utile nelle migrazioni, per rimandare il calcolo pesante a dopo.

```sql
CREATE MATERIALIZED VIEW per_citta AS
  SELECT citta, count(*) AS quanti FROM contatti GROUP BY citta
WITH NO DATA;
SELECT matviewname, ispopulated FROM pg_matviews
WHERE matviewname = 'per_citta';
```

```uscita
matviewname | ispopulated
per_citta   | false
```

## Indicizzare una vista materializzata {#matview-indice}
sintassi: CREATE INDEX nome ON vista_materializzata (colonna)
cosa: Una vista materializzata contiene dati veri, quindi accetta indici come una tabella: rende veloci le ricerche sul riepilogo.
cerca: indice vista materializzata velocizzare ricerca riepilogo create index matview
livello: medio
vedi: pg.indice-btree

Una vista normale invece non si può indicizzare.

```sql prepara
CREATE MATERIALIZED VIEW minuti_per_contatto AS
  SELECT contatto_id, sum(minuti) AS totale FROM chiamate GROUP BY contatto_id;
```

```sql
CREATE INDEX minuti_contatto_idx ON minuti_per_contatto (contatto_id);
SELECT indexdef FROM pg_indexes WHERE indexname = 'minuti_contatto_idx';
```

```uscita
indexdef
CREATE INDEX minuti_contatto_idx ON public.minuti_per_contatto USING btree (contatto_id)
```
