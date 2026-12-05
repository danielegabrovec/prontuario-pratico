---
argomento: indici-explain
titolo: Indici, ricerca di testo ed EXPLAIN
intro: Velocizzare le ricerche con gli indici, cercare nei testi con FULLTEXT e capire come il server esegue una query.
---

## Creare un indice e controllarlo {#indice-crea}
sintassi: CREATE INDEX nome ON tabella (colonna)
cosa: Costruisce una struttura ordinata sulla colonna: le ricerche con `WHERE` e `JOIN` su di essa diventano molto più veloci.
cerca: indice velocizzare ricerca performance create index btree lento query colonna
concetto: sql.indice
livello: base
vedi: sql.indice-crea, mysql.indice-mostra

Ogni indice rallenta un po’ le scritture e occupa spazio: crealo per le colonne che usi davvero nei filtri. Una `PRIMARY KEY` e una chiave esterna ne hanno già uno.

```sql
CREATE INDEX idx_citta ON contatti (citta);
SELECT index_name, column_name
FROM information_schema.statistics
WHERE table_schema = DATABASE() AND table_name = 'contatti'
ORDER BY index_name;
```

```uscita
index_name | column_name
gruppo_id  | gruppo_id
idx_citta  | citta
PRIMARY    | id
```

## Indice unico {#indice-unico}
sintassi: CREATE UNIQUE INDEX nome ON tabella (colonna)
cosa: Come un indice normale, ma impedisce due righe con lo stesso valore; i `NULL` però possono ripetersi.
cerca: unico unique duplicati vincolo email doppioni indice ER_DUP_ENTRY Duplicate entry 1062
livello: base
atteso: errore
vedi: sql.vincolo-unique

L’esempio fallisce di proposito: l’email `anna@example.com` esiste già.

```sql
CREATE UNIQUE INDEX idx_email ON contatti (email);
INSERT INTO contatti (nome, email) VALUES ('Doppio', 'anna@example.com');
```

## Indice su più colonne {#indice-composto}
sintassi: CREATE INDEX nome ON tabella (colonna1, colonna2)
cosa: Un solo indice su due o più colonne; serve alle ricerche che filtrano dalla prima colonna in poi.
cerca: indice composto multicolonna prefisso sinistro ordine colonne combinato
livello: medio
vedi: mysql.indice-crea

L’ordine conta: `(citta, cognome)` aiuta `WHERE citta = …` e `WHERE citta = … AND cognome = …`, ma non una ricerca solo per `cognome`.

```sql
CREATE INDEX idx_citta_cognome ON contatti (citta, cognome);
SELECT index_name, seq_in_index AS posizione, column_name
FROM information_schema.statistics
WHERE table_schema = DATABASE() AND index_name = 'idx_citta_cognome'
ORDER BY seq_in_index;
```

```uscita
index_name        | posizione | column_name
idx_citta_cognome | 1         | citta
idx_citta_cognome | 2         | cognome
```

## Vedere gli indici di una tabella {#indice-mostra}
sintassi: SHOW INDEX FROM tabella
cosa: Elenca gli indici con le colonne, se sono unici, il tipo e la cardinalità, cioè quanti valori diversi contengono.
cerca: elenco indici mostrare show index cardinalità chiavi key_name tabella ispezionare
livello: base
uscita: varia

La `Cardinality` è una stima che cambia con i dati. `SHOW KEYS` e `SHOW INDEXES` sono sinonimi.

```sql
SHOW INDEX FROM contatti;
```

## Eliminare un indice {#indice-elimina}
sintassi: DROP INDEX nome ON tabella
cosa: Toglie l’indice senza toccare i dati; in MySQL e MariaDB va indicata anche la tabella.
cerca: cancellare rimuovere indice drop index alter table drop key
livello: base

Equivale a `ALTER TABLE tabella DROP INDEX nome`. Un indice che serve a una chiave esterna non si elimina finché la chiave c’è.

```sql
CREATE INDEX idx_citta ON contatti (citta);
DROP INDEX idx_citta ON contatti;
SELECT COUNT(*) AS indici
FROM information_schema.statistics
WHERE table_schema = DATABASE() AND index_name = 'idx_citta';
```

```uscita
indici
0
```

## Creare un indice FULLTEXT {#fulltext-crea}
sintassi: CREATE FULLTEXT INDEX nome ON tabella (colonna)
cosa: Prepara una colonna di testo alla ricerca per parole, molto più rapida e utile di `LIKE '%…%'`.
cerca: fulltext ricerca testo indice parole motore di ricerca innodb colonna
livello: medio
vedi: mysql.match-against

Funziona sulle colonne `CHAR`, `VARCHAR` e `TEXT` di `InnoDB` e `MyISAM`. Le parole troppo corte o troppo comuni non vengono indicizzate.

