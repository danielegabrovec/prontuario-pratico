---
argomento: upsert-returning
titolo: Upsert, RETURNING e MERGE
intro: Inserire o aggiornare in un colpo solo e farsi restituire le righe toccate.
---

## Inserire o aggiornare con ON CONFLICT {#upsert-do-update}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET colonna = EXCLUDED.colonna
cosa: Se la riga esiste già, in base a una chiave unica, la aggiorna invece di dare errore; altrimenti la inserisce.
cerca: upsert inserisci aggiorna on conflict do update insert replace unica
concetto: sql.inserisci-o-aggiorna
livello: base
vedi: sql.insert-upsert, pg.upsert-excluded

La colonna dopo `ON CONFLICT` deve avere un vincolo `UNIQUE` o essere chiave primaria.

```sql
INSERT INTO gruppi (id, nome) VALUES (1, 'Parenti')
ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome
RETURNING id, nome;
```

```uscita
id | nome
1  | Parenti
```

## Inserire solo se non esiste {#upsert-do-nothing}
sintassi: INSERT … ON CONFLICT DO NOTHING
cosa: Se esiste già una riga in conflitto la salta senza errore e senza modificarla.
cerca: do nothing ignora duplicato insert conflitto errore duplicate key violates unique constraint
livello: base
vedi: sql.insert-do-nothing

`RETURNING` non restituisce nulla per le righe saltate: controlla se il risultato è vuoto.

```sql
INSERT INTO gruppi (nome) VALUES ('Amici')
ON CONFLICT (nome) DO NOTHING
RETURNING id;
```

```uscita
id
(nessuna riga)
```

## EXCLUDED: la riga che volevi inserire {#upsert-excluded}
sintassi: DO UPDATE SET c = tabella.c + EXCLUDED.c
cosa: Dentro `DO UPDATE`, `EXCLUDED` è la riga proposta e il nome della tabella è quella esistente: si possono combinare, per esempio per sommare.
cerca: excluded contatore somma incrementare upsert valore esistente nuovo
livello: medio
vedi: pg.upsert-do-update

È il modo giusto per i contatori: la somma avviene nel database, senza leggere prima il valore.

```sql prepara
CREATE TABLE visite (giorno DATE PRIMARY KEY, quante INTEGER NOT NULL);
INSERT INTO visite VALUES ('2027-05-12', 10);
```

```sql
INSERT INTO visite VALUES ('2027-05-12', 5)
ON CONFLICT (giorno) DO UPDATE SET quante = visite.quante + EXCLUDED.quante
RETURNING giorno, quante;
```

```uscita
giorno     | quante
2027-05-12 | 15
```

## Aggiornare solo se una condizione è vera {#upsert-where}
sintassi: ON CONFLICT (c) DO UPDATE SET … WHERE condizione
cosa: Il `WHERE` dopo `DO UPDATE` decide se aggiornare: se è falso la riga esistente resta com’è.
cerca: upsert condizione where massimo aggiorna solo se più recente maggiore
livello: avanzato

Utile per conservare il valore più alto o l’ultima versione.

```sql prepara
CREATE TABLE sensori (id INTEGER PRIMARY KEY, valore INTEGER);
INSERT INTO sensori VALUES (1, 50);
```

```sql
INSERT INTO sensori VALUES (1, 30)
ON CONFLICT (id) DO UPDATE SET valore = EXCLUDED.valore
WHERE EXCLUDED.valore > sensori.valore;
SELECT valore FROM sensori WHERE id = 1;
```

```uscita
valore
50
```

## Ottenere l’id appena inserito {#returning-insert}
sintassi: INSERT … RETURNING colonne
cosa: `RETURNING` restituisce le righe inserite, comprese le colonne calcolate dal database come l’`id`: senza una seconda query.
cerca: returning insert id generato ultimo id lastval last_insert_id inserita
concetto: sql.ultimo-id
livello: base
vedi: sql.insert-returning

Funziona anche con inserimenti di più righe.

```sql
INSERT INTO gruppi (nome) VALUES ('Sport')
RETURNING id, nome;
```

```uscita
id | nome
4  | Sport
```

