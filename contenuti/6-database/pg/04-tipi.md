---
argomento: tipi
titolo: Tipi di dati
intro: I tipi di PostgreSQL che usi ogni giorno: numeri automatici, testi, date, UUID, enum e serie.
---

## Numero automatico con IDENTITY {#tipo-identity}
ex: rp:postgresql/2#1
sintassi: id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY
cosa: La colonna riceve da sola un numero progressivo a ogni riga; è la forma standard e consigliata al posto di `SERIAL`.
cerca: autoincrement auto_increment sequenza id progressivo generated always chiave
concetto: sql.contatore-automatico
livello: base
vedi: pg.tipo-serial, sql.vincolo-primary-key

Con `GENERATED ALWAYS` inserire un `id` a mano dà errore; con `BY DEFAULT` è permesso.

```sql
CREATE TABLE ordini (id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nota TEXT);
INSERT INTO ordini (nota) VALUES ('primo'), ('secondo') RETURNING id, nota;
```

```uscita
id | nota
1  | primo
2  | secondo
```

## SERIAL: il numero automatico di una volta {#tipo-serial}
sintassi: id SERIAL PRIMARY KEY
cosa: Scorciatoia che crea una sequenza e un valore predefinito: funziona ancora ma `IDENTITY` è più pulito e più sicuro.
cerca: serial bigserial sequenza vecchio autoincrement nextval legacy
livello: base
vedi: pg.tipo-identity

`SERIAL` è solo una convenzione di PostgreSQL, non standard SQL.

```sql
CREATE TABLE vecchi (id SERIAL PRIMARY KEY, nota TEXT);
INSERT INTO vecchi (nota) VALUES ('a'), ('b') RETURNING id;
```

```uscita
id
1
2
```

## TEXT o VARCHAR(n) {#tipo-text-varchar}
sintassi: colonna TEXT   oppure   colonna VARCHAR(n)
cosa: In PostgreSQL `TEXT` e `VARCHAR` hanno la stessa velocità: usa `VARCHAR(n)` solo se il limite di lunghezza fa parte delle regole dei dati.
cerca: stringa testo lunghezza limite char varchar text differenza lunghezza massima
livello: base
vedi: sql.tipo-text, sql.tipo-varchar

Il cast esplicito a `VARCHAR(3)` taglia il testo; un `INSERT` troppo lungo invece dà errore.

```sql
SELECT 'abcdef'::varchar(3) AS tagliato,
       length('abcdef'::text) AS lunghezza;
```

```uscita
tagliato | lunghezza
abc      | 6
```

## NUMERIC per i valori esatti {#tipo-numeric}
ex: rp:postgresql/2#3
sintassi: NUMERIC(cifre, decimali)
cosa: `NUMERIC` calcola con esattezza decimale ed è il tipo per i soldi; `REAL` e `DOUBLE PRECISION` approssimano.
cerca: decimale soldi prezzo euro precisione float double real arrotondamento esatto
livello: base
vedi: sql.tipo-numeric

Con `NUMERIC(10,2)` si hanno fino a 10 cifre in tutto, 2 dopo la virgola.

```sql
SELECT 0.1::numeric + 0.2::numeric AS esatto,
       0.1::float8 + 0.2::float8 AS approssimato;
```

```uscita
esatto | approssimato
0.3    | 0.30000000000000004
```

## SMALLINT, INTEGER e BIGINT {#tipo-interi}
sintassi: SMALLINT · INTEGER · BIGINT
cosa: Tre tipi di interi a 2, 4 e 8 byte: `INTEGER` arriva a circa 2,1 miliardi, `BIGINT` molto oltre.
cerca: intero int2 int4 int8 limite overflow grande numero byte pg_typeof
livello: base
vedi: sql.tipo-integer

Un intero troppo grande per `INTEGER` diventa `BIGINT` da solo, ma un calcolo fra `INTEGER` che supera il limite dà errore.

```sql
SELECT pg_typeof(7) AS piccolo, pg_typeof(3000000000) AS grande,
       2147483647::bigint + 1 AS somma;
```

```uscita
piccolo | grande | somma
integer | bigint | 2147483648
```

## BOOLEAN: vero e falso {#tipo-boolean}
ex: rp:postgresql/2#4
sintassi: colonna BOOLEAN   ·   TRUE · FALSE
cosa: Accetta `TRUE` e `FALSE` e molte scritture equivalenti come `'yes'`, `'t'`, `'on'`, `'1'`.
cerca: booleano vero falso flag si no true false bool interruttore
livello: base
vedi: sql.tipo-boolean

