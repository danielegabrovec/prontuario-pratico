---
argomento: ricette
titolo: Ricette pronte
intro: Le richieste più cercate su PostgreSQL, ognuna completa e da copiare.
---

## Classifica dei contatti in ogni gruppo {#ricetta-classifica-gruppo}
sintassi: ROW_NUMBER() OVER (PARTITION BY gruppo ORDER BY criterio)
cosa: Numera i contatti dentro ogni gruppo con una funzione finestra: il numero riparte da 1 a ogni gruppo.
cerca: classifica posizione numerare finestra partition over rank per gruppo
livello: medio
vedi: sql.join-interno

Con `NULLS LAST` chi non ha la data di nascita finisce in fondo al suo gruppo.

```sql
SELECT g.nome AS gruppo, c.nome, c.nato,
       ROW_NUMBER() OVER (PARTITION BY g.id ORDER BY c.nato NULLS LAST) AS posto
FROM contatti AS c
JOIN gruppi AS g ON g.id = c.gruppo_id
ORDER BY g.nome, posto;
```

```uscita
gruppo   | nome   | nato       | posto
Amici    | Giulia | 1998-02-21 | 1
Amici    | Elena  | 2001-09-15 | 2
Amici    | Sara   | NULL       | 3
Famiglia | Paolo  | 1965-12-01 | 1
Famiglia | Anna   | 1990-05-12 | 2
Lavoro   | Luca   | 1979-07-30 | 1
Lavoro   | Marco  | 1985-11-03 | 2
```

## Cercare senza badare agli accenti {#ricetta-senza-accenti}
sintassi: WHERE unaccent(lower(colonna)) = unaccent(lower(testo))
cosa: Con l’estensione `unaccent` trova «Torino» anche se scrivi «Tòrino», in qualunque combinazione di maiuscole.
cerca: accenti diacritici ricerca insensibile maiuscole unaccent extension tolleranza
livello: medio
vedi: pg.estensione-crea

L’estensione si crea una volta per database.

```sql
CREATE EXTENSION IF NOT EXISTS unaccent;
SELECT nome, citta FROM contatti
WHERE unaccent(lower(citta)) = unaccent(lower('Tòrino'));
```

```uscita
nome   | citta
Giulia | Torino
```

## Salvare un’impostazione: inserisci o aggiorna {#ricetta-upsert-impostazione}
sintassi: INSERT … ON CONFLICT (chiave) DO UPDATE SET colonna = EXCLUDED.colonna
cosa: Scrive una coppia chiave e valore: se la chiave esiste cambia il valore, altrimenti crea la riga.
cerca: upsert impostazioni configurazione chiave valore on conflict salvare
livello: base
vedi: sql.insert-upsert

`EXCLUDED` è la riga che si voleva inserire.

```sql prepara
CREATE TABLE impostazioni (chiave TEXT PRIMARY KEY, valore TEXT NOT NULL);
INSERT INTO impostazioni VALUES ('tema', 'chiaro');
```

```sql
INSERT INTO impostazioni (chiave, valore)
VALUES ('tema', 'scuro'), ('lingua', 'it')
ON CONFLICT (chiave) DO UPDATE SET valore = EXCLUDED.valore;
SELECT chiave, valore FROM impostazioni ORDER BY chiave;
```

```uscita
chiave | valore
lingua | it
tema   | scuro
```

## Paginare con un cursore {#ricetta-pagina-cursore}
sintassi: WHERE (colonna, id) > (ultimo_valore, ultimo_id) ORDER BY colonna, id LIMIT n
cosa: Pagina senza `OFFSET`: riparte dall’ultima riga vista, quindi resta veloce anche a pagina 1000.
cerca: paginazione keyset cursore offset pagine successiva limit tupla
livello: medio
vedi: sql.ricetta-pagina-contatti

Il confronto fra due colonne tra parentesi vale per la coppia intera; serve un indice su `(cognome, id)`.

```sql
SELECT id, cognome, nome FROM contatti
WHERE (cognome, id) > ('Bruni', 5)
ORDER BY cognome, id
LIMIT 3;
```

```uscita
id | cognome | nome
2  | Conti   | Marco
7  | Costa   | Elena
4  | Ferri   | Luca
```

## Un gruppo e i suoi contatti in JSON {#ricetta-json-gruppi}
sintassi: jsonb_build_object('chiave', valore, …) con jsonb_agg(valore ORDER BY …)
cosa: Restituisce un oggetto JSON per gruppo, con dentro l’elenco dei nomi: pronto da mandare a un’applicazione.
cerca: json annidato oggetto array api risposta jsonb_agg gruppi contatti
livello: medio
vedi: pg.jsonb-agg

jsonb mette le chiavi in ordine di lunghezza, poi alfabetico, non nell’ordine che scrivi.

```sql
SELECT jsonb_build_object('gruppo', g.nome,
         'persone', jsonb_agg(c.nome ORDER BY c.nome)) AS dati
FROM gruppi AS g
JOIN contatti AS c ON c.gruppo_id = g.id
GROUP BY g.id
ORDER BY g.nome;
```

