---
argomento: dati
titolo: Relazioni, riepiloghi e modifiche
intro: Ogni query si esegue per intero senza creare un database permanente.
---

## Includere i contatti senza ordini {#join}
sintassi: LEFT JOIN … ON …
cosa: Conta gli ordini per contatto e conserva anche chi non ha ancora acquistato.
cerca: sqlserver mssql tsql left join sinistro raggruppare count
livello: medio

COUNT(o.id) ignora il valore NULL dell’ordine assente. COUNT(*) conterebbe comunque la riga del contatto.

```sql
SELECT c.nome, COUNT(o.id)
FROM (VALUES (1, 'Ada'), (2, 'Leo')) AS c(id, nome)
LEFT JOIN (VALUES (10, 1), (11, 1)) AS o(id, cliente)
    ON o.cliente = c.id
GROUP BY c.nome
ORDER BY c.nome;
```

```uscita
Ada|2
Leo|0
```

## Calcolare una somma progressiva {#progressivo}
sintassi: SUM(importo) OVER (ORDER BY id ROWS …)
cosa: Calcola il totale fino alla riga corrente mantenendo visibili i singoli movimenti.
cerca: sqlserver mssql tsql over somma progressiva finestra sum
livello: medio

ROWS esplicita quali righe includere. Con una data non univoca aggiungi un secondo criterio.

```sql
SELECT id, SUM(valore) OVER (
    ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
) AS totale
FROM (VALUES (1, 10), (2, -3), (3, 5)) AS v(id, valore)
ORDER BY id;
```

```uscita
1|10
2|7
3|12
```

## Trovare l’ultimo evento di ogni gruppo {#ultimo}
sintassi: ROW_NUMBER() OVER (PARTITION BY … ORDER BY …)
cosa: Numera gli eventi dal più recente per ciascuna categoria e conserva il primo.
cerca: sqlserver mssql tsql row_number partition by cte ultimo gruppo
livello: medio

L’ordinamento interno assegna la posizione nel gruppo. Quello finale decide in quale ordine visualizzare i gruppi.

```sql
WITH eventi AS (
    SELECT gruppo, id, ROW_NUMBER() OVER (
        PARTITION BY gruppo ORDER BY id DESC
    ) AS posizione
    FROM (VALUES ('A', 1), ('B', 2), ('A', 3)) AS v(gruppo, id)
)
SELECT gruppo, id FROM eventi WHERE posizione = 1 ORDER BY gruppo;
```

```uscita
A|3
B|2
```

## Leggere la chiave appena generata {#inserisci}
sintassi: OUTPUT inserted.id
cosa: Recupera l’identificatore prodotto da una colonna IDENTITY durante l’inserimento.
cerca: sqlserver mssql tsql identity output inserted inserire id
livello: medio

La variabile tabella serve solo alla dimostrazione e scompare al termine del batch.

```sql
DECLARE @clienti TABLE (id int IDENTITY(1,1), nome nvarchar(40));
INSERT INTO @clienti (nome)
OUTPUT inserted.id, inserted.nome
VALUES (N'Ada');
```

```uscita
1|Ada
```

## Confrontare prima e dopo un aggiornamento {#aggiorna}
sintassi: OUTPUT deleted.valore, inserted.valore
cosa: Mostra il valore precedente e quello nuovo nella stessa istruzione di modifica.
cerca: sqlserver mssql tsql update output modifica prima dopo
livello: medio

La clausola WHERE limita la modifica al codice richiesto. Per un codice assente non viene prodotta nessuna riga.

```sql
DECLARE @magazzino TABLE (id int PRIMARY KEY, pezzi int);
INSERT INTO @magazzino VALUES (1, 8), (2, 4);
UPDATE @magazzino SET pezzi = pezzi - 2
OUTPUT deleted.pezzi, inserted.pezzi
WHERE id = 1 AND pezzi >= 2;
```

```uscita
8|6
```

## Filtrare con una variabile tipizzata {#parametro}
sintassi: DECLARE @minimo int = …
cosa: Usa una soglia numerica per selezionare le righe che raggiungono il valore stabilito.
cerca: sqlserver mssql tsql declare parametro filtro soglia
livello: medio

Da un’applicazione passa il valore tramite il driver. Non costruire la query concatenando il testo digitato.

```sql
DECLARE @minimo int = 5;
SELECT id FROM (VALUES (1, 4), (2, 5), (3, 7)) AS v(id, quantita)
WHERE quantita >= @minimo ORDER BY id;
```

```uscita
2
3
```

## Leggere il valore della riga precedente {#precedente}
sintassi: LAG(valore) OVER (ORDER BY id)
cosa: Confronta ogni misura con quella che la precede nella sequenza.
cerca: sqlserver mssql tsql lag variazione finestra differenza precedente
livello: medio

Il primo risultato è NULL perché non esiste una riga precedente.

```sql
SELECT id, valore - LAG(valore) OVER (ORDER BY id) AS differenza
FROM (VALUES (1, 4), (2, 9), (3, 6)) AS v(id, valore)
ORDER BY id;
```

```uscita
1|NULL
2|5
3|-3
```
