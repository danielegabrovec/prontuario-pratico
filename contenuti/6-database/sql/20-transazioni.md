---
argomento: transazioni
titolo: Transazioni
intro: Raggruppare più modifiche in un blocco che riesce tutto o niente: BEGIN, COMMIT, ROLLBACK e SAVEPOINT.
---

## Confermare una transazione {#transazione-commit}
sintassi: BEGIN; … COMMIT;
cosa: `BEGIN` apre la transazione, `COMMIT` rende definitive tutte le modifiche fatte dopo.
cerca: begin commit transazione confermare salvare modifiche atomica start transaction
concetto: sql.transazione
livello: base
vedi: sql.transazione-rollback, sql.transazione-trasferimento

`START TRANSACTION` è equivalente a `BEGIN` in PostgreSQL ma non in SQLite: `BEGIN` funziona dappertutto.

```sql
BEGIN;
UPDATE chiamate SET minuti = minuti + 5 WHERE id = 1;
COMMIT;

SELECT minuti FROM chiamate WHERE id = 1;
```

```uscita
minuti
17
```

## Annullare una transazione {#transazione-rollback}
sintassi: BEGIN; … ROLLBACK;
cosa: `ROLLBACK` butta via tutte le modifiche dall’ultimo `BEGIN`: il database torna com’era.
cerca: rollback annullare transazione disfare modifiche tornare indietro undo
concetto: sql.rollback
livello: base
vedi: sql.transazione-commit

Utile per provare una modifica pericolosa: qui il `DELETE` cancella tutte le chiamate, poi viene annullato.

```sql
BEGIN;
DELETE FROM chiamate;
ROLLBACK;

SELECT COUNT(*) AS ancora_qui FROM chiamate;
```

```uscita
ancora_qui
7
```

## Trasferire minuti tra due contatti {#transazione-trasferimento}
sintassi: BEGIN; UPDATE … togli; UPDATE … aggiungi; COMMIT;
cosa: Il caso classico: due modifiche che hanno senso solo insieme. O vanno a buon fine tutte e due o nessuna.
cerca: trasferimento atomicità bonifico spostare saldo due aggiornamenti tutto o niente
livello: base
vedi: sql.transazione-vincolo-fallisce

Senza transazione, un errore tra i due `UPDATE` farebbe sparire minuti dal primo contatto senza darli al secondo.

```sql prepara
CREATE TABLE credito (
  contatto_id INTEGER PRIMARY KEY,
  minuti INTEGER NOT NULL CHECK (minuti >= 0)
);
INSERT INTO credito VALUES (1, 100), (2, 20);
```

```sql
BEGIN;
UPDATE credito SET minuti = minuti - 30 WHERE contatto_id = 1;
UPDATE credito SET minuti = minuti + 30 WHERE contatto_id = 2;
COMMIT;

SELECT contatto_id, minuti FROM credito ORDER BY contatto_id;
```

```uscita
contatto_id | minuti
1           | 70
2           | 50
```

## Un vincolo fallisce a metà transazione {#transazione-vincolo-fallisce}
sintassi: BEGIN; … comando che viola un CHECK; ROLLBACK;
cosa: Se un comando viola un vincolo (`CHECK`, `UNIQUE`, `NOT NULL`) dà errore: devi fare `ROLLBACK`, e le modifiche precedenti non vengono salvate.
cerca: errore vincolo check violation transazione fallita rollback annullata saldo negativo
livello: medio
atteso: errore
vedi: sql.transazione-trasferimento

Il contatto 2 ha solo 20 minuti: toglierne 50 viola il `CHECK`. In PostgreSQL, dopo l’errore, la transazione resta bloccata finché non fai `ROLLBACK`.

```sql prepara
CREATE TABLE credito (
  contatto_id INTEGER PRIMARY KEY,
  minuti INTEGER NOT NULL CHECK (minuti >= 0)
);
INSERT INTO credito VALUES (1, 100), (2, 20);
```

```sql
BEGIN;
UPDATE credito SET minuti = minuti + 50 WHERE contatto_id = 1;
UPDATE credito SET minuti = minuti - 50 WHERE contatto_id = 2;
COMMIT;
```

## Inserire righe collegate in un colpo solo {#transazione-insert-collegati}
sintassi: BEGIN; INSERT … tabella padre; INSERT … tabella figlia; COMMIT;
cosa: Un contatto e la sua prima chiamata si salvano insieme: se una delle due scritture fallisce, non resta niente.
cerca: insert più tabelle atomico righe collegate padre figlio inserimento coerente
livello: medio
vedi: sql.transazione-commit

```sql
BEGIN;
INSERT INTO contatti (id, nome) VALUES (9, 'Irene');
INSERT INTO chiamate (contatto_id, giorno, minuti)
VALUES (9, '2027-08-05', 6);
COMMIT;

SELECT c.nome, h.minuti
FROM contatti c
JOIN chiamate h ON h.contatto_id = c.id
WHERE c.id = 9;
```

