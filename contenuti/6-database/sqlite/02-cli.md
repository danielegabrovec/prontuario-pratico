---
argomento: cli
titolo: Il programma sqlite3
intro: I comandi del terminale di SQLite: quelli che iniziano con un punto non sono SQL e non vogliono il punto e virgola.
---

## Aprire o creare un database {#cli-apri}
sintassi: sqlite3 file.db
cosa: Apre il file indicato nel terminale di SQLite; se non esiste, viene creato alla prima scrittura.
cerca: sqlite3 shell terminale console aprire connettersi prompt file db memory
concetto: sql.connetti
livello: base
prova: sintassi
vedi: sqlite.cli-esci, sqlite.cli-comando-singolo
ex: pl:sql/sql-cli-diagnostica#1

Con `sqlite3 :memory:` o senza nome di file lavora in un database temporaneo, che sparisce all’uscita: comodo per provare una query.

```bash
sqlite3 rubrica.db
```

## Elencare le tabelle {#cli-tabelle}
sintassi: .tables [modello]
cosa: Mostra le tabelle e le viste del database; il modello con `%` filtra per nome.
cerca: tables elenco list show viste modello like no such table
concetto: sql.elenca-tabelle
livello: base
prova: fermo
vedi: sqlite.pragma-funzione
ex: pl:sql/sql-agg-join-avanzate#9

Il comando SQL equivalente è una `SELECT` su `sqlite_schema`.

```text
.tables
.tables c%
```

```uscita
chiamate     contatti     gruppi
chiamate     contatti
```

## Vedere come è fatta una tabella {#cli-schema}
sintassi: .schema [tabella]
cosa: Stampa i `CREATE` con cui sono state create le tabelle, gli indici e i trigger, o solo quelli della tabella indicata.
cerca: schema struttura create table descrivere describe ddl colonne
concetto: sql.descrivi-tabella
livello: base
prova: fermo
vedi: sqlite.pragma-table-info
ex: pl:sql/sql-cli-diagnostica#2

Il testo è quello originale, comprese le maiuscole e i commenti.

```text
.schema gruppi
```

```uscita
CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
```

## Mostrare i nomi delle colonne {#cli-intestazioni}
sintassi: .headers on
cosa: Aggiunge la riga con i nomi delle colonne sopra ai risultati; `.headers off` la toglie.
cerca: header intestazione nomi colonne mostrare titoli
livello: base
prova: sintassi
vedi: sqlite.cli-modi

La stessa cosa su una riga sola: `sqlite3 -header rubrica.db`.

```bash
sqlite3 -header -column rubrica.db "SELECT nome, citta FROM contatti WHERE id <= 3 ORDER BY id"
```

```uscita
nome    citta
------  ------
Anna    Roma
Marco   Milano
Giulia  Torino
```

## Cambiare il formato dei risultati {#cli-modi}
sintassi: .mode box | column | table | markdown | json | csv | line | insert
cosa: Sceglie come si stampano le righe: tabella con bordi, colonne allineate, JSON, CSV, una colonna per riga o istruzioni `INSERT`.
cerca: mode formato output box json csv markdown line table stampa
livello: base
prova: sintassi
vedi: sqlite.cli-intestazioni, sqlite.esporta-csv-cli

`.mode` da solo dice quello in uso. Dalla riga di comando: `-box`, `-json`, `-csv`, `-markdown`, `-line`.

```bash
sqlite3 -cmd ".mode box" rubrica.db "SELECT nome, citta FROM contatti WHERE id <= 3 ORDER BY id"
```

```uscita
╭────────┬────────╮
│  nome  │ citta  │
╞════════╪════════╡
│ Anna   │ Roma   │
│ Marco  │ Milano │
│ Giulia │ Torino │
╰────────┴────────╯
```

## Importare un file con un altro separatore {#cli-import}
sintassi: .mode tabs · .separator ';' · .import file tabella
cosa: Per i file che non sono CSV puri scegli prima il separatore con `.mode tabs` o `.separator`, poi `.import` divide ogni riga in colonne con quel carattere.
cerca: import tsv tabulazioni punto e virgola delimitatore separatore file di testo
livello: medio
prova: fermo
vedi: sqlite.importa-csv, sqlite.import-saltare-intestazione

Per un CSV con le virgole usa invece `.import --csv`, che gestisce anche le virgolette.

```text
.mode tabs
.import dati.tsv nuovi
```

## Scrivere i risultati su file {#cli-output}
sintassi: .output file | .once file | .output stdout
cosa: `.output` manda su file tutto quello che segue; `.once` vale per un solo comando; `.output stdout` torna allo schermo.
cerca: output file salvare redirect esportare risultato once stdout
livello: base
prova: fermo
vedi: sqlite.esporta-csv-cli

Con `.once` seguito dalla `SELECT` il file contiene solo quel risultato.

```text
.mode csv
.headers on
.once contatti.csv
SELECT nome, citta FROM contatti ORDER BY id;
```

## Eseguire un file di istruzioni {#cli-read}
sintassi: .read script.sql
cosa: Esegue tutte le istruzioni SQL e i comandi con il punto contenuti nel file, come se li avessi scritti a mano.
cerca: script sql eseguire file read batch caricare schema
livello: base
prova: sintassi
vedi: sqlite.cli-dump

Dal terminale del sistema: `sqlite3 rubrica.db < script.sql`.

```bash
sqlite3 rubrica.db ".read crea-tabelle.sql"
```

## Salvare tutto come testo SQL {#cli-dump}
sintassi: .dump [tabella]
cosa: Stampa lo schema e i dati come istruzioni SQL: serve per fare un backup leggibile o per spostare il database.
cerca: dump backup esportare sql ripristino restore testo
livello: medio
prova: sintassi
vedi: sqlite.backup-database, sqlite.cli-read

Per ricostruire: `sqlite3 nuovo.db < copia.sql`.

```bash
sqlite3 rubrica.db ".dump gruppi" > gruppi.sql
```

```uscita
PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
INSERT INTO gruppi VALUES(1,'Famiglia');
INSERT INTO gruppi VALUES(2,'Amici');
INSERT INTO gruppi VALUES(3,'Lavoro');
COMMIT;
```

## Uscire dal programma {#cli-esci}
sintassi: .quit | .exit | Ctrl+D
cosa: Chiude `sqlite3` e torna al terminale; le modifiche già confermate restano nel file.
cerca: uscire chiudere exit quit terminare ctrl
livello: base
prova: fermo
vedi: sqlite.cli-apri

Se resta aperta una transazione non confermata, viene annullata.

```text
.quit
```

## Misurare quanto dura una query {#cli-timer}
sintassi: .timer on
cosa: Dopo ogni comando stampa il tempo reale, utente e di sistema che ha richiesto.
cerca: timer tempo durata lenta prestazioni misurare benchmark
livello: medio
prova: fermo
vedi: sqlite.explain-query-plan

I tempi sono quelli del singolo comando, non della connessione.

```text
.timer on
SELECT COUNT(*) FROM contatti;
```

## Eseguire una query dal terminale {#cli-comando-singolo}
sintassi: sqlite3 [opzioni] file.db "istruzione"
cosa: Esegue un comando SQL e termina: utile negli script di shell e per salvare il risultato con la redirezione.
cerca: script bash one liner riga comando query pipe automazione
livello: base
prova: sintassi
vedi: sqlite.cli-modi

Le opzioni `-header`, `-csv` e `-json` valgono per quella sola esecuzione.

```bash
sqlite3 rubrica.db "SELECT nome FROM contatti WHERE id < 3 ORDER BY id"
```

```uscita
Anna
Marco
```
