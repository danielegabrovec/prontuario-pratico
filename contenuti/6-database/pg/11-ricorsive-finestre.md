---
argomento: ricorsive-finestre
titolo: Query ricorsive, finestre e LATERAL
intro: Ciò che PostgreSQL aggiunge a CTE e finestre: SEARCH e CYCLE, cornici GROUPS, DISTINCT ON e LATERAL.
---

## Percorrere un albero in profondità con SEARCH {#cte-albero}
sintassi: WITH RECURSIVE … SEARCH DEPTH FIRST BY colonna SET ordine
cosa: La clausola `SEARCH` di PostgreSQL aggiunge una colonna per ordinare l’albero in profondità: ogni nodo è seguito dai suoi figli. Con `BREADTH FIRST` l’ordine è per livelli.
cerca: ricorsiva albero depth first breadth first search profondità ordine gerarchia visita categorie
livello: avanzato
vedi: sql.cte-ricorsiva-gerarchia, pg.cte-percorso

Senza `SEARCH` i nodi escono livello per livello e per mettere i figli sotto il padre servirebbe un percorso costruito a mano.

```sql prepara
CREATE TABLE categorie (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, padre_id INTEGER REFERENCES categorie (id));
INSERT INTO categorie VALUES (1, 'Casa', NULL), (2, 'Cucina', 1), (3, 'Bagno', 1),
  (4, 'Pentole', 2), (5, 'Doccia', 3);
```

```sql
WITH RECURSIVE albero AS (
  SELECT id, nome FROM categorie WHERE padre_id IS NULL
  UNION ALL
  SELECT c.id, c.nome
  FROM categorie AS c JOIN albero AS a ON c.padre_id = a.id
) SEARCH DEPTH FIRST BY nome SET ordine
SELECT nome FROM albero ORDER BY ordine;
```

```uscita
nome
Casa
Bagno
Doccia
Cucina
Pentole
```

## Fermare i cicli di una ricorsione con CYCLE {#cte-percorso}
sintassi: WITH RECURSIVE … CYCLE colonna SET ciclo USING percorso
cosa: La clausola `CYCLE` ricorda i nodi già visitati e segna con `true` la riga che li ripeterebbe: la ricorsione si ferma anche se i dati girano in tondo.
cerca: ciclo infinito ricorsione cycle loop percorso visitati grafo collegamenti recursive stop
livello: avanzato
vedi: sql.cte-ricorsiva-percorso, pg.cte-albero

Qui 1 porta a 2, 2 a 3 e 3 di nuovo a 1: senza `CYCLE` la query non finirebbe mai. La colonna `percorso` tiene l’elenco dei nodi visitati.

```sql prepara
CREATE TABLE collegamenti (da INTEGER, a INTEGER);
INSERT INTO collegamenti VALUES (1, 2), (2, 3), (3, 1);
```

```sql
WITH RECURSIVE giro AS (
  SELECT a FROM collegamenti WHERE da = 1
  UNION ALL
  SELECT c.a FROM collegamenti AS c JOIN giro AS g ON c.da = g.a
) CYCLE a SET ciclo USING percorso
SELECT a, ciclo FROM giro ORDER BY percorso;
```

```uscita
a | ciclo
2 | false
3 | false
1 | false
2 | true
```

## Cornici a gruppi di pari con GROUPS {#finestra-groups}
sintassi: OVER (ORDER BY c GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW)
cosa: Con `GROUPS` la cornice della finestra si misura in gruppi di righe con lo stesso valore di ordinamento, non in righe singole.
cerca: groups frame finestra cornice pari peers rows range between preceding
livello: avanzato
da: PostgreSQL 11

`ROWS` conta le righe, `RANGE` guarda i valori, `GROUPS` i gruppi di valori uguali.

```sql
SELECT v, sum(v) OVER (ORDER BY v GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW) AS somma
FROM (VALUES (1), (1), (2), (3)) AS t (v)
ORDER BY v;
```

```uscita
v | somma
1 | 2
1 | 2
2 | 4
3 | 5
```

## Percentuale sul totale con una finestra {#finestra-percentuale}
sintassi: count(*) * 100.0 / sum(count(*)) OVER ()
cosa: Una finestra vuota `OVER ()` calcola il totale di tutte le righe del risultato e lo rende disponibile in ogni riga: si divide senza una seconda query.
cerca: percentuale sul totale quota peso over vuoto finestra sum count incidenza
livello: medio
ex: rp:postgresql/6#3
vedi: sql.agg-percentuale, sql.finestra-percentuale, sql.finestra-rank

Le percentuali dei gruppi con `count` sommano a 100 prima dell’arrotondamento.

```sql
SELECT g.nome AS gruppo, count(*) AS persone,
       round(100.0 * count(*) / sum(count(*)) OVER (), 1) AS percento
FROM contatti AS c
JOIN gruppi AS g ON g.id = c.gruppo_id
GROUP BY g.nome
ORDER BY g.nome;
```

```uscita
gruppo   | persone | percento
Amici    | 3       | 42.9
Famiglia | 2       | 28.6
Lavoro   | 2       | 28.6
```

## Una riga per gruppo con DISTINCT ON {#distinct-on}
ex: rp:postgresql/6#1
sintassi: SELECT DISTINCT ON (colonna) … ORDER BY colonna, criterio
cosa: Tiene solo la prima riga di ogni gruppo di righe con lo stesso valore della colonna indicata, in base all’`ORDER BY`.
cerca: distinct on prima riga per gruppo massimo minimo per città più anziano
livello: medio
vedi: pg.ricetta-ultima-chiamata

È una caratteristica di PostgreSQL, non dello standard SQL.

```sql
SELECT DISTINCT ON (citta) citta, nome, cognome
FROM contatti
WHERE citta IS NOT NULL
ORDER BY citta, nato;
```

```uscita
citta   | nome   | cognome
Bologna | Elena  | Costa
Milano  | Luca   | Ferri
Napoli  | Paolo  | Galli
Roma    | Anna   | Bianchi
Torino  | Giulia | Amato
```

## Le ultime righe di ogni contatto con LATERAL {#lateral}
ex: rp:postgresql/6#2
sintassi: FROM tabella CROSS JOIN LATERAL (SELECT … WHERE … = tabella.id LIMIT n) AS x
cosa: Un sottoselect `LATERAL` può usare le colonne della tabella che lo precede: è il modo di prendere «le ultime n righe per ogni elemento».
cerca: lateral top n per gruppo ultime righe sottoquery correlata join limit ogni
livello: medio
vedi: sql.sottoquery-correlata-where

Si ripete il sottoselect una volta per ogni riga della tabella di partenza.

```sql
SELECT c.nome, h.giorno, h.minuti
FROM contatti AS c
CROSS JOIN LATERAL (
  SELECT giorno, minuti FROM chiamate
  WHERE contatto_id = c.id ORDER BY giorno DESC LIMIT 2
) AS h
ORDER BY c.nome, h.giorno DESC;
```

```uscita
nome   | giorno     | minuti
Anna   | 2027-06-10 | 7
Anna   | 2027-05-03 | 12
Giulia | 2027-06-11 | 25
Luca   | 2027-07-02 | 9
Marco  | 2027-07-01 | 18
Marco  | 2027-05-04 | 4
Paolo  | 2027-06-12 | 3
```