```uscita
nome  | minuti
Irene | 6
```

## Spostare righe da una tabella all’altra {#transazione-sposta-righe}
sintassi: BEGIN; INSERT INTO b SELECT … FROM a; DELETE FROM a …; COMMIT;
cosa: Per archiviare dati copia le righe e cancellale dall’originale nella stessa transazione: non se ne perdono né se ne duplicano.
cerca: archiviare spostare righe copiare cancellare insert select delete archivio
livello: medio
vedi: sql.transazione-commit

Qui le chiamate fatte prima di giugno passano nell’archivio.

```sql prepara
CREATE TABLE archivio (
  id INTEGER PRIMARY KEY,
  contatto_id INTEGER NOT NULL,
  giorno TEXT NOT NULL,
  minuti INTEGER NOT NULL
);
```

```sql
BEGIN;
INSERT INTO archivio
  SELECT id, contatto_id, CAST(giorno AS TEXT), minuti
  FROM chiamate WHERE giorno < '2027-06-01';
DELETE FROM chiamate WHERE giorno < '2027-06-01';
COMMIT;

SELECT (SELECT COUNT(*) FROM chiamate) AS rimaste,
  (SELECT COUNT(*) FROM archivio) AS archiviate;
```

```uscita
rimaste | archiviate
5       | 2
```

## Vedere le proprie modifiche prima del COMMIT {#transazione-vedi-modifiche}
sintassi: BEGIN; UPDATE …; SELECT … (senza COMMIT)
cosa: Dentro la transazione vedi i tuoi cambiamenti subito; gli altri li vedono solo dopo il `COMMIT`.
cerca: isolamento modifiche non confermate transazione aperta lettura sporca visibilità commit
livello: avanzato
vedi: sql.transazione-rollback

Qui manca il `COMMIT`: chiudendo la connessione la modifica viene scartata.

```sql
BEGIN;
UPDATE chiamate SET minuti = 99 WHERE id = 1;
SELECT minuti FROM chiamate WHERE id = 1;
```

```uscita
minuti
99
```

## Annullare solo una parte con SAVEPOINT {#transazione-savepoint}
sintassi: SAVEPOINT nome; … ROLLBACK TO SAVEPOINT nome; RELEASE SAVEPOINT nome;
cosa: Un `SAVEPOINT` segna un punto nella transazione: `ROLLBACK TO` annulla solo ciò che viene dopo, il resto si può confermare.
cerca: savepoint rollback to release punto di salvataggio annullare parte transazione
livello: medio
vedi: sql.transazione-savepoint-annidati

Il primo `UPDATE` resta, il `DELETE` viene annullato.

```sql
BEGIN;
UPDATE chiamate SET minuti = 0 WHERE id = 1;
SAVEPOINT passo;
DELETE FROM chiamate WHERE id > 1;
ROLLBACK TO SAVEPOINT passo;
RELEASE SAVEPOINT passo;
COMMIT;

SELECT COUNT(*) AS righe, SUM(minuti) AS totale FROM chiamate;
```

```uscita
righe | totale
7     | 66
```

## Usare più SAVEPOINT {#transazione-savepoint-annidati}
sintassi: SAVEPOINT uno; … SAVEPOINT due; … ROLLBACK TO SAVEPOINT uno;
cosa: Con più `SAVEPOINT` puoi tornare a uno qualsiasi: tutti quelli creati dopo vengono annullati con lui.
cerca: savepoint annidati più punti rollback to livelli transazione nested
livello: avanzato
vedi: sql.transazione-savepoint

Il minuto della chiamata 1 sale a 13, 14 e 15; il ritorno a `uno` lo riporta a 13.

```sql
BEGIN;
UPDATE chiamate SET minuti = minuti + 1 WHERE id = 1;
SAVEPOINT uno;
UPDATE chiamate SET minuti = minuti + 1 WHERE id = 1;
SAVEPOINT due;
UPDATE chiamate SET minuti = minuti + 1 WHERE id = 1;
ROLLBACK TO SAVEPOINT uno;
COMMIT;

SELECT minuti FROM chiamate WHERE id = 1;
```

```uscita
minuti
13
```

## Annullare anche una modifica allo schema {#transazione-rollback-ddl}
sintassi: BEGIN; CREATE TABLE …; ROLLBACK;
cosa: In SQLite e PostgreSQL anche `CREATE TABLE` e `ALTER TABLE` stanno nella transazione: un `ROLLBACK` le annulla. Non in MySQL e MariaDB, che le confermano da sole.
cerca: ddl transazionale create table rollback schema migrazione annullare struttura
livello: avanzato
vedi: sql.transazione-rollback

Dopo il `ROLLBACK` il nome `prova` è di nuovo libero: la seconda `CREATE TABLE` riesce.

```sql
BEGIN;
CREATE TABLE prova (x INTEGER);
ROLLBACK;

CREATE TABLE prova (y TEXT);
INSERT INTO prova VALUES ('ok');
SELECT * FROM prova;
```

```uscita
y
ok
```
