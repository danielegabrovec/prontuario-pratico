---
argomento: indici
titolo: Indici
intro: Creare, usare ed eliminare gli indici che rendono più veloci le ricerche.
---

## Creare un indice {#indice-crea}
sintassi: CREATE INDEX nome ON tabella (colonna)
cosa: Un indice è una struttura di ricerca su una colonna: le query con `WHERE`, `JOIN` e `ORDER BY` su quella colonna diventano più veloci.
cerca: create index indice velocizzare ricerca prestazioni performance colonna
concetto: sql.indice
livello: base
vedi: sql.indice-piu-colonne, sql.indice-chiave-esterna, sql.indice-elimina

Il risultato della query non cambia: cambia solo la velocità, ed è visibile con grandi quantità di dati. Per sapere se il database lo usa guarda il piano di esecuzione (`EXPLAIN`), che dipende dal motore.

```sql
CREATE INDEX idx_contatti_cognome ON contatti (cognome);

SELECT nome FROM contatti
WHERE cognome = 'Conti';
```

```uscita
nome
Marco
```

## Creare un indice che vieta i doppioni {#indice-unico}
sintassi: CREATE UNIQUE INDEX nome ON tabella (colonna)
cosa: `UNIQUE` fa dell’indice anche un vincolo: due righe non possono avere lo stesso valore nella colonna.
cerca: unique index indice univoco senza doppioni vincolo unicità null
livello: base
vedi: sql.indice-unico-errore

I valori `NULL` non contano come doppioni: puoi avere più righe senza email, in SQLite e in PostgreSQL.

```sql
CREATE UNIQUE INDEX idx_contatti_email ON contatti (email);

INSERT INTO contatti (nome, email)
VALUES ('Nuovo', NULL), ('Altro', NULL);

SELECT COUNT(*) AS senza_email
FROM contatti
WHERE email IS NULL;
```

```uscita
senza_email
3
```

## Vedere l’errore di un doppione {#indice-unico-errore}
sintassi: INSERT … con un valore già presente in un indice UNIQUE
cosa: Inserire un valore già presente in un indice `UNIQUE` fa fallire il comando con un errore di vincolo.
cerca: unique violation errore duplicate key value violates constraint failed doppione email
livello: base
atteso: errore
vedi: sql.indice-unico

L’errore dice quale vincolo è stato violato.

```sql
CREATE UNIQUE INDEX idx_contatti_email ON contatti (email);

INSERT INTO contatti (nome, email)
VALUES ('Copia', 'anna@example.com');
```

## Creare un indice su più colonne {#indice-piu-colonne}
sintassi: CREATE INDEX nome ON tabella (colonna1, colonna2)
cosa: Un indice composto serve per le ricerche su entrambe le colonne, o sulla sola prima colonna.
cerca: indice composto più colonne multicolonna ordine colonne prefisso
livello: medio
vedi: sql.indice-crea

L’ordine conta: l’indice su `(citta, cognome)` aiuta la ricerca per città, ma non quella per solo cognome.

```sql
CREATE INDEX idx_contatti_citta_cognome
ON contatti (citta, cognome);

SELECT nome FROM contatti
WHERE citta = 'Milano' AND cognome = 'Ferri';
```

```uscita
nome
Luca
```

## Indicizzare una chiave esterna {#indice-chiave-esterna}
sintassi: CREATE INDEX nome ON tabella (colonna_chiave_esterna)
cosa: Le colonne usate nei `JOIN` e nei filtri vanno indicizzate: né SQLite né PostgreSQL lo fanno da soli per le chiavi esterne.
cerca: indice chiave esterna foreign key join velocizzare riferimento colonna collegata
livello: medio
vedi: sql.indice-crea

Una chiave primaria o un vincolo `UNIQUE` creano già un indice per conto loro; InnoDB (MySQL e MariaDB) lo crea anche per le chiavi esterne.

```sql
CREATE INDEX idx_chiamate_contatto
ON chiamate (contatto_id);

SELECT COUNT(*) AS chiamate
FROM chiamate
WHERE contatto_id = 1;
```

```uscita
chiamate
2
```

## Usare un indice per ordinare {#indice-ordina}
sintassi: CREATE INDEX nome ON tabella (colonna DESC)
cosa: Un indice sulla colonna di `ORDER BY` evita di ordinare tutte le righe quando chiedi solo le prime con `LIMIT`.
cerca: indice order by limit ordinamento ultime righe più recenti classifica desc
livello: medio
vedi: sql.indice-crea

```sql
CREATE INDEX idx_chiamate_giorno
ON chiamate (giorno DESC);

SELECT giorno, minuti
FROM chiamate
ORDER BY giorno DESC
LIMIT 2;
```

```uscita
giorno     | minuti
2027-07-02 | 9
2027-07-01 | 18
```

## Creare un indice parziale {#indice-parziale}
sintassi: CREATE INDEX nome ON tabella (colonna) WHERE condizione
cosa: Un indice parziale contiene solo le righe che rispettano la condizione: più piccolo e più veloce da tenere aggiornato.
cerca: indice parziale partial index where condizione solo alcune righe filtrato
livello: avanzato
vedi: sql.indice-crea

La query deve usare la stessa condizione perché il database possa sfruttare l’indice. MySQL e MariaDB non hanno gli indici parziali.

```sql
CREATE INDEX idx_contatti_preferiti
ON contatti (nome)
WHERE preferito = TRUE;

SELECT nome FROM contatti
WHERE preferito = TRUE
ORDER BY nome;
```

```uscita
nome
Anna
Giulia
Paolo
```

## Creare un indice su un’espressione {#indice-espressione}
sintassi: CREATE INDEX nome ON tabella (FUNZIONE(colonna))
cosa: Se cerchi sempre con una funzione, come `LOWER`, indicizza proprio quell’espressione: un indice sulla colonna semplice non servirebbe.
cerca: indice espressione funzione lower maiuscole minuscole ricerca insensibile functional index
livello: avanzato
vedi: sql.indice-crea

La condizione del `WHERE` deve ripetere la stessa espressione dell’indice. MariaDB non ha gli indici su espressione; MySQL li vuole tra doppie parentesi.

```sql
CREATE INDEX idx_cognome_minuscolo
ON contatti (LOWER(cognome));

SELECT nome FROM contatti
WHERE LOWER(cognome) = 'conti';
```

```uscita
nome
Marco
```

## Eliminare un indice {#indice-elimina}
sintassi: DROP INDEX nome
cosa: `DROP INDEX` cancella l’indice: i dati della tabella restano, le ricerche tornano a scorrere tutte le righe.
cerca: drop index elimina indice cancellare rimuovere indice inutile
livello: base
vedi: sql.indice-crea

Gli indici rallentano un po’ le scritture: togli quelli che nessuna query usa. In MySQL e MariaDB serve anche la tabella: `DROP INDEX nome ON tabella`.

```sql
CREATE INDEX idx_prova ON contatti (nome);
DROP INDEX idx_prova;
```

```uscita
Fatto
```
