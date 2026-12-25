---
argomento: join
titolo: Collegare le tabelle con JOIN
intro: Esegui ciascun blocco in una scheda SQL vuota. I dati sono dichiarati nella query con due espressioni WITH, senza tabelle permanenti.
---

## Collegare due tabelle con INNER JOIN {#join}
sintassi: INNER JOIN ordini AS o ON o.cliente = c.id
cosa: Ottieni una riga per ciascun ordine con un cliente corrispondente.
cerca: join inner join mysql relazione collegare due tabelle
livello: base

Ada ha due ordini, quindi compare due volte. Leo non ha ordini e non compare.

```sql
WITH clienti AS (
  SELECT 1 AS id, 'Ada' AS nome UNION ALL SELECT 2, 'Leo'
), ordini AS (
  SELECT 10 AS id, 1 AS cliente UNION ALL SELECT 11, 1
)
SELECT c.nome, o.id
FROM clienti AS c
INNER JOIN ordini AS o ON o.cliente = c.id
ORDER BY o.id;
```

## Contare gli ordini con LEFT JOIN {#left-join}
sintassi: LEFT JOIN ordini AS o ON o.cliente = c.id
cosa: Conserva i clienti senza ordini e mostra zero al posto del conteggio di una riga mancante.
cerca: left join sinistro conteggio zero clienti ordini
livello: base

Conta gli identificatori di destra. COUNT(*) includerebbe anche la riga senza ordine.

```sql
WITH clienti AS (
  SELECT 1 AS id, 'Ada' AS nome UNION ALL SELECT 2, 'Leo'
), ordini AS (
  SELECT 10 AS id, 1 AS cliente UNION ALL SELECT 11, 1
)
SELECT c.nome, COUNT(o.id) AS totale
FROM clienti AS c
LEFT JOIN ordini AS o ON o.cliente = c.id
GROUP BY c.id, c.nome
ORDER BY c.id;
```

## Trovare i clienti senza ordini {#senza-ordini}
sintassi: WHERE o.id IS NULL
cosa: Verifica l’assenza di una corrispondenza dopo l’unione esterna.
cerca: anti join assenza righe mancanti
livello: base

Il risultato deve contenere solo Leo. Il test usa un campo non nullo delle righe esistenti.

```sql
WITH clienti AS (
  SELECT 1 AS id, 'Ada' AS nome UNION ALL SELECT 2, 'Leo'
), ordini AS (
  SELECT 10 AS id, 1 AS cliente UNION ALL SELECT 11, 1
)
SELECT c.nome
FROM clienti AS c
LEFT JOIN ordini AS o ON o.cliente = c.id
WHERE o.id IS NULL;
```

## Controllare se esiste almeno un ordine {#esiste}
sintassi: WHERE EXISTS (SELECT 1 …)
cosa: Ottieni il cliente una sola volta, indipendentemente dal numero di ordini.
cerca: exists join almeno uno ordine subquery
livello: base

Il risultato contiene solo Ada. Rispetto a INNER JOIN non occorre deduplicare il nome.

```sql
WITH clienti AS (
  SELECT 1 AS id, 'Ada' AS nome UNION ALL SELECT 2, 'Leo'
), ordini AS (
  SELECT 10 AS id, 1 AS cliente UNION ALL SELECT 11, 1
)
SELECT c.nome FROM clienti AS c
WHERE EXISTS (SELECT 1 FROM ordini AS o WHERE o.cliente = c.id);
```
