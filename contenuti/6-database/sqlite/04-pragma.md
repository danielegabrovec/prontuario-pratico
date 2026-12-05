---
argomento: pragma
titolo: PRAGMA, le impostazioni
intro: I PRAGMA leggono e cambiano le impostazioni di SQLite e mostrano la struttura del database.
---

## Attivare le chiavi esterne {#pragma-foreign-keys}
sintassi: PRAGMA foreign_keys = ON
cosa: Accende il controllo delle chiavi esterne per la connessione in uso; nel programma `sqlite3` è spento finché non lo chiedi.
cerca: foreign key vincoli integrità riferimenti on off connessione
livello: base
vedi: sqlite.pragma-violazione-fk, sqlite.ricrea-tabella, sql.vincolo-foreign-key
ex: rp:sqlite/6#1

L’impostazione vale per la singola connessione, quindi va ripetuta a ogni apertura, e non ha effetto dentro una transazione.

```sql
PRAGMA foreign_keys = ON;
PRAGMA foreign_keys;
```

```uscita
foreign_keys
1
```

## Violare una chiave esterna {#pragma-violazione-fk}
cosa: Con le chiavi esterne accese, inserire una chiamata per un contatto che non esiste fa fallire il comando.
cerca: foreign key constraint failed errore riferimento inesistente vincolo
livello: base
atteso: errore
vedi: sqlite.pragma-foreign-keys

Con le chiavi esterne spente lo stesso comando riesce e lascia nel database una riga orfana.

```sql
PRAGMA foreign_keys = ON;
INSERT INTO chiamate (contatto_id, giorno, minuti)
VALUES (99, '2027-07-03', 5);
```

```uscita
FOREIGN KEY constraint failed
```

## Vedere le colonne di una tabella {#pragma-table-info}
sintassi: PRAGMA table_info(tabella)
cosa: Per ogni colonna dice posizione, nome, tipo dichiarato, se è obbligatoria, il valore predefinito e se fa parte della chiave primaria.
cerca: colonne struttura describe campi tipo notnull default pk
concetto: sql.descrivi-tabella
livello: base
vedi: sqlite.pragma-funzione, sqlite.cli-schema, sql.colonne-di-tabella
ex: rp:sqlite/6#3

```sql
PRAGMA table_info(gruppi);
```

```uscita
cid | name | type    | notnull | dflt_value | pk
0   | id   | INTEGER | 0       | NULL       | 1
1   | nome | TEXT    | 1       | NULL       | 0
```

## Usare un PRAGMA come una tabella {#pragma-funzione}
sintassi: SELECT … FROM pragma_table_info('tabella')
cosa: Molti PRAGMA hanno una versione-funzione, `pragma_nome(argomento)`, che si usa in `FROM` e si filtra con `WHERE`.
cerca: pragma_table_info funzione tabella virtuale filtrare select pragma_
livello: base
vedi: sqlite.pragma-table-info

Il nome di colonna `notnull` è una parola riservata: scrivilo tra virgolette doppie.

```sql
SELECT name, type FROM pragma_table_info('contatti')
WHERE type = 'TEXT'
ORDER BY cid;
```

```uscita
name     | type
nome     | TEXT
cognome  | TEXT
telefono | TEXT
email    | TEXT
citta    | TEXT
nato     | TEXT
```

## Elencare gli indici di una tabella {#pragma-index-list}
sintassi: PRAGMA index_list(tabella)
cosa: Mostra gli indici, anche quelli creati da `UNIQUE` e `PRIMARY KEY`; `index_info(indice)` dice quali colonne contengono.
cerca: indici index list unique autoindex elenco colonne indicizzate
livello: medio
vedi: sqlite.indice-crea, sql.indice-crea

La colonna `origin` vale `c` per un indice creato da te, `u` per `UNIQUE`, `pk` per la chiave primaria.

```sql
PRAGMA index_list(gruppi);
```

```uscita
seq | name                      | unique | origin | partial
0   | sqlite_autoindex_gruppi_1 | 1      | u      | 0
```

