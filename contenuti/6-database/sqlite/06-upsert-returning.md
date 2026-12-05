---
argomento: upsert-returning
titolo: UPSERT e RETURNING
intro: Inserire o aggiornare in un solo comando, e farsi restituire le righe toccate.
---

## Inserire o aggiornare (UPSERT) {#upsert-aggiorna}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET colonna = excluded.colonna
cosa: Se la riga non esiste la inserisce, se la chiave c’è già aggiorna le colonne indicate; `excluded` è la riga che si voleva inserire.
cerca: upsert on conflict do update excluded inserisci aggiorna merge insert or update
concetto: sql.inserisci-o-aggiorna
livello: base
da: SQLite 3.24
vedi: sqlite.upsert-mantiene, sqlite.contatore-upsert, sql.insert-upsert

La colonna tra parentesi deve avere un vincolo `UNIQUE` o `PRIMARY KEY`, altrimenti il comando dà errore.

```sql
INSERT INTO gruppi (id, nome) VALUES (1, 'Parenti')
ON CONFLICT (id) DO UPDATE SET nome = excluded.nome;
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Parenti
2  | Amici
3  | Lavoro
```

## Ignorare i doppioni {#upsert-ignora}
sintassi: INSERT … ON CONFLICT DO NOTHING
cosa: Le righe che violerebbero un vincolo di unicità vengono saltate in silenzio, le altre vengono inserite.
cerca: do nothing ignora doppioni duplicati insert conflitto UNIQUE constraint failed
livello: base
da: SQLite 3.24
vedi: sqlite.insert-or-ignore, sql.insert-do-nothing

```sql
INSERT INTO gruppi (nome) VALUES ('Famiglia'), ('Vicini')
ON CONFLICT (nome) DO NOTHING;
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
4  | Vicini
```

## INSERT OR IGNORE {#insert-or-ignore}
sintassi: INSERT OR IGNORE INTO tabella …
cosa: La forma breve e più vecchia: salta la riga se viola qualunque vincolo, `UNIQUE` ma anche `NOT NULL` e `CHECK`.
cerca: insert or ignore vincolo saltare riga duplicato changes
livello: medio
vedi: sqlite.upsert-ignora, sqlite.changes-conteggio

Per questo è più sbrigativo e meno preciso di `ON CONFLICT DO NOTHING`: un errore vero può passare inosservato.

```sql
INSERT OR IGNORE INTO gruppi (nome) VALUES ('Famiglia');
SELECT changes() AS righe_inserite;
```

```uscita
righe_inserite
0
```

## INSERT OR REPLACE cancella e reinserisce {#insert-or-replace}
sintassi: INSERT OR REPLACE INTO tabella …  ·  REPLACE INTO tabella …
cosa: Se c’è un conflitto elimina la riga vecchia e ne inserisce una nuova: le colonne non indicate tornano al valore predefinito.
cerca: replace into insert or replace sostituisce riga perde dati cancella
livello: base
vedi: sqlite.upsert-mantiene

Qui Anna perde cognome ed email. Se vuoi cambiare solo alcune colonne usa `ON CONFLICT DO UPDATE`.

```sql
INSERT OR REPLACE INTO contatti (id, nome) VALUES (1, 'Anna');
SELECT id, nome, cognome, email FROM contatti WHERE id = 1;
```

```uscita
id | nome | cognome | email
1  | Anna | NULL    | NULL
```

## UPSERT cambia solo le colonne scelte {#upsert-mantiene}
cosa: Con lo stesso conflitto di `INSERT OR REPLACE`, `DO UPDATE SET` tocca solo le colonne indicate e lascia intatte le altre.
cerca: upsert mantiene colonne parziale aggiornamento differenza replace
livello: medio
vedi: sqlite.insert-or-replace, sqlite.upsert-aggiorna

```sql
INSERT INTO contatti (id, nome) VALUES (1, 'Anna')
ON CONFLICT (id) DO UPDATE SET nome = excluded.nome;
SELECT id, nome, cognome, email FROM contatti WHERE id = 1;
```

