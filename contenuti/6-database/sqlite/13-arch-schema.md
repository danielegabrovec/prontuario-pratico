---
argomento: arch-schema
titolo: Atlante dati · Schema e ricerca
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Creare la tabella dei prodotti {#arch-crea}
sintassi: CREATE TABLE
cosa: Crea la tabella una sola volta nel database di prova vuoto.
cerca: sqlite database crea create table schema
livello: medio
prova: esegui

Il codice è la chiave primaria. Prezzo e quantità hanno limiti espliciti. Un nome duplicato viola il vincolo univoco. La modalità STRICT controlla i tipi memorizzati.

```sql
CREATE TABLE atlante_prodotti (
  id INTEGER PRIMARY KEY CHECK (id > 0),
  nome TEXT NOT NULL UNIQUE,
  pezzi INTEGER NOT NULL CHECK (pezzi BETWEEN 0 AND 1000000),
  centesimi INTEGER NOT NULL CHECK (centesimi BETWEEN 0 AND 100000000),
  reparto TEXT NOT NULL,
  extra TEXT NOT NULL CHECK (json_valid(extra))
) STRICT;
```

## Inserire il campione iniziale {#arch-carica}
sintassi: INSERT INTO
cosa: Registra tre articoli con prezzo unitario in centesimi.
cerca: sqlite database carica insert into schema
livello: medio
prova: esegui

La gomma ha giacenza zero e permette di provare le ricerche sugli esauriti. Un secondo inserimento degli stessi codici deve fallire.

```sql
INSERT INTO atlante_prodotti (id, nome, pezzi, centesimi, reparto, extra)
VALUES (1, 'Quaderno', 4, 250, 'Carta', '{"colore":"blu"}'),
       (2, 'Penna', 2, 120, 'Scrittura', '{"colore":"blu"}'),
       (3, 'Gomma', 0, 80, 'Scrittura', '{"colore":"bianco"}');
```

## Creare un indice composto {#arch-indice}
sintassi: CREATE INDEX
cosa: Ordina le chiavi per reparto, pezzi e codice.
cerca: sqlite database indice create index schema
livello: medio
prova: esegui

La prima colonna viene confrontata per uguaglianza, la seconda per intervallo. Il motore può preferire una scansione su tre righe.

```sql
CREATE INDEX ix_atlante_scorte ON atlante_prodotti (reparto, pezzi, id);
```

## Cercare per chiave primaria {#arch-cerca}
sintassi: WHERE id
cosa: Leggi una singola riga dal codice numerico.
cerca: sqlite database cerca where id schema
livello: medio
prova: esegui

In una console il valore 2 è fissato dal campione. Nel codice applicativo usa il parametro del driver illustrato nella sezione Connessioni.

```sql
SELECT id, nome, pezzi, centesimi FROM atlante_prodotti WHERE id = 2;
```

## Cercare per prefisso {#arch-prefisso}
sintassi: LIKE ESCAPE
cosa: Trova le descrizioni che iniziano per pen.
cerca: sqlite database prefisso like escape schema
livello: medio
prova: esegui

Il carattere percentuale finale ammette qualsiasi seguito. Per ricerche da input utente il backend rende letterali i caratteri speciali prima di aggiungere il suffisso.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE LOWER(nome) LIKE 'pen%' ESCAPE '!'
ORDER BY id;
```

## Filtrare per reparto e intervallo {#arch-intervallo}
sintassi: BETWEEN
cosa: Cerca i prodotti di Scrittura con una giacenza da uno a dieci pezzi.
cerca: sqlite database intervallo between schema
livello: medio
prova: esegui

Gli estremi sono inclusi. L’ordinamento per codice rende stabile il risultato a parità di quantità.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE reparto = 'Scrittura' AND pezzi BETWEEN 1 AND 10
ORDER BY pezzi, id;
```

## Individuare le scorte esaurite {#arch-esauriti}
sintassi: WHERE pezzi
cosa: Seleziona le righe con quantità zero.
cerca: sqlite database esauriti where pezzi schema
livello: medio
prova: esegui

La quantità è obbligatoria. Lo zero indica un prodotto conosciuto senza giacenza e si distingue da un articolo inesistente.

```sql
SELECT id, nome FROM atlante_prodotti WHERE pezzi = 0 ORDER BY id;
```

## Paginare per chiave crescente {#arch-pagina}
sintassi: keyset pagination
cosa: Richiedi due articoli successivi al codice 1.
cerca: sqlite database pagina keyset pagination schema
livello: medio
prova: esegui

Il cursore è l’ultimo codice della pagina precedente. Per un ordine non univoco includi anche la chiave primaria nella condizione di ripresa.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE id > 1 ORDER BY id LIMIT 2;
```

## Calcolare il valore totale {#arch-totale}
sintassi: SUM COUNT
cosa: Moltiplica quantità e prezzo intero e somma i risultati.
cerca: sqlite database totale sum count schema
livello: medio
prova: esegui

Allarga il tipo prima della moltiplicazione. Su un archivio vuoto SUM può restituire NULL. Dimensiona la precisione in base alla dimensione massima del lotto.

```sql
SELECT COUNT(*) AS articoli, SUM(pezzi) AS quantita,
       SUM(CAST(pezzi AS INTEGER) * centesimi) AS valore
FROM atlante_prodotti;
```

## Raggruppare le quantità per reparto {#arch-gruppi}
sintassi: GROUP BY
cosa: Conta articoli e pezzi per ogni reparto.
cerca: sqlite database gruppi group by schema
livello: medio
prova: esegui

COUNT conta anche la gomma esaurita mentre SUM aggiunge zero alla quantità di Scrittura.

```sql
SELECT reparto, COUNT(*) AS articoli, SUM(pezzi) AS quantita
FROM atlante_prodotti GROUP BY reparto ORDER BY reparto;
```