## Vedere le righe modificate da UPDATE {#returning-update}
sintassi: UPDATE … RETURNING colonne
cosa: Restituisce le righe come sono dopo l’aggiornamento, utile per confermare cosa è cambiato.
cerca: returning update modificate risultato aggiornamento valori nuovi
concetto: sql.restituisci-righe
livello: base
vedi: sql.update-returning

Per vedere anche il valore di prima usa `old` e `new` (da PostgreSQL 18).

```sql
UPDATE contatti SET preferito = true
WHERE id = 2
RETURNING nome, preferito;
```

```uscita
nome  | preferito
Marco | true
```

## Eliminare e sapere cosa è stato eliminato {#returning-delete}
sintassi: DELETE FROM t WHERE … RETURNING colonne
cosa: Elimina le righe e le restituisce: perfetto per spostarle in un archivio o per un resoconto.
cerca: delete returning eliminare restituire righe cancellate archivio log
livello: base
vedi: sql.delete-returning

Messo in un `WITH`, il risultato di `DELETE … RETURNING` si può ordinare o inserire altrove.

```sql
WITH eliminate AS (
  DELETE FROM chiamate WHERE minuti < 5 RETURNING id, minuti
)
SELECT id, minuti FROM eliminate ORDER BY id;
```

```uscita
id | minuti
2  | 4
5  | 3
```

## MERGE: aggiornare, inserire o eliminare {#merge}
ex: rp:postgresql/6#4
sintassi: MERGE INTO t USING origine ON cond WHEN MATCHED … WHEN NOT MATCHED …
cosa: Confronta una tabella con un’origine di dati e, riga per riga, aggiorna quelle che esistono e inserisce quelle che mancano.
cerca: merge upsert sincronizzare aggiornare inserire matched not matched standard sql
livello: medio
da: PostgreSQL 15
vedi: pg.upsert-do-update

`MERGE` non richiede una chiave unica, a differenza di `ON CONFLICT`.

```sql
MERGE INTO gruppi AS g
USING (VALUES (1, 'Parenti'), (99, 'Sport')) AS n (id, nome) ON g.id = n.id
WHEN MATCHED THEN UPDATE SET nome = n.nome
WHEN NOT MATCHED THEN INSERT (id, nome) VALUES (n.id, n.nome);
SELECT id, nome FROM gruppi WHERE id IN (1, 99) ORDER BY id;
```

```uscita
id | nome
1  | Parenti
99 | Sport
```

## MERGE con RETURNING {#merge-returning}
sintassi: MERGE … RETURNING merge_action(), colonne
cosa: Restituisce le righe toccate dal `MERGE`; `merge_action()` dice se ognuna è stata inserita, aggiornata o eliminata.
cerca: merge returning merge_action azione inserita aggiornata eliminata
livello: avanzato
da: PostgreSQL 17
vedi: pg.merge

L’ordine delle righe restituite non è garantito.

```sql
MERGE INTO gruppi AS g
USING (VALUES (1, 'Parenti'), (99, 'Sport')) AS n (id, nome) ON g.id = n.id
WHEN MATCHED THEN UPDATE SET nome = n.nome
WHEN NOT MATCHED THEN INSERT (id, nome) VALUES (n.id, n.nome)
RETURNING merge_action() AS azione, g.id, g.nome;
```

```uscita
azione | id | nome
UPDATE | 1  | Parenti
INSERT | 99 | Sport
```

## Il valore di prima e di dopo con old e new {#returning-old-new}
sintassi: RETURNING old.colonna, new.colonna
cosa: Da PostgreSQL 18 `RETURNING` può mostrare sia la riga prima della modifica (`old`) sia quella dopo (`new`).
cerca: old new returning prima dopo confronto valore precedente audit modifica
livello: avanzato
da: PostgreSQL 18
vedi: pg.returning-update

Con `INSERT` il valore `old` è `NULL`, con `DELETE` lo è `new`.

```sql
UPDATE contatti SET citta = 'Pisa'
WHERE id = 5
RETURNING old.citta AS prima, new.citta AS dopo;
```

```uscita
prima | dopo
NULL  | Pisa
```