```uscita
dati
{"gruppo":"Amici","persone":["Elena","Giulia","Sara"]}
{"gruppo":"Famiglia","persone":["Anna","Paolo"]}
{"gruppo":"Lavoro","persone":["Luca","Marco"]}
```

## Compleanni di uno o più mesi {#ricetta-compleanni-mese}
sintassi: WHERE EXTRACT(MONTH FROM nato) IN (mesi)
cosa: Elenca chi compie gli anni nei mesi indicati, ignorando l’anno di nascita.
cerca: compleanno nato mese extract data nascita festeggiare calendario
livello: base
vedi: pg.data-extract

I contatti senza data di nascita sono esclusi: il confronto con `NULL` non è mai vero.

```sql
SELECT nome, nato FROM contatti
WHERE EXTRACT(MONTH FROM nato) IN (11, 12)
ORDER BY EXTRACT(MONTH FROM nato), nome;
```

```uscita
nome  | nato
Marco | 1985-11-03
Paolo | 1965-12-01
```

## Contare le chiamate per mese {#ricetta-chiamate-per-mese}
sintassi: SELECT to_char(giorno, 'YYYY-MM'), count(*) … GROUP BY 1 ORDER BY 1
cosa: Raggruppa le chiamate per mese e calcola quante sono e quanti minuti durano in totale.
cerca: raggruppare mese statistica mensile to_char group by conteggio minuti
livello: base
vedi: sql.agg-per-mese, pg.data-to-char

`GROUP BY 1` raggruppa per la prima colonna del risultato.

```sql
SELECT to_char(giorno, 'YYYY-MM') AS mese,
       count(*) AS chiamate, sum(minuti) AS minuti
FROM chiamate
GROUP BY 1
ORDER BY 1;
```

```uscita
mese    | chiamate | minuti
2027-05 | 2        | 16
2027-06 | 3        | 35
2027-07 | 2        | 27
```

## Contare per mese includendo i mesi vuoti {#ricetta-mesi-vuoti}
sintassi: generate_series(inizio, fine, INTERVAL '1 month') … LEFT JOIN
cosa: Genera tutti i mesi di un periodo e li unisce ai dati, così i mesi senza chiamate compaiono con zero.
cerca: mesi mancanti zero calendario generate_series left join grafico serie
livello: medio
vedi: pg.tipo-generate-series, sql.join-sinistro

Si conta `c.id` e non `*`: nei mesi vuoti la riga esiste ma `c.id` è `NULL`.

```sql
SELECT to_char(m, 'YYYY-MM') AS mese, count(c.id) AS chiamate
FROM generate_series(TIMESTAMP '2027-04-01', TIMESTAMP '2027-08-01', INTERVAL '1 month') AS m
LEFT JOIN chiamate AS c ON date_trunc('month', c.giorno::timestamp) = m
GROUP BY m
ORDER BY m;
```

```uscita
mese    | chiamate
2027-04 | 0
2027-05 | 2
2027-06 | 3
2027-07 | 2
2027-08 | 0
```

## Unire i nomi di un gruppo in un testo solo {#ricetta-nomi-in-riga}
ex: rp:postgresql/4#4
sintassi: string_agg(colonna, separatore ORDER BY colonna)
cosa: Concatena i valori di più righe in una sola stringa separata da una virgola o da ciò che scegli.
cerca: string_agg concatenare righe elenco separato virgola raggruppa group_concat
livello: base
vedi: pg.array-agg

L’`ORDER BY` dentro la funzione rende l’ordine stabile.

```sql
SELECT g.nome AS gruppo, string_agg(c.nome, ', ' ORDER BY c.nome) AS persone
FROM gruppi AS g
JOIN contatti AS c ON c.gruppo_id = g.id
GROUP BY g.id
ORDER BY g.nome;
```

```uscita
gruppo   | persone
Amici    | Elena, Giulia, Sara
Famiglia | Anna, Paolo
Lavoro   | Luca, Marco
```

## L’ultima chiamata di ogni contatto {#ricetta-ultima-chiamata}
sintassi: SELECT DISTINCT ON (colonna) … ORDER BY colonna, criterio DESC
cosa: Tiene una sola riga per contatto, la più recente: `DISTINCT ON` prende la prima di ogni gruppo.
cerca: ultima riga per gruppo distinct on più recente massimo per contatto
livello: medio
vedi: pg.distinct-on, sql.sottoquery-ultima

L’`ORDER BY` deve cominciare con le stesse colonne di `DISTINCT ON`.

```sql
SELECT DISTINCT ON (contatto_id) contatto_id, giorno, minuti
FROM chiamate
ORDER BY contatto_id, giorno DESC;
```

```uscita
contatto_id | giorno     | minuti
1           | 2027-06-10 | 7
2           | 2027-07-01 | 18
3           | 2027-06-11 | 25
4           | 2027-07-02 | 9
6           | 2027-06-12 | 3
```