```uscita
id | nome | cognome | email
1  | Anna | Bianchi | anna@example.com
```

## Aggiornare solo se conviene {#upsert-condizione}
sintassi: … DO UPDATE SET colonna = excluded.colonna WHERE condizione
cosa: Un `WHERE` dopo `SET` decide se l’aggiornamento avviene: qui il record cambia solo se il nuovo punteggio è più alto.
cerca: upsert where condizione massimo record aggiorna se maggiore
livello: medio
vedi: sqlite.upsert-aggiorna

```sql
CREATE TABLE record (giocatore TEXT PRIMARY KEY, punti INTEGER);
INSERT INTO record VALUES ('Anna', 50);
INSERT INTO record VALUES ('Anna', 30)
ON CONFLICT (giocatore) DO UPDATE SET punti = excluded.punti
WHERE excluded.punti > record.punti;
SELECT giocatore, punti FROM record;
```

```uscita
giocatore | punti
Anna      | 50
```

## UPSERT da una SELECT {#upsert-da-select}
sintassi: INSERT INTO tabella SELECT … WHERE true ON CONFLICT …
cosa: Dopo una `SELECT` serve sempre un `WHERE`, anche banale come `WHERE true`, altrimenti `ON CONFLICT` viene letto come parte della query.
cerca: upsert select copia tabella ambiguità parsing on conflict where true
livello: avanzato
vedi: sqlite.upsert-aggiorna

```sql
CREATE TABLE copia (id INTEGER PRIMARY KEY, nome TEXT);
INSERT INTO copia VALUES (1, 'vecchio');
INSERT INTO copia SELECT id, nome FROM gruppi WHERE true
ON CONFLICT (id) DO UPDATE SET nome = excluded.nome;
SELECT id, nome FROM copia ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
```

## Farsi restituire le righe inserite {#returning-insert}
sintassi: INSERT … RETURNING colonna, …
cosa: Dopo l’inserimento restituisce le colonne richieste di ogni riga nuova, compresi gli id generati: non serve una seconda query.
cerca: returning id generato insert ritorna riga nuova autoincrement lastrowid
concetto: sql.restituisci-righe
livello: base
da: SQLite 3.35
vedi: sqlite.ultimo-id, sqlite.returning-update-delete, sql.insert-returning
ex: rp:sqlite/2#1

```sql
INSERT INTO gruppi (nome) VALUES ('Vicini'), ('Colleghi')
RETURNING id, nome;
```

```uscita
id | nome
4  | Vicini
5  | Colleghi
```

## RETURNING con UPDATE e DELETE {#returning-update-delete}
sintassi: UPDATE … RETURNING colonna  ·  DELETE … RETURNING colonna
cosa: Con `UPDATE` restituisce le righe dopo la modifica, con `DELETE` quelle appena eliminate.
cerca: returning update delete righe modificate eliminate ritorna valori
livello: base
da: SQLite 3.35
vedi: sqlite.returning-insert, sql.update-returning, sql.delete-returning

In una `UPDATE` i valori sono quelli nuovi. L’ordine delle righe restituite non è garantito.

```sql
UPDATE contatti SET preferito = 1
WHERE citta = 'Roma'
RETURNING id, nome, preferito;
```

```uscita
id | nome   | preferito
1  | Anna   | 1
8  | Davide | 1
```

## Contare le righe toccate {#changes-conteggio}
sintassi: changes() · total_changes()
cosa: `changes()` dice quante righe ha modificato l’ultimo `INSERT`, `UPDATE` o `DELETE`; `total_changes()` conta quelle dall’apertura della connessione.
cerca: changes total_changes righe modificate affected rows rowcount
livello: medio
vedi: sqlite.insert-or-ignore

```sql
UPDATE contatti SET preferito = 1 WHERE citta = 'Roma';
SELECT changes() AS modificate;
```

```uscita
modificate
2
```
