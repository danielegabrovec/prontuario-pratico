---
argomento: wal-concorrenza
titolo: WAL e concorrenza
intro: SQLite accetta molti lettori ma un solo scrittore alla volta: queste voci spiegano come evitare l’errore «database is locked».
---

## Attivare la modalità WAL {#wal-attiva}
sintassi: PRAGMA journal_mode = WAL
cosa: Con il registro `WAL` chi legge non blocca chi scrive e viceversa; resta un solo scrittore alla volta. È l’impostazione consigliata per le app con più accessi.
cerca: wal write ahead log journal_mode concorrenza lettori scrittore blocco
livello: medio
prova: fermo
vedi: sqlite.pragma-journal-mode, sqlite.wal-checkpoint

La modalità resta scritta nel file: si imposta una volta sola, non a ogni apertura. Accanto al file compaiono `-wal` e `-shm`.

```sql
PRAGMA journal_mode = WAL;
```

```uscita
journal_mode
wal
```

## Svuotare il file WAL {#wal-checkpoint}
sintassi: PRAGMA wal_checkpoint(TRUNCATE)
cosa: Riporta nel file principale le modifiche scritte nel `-wal` e lo azzera; SQLite lo fa già da solo ogni 1000 pagine.
cerca: checkpoint wal truncate file wal grande svuotare autocheckpoint
livello: avanzato
prova: fermo
vedi: sqlite.wal-attiva

Il checkpoint non può chiudere il file `-wal` finché c’è un lettore che lo sta usando.

```sql
PRAGMA wal_checkpoint(TRUNCATE);
```

```uscita
busy | log | checkpointed
0    | 0   | 0
```

## Aspettare il turno invece di fallire {#wal-busy-timeout}
sintassi: .timeout millisecondi
cosa: Se un’altra connessione sta scrivendo, SQLite riprova per il tempo indicato prima di restituire `SQLITE_BUSY`; nel terminale lo imposta `.timeout`.
cerca: timeout database is locked sqlite_busy attesa riprovare scrittore occupato
livello: medio
prova: fermo
vedi: sqlite.pragma-busy-timeout, sqlite.transazione-immediate

Nelle librerie dei linguaggi c’è di solito un parametro `timeout` nell’apertura della connessione.

```text
.timeout 5000
```

## Prendere il lucchetto subito {#transazione-immediate}
sintassi: BEGIN IMMEDIATE
cosa: `BEGIN` normale aspetta la prima scrittura per bloccare e può fallire a metà; `BEGIN IMMEDIATE` prende il lucchetto di scrittura all’inizio.
cerca: begin immediate deferred exclusive transazione lock scrittura blocco commit
concetto: sql.transazione
livello: medio
vedi: sqlite.wal-busy-timeout, sqlite.transazioni-batch, sql.transazione-commit, sql.transazione-savepoint

Se la transazione comincia con una lettura e poi scrive, usa sempre `IMMEDIATE`: evita lo stallo tra due scrittori.

```sql
BEGIN IMMEDIATE;
INSERT INTO gruppi (nome) VALUES ('Vicini');
COMMIT;
SELECT COUNT(*) AS gruppi FROM gruppi;
```

```uscita
gruppi
4
```

## Tanti inserimenti in una transazione {#transazioni-batch}
sintassi: BEGIN; … COMMIT
cosa: Fuori da una transazione ogni `INSERT` è confermato su disco da solo: raggruppare le scritture in una sola transazione le rende anche cento volte più veloci.
cerca: velocità insert massivo bulk transazione prestazioni scrivere molte righe
livello: medio
vedi: sqlite.transazione-immediate

```sql
BEGIN;
INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (1, '2027-07-03', 5);
INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (1, '2027-07-04', 6);
INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (1, '2027-07-05', 7);
COMMIT;
SELECT COUNT(*) AS chiamate FROM chiamate;
```

```uscita
chiamate
10
```

## Meno controlli su disco con WAL {#wal-synchronous}
sintassi: PRAGMA synchronous = NORMAL
cosa: Con `WAL`, il livello `NORMAL` riduce le attese su disco e non rischia il database se si ferma l’app; solo un’interruzione di corrente può far perdere le ultime transazioni.
cerca: synchronous normal full fsync velocità durabilità wal prestazioni
livello: medio
vedi: sqlite.wal-attiva

I livelli sono 0 (`OFF`), 1 (`NORMAL`), 2 (`FULL`, predefinito), 3 (`EXTRA`).

```sql
PRAGMA synchronous = NORMAL;
PRAGMA synchronous;
```

```uscita
synchronous
1
```

## Aprire un database in sola lettura {#sola-lettura}
sintassi: sqlite3 -readonly file.db
cosa: Il file si apre senza permesso di scrittura: ogni `INSERT`, `UPDATE` o `CREATE` dà errore. Nelle librerie si usa l’indirizzo `file:rubrica.db?mode=ro`.
cerca: readonly sola lettura mode ro uri apertura protezione consultazione
livello: base
prova: sintassi
vedi: sqlite.cli-apri

```bash
sqlite3 -readonly rubrica.db "SELECT COUNT(*) FROM contatti"
```