## Copiare una tabella con i suoi dati {#ricetta-copia-tabella}
sintassi: CREATE TABLE copia (LIKE originale INCLUDING ALL)
cosa: Crea una tabella con le stesse colonne, valori predefiniti e indici dell’originale; poi si copiano le righe.
cerca: duplicare clonare tabella like including all backup copia struttura
livello: base
vedi: sql.create-table-as

`CREATE TABLE … AS SELECT` copia i dati ma non indici né vincoli.

```sql
CREATE TABLE contatti_copia (LIKE contatti INCLUDING ALL);
INSERT INTO contatti_copia SELECT * FROM contatti;
SELECT count(*) AS righe FROM contatti_copia;
```

```uscita
righe
8
```

## Calcolare l’età da una data di nascita {#ricetta-eta}
sintassi: date_part('year', age(data_riferimento, nato))
cosa: `age` restituisce l’intervallo tra due date: l’anno di quell’intervallo è l’età compiuta.
cerca: età anni compiuti nascita age date_part intervallo calcolare
concetto: data.eta
livello: base
vedi: pg.data-age

Per l’età di oggi usa `age(nato)` senza il primo argomento.

```sql
SELECT nome, date_part('year', age(DATE '2027-06-01', nato))::int AS eta
FROM contatti
WHERE nato IS NOT NULL
ORDER BY nato;
```

```uscita
nome   | eta
Paolo  | 61
Luca   | 47
Marco  | 41
Anna   | 37
Davide | 34
Giulia | 29
Elena  | 25
```

## Trovare un nome scritto male {#ricetta-nome-simile}
sintassi: WHERE similarity(colonna, testo) > soglia
cosa: Con `pg_trgm` misura quanto due testi si somigliano (da 0 a 1) e tiene quelli sopra la soglia.
cerca: fuzzy somiglianza refuso errore ortografico trigrammi pg_trgm approssimata
livello: avanzato
vedi: pg.trgm-similarity

Il valore 0.32 qui è una soglia scelta a mano: alzala per essere più severo.

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
SELECT nome, round(similarity(nome, 'Marko')::numeric, 2) AS somiglianza
FROM contatti
WHERE similarity(nome, 'Marko') > 0.32
ORDER BY somiglianza DESC, nome;
```

```uscita
nome  | somiglianza
Marco | 0.33
```

## Aggiornare con i dati di un’altra tabella {#ricetta-aggiorna-da-tabella}
sintassi: UPDATE tabella SET colonna = altra.colonna FROM altra WHERE …
cosa: `UPDATE … FROM` unisce un’altra tabella all’aggiornamento; `RETURNING` mostra le righe cambiate.
cerca: update from join aggiornare con altra tabella correzione massiva returning
livello: base
vedi: sql.update-sottoquery, pg.returning-update

Nel `WHERE` va sempre il collegamento fra le due tabelle, altrimenti ogni riga si abbina a tutte.

```sql prepara
CREATE TABLE nuove_citta (contatto_id INTEGER PRIMARY KEY, citta TEXT NOT NULL);
INSERT INTO nuove_citta VALUES (5, 'Pisa');
```

```sql
UPDATE contatti SET citta = n.citta
FROM nuove_citta AS n
WHERE contatti.id = n.contatto_id
RETURNING contatti.nome, contatti.citta;
```

```uscita
nome | citta
Sara | Pisa
```

## Togliere gli spazi dai numeri di telefono {#ricetta-solo-cifre}
sintassi: regexp_replace(testo, 'modello', 'sostituto', 'g')
cosa: Sostituisce con una stringa vuota tutti gli spazi trovati dall’espressione regolare; `'g'` vuol dire «tutte le occorrenze».
cerca: pulire telefono regexp_replace espressione regolare spazi cifre normalizzare
livello: base

Per tenere solo le cifre usa `'\D'` al posto di `'\s'`.

```sql
SELECT nome, regexp_replace(telefono, '\s', '', 'g') AS telefono
FROM contatti
WHERE id <= 2
ORDER BY id;
```

```uscita
nome  | telefono
Anna  | 3330000101
Marco | 3330000102
```

## Riempire una tabella di dati di prova {#ricetta-dati-di-prova}
sintassi: CREATE TABLE t AS SELECT … FROM generate_series(1, n)
cosa: Crea mille righe di prova in una sola istruzione, utili per provare indici e piani di esecuzione.
cerca: dati finti test volume generate_series md5 popolare tabella grande
livello: base
vedi: pg.tipo-generate-series

Per numeri a caso usa `random()`; per testi variabili `md5(n::text)`.

```sql
CREATE TABLE prova AS
SELECT n, md5(n::text) AS codice
FROM generate_series(1, 1000) AS n;
SELECT count(*) AS righe, max(n) AS ultimo FROM prova;
```

```uscita
righe | ultimo
1000  | 1000
```