Una colonna booleana si usa da sola nel `WHERE`: `WHERE preferito`.

```sql
SELECT 'yes'::boolean AS a, 't'::boolean AS b,
       'off'::boolean AS c, NOT true AS d;
```

```uscita
a    | b    | c     | d
true | true | false | false
```

## TIMESTAMPTZ: un momento preciso {#tipo-timestamptz}
ex: rp:postgresql/3#1
sintassi: colonna TIMESTAMPTZ DEFAULT now()
cosa: Memorizza un istante in modo assoluto e lo mostra nel fuso orario della sessione: è il tipo giusto per «quando è successo».
cerca: timestamp fuso orario timezone data ora istante utc timestamptz salvare
livello: base
vedi: pg.data-fuso-orario

`TIMESTAMP` senza fuso non sa a quale fuso si riferisce: evitalo per eventi reali.

```sql
SET TIME ZONE 'UTC';
SELECT TIMESTAMPTZ '2027-05-12 10:30:00+02' AS quando;
```

```uscita
quando
2027-05-12 08:30:00+00
```

## INTERVAL: una durata {#tipo-interval}
sintassi: INTERVAL '2 days 3 hours'
cosa: Rappresenta un periodo di tempo e si può sommare a una data, sottrarre o moltiplicare.
cerca: intervallo durata periodo giorni ore minuti mesi moltiplicare interval
livello: base
vedi: pg.data-intervallo

Giorni e mesi restano separati dalle ore: un mese non vale sempre 30 giorni.

```sql
SELECT INTERVAL '2 days 3 hours' * 2 AS doppio,
       INTERVAL '90 minutes' AS ora_e_mezza;
```

```uscita
doppio          | ora_e_mezza
4 days 06:00:00 | 01:30:00
```

## UUID: un codice unico {#tipo-uuid}
ex: rp:postgresql/2#2
sintassi: id UUID PRIMARY KEY DEFAULT gen_random_uuid()
cosa: Genera un identificatore di 128 bit praticamente impossibile da indovinare o duplicare; `gen_random_uuid()` è già incluso.
cerca: uuid guid identificatore casuale codice unico random gen_random_uuid chiave
livello: base
vedi: pg.tipo-uuid-v7

L’UUID occupa 16 byte, il doppio di un `BIGINT`, e dà indici meno ordinati.

```sql
CREATE TABLE inviti (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT);
INSERT INTO inviti (email) VALUES ('anna@example.com')
RETURNING length(id::text) AS lunghezza;
```

```uscita
lunghezza
36
```

## UUID ordinabili nel tempo con uuidv7 {#tipo-uuid-v7}
sintassi: uuidv7()
cosa: Genera UUID che crescono con il tempo, quindi gli indici restano ordinati e veloci: la scelta migliore per le chiavi nuove.
cerca: uuid v7 ordinato tempo indice chiave primaria uuidv7 timestamp
livello: medio
da: PostgreSQL 18
vedi: pg.tipo-uuid

Le prime cifre contengono l’istante di creazione, per cui due UUID successivi si ordinano come sono nati.

```sql
SELECT uuidv7() < uuidv7() AS ordinati,
       substr(uuidv7()::text, 15, 1) AS versione;
```

```uscita
ordinati | versione
true     | 7
```

## ENUM: un elenco di valori ammessi {#tipo-enum}
ex: rp:postgresql/2#6
sintassi: CREATE TYPE nome AS ENUM ('a', 'b', 'c')
cosa: Crea un tipo che accetta solo i valori elencati, ordinati nell’ordine di dichiarazione.
cerca: enum valori ammessi elenco stati scelta tipo personalizzato enum_range
livello: base
vedi: sql.vincolo-check

Aggiungere un valore è facile (`ALTER TYPE … ADD VALUE`); toglierlo no.

```sql
CREATE TYPE stato AS ENUM ('nuovo', 'letto', 'chiuso');
SELECT enum_range(NULL::stato) AS valori,
       'letto'::stato > 'nuovo'::stato AS dopo;
```

```uscita
valori               | dopo
{nuovo,letto,chiuso} | true
```

