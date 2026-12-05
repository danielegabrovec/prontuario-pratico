---
argomento: backup
titolo: Copie di sicurezza e CSV
intro: Salvare e ripristinare un database con pg_dump e pg_restore, esportare e importare dati con COPY.
---

## Copia di sicurezza in un file SQL {#dump-testo}
concetto: sql.backup
sintassi: pg_dump -d database -f file.sql
cosa: Scrive in un file di testo tutti i comandi SQL che ricreano il database: struttura e dati. Si ripristina con `psql -f`.
cerca: backup pg_dump dump sql file testo copia sicurezza esportare database plain
livello: base
prova: fermo
vedi: pg.psql-esegui-file

Il formato testuale è leggibile e modificabile, ma non permette di ripristinare solo una parte.

```bash
pg_dump -d rubrica -f rubrica.sql
```

## Copia compressa nel formato custom {#dump-custom}
ex: rp:postgresql/8#5
sintassi: pg_dump -Fc -d database -f file.dump
cosa: Il formato `custom` è compresso e permette di ripristinare con `pg_restore` anche solo alcune tabelle: è quello consigliato per le copie normali.
cerca: pg_dump custom formato compresso fc dump binario backup consigliato restore selettivo
livello: base
prova: fermo
vedi: pg.restore

Un file `custom` non si apre con `psql`: serve `pg_restore`.

```bash
pg_dump -Fc -d rubrica -f rubrica.dump
```

## Copia in parallelo nel formato directory {#dump-directory}
sintassi: pg_dump -Fd -j n -d database -f cartella
cosa: Salva ogni tabella in un file dentro una cartella e usa più processi insieme: è il modo più rapido per i database grandi.
cerca: directory parallelo jobs veloce grande database pg_dump fd più processi
livello: medio
prova: fermo

L’opzione `-j` vale solo per questo formato; con `pg_restore -j` anche il ripristino va in parallelo.

```bash
pg_dump -Fd -j 4 -d rubrica -f copia_rubrica
```

## Salvare solo alcune tabelle {#dump-tabella}
sintassi: pg_dump -t tabella -d database -f file.sql
cosa: L’opzione `-t` limita la copia alle tabelle indicate; si può ripetere. Con `-s` si salva solo la struttura, con `-a` solo i dati.
cerca: dump tabella singola solo struttura schema only data pg_dump parziale
livello: base
prova: fermo

Le tabelle collegate da chiavi esterne non vengono incluse da sole.

```bash
pg_dump -t contatti -t gruppi -d rubrica -f parziale.sql
pg_dump -s -d rubrica -f struttura.sql
```

## Ripristinare una copia con pg_restore {#restore}
concetto: sql.ripristina
sintassi: pg_restore -d database [--clean --if-exists] file.dump
cosa: Rilegge una copia in formato custom, directory o tar dentro un database esistente; `--clean` elimina prima gli oggetti già presenti.
cerca: restore ripristinare pg_restore recuperare backup clean if-exists createdb dump
livello: base
prova: fermo
vedi: pg.dump-custom

Il database di destinazione va creato prima, per esempio con `createdb`, oppure con l’opzione `--create`.

```bash
createdb rubrica_nuovo
pg_restore -d rubrica_nuovo --clean --if-exists rubrica.dump
```

## Salvare ruoli e tutti i database con pg_dumpall {#dumpall}
sintassi: pg_dumpall -f file.sql   ·   pg_dumpall --globals-only
cosa: `pg_dump` salva un solo database e non i ruoli; `pg_dumpall` salva tutto il server, oppure con `--globals-only` solo ruoli e tablespace.
cerca: pg_dumpall tutti database ruoli utenti globals only cluster backup server completo
livello: medio
prova: fermo

Usa `pg_dumpall --globals-only` insieme a un `pg_dump` per ogni database.

```bash
pg_dumpall --globals-only -f ruoli.sql
```

## Esportare una tabella in CSV con COPY {#copy-to}
concetto: sql.esporta-csv
sintassi: COPY tabella TO 'file' WITH (FORMAT csv, HEADER)
cosa: Scrive le righe di una tabella (o di una query) in un file CSV, molto più velocemente di un ciclo di `SELECT`.
cerca: copy to csv esportare file tabella intestazione export dati veloce excel
livello: base
prova: fermo
vedi: pg.psql-copy

`COPY` scrive sul server e richiede permessi speciali: dal tuo computer usa `\copy` in `psql`.

```sql
COPY (SELECT nome, cognome, citta FROM contatti ORDER BY id)
TO '/tmp/contatti.csv' WITH (FORMAT csv, HEADER);
```

## Importare un CSV in una tabella con COPY {#copy-from}
concetto: sql.importa-csv
sintassi: COPY tabella (colonne) FROM 'file' WITH (FORMAT csv, HEADER)
cosa: Carica le righe di un file CSV in una tabella; con `HEADER` salta la prima riga. È il modo più veloce per caricare molti dati.
cerca: copy from csv importare caricare file tabella intestazione import dati massivo
livello: medio
prova: fermo
vedi: pg.copy-to

Il file deve avere le stesse colonne, nello stesso ordine, di quelle elencate.

```sql
COPY chiamate (contatto_id, giorno, minuti)
FROM '/tmp/chiamate.csv' WITH (FORMAT csv, HEADER);
```
