---
argomento: strict-generate
titolo: STRICT, colonne generate, WITHOUT ROWID
intro: Tre opzioni di CREATE TABLE tipiche di SQLite: tipi rigidi, colonne calcolate e tabelle senza rowid.
---

## Tabella con tipi rigidi (STRICT) {#strict-tabella}
sintassi: CREATE TABLE nome (…) STRICT
cosa: In una tabella `STRICT` il tipo dichiarato è un vincolo: un testo in una colonna `INTEGER` dà errore invece di essere accettato.
cerca: strict tipi rigidi errore tipo colonna validazione integer testo vincolo
livello: base
atteso: errore
da: SQLite 3.37
vedi: sqlite.tipi-affinita, sqlite.strict-any
ex: rp:sqlite/2#2

È consigliata per le tabelle nuove: i dati sbagliati vengono rifiutati subito.

```sql
CREATE TABLE prezzi (euro INTEGER) STRICT;
INSERT INTO prezzi VALUES ('gratis');
```

```uscita
cannot store TEXT value in INTEGER column prezzi.euro
```

## I tipi ammessi in STRICT e ANY {#strict-any}
sintassi: INT · INTEGER · REAL · TEXT · BLOB · ANY
cosa: In una tabella `STRICT` sono ammessi solo questi sei nomi: `VARCHAR`, `BOOLEAN` o `NUMERIC` danno errore. `ANY` accetta qualsiasi valore e lo conserva com’è.
cerca: strict any tipi ammessi varchar boolean numeric elenco colonna qualsiasi
livello: medio
da: SQLite 3.37
vedi: sqlite.strict-tabella

```sql
CREATE TABLE b (id INTEGER, dati ANY) STRICT;
INSERT INTO b VALUES (1, 'x'), (2, 5);
SELECT id, dati, typeof(dati) AS tipo FROM b ORDER BY id;
```

```uscita
id | dati | tipo
1  | x    | text
2  | 5    | integer
```

## Una colonna calcolata {#generata-virtuale}
sintassi: nome tipo GENERATED ALWAYS AS (espressione) VIRTUAL
cosa: Il valore si calcola dalle altre colonne ogni volta che lo leggi e non occupa spazio nel file; non si può scrivere a mano.
cerca: generated column calcolata virtuale espressione colonna derivata computed
livello: base
da: SQLite 3.31
vedi: sqlite.generata-stored, sqlite.generata-json
ex: rp:sqlite/2#5

`VIRTUAL` è il tipo predefinito: puoi anche scrivere solo `AS (espressione)`.

```sql
CREATE TABLE persone (
  nome TEXT, cognome TEXT,
  completo TEXT GENERATED ALWAYS AS (nome || ' ' || cognome) VIRTUAL);
INSERT INTO persone (nome, cognome) VALUES ('Anna', 'Bianchi');
SELECT completo FROM persone;
```

```uscita
completo
Anna Bianchi
```

## Una colonna calcolata e salvata {#generata-stored}
sintassi: nome tipo GENERATED ALWAYS AS (espressione) STORED
cosa: Con `STORED` il valore viene calcolato quando scrivi la riga e conservato nel file: si legge subito, ma occupa spazio.
cerca: generated stored calcolata salvata totale prezzo quantità derivata
livello: medio
da: SQLite 3.31
vedi: sqlite.generata-virtuale

Una colonna `STORED` non si aggiunge con `ALTER TABLE ADD COLUMN`; una `VIRTUAL` sì.

```sql
CREATE TABLE righe (
  prezzo REAL, quanti INTEGER,
  totale REAL GENERATED ALWAYS AS (prezzo * quanti) STORED);
INSERT INTO righe (prezzo, quanti) VALUES (2.5, 4);
SELECT prezzo, quanti, totale FROM righe;
```

```uscita
prezzo | quanti | totale
2.5    | 4      | 10
```

## Indicizzare un campo di un JSON {#generata-json}
sintassi: campo TEXT AS (json_extract(colonna, '$.campo'))
cosa: Una colonna generata che estrae un campo dal JSON può avere un indice: le ricerche sul campo diventano veloci senza duplicare i dati.
cerca: json indice campo generata ricerca veloce json_extract colonna virtuale
livello: avanzato
vedi: sqlite.json-estrai, sqlite.indice-crea

```sql
CREATE TABLE dati (
  id INTEGER PRIMARY KEY, scelte TEXT,
  tema TEXT AS (json_extract(scelte, '$.tema')));
INSERT INTO dati (scelte) VALUES ('{"tema":"scuro"}'), ('{"tema":"chiaro"}');
CREATE INDEX idx_tema ON dati (tema);
SELECT id, tema FROM dati WHERE tema = 'scuro';
```

```uscita
id | tema
1  | scuro
```

## Tabelle senza rowid {#without-rowid}
sintassi: CREATE TABLE nome (…, PRIMARY KEY (colonna)) WITHOUT ROWID
cosa: La tabella è organizzata direttamente sulla chiave primaria e non ha la colonna nascosta `rowid`: conviene con chiavi di testo o composte e righe piccole.
cerca: without rowid chiave primaria composta testo tabella compatta rowid assente
livello: avanzato
vedi: sqlite.tipi-rowid

Una tabella `WITHOUT ROWID` deve avere una `PRIMARY KEY`, e `SELECT rowid` dà errore.

```sql
CREATE TABLE codici (codice TEXT PRIMARY KEY, nome TEXT) WITHOUT ROWID;
INSERT INTO codici VALUES ('IT', 'Italia'), ('FR', 'Francia');
SELECT codice, nome FROM codici ORDER BY codice;
```

```uscita
codice | nome
FR     | Francia
IT     | Italia
```