## Leggere la modalità del journal {#pragma-journal-mode}
sintassi: PRAGMA journal_mode
cosa: Dice come SQLite protegge le scritture: `delete` (predefinita), `wal`, `truncate`, `persist`, `memory` o `off`.
cerca: journal rollback wal modalità scrittura protezione transazioni
livello: medio
vedi: sqlite.wal-attiva

In un database in memoria risponde `memory`; su un file di norma risponde `delete`.

```sql
PRAGMA journal_mode;
```

```uscita
journal_mode
memory
```

## Numerare le versioni dello schema {#pragma-user-version}
sintassi: PRAGMA user_version = numero
cosa: Un intero che SQLite conserva nel file e non usa: serve a te per sapere quali migrazioni sono già state applicate.
cerca: migrazioni versione schema upgrade user_version numero versione db
livello: base
vedi: sqlite.ricrea-tabella
ex: rp:sqlite/6#5

All’avvio il programma legge il numero e applica solo le migrazioni successive.

```sql
PRAGMA user_version = 3;
PRAGMA user_version;
```

```uscita
user_version
3
```

## Controllare che il file non sia rovinato {#pragma-integrity-check}
sintassi: PRAGMA integrity_check
cosa: Esamina tutto il file e risponde `ok` oppure elenca i problemi trovati; `quick_check` è più veloce ma meno completo.
cerca: corruzione file danneggiato verifica controllo integrità quick_check
livello: medio
vedi: sqlite.backup-database

```sql
PRAGMA integrity_check;
```

```uscita
integrity_check
ok
```

## Aspettare invece di fallire {#pragma-busy-timeout}
sintassi: PRAGMA busy_timeout = millisecondi
cosa: Se il database è bloccato da un’altra connessione, riprova per il tempo indicato prima di dare l’errore `database is locked`.
cerca: locked busy timeout attesa blocco sqlite_busy concorrenza millisecondi
livello: base
vedi: sqlite.wal-busy-timeout, sqlite.transazione-immediate

Il valore predefinito è 0: nessuna attesa. Vale per la connessione, non per il file.

```sql
PRAGMA busy_timeout = 5000;
```

```uscita
timeout
5000
```

## Far lavorare l’ottimizzatore {#pragma-optimize}
sintassi: PRAGMA optimize
cosa: Aggiorna le statistiche solo per le tabelle che ne hanno bisogno; si chiama prima di chiudere una connessione di lunga durata.
cerca: optimize analyze statistiche piano query manutenzione chiusura
livello: avanzato
uscita: varia
vedi: sqlite.analyze-statistiche

Con `0x03` non esegue niente: elenca i comandi `ANALYZE` che lancerebbe.

```sql
CREATE INDEX idx_citta ON contatti (citta);
PRAGMA optimize(0x03);
```

## Controllare le funzioni disponibili {#pragma-compile-options}
sintassi: sqlite_compileoption_used('opzione')
cosa: Dice se la build di SQLite include una funzione opzionale, come FTS5 o le funzioni matematiche.
cerca: fts5 build compilazione opzioni disponibile estensione compile_options
livello: avanzato
vedi: sqlite.fts5-crea

Dà 1 o 0 secondo la build in uso: quella di Node li include, altre installazioni possono non averli.

```sql
SELECT sqlite_compileoption_used('ENABLE_FTS5') AS fts5,
  sqlite_compileoption_used('ENABLE_MATH_FUNCTIONS') AS matematica;
```

```uscita
fts5 | matematica
1    | 1
```

## Sapere la versione di SQLite {#versione-sqlite}
sintassi: sqlite_version()
cosa: Restituisce il numero di versione della libreria in uso: serve per sapere se puoi usare `RETURNING`, `STRICT` o le funzioni JSON.
cerca: versione release libreria compatibilità sqlite_version aggiornamento
livello: base
uscita: varia
vedi: sqlite.pragma-compile-options

```sql
SELECT sqlite_version() AS versione;
```
