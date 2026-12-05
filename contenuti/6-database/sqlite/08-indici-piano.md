---
argomento: indici-piano
titolo: Indici e piano della query
intro: Come capire se una query è lenta e come aiutarla con gli indici; negli esempi, la colonna detail del piano è quella che conta.
---

## Vedere come SQLite esegue una query {#explain-query-plan}
sintassi: EXPLAIN QUERY PLAN istruzione
cosa: Mostra il piano scelto: `SCAN` legge tutta la tabella riga per riga, `SEARCH` usa un indice per arrivare dritto alle righe.
cerca: explain plan piano esecuzione lenta scan search ottimizzare prestazioni
concetto: sql.piano-query
livello: base
uscita: varia
vedi: sqlite.indice-crea, sqlite.cli-timer
ex: rp:sqlite/6#4

I numeri nelle prime colonne cambiano da versione a versione: leggi solo `detail`.

```sql
EXPLAIN QUERY PLAN
SELECT * FROM contatti WHERE cognome = 'Conti';
```

## Creare un indice e vederlo nel piano {#indice-crea}
sintassi: CREATE INDEX nome ON tabella (colonna)
cosa: Un indice tiene i valori di una colonna ordinati: la stessa ricerca passa da `SCAN` a `SEARCH ... USING INDEX`.
cerca: create index indice velocizzare ricerca where colonna prestazioni
concetto: sql.indice
livello: base
uscita: varia
vedi: sqlite.explain-query-plan, sqlite.pragma-index-list, sql.indice-crea

Ogni indice rallenta un po’ le scritture e occupa spazio: crealo solo per le ricerche che fai davvero.

```sql
CREATE INDEX idx_cognome ON contatti (cognome);
EXPLAIN QUERY PLAN
SELECT * FROM contatti WHERE cognome = 'Conti';
```

## Un indice su più colonne {#indice-composto}
sintassi: CREATE INDEX nome ON tabella (colonna1, colonna2)
cosa: Serve alle query che filtrano sulla prima colonna, o su entrambe; qui l’indice trova la città e consegna già i cognomi in ordine.
cerca: indice composto multicolonna ordine colonne prefisso leftmost filtro ordinamento
livello: medio
uscita: varia
vedi: sqlite.indice-coprente

Una query che filtra solo sulla seconda colonna non può usarlo bene.

```sql
CREATE INDEX idx_citta_cognome ON contatti (citta, cognome);
EXPLAIN QUERY PLAN
SELECT nome FROM contatti WHERE citta = 'Roma' ORDER BY cognome;
```

## Un indice che contiene già tutto {#indice-coprente}
sintassi: CREATE INDEX nome ON tabella (colonna1, colonna2)
cosa: Se l’indice contiene tutte le colonne richieste, SQLite non apre nemmeno la tabella: il piano dice `COVERING INDEX`.
cerca: covering index coprente solo indice tabella non letta veloce
livello: avanzato
uscita: varia
vedi: sqlite.indice-composto

```sql
CREATE INDEX idx_cognome_nome ON contatti (cognome, nome);
EXPLAIN QUERY PLAN
SELECT cognome, nome FROM contatti WHERE cognome = 'Conti';
```

## Indicizzare solo alcune righe {#indice-parziale}
sintassi: CREATE INDEX nome ON tabella (colonna) WHERE condizione
cosa: Un indice parziale contiene soltanto le righe che soddisfano la condizione: è più piccolo e si aggiorna meno.
cerca: partial index parziale where condizione piccolo flag filtrato
livello: avanzato
uscita: varia
vedi: sqlite.indice-crea, sql.indice-parziale

Lo usa solo la query che ripete la stessa condizione nel suo `WHERE`.

```sql
CREATE INDEX idx_preferiti ON contatti (nome) WHERE preferito = 1;
EXPLAIN QUERY PLAN
SELECT nome FROM contatti WHERE preferito = 1 ORDER BY nome;
```

## Indicizzare il risultato di un’espressione {#indice-espressione}
sintassi: CREATE INDEX nome ON tabella (funzione(colonna))
cosa: Se nel `WHERE` usi una funzione sulla colonna, l’indice normale non serve; un indice sulla stessa espressione sì.
cerca: indice espressione funzione lower expression index calcolato
livello: avanzato
uscita: varia
vedi: sqlite.indice-nocase, sql.indice-espressione

L’espressione nella query deve essere scritta identica a quella dell’indice.

```sql
CREATE INDEX idx_email_minuscola ON contatti (lower(email));
EXPLAIN QUERY PLAN
SELECT nome FROM contatti WHERE lower(email) = 'anna@example.com';
```

## Un indice per cercare senza maiuscole {#indice-nocase}
sintassi: CREATE INDEX nome ON tabella (colonna COLLATE NOCASE)
cosa: L’indice deve avere lo stesso confronto della query: per `= 'anna' COLLATE NOCASE` serve un indice con `COLLATE NOCASE`.
cerca: collate nocase indice maiuscole minuscole ricerca testo collation indice
livello: medio
uscita: varia
vedi: sqlite.cerca-senza-maiuscole

In alternativa dichiara la colonna con `COLLATE NOCASE` alla creazione: indice e query lo useranno da soli.

```sql
CREATE INDEX idx_nome_nocase ON contatti (nome COLLATE NOCASE);
EXPLAIN QUERY PLAN
SELECT * FROM contatti WHERE nome = 'anna' COLLATE NOCASE;
```

## Capire quando serve un ordinamento {#piano-ordinamento}
sintassi: USE TEMP B-TREE FOR ORDER BY
cosa: Se nel piano compare questa riga, SQLite ordina i risultati a parte: un indice sulla colonna di `ORDER BY` la fa sparire.
cerca: order by temp b-tree ordinamento lento sort indice piano
livello: medio
uscita: varia
vedi: sqlite.indice-composto

```sql
EXPLAIN QUERY PLAN
SELECT * FROM contatti ORDER BY cognome;
```

## Aggiornare le statistiche {#analyze-statistiche}
sintassi: ANALYZE
cosa: Raccoglie nella tabella `sqlite_stat1` quante righe ha ogni tabella e quanto sono selettivi gli indici, così il piano sceglie meglio.
cerca: analyze statistiche sqlite_stat1 selettività ottimizzatore piano righe
livello: avanzato
vedi: sqlite.pragma-optimize

La colonna `stat` ha il numero di righe e, per gli indici, il numero medio di righe per valore.

```sql
CREATE INDEX idx_cognome ON contatti (cognome);
ANALYZE;
SELECT tbl, idx, stat FROM sqlite_stat1 ORDER BY tbl, idx;
```

```uscita
tbl      | idx                       | stat
chiamate | NULL                      | 7
contatti | idx_cognome               | 8 1
gruppi   | sqlite_autoindex_gruppi_1 | 3 1
```
