---
argomento: psql
titolo: Il terminale psql
intro: Collegarsi, esplorare il database e lanciare comandi dalla riga di comando.
---

## Collegarsi a un database {#psql-connetti}
sintassi: psql -h host -p porta -U utente -d database
cosa: Apre il terminale interattivo di PostgreSQL sul database indicato, chiedendo la password se serve.
cerca: connessione login terminale client host porta utente password psql
concetto: sql.connetti
livello: base
prova: fermo
vedi: pg.psql-uri

Senza opzioni `psql` usa l’utente del sistema e un database con lo stesso nome.

```bash
psql -h localhost -p 5432 -U postgres -d rubrica
```

## Collegarsi con un indirizzo unico {#psql-uri}
sintassi: psql "postgresql://utente@host:porta/database"
cosa: Passa tutti i dati di connessione in un solo indirizzo, lo stesso formato usato da librerie e servizi online.
cerca: uri url stringa connessione connection string database_url libpq
livello: base
prova: fermo

Le virgolette servono se l’indirizzo contiene `&` o `?`.

```bash
psql "postgresql://postgres@localhost:5432/rubrica?sslmode=prefer"
```

## Elencare i database {#psql-elenca-database}
sintassi: \l
cosa: Mostra tutti i database del server con proprietario e codifica; `\l+` aggiunge le dimensioni.
cerca: lista database server show databases elenco list
concetto: sql.elenca-database
livello: base
prova: fermo
vedi: pg.database-crea

I comandi che iniziano con la barra rovesciata sono del programma `psql`, non SQL: non vogliono il punto e virgola.

```text
\l
```

## Cambiare database {#psql-cambia-database}
sintassi: \c database [utente]
cosa: Chiude la connessione corrente e ne apre una nuova sul database indicato, senza uscire da `psql`.
cerca: connect usare database use cambiare passare altro db
concetto: sql.usa-database
livello: base
prova: fermo

Le variabili e le impostazioni di sessione (`SET`) si perdono nel cambio.

```text
\c rubrica
```

## Elencare le tabelle {#psql-elenca-tabelle}
ex: rp:postgresql/8#6
sintassi: \dt [modello]
cosa: Elenca le tabelle dello schema corrente; con `\dt *.*` le mostra di tutti gli schemi.
cerca: tabelle lista show tables elenco schema viste dv dn
concetto: sql.elenca-tabelle
livello: base
prova: fermo

`\dv` elenca le viste, `\di` gli indici, `\ds` le sequenze, `\dn` gli schemi, `\du` i ruoli.

```text
\dt
\dt gr*
```

## Vedere la struttura di una tabella {#psql-descrivi-tabella}
ex: pl:sql/sql-cli-diagnostica#5
sintassi: \d tabella
cosa: Mostra colonne, tipi, valori predefiniti, indici, vincoli e chiavi esterne di una tabella.
cerca: descrivi struttura colonne describe schema vincoli indici desc
concetto: sql.descrivi-tabella
livello: base
prova: fermo

`\d+ tabella` aggiunge dimensione e descrizioni.

```text
\d contatti
```

## Elencare le funzioni {#psql-elenca-funzioni}
sintassi: \df [modello]
cosa: Mostra le funzioni del database con argomenti e tipo restituito; `\sf nome` ne stampa il codice.
cerca: funzioni procedure lista function sorgente codice df sf
livello: medio
prova: fermo
vedi: pg.funzione-sql

Per default `\df` esclude le funzioni di sistema; aggiungi `S` (`\dfS`) per vederle.

```text
\df
\sf nome_completo
```

## Mostrare i risultati in verticale {#psql-espanso}
sintassi: \x [on|off|auto]
cosa: Scrive ogni riga come elenco «colonna | valore» uno sotto l’altro: comodo con molte colonne o testi lunghi.
cerca: espanso verticale risultati larghi colonne formato output expanded
livello: base
prova: fermo

`\x auto` passa al formato verticale solo quando la tabella non entra nella larghezza del terminale.

```text
\x auto
SELECT * FROM contatti WHERE id = 1;
```

## Misurare quanto dura una query {#psql-timing}
sintassi: \timing [on|off]
cosa: Scrive dopo ogni comando il tempo di esecuzione in millisecondi, misurato dal lato del client.
cerca: tempo durata millisecondi velocità cronometro lento misurare timing
livello: base
prova: fermo
vedi: pg.explain-analyze

Il tempo include la rete; per quello del solo server usa `EXPLAIN ANALYZE`.

```text
\timing on
SELECT count(*) FROM chiamate;
```

## Eseguire un file di comandi {#psql-esegui-file}
sintassi: \i file.sql   oppure   psql -d db -f file.sql
cosa: Esegue tutti i comandi di un file SQL: `\i` dentro `psql`, l’opzione `-f` direttamente dal terminale.
cerca: script file sql eseguire importare caricare dump esegui batch
livello: base
prova: fermo
vedi: pg.dump-testo

Con `-v ON_ERROR_STOP=1` lo script si ferma al primo errore invece di proseguire.

```bash
psql -d rubrica -v ON_ERROR_STOP=1 -f schema.sql
```

## Esportare e importare un CSV con \copy {#psql-copy}
sintassi: \copy tabella TO 'file.csv' WITH (FORMAT csv, HEADER)
cosa: Copia una tabella da o verso un file CSV sul computer del client, senza bisogno di essere amministratore del server.
cerca: csv esporta importa copy file tabella intestazione dati excel
livello: base
prova: fermo
vedi: pg.copy-to

A differenza di `COPY` (SQL), `\copy` legge e scrive i file della tua macchina e non del server.

```text
\copy contatti TO 'contatti.csv' WITH (FORMAT csv, HEADER)
\copy contatti FROM 'contatti.csv' WITH (FORMAT csv, HEADER)
```

## Eseguire un solo comando dal terminale {#psql-comando}
sintassi: psql -d database -c "istruzione"
cosa: Esegue una istruzione e torna al terminale: ideale negli script; con `-At` stampa solo i valori, senza decorazioni.
cerca: comando singolo script bash shell -c un comando senza interattivo output pulito
livello: base
prova: fermo

Con `-At` l’output è adatto a essere usato da altri programmi.

```bash
psql -d rubrica -At -c "SELECT count(*) FROM contatti"
```

## Usare le variabili di psql {#psql-variabili}
sintassi: \set nome valore   poi   :'nome'
cosa: Salva un valore in una variabile del programma e lo inserisce nelle query: `:'nome'` lo scrive come testo tra apici.
cerca: variabile set parametro placeholder sostituzione script bind
livello: medio
prova: fermo

Per i numeri si scrive `:nome` senza apici. Dal terminale la variabile si passa con `-v nome=valore`.

```text
\set citta Roma
SELECT nome FROM contatti WHERE citta = :'citta' ORDER BY nome;
```

## Chiedere aiuto e uscire {#psql-aiuto}
sintassi: \?   \h comando   \q
cosa: `\?` elenca i comandi di `psql`, `\h SELECT` mostra la sintassi di un comando SQL, `\q` esce.
cerca: aiuto help uscire exit quit comandi sintassi manuale
livello: base
prova: fermo

Anche `Ctrl+D` chiude `psql`.

```text
\h CREATE INDEX
\q
```
