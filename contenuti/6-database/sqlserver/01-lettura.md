---
argomento: lettura
titolo: Query e conversioni
intro: Ogni query si esegue per intero senza creare un database permanente.
---

## Leggere le prime due righe {#prime}
sintassi: SELECT TOP (2) … ORDER BY …
cosa: Scegli i due nomi con il punteggio più alto e usa il nome per sciogliere le parità.
cerca: sqlserver mssql tsql top limite ordinamento classifica
livello: base

TOP senza un ordine non garantisce quali righe riceverai.

```sql
SELECT TOP (2) nome, punti
FROM (VALUES ('Ada', 8), ('Leo', 9), ('Eva', 9)) AS v(nome, punti)
ORDER BY punti DESC, nome;
```

```uscita
Eva|9
Leo|9
```

## Saltare una pagina di risultati {#pagina}
sintassi: OFFSET … ROWS FETCH NEXT … ROWS ONLY
cosa: Salta i primi due identificatori e prendi al massimo i due successivi.
cerca: sqlserver mssql tsql offset fetch paginazione pagina
livello: base

Scegli un ordinamento unico e stabile, altrimenti le righe a pari merito possono cambiare pagina.

```sql
SELECT id FROM (VALUES (3), (2), (1), (4)) AS v(id)
ORDER BY id
OFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;
```

```uscita
3
4
```

## Convertire senza interrompere la query {#converti}
sintassi: TRY_CONVERT(int, valore)
cosa: Converte il testo in numero e restituisce NULL quando il formato della stringa non è numerico.
cerca: sqlserver mssql tsql try_convert cast testo numero null
livello: base

Conserva anche il valore originale se devi correggere le righe scartate.

```sql
SELECT txt, TRY_CONVERT(int, txt) AS numero
FROM (VALUES ('0042'), ('abc')) AS v(txt)
ORDER BY txt;
```

```uscita
0042|42
abc|NULL
```

## Sostituire un valore mancante {#null}
sintassi: COALESCE(valore, alternativa)
cosa: Sceglie il primo valore diverso da NULL.
cerca: sqlserver mssql tsql nullif coalesce valore mancante
livello: base

Una stringa vuota non è NULL. Usa NULLIF per convertirla prima della sostituzione.

```sql
SELECT COALESCE(NULLIF('', ''), 'Senza nome') AS descrizione;
```

```uscita
Senza nome
```

## Sommare giorni a una data {#date}
sintassi: DATEADD(day, giorni, data)
cosa: Calcola la data successiva anche al cambio di mese e stampa un formato ISO.
cerca: sqlserver mssql tsql dateadd datefromparts data calendario
livello: base

Confronta il giorno successivo al 28 febbraio in un anno bisestile.

```sql
SELECT CONVERT(char(10), DATEADD(day, 1, DATEFROMPARTS(2024, 2, 28)), 23);
```

```uscita
2024-02-29
```

## Unire stringhe in ordine {#testo}
sintassi: STRING_AGG(valore, separatore) WITHIN GROUP (…)
cosa: Riunisce i nomi in una sola cella rispettando un ordine dichiarato.
cerca: sqlserver mssql tsql string_agg testo concatenare separatore
livello: base

Le righe con NULL sono ignorate. Per rappresentarle esplicitamente sostituisci prima il valore mancante.

```sql
SELECT STRING_AGG(nome, ', ') WITHIN GROUP (ORDER BY nome)
FROM (VALUES ('Leo'), ('Ada'), ('Eva')) AS v(nome);
```

```uscita
Ada, Eva, Leo
```

## Leggere un campo JSON {#json}
sintassi: JSON_VALUE(documento, percorso)
cosa: Estrae un valore scalare annidato nel documento JSON.
cerca: sqlserver mssql tsql json_value proprietà documento json
livello: base

Il risultato è testuale. Usa TRY_CONVERT se ti serve un numero da confrontare.

```sql
DECLARE @doc nvarchar(max) = N'{"utente":{"id":7,"nome":"Ada"}}';
SELECT JSON_VALUE(@doc, '$.utente.nome'),
       TRY_CONVERT(int, JSON_VALUE(@doc, '$.utente.id'));
```

```uscita
Ada|7
```
