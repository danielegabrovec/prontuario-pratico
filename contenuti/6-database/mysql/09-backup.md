---
argomento: backup
titolo: Backup e ripristino
intro: Salvare un database in un file SQL con mysqldump o mariadb-dump e rimetterlo a posto.
---

## Salvare un database in un file {#backup-mysqldump}
sintassi: mysqldump -u utente -p database > file.sql
cosa: Scrive in un file di testo i comandi `CREATE TABLE` e `INSERT` che ricreano il database; il simbolo `>` manda l’output nel file.
cerca: backup dump esportare salvare copia database sql file mysqldump esportazione
concetto: sql.backup
livello: base
prova: fermo
vedi: mysql.ripristina-dump, mysql.backup-single-transaction

Il file contiene i dati in chiaro: custodiscilo come i dati stessi. Il nome del database va dopo le opzioni e prima del `>`.

```bash
mysqldump -u daniele -p rubrica > rubrica.sql
```

## Fare il backup con mariadb-dump {#backup-mariadb-dump}
sintassi: mariadb-dump -u utente -p database > file.sql
cosa: È il nome che il programma ha in MariaDB recente; opzioni e risultato sono quelli di `mysqldump`.
cerca: mariadb-dump mariadb nome comando dump equivalente mysqldump alias esportare
livello: base
prova: fermo
vedi: mysql.backup-mysqldump

In MariaDB recente `mysqldump` resta come nome alternativo dello stesso programma. Negli script nuovi usa il nome nuovo.

```bash
mariadb-dump -u root -p rubrica > rubrica.sql
```

## Backup coerente senza fermare il database {#backup-single-transaction}
sintassi: mysqldump --single-transaction -u utente -p database > file.sql
cosa: Legge tutte le tabelle in una sola transazione, quindi il file fotografa un istante preciso mentre l’applicazione continua a scrivere.
cerca: single transaction coerente lock tabelle online innodb senza bloccare produzione consistenza
livello: medio
prova: fermo

Funziona per le tabelle `InnoDB`; per `MyISAM` serve invece `--lock-tables`. È la scelta giusta per un database in uso.

```bash
mysqldump --single-transaction -u daniele -p rubrica > rubrica.sql
```

## Salvare solo alcune tabelle {#backup-tabelle}
sintassi: mysqldump -u utente -p database tabella1 tabella2 > file.sql
cosa: Elenca le tabelle dopo il nome del database: il file contiene solo quelle.
cerca: singola tabella alcune tabelle esportare parziale dump tabella elenco
livello: base
prova: fermo

Se non scrivi nessuna tabella, il dump contiene l’intero database.

```bash
mysqldump -u daniele -p rubrica contatti gruppi > contatti.sql
```

## Salvare solo la struttura {#backup-struttura}
sintassi: mysqldump --no-data -u utente -p database > file.sql
cosa: Con `--no-data` il file contiene i `CREATE TABLE` ma nessuna riga: serve per ricreare un database vuoto o per confrontare gli schemi.
cerca: schema solo struttura senza dati no-data ddl scheletro database vuoto
livello: medio
prova: fermo

Il contrario è `--no-create-info`: solo gli `INSERT`, senza la struttura.

```bash
mysqldump --no-data -u daniele -p rubrica > schema.sql
```

## Salvare tutti i database {#backup-tutti}
sintassi: mysqldump --all-databases --routines --events -u utente -p > file.sql
cosa: Esporta ogni database del server in un unico file, con anche procedure e eventi; il file contiene i `CREATE DATABASE` e gli `USE`.
cerca: tutti i database all-databases intero server backup completo routines events trigger
livello: medio
prova: fermo
vedi: mysql.backup-mysqldump

Per scegliere alcuni database e avere comunque i `CREATE DATABASE` usa `--databases rubrica negozio`. I trigger sono inclusi di serie.

```bash
mysqldump --all-databases --routines --events -u root -p > tutto.sql
```

## Comprimere il backup mentre si crea {#backup-compresso}
sintassi: mysqldump -u utente -p database | gzip > file.sql.gz
cosa: Il pipe `|` manda il dump a `gzip` prima di scriverlo: un file di testo SQL si riduce a una frazione.
cerca: comprimere gzip zip dimensione ridurre pipe archivio sql.gz risparmiare spazio
livello: medio
prova: fermo

Per rileggerlo senza decomprimerlo prima: `gunzip < rubrica.sql.gz | mysql -u utente -p rubrica`.

```bash
mysqldump --single-transaction -u daniele -p rubrica | gzip > rubrica.sql.gz
```

## Ripristinare un backup {#ripristina-dump}
sintassi: mysql -u utente -p database < file.sql
cosa: Il simbolo `<` passa il file al client, che esegue tutti i comandi e ricostruisce tabelle e righe.
cerca: ripristino restore importare caricare dump file sql recuperare database ricreare
concetto: sql.ripristina
livello: base
prova: fermo
vedi: mysql.client-source

Il database di destinazione deve esistere già, a meno che il dump non contenga `CREATE DATABASE` (opzione `--databases`). Se una tabella c’è già, di norma il dump la sostituisce.

```bash
mysql -u daniele -p rubrica < rubrica.sql
```