## DOMAIN: un tipo con regole incorporate {#tipo-dominio}
sintassi: CREATE DOMAIN nome AS tipo CHECK (VALUE …)
cosa: Dà un nome a un tipo base con un controllo: ogni colonna di quel dominio rifiuta i valori non validi.
cerca: dominio domain tipo vincolo check riutilizzabile validazione cap codice
livello: medio
vedi: sql.vincolo-check

Il controllo si scrive una volta e vale in tutte le tabelle che usano il dominio.

```sql
CREATE DOMAIN cap AS TEXT CHECK (VALUE ~ '^[0-9]{5}$');
SELECT '00184'::cap AS valido;
```

```uscita
valido
00184
```

## Una serie di numeri con generate_series {#tipo-generate-series}
ex: rp:postgresql/3#7
sintassi: generate_series(inizio, fine, passo)
cosa: Produce una riga per ogni valore da inizio a fine: numeri, date o timestamp. Il passo è facoltativo.
cerca: serie sequenza range numeri righe calendario generare for contatore
livello: base
vedi: pg.ricetta-mesi-vuoti

Con le date il passo è un `INTERVAL`: `generate_series(d1, d2, INTERVAL '1 day')`.

```sql
SELECT n FROM generate_series(1, 10, 3) AS n;
```

```uscita
n
1
4
7
10
```

## Cambiare tipo con il cast {#tipo-cast}
ex: rp:postgresql/2#5
sintassi: valore::tipo   oppure   CAST(valore AS tipo)
cosa: Converte un valore in un altro tipo: la forma con i due punti è propria di PostgreSQL, `CAST` è standard SQL.
cerca: cast conversione convertire due punti tipo stringa numero data parse
livello: base

Un testo non valido per il tipo (come `'abc'::integer`) provoca un errore.

```sql
SELECT '42'::integer + 1 AS numero,
       CAST('2027-05-12' AS date) AS giorno,
       12.5::text || ' euro' AS testo;
```

```uscita
numero | giorno     | testo
43     | 2027-05-12 | 12.5 euro
```

## Colonna calcolata salvata {#tipo-generata}
ex: rp:postgresql/2#8
sintassi: colonna tipo GENERATED ALWAYS AS (espressione) STORED
cosa: Il valore si calcola dalle altre colonne e viene salvato sul disco: si aggiorna da solo a ogni modifica della riga.
cerca: colonna calcolata generated stored derivata formula automatica totale
livello: base
vedi: pg.tipo-virtuale

Non si può scrivere direttamente in una colonna generata.

```sql
CREATE TABLE righe (prezzo NUMERIC(10,2), quanti INTEGER,
  totale NUMERIC(10,2) GENERATED ALWAYS AS (prezzo * quanti) STORED);
INSERT INTO righe (prezzo, quanti) VALUES (2.50, 4) RETURNING totale;
```

```uscita
totale
10.00
```

## Colonna calcolata virtuale {#tipo-virtuale}
sintassi: colonna tipo GENERATED ALWAYS AS (espressione) VIRTUAL
cosa: Il valore non occupa spazio: si calcola a ogni lettura. In PostgreSQL 18 è la scelta predefinita fra le colonne generate.
cerca: virtuale generated virtual calcolata lettura spazio derivata colonna 18
livello: avanzato
da: PostgreSQL 18
vedi: pg.tipo-generata

Una colonna virtuale non si può indicizzare; per averlo usa `STORED`.

```sql
CREATE TABLE righe_v (prezzo NUMERIC(10,2), quanti INTEGER,
  totale NUMERIC(10,2) GENERATED ALWAYS AS (prezzo * quanti) VIRTUAL);
INSERT INTO righe_v (prezzo, quanti) VALUES (2.50, 4) RETURNING totale;
```

```uscita
totale
10.00
```

## Cambiare il tipo di una colonna {#tipo-cambia}
ex: rp:postgresql/2#9
sintassi: ALTER TABLE t ALTER COLUMN c TYPE nuovo_tipo USING espressione
cosa: Converte una colonna esistente in un altro tipo; `USING` dice come trasformare i valori già presenti.
cerca: alter column type modificare tipo migrazione convertire colonna using
livello: medio
vedi: sql.alter-add-column

Su tabelle grandi la conversione riscrive tutta la tabella e la blocca: pianificala fuori orario.

```sql
ALTER TABLE chiamate ALTER COLUMN minuti TYPE NUMERIC(6,1) USING minuti::numeric;
SELECT sum(minuti) AS totale FROM chiamate;
```

```uscita
totale
78.0
```