```sql prepara
CREATE TABLE articoli (id INT AUTO_INCREMENT PRIMARY KEY, titolo VARCHAR(100), testo TEXT) ENGINE=InnoDB;
```

```sql
CREATE FULLTEXT INDEX ft_testo ON articoli (testo);
SELECT index_name, index_type
FROM information_schema.statistics
WHERE table_schema = DATABASE() AND table_name = 'articoli'
ORDER BY index_name;
```

```uscita
index_name | index_type
ft_testo   | FULLTEXT
PRIMARY    | BTREE
```

## Cercare parole con MATCH AGAINST {#match-against}
sintassi: WHERE MATCH(colonna) AGAINST('parole')
cosa: Cerca nelle colonne con indice `FULLTEXT` le righe che contengono le parole, dalle più pertinenti.
cerca: ricerca testuale match against rilevanza full text parole chiave natural language
concetto: sql.ricerca-testo
livello: medio
vedi: mysql.fulltext-crea, mysql.match-booleano

Le colonne in `MATCH(…)` devono essere le stesse dell’indice. La ricerca in linguaggio naturale non vede le parole troppo diffuse né quelle sotto la lunghezza minima.

```sql prepara
CREATE TABLE articoli (id INT AUTO_INCREMENT PRIMARY KEY, titolo VARCHAR(100), testo TEXT, FULLTEXT INDEX ft_testo (testo)) ENGINE=InnoDB;
INSERT INTO articoli (titolo, testo) VALUES
('Guida', 'Installare il server e creare il primo database'),
('Backup', 'Salvare i dati con mariadb-dump ogni notte'),
('Indici', 'Un indice velocizza le ricerche sulle tabelle grandi'),
('Utenti', 'Creare utenti e dare permessi sul database'),
('Cucina', 'Ricette di pasta e verdure');
```

```sql
SELECT id, titolo
FROM articoli
WHERE MATCH(testo) AGAINST('database')
ORDER BY id;
```

```uscita
id | titolo
1  | Guida
4  | Utenti
```

## Cercare con + e - in modalità booleana {#match-booleano}
sintassi: MATCH(colonna) AGAINST('+obbligatoria -esclusa parola*' IN BOOLEAN MODE)
cosa: Permette operatori nella ricerca: `+` parola obbligatoria, `-` esclusa, `*` per il prefisso, virgolette per una frase.
cerca: boolean mode operatori più meno asterisco frase ricerca avanzata fulltext escludere parola
livello: avanzato
vedi: mysql.match-against

In modalità booleana non c’è il limite del 50% di righe e i risultati non sono ordinati per pertinenza.

```sql prepara
CREATE TABLE articoli (id INT AUTO_INCREMENT PRIMARY KEY, titolo VARCHAR(100), testo TEXT, FULLTEXT INDEX ft_testo (testo)) ENGINE=InnoDB;
INSERT INTO articoli (titolo, testo) VALUES
('Guida', 'Installare il server e creare il primo database'),
('Utenti', 'Creare utenti e dare permessi sul database'),
('Cucina', 'Ricette di pasta e verdure');
```

```sql
SELECT id, titolo
FROM articoli
WHERE MATCH(testo) AGAINST('+creare -utenti' IN BOOLEAN MODE)
ORDER BY id;
```

```uscita
id | titolo
1  | Guida
```

## Capire come viene eseguita una query con EXPLAIN {#explain}
sintassi: EXPLAIN SELECT …
cosa: Mostra il piano scelto dal server: quale indice usa (`key`), quante righe stima di leggere (`rows`) e il tipo di accesso (`type`).
cerca: piano esecuzione ottimizzare query lenta explain type all ref const full scan
concetto: sql.piano-query
livello: medio
uscita: varia
vedi: mysql.indice-crea, mysql.analyze-table

`type = ALL` significa che legge tutta la tabella: di solito conviene un indice. Nell’esempio la ricerca per città non ne ha ancora.

```sql
EXPLAIN SELECT nome FROM contatti WHERE citta = 'Roma';
```

## Aggiornare le statistiche con ANALYZE TABLE {#analyze-table}
sintassi: ANALYZE TABLE tabella
cosa: Ricalcola le statistiche sulla distribuzione dei dati, che il server usa per scegliere gli indici migliori.
cerca: statistiche tabella analyze ottimizzatore cardinalità aggiornare piano query manutenzione
livello: avanzato
uscita: varia
vedi: mysql.explain

Si lancia dopo grandi caricamenti o cancellazioni, quando i piani di `EXPLAIN` sembrano sbagliati. La colonna `Msg_text` dice `OK` se è andato a buon fine.

```sql
ANALYZE TABLE contatti;
```
