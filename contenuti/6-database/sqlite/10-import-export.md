---
argomento: import-export
titolo: Importare, esportare, copiare
intro: Portare dati dentro e fuori da un file SQLite, e collegare più file nella stessa query.
---

## Importare in una tabella che esiste già {#import-saltare-intestazione}
sintassi: .import --csv --skip 1 file.csv tabella
cosa: Se crei prima la tabella con i tipi giusti, `.import` ci carica le righe; `--skip 1` salta la riga di intestazione del CSV.
cerca: import csv skip intestazione header tabella esistente tipi caricare
livello: base
prova: fermo
vedi: sqlite.cli-import, sqlite.importa-csv

Senza `--skip 1` la riga con i nomi delle colonne finisce nella tabella come se fosse un dato.

```text
CREATE TABLE nuovi (nome TEXT, citta TEXT);
.import --csv --skip 1 nuovi.csv nuovi
SELECT COUNT(*) FROM nuovi;
```

## Importare l’output di un comando {#import-da-comando}
sintassi: .import --csv "|comando" tabella
cosa: Se il nome del file inizia con una barra verticale, `.import` esegue il comando e legge ciò che stampa: per esempio un file compresso.
cerca: import pipe comando gunzip decomprimere stdin flusso csv compresso
livello: avanzato
prova: fermo
vedi: sqlite.import-saltare-intestazione

Le virgolette servono alla shell perché il comando contiene spazi.

```text
.import --csv --skip 1 "|gunzip -c contatti.csv.gz" nuovi
```

## Esportare in CSV {#esporta-csv-cli}
sintassi: sqlite3 -header -csv file.db "istruzione" > file.csv
cosa: Le opzioni `-header` e `-csv` stampano un CSV con la riga dei nomi; la redirezione della shell lo salva in un file.
cerca: esportare csv excel salvare file header virgola tabella dati
concetto: sql.esporta-csv
livello: base
prova: sintassi
vedi: sqlite.cli-output, sqlite.cli-modi

Per il separatore punto e virgola, tipico di Excel in italiano, aggiungi `-separator ';'`.

```bash
sqlite3 -header -csv rubrica.db "SELECT nome, citta FROM contatti WHERE id <= 3 ORDER BY id" > contatti.csv
```

```uscita
nome,citta
Anna,Roma
Marco,Milano
Giulia,Torino
```

## Esportare in JSON dal terminale {#esporta-json-cli}
sintassi: sqlite3 -json file.db "istruzione"
cosa: L’opzione `-json` (o `.mode json`) stampa le righe come un array di oggetti, uno per riga.
cerca: json esportare terminale modalità array oggetti api output
livello: base
prova: sintassi
vedi: sqlite.esporta-json, sqlite.cli-modi

Per ottenere un unico testo JSON dentro una query usa invece `json_group_array`.

```bash
sqlite3 -json rubrica.db "SELECT id, nome FROM gruppi ORDER BY id"
```

```uscita
[{"id":1,"nome":"Famiglia"},
{"id":2,"nome":"Amici"},
{"id":3,"nome":"Lavoro"}]
```

## Copia di sicurezza dal terminale {#cli-backup}
sintassi: .backup file.db  ·  .restore file.db
cosa: `.backup` copia il database in un file nuovo con l’interfaccia di backup di SQLite, in modo sicuro anche se un altro programma lo sta usando.
cerca: backup restore copia sicurezza ripristino salvataggio file database
concetto: sql.backup
livello: medio
prova: sintassi
vedi: sqlite.backup-database, sqlite.cli-dump

`.restore` fa il contrario: sostituisce il database aperto con il contenuto del file.

```bash
sqlite3 rubrica.db ".backup copia.db"
```

## Usare più file nella stessa query {#attach-database}
sintassi: ATTACH DATABASE 'file.db' AS nome
cosa: Aggiunge un secondo database alla connessione: le sue tabelle si usano con il prefisso `nome.tabella`, anche in un `JOIN`.
cerca: attach detach più database unire file archivio copiare tabella schema prefisso
livello: base
vedi: sqlite.vacuum-compatta

Qui `:memory:` evita di creare un file; con un nome di file vero i dati restano. `DETACH DATABASE nome` lo scollega.

```sql
ATTACH DATABASE ':memory:' AS archivio;
CREATE TABLE archivio.vecchi (id INTEGER PRIMARY KEY, nome TEXT);
INSERT INTO archivio.vecchi SELECT id, nome FROM contatti WHERE id <= 2;
SELECT v.nome, c.cognome
FROM archivio.vecchi AS v
JOIN contatti AS c ON c.id = v.id
ORDER BY v.id;
```

```uscita
nome  | cognome
Anna  | Bianchi
Marco | Conti
```

## Leggere un file JSON in una query {#leggi-file-json}
sintassi: readfile('file.json')
cosa: Nel programma `sqlite3` la funzione `readfile()` legge un file intero: con `CAST … AS TEXT` e `json_each` lo trasformi in righe.
cerca: readfile leggere file json importare dati json_each caricare contenuto
livello: avanzato
prova: fermo
vedi: sqlite.json-each

`readfile()` è del programma `sqlite3`, non della libreria: dentro un’app non esiste.

```text
SELECT value FROM json_each(CAST(readfile('dati.json') AS TEXT), '$.tag');
```

## Ridurre il file dopo le cancellazioni {#vacuum-compatta}
sintassi: VACUUM
cosa: Riscrive il database senza gli spazi liberi lasciati da `DELETE` e `DROP`: il file torna a dimensioni più piccole.
cerca: vacuum compattare dimensione file spazio libero ridurre deframmentare
livello: medio
vedi: sqlite.backup-database

Su un database grande è lento e richiede spazio libero pari al file.

```sql
VACUUM;
```

```uscita
Fatto
```
