---
argomento: jsonb
titolo: JSONB
intro: Salvare, leggere, modificare e indicizzare dati JSON dentro una colonna.
---

## Leggere un campo come testo {#jsonb-testo}
ex: rp:postgresql/5#1
sintassi: colonna ->> 'chiave'
cosa: L’operatore `->>` estrae un campo e lo restituisce come testo, pronto per confronti e ordinamenti.
cerca: json leggere campo chiave testo estrarre freccia jsonb operatore
concetto: json.leggi-campo
livello: base
vedi: pg.jsonb-freccia

Il risultato è sempre `TEXT`: per i numeri aggiungi il cast, per esempio `(dati ->> 'eta')::int`.

```sql prepara
CREATE TABLE preferenze (utente_id INTEGER PRIMARY KEY, dati JSONB NOT NULL);
INSERT INTO preferenze VALUES
  (1, '{"tema":"scuro","lingua":"it","notifiche":{"email":true}}'),
  (2, '{"tema":"chiaro","lingua":"en"}');
```

```sql
SELECT utente_id, dati ->> 'tema' AS tema
FROM preferenze
ORDER BY utente_id;
```

```uscita
utente_id | tema
1         | scuro
2         | chiaro
```

## Leggere un campo restando in JSON {#jsonb-freccia}
sintassi: colonna -> 'chiave'   oppure   colonna -> indice
cosa: L’operatore `->` estrae un campo e lo lascia JSON: si può concatenare per scendere negli oggetti annidati.
cerca: json oggetto annidato freccia chiave indice array elemento jsonb estrarre
livello: base
vedi: pg.jsonb-testo, pg.jsonb-percorso

Con un numero al posto della chiave legge un elemento di un array, partendo da 0.

```sql
SELECT '{"a":{"b":7}}'::jsonb -> 'a' AS oggetto,
       '{"a":{"b":7}}'::jsonb -> 'a' ->> 'b' AS testo;
```

```uscita
oggetto | testo
{"b":7} | 7
```

## Leggere un valore annidato con il percorso {#jsonb-percorso}
sintassi: colonna #>> '{chiave1,chiave2}'
cosa: Scende nel JSON seguendo un percorso: `#>` restituisce JSON, `#>>` testo. I numeri nel percorso sono posizioni di array.
cerca: percorso path annidato profondo json chiavi array elemento jsonb
livello: medio
vedi: pg.jsonb-freccia

Se il percorso non esiste il risultato è `NULL`, non un errore.

```sql
SELECT '{"a":{"b":[10,20,30]}}'::jsonb #>> '{a,b,1}' AS elemento,
       '{"a":{"b":[10,20,30]}}'::jsonb #> '{a,b}' AS elenco;
```

```uscita
elemento | elenco
20       | [10,20,30]
```

## Cercare i JSON che contengono un dato {#jsonb-contiene}
ex: rp:postgresql/5#2
sintassi: colonna @> '{"chiave":"valore"}'
cosa: L’operatore `@>` è vero se il JSON di sinistra contiene quello di destra: il filtro più usato sui `jsonb`.
cerca: contiene filtro where json contain operatore @> cerca coppia chiave valore
livello: base
vedi: pg.jsonb-indice-gin

Un indice GIN rende veloce `@>` anche su milioni di righe.

```sql prepara
CREATE TABLE preferenze (utente_id INTEGER PRIMARY KEY, dati JSONB NOT NULL);
INSERT INTO preferenze VALUES
  (1, '{"tema":"scuro","lingua":"it"}'),
  (2, '{"tema":"chiaro","lingua":"en"}');
```

```sql
SELECT utente_id FROM preferenze
WHERE dati @> '{"tema":"scuro"}';
```

```uscita
utente_id
1
```

## Verificare se esiste una chiave {#jsonb-chiave}
sintassi: colonna ? 'chiave'   ·   ?| array   ·   ?& array
cosa: `?` è vero se la chiave esiste al primo livello; `?|` se ne esiste almeno una dell’elenco, `?&` se esistono tutte.
cerca: esiste chiave json key exists presenza campo operatore punto interrogativo
livello: medio

Alcuni driver usano `?` come segnaposto dei parametri: lì usa `jsonb_exists(dati, 'chiave')`.

```sql
SELECT '{"tema":"scuro","lingua":"it"}'::jsonb ? 'tema' AS ha_tema,
       '{"tema":"scuro"}'::jsonb ? 'lingua' AS ha_lingua,
       '{"tema":"scuro"}'::jsonb ?| ARRAY['lingua', 'tema'] AS una_delle_due;
```

```uscita
ha_tema | ha_lingua | una_delle_due
true    | false     | true
```

## Costruire un oggetto JSON da colonne {#jsonb-build-object}
sintassi: jsonb_build_object('chiave', valore, …)
cosa: Crea un oggetto JSON da coppie chiave e valore: i valori `NULL` diventano `null`.
cerca: costruire oggetto json build_object colonne riga api risposta creare
livello: base
vedi: pg.jsonb-riga

Le chiavi si alternano ai valori: un numero dispari di argomenti dà errore.

```sql
SELECT jsonb_build_object('nome', nome, 'citta', citta) AS contatto
FROM contatti
WHERE id IN (1, 5)
ORDER BY id;
```

```uscita
contatto
{"nome":"Anna","citta":"Roma"}
{"nome":"Sara","citta":null}
```

## Un contatto con le sue chiamate in un solo JSON {#jsonb-annidato}
sintassi: jsonb_build_object('chiave', (SELECT jsonb_agg(…) FROM …))
cosa: Un oggetto con dentro un array preso da un’altra tabella: tutto in una sola query, con un sottoselect correlato.
cerca: annidato json oggetto array sottoquery correlata contatto chiamate una sola ricerca
livello: medio
ex: rp:postgresql/5#6
vedi: pg.jsonb-agg

Se il contatto non ha chiamate, `jsonb_agg` restituisce `NULL` e non un array vuoto: aggiungi `COALESCE(…, '[]')`.

```sql
SELECT jsonb_build_object('nome', c.nome,
         'chiamate', (SELECT jsonb_agg(h.minuti ORDER BY h.id)
                      FROM chiamate AS h WHERE h.contatto_id = c.id)) AS contatto
FROM contatti AS c
WHERE c.id = 1;
```

```uscita
contatto
{"nome":"Anna","chiamate":[12,7]}
```

## Aggregare righe in un array JSON {#jsonb-agg}
ex: rp:postgresql/5#4
sintassi: jsonb_agg(espressione ORDER BY …)
cosa: Raccoglie i valori di più righe in un unico array JSON: serve per rispondere a un’API con una sola riga.
cerca: aggregare array json righe jsonb_agg elenco oggetti raccogliere to_jsonb
livello: medio
vedi: pg.jsonb-riga

Senza `ORDER BY` l’ordine degli elementi non è garantito.

```sql
SELECT jsonb_agg(to_jsonb(g) ORDER BY g.id) AS gruppi
FROM gruppi AS g;
```

```uscita
gruppi
[{"id":1,"nome":"Famiglia"},{"id":2,"nome":"Amici"},{"id":3,"nome":"Lavoro"}]
```

## Cambiare un valore dentro un JSON {#jsonb-set}
sintassi: jsonb_set(dati, '{percorso}', 'nuovo_valore_json', crea_se_manca)
cosa: Restituisce una copia del JSON con un valore sostituito. Il nuovo valore deve essere scritto in JSON: i testi hanno le virgolette.
cerca: modificare aggiornare campo json jsonb_set update percorso sostituire valore
livello: medio
vedi: pg.jsonb-unisci

Un testo va scritto come `'"scuro"'`: apici SQL fuori, virgolette JSON dentro.

```sql prepara
CREATE TABLE preferenze (utente_id INTEGER PRIMARY KEY, dati JSONB NOT NULL);
INSERT INTO preferenze VALUES (2, '{"tema":"chiaro","lingua":"en"}');
```

```sql
UPDATE preferenze SET dati = jsonb_set(dati, '{tema}', '"scuro"')
WHERE utente_id = 2
RETURNING dati;
```

```uscita
dati
{"tema":"scuro","lingua":"en"}
```

## Unire due JSON {#jsonb-unisci}
ex: rp:postgresql/5#5
sintassi: json_a || json_b
cosa: L’operatore `||` unisce due oggetti: le chiavi del secondo sovrascrivono quelle del primo.
cerca: unire merge concatenare json oggetti sovrascrivere aggiungere chiavi operatore
livello: base
vedi: pg.jsonb-set

Il merge è solo al primo livello: un oggetto annidato viene sostituito per intero.

```sql
SELECT '{"tema":"chiaro","lingua":"it"}'::jsonb
       || '{"tema":"scuro","font":"grande"}'::jsonb AS risultato;
```

```uscita
risultato
{"font":"grande","tema":"scuro","lingua":"it"}
```

## Togliere una chiave da un JSON {#jsonb-togli-chiave}
sintassi: dati - 'chiave'   ·   dati #- '{percorso}'
cosa: L’operatore `-` toglie una chiave del primo livello; `#-` ne toglie una a qualsiasi profondità, indicata con un percorso.
cerca: togliere eliminare rimuovere chiave json campo delete operatore meno
livello: medio

Il JSON originale nella tabella non cambia finché non lo salvi con un `UPDATE`.

```sql prepara
CREATE TABLE preferenze (utente_id INTEGER PRIMARY KEY, dati JSONB NOT NULL);
INSERT INTO preferenze VALUES (1, '{"tema":"scuro","lingua":"it","notifiche":{"email":true}}');
```

```sql
SELECT dati - 'lingua' AS senza_lingua,
       dati #- '{notifiche,email}' AS senza_email
FROM preferenze;
```

```uscita
senza_lingua                                | senza_email
{"tema":"scuro","notifiche":{"email":true}} | {"tema":"scuro","lingua":"it","notifiche":{}}
```

## Trasformare un array JSON in righe {#jsonb-array-elementi}
ex: rp:postgresql/5#3
sintassi: jsonb_array_elements_text(array_json)
cosa: Restituisce una riga per ogni elemento di un array JSON: la versione `_text` dà testo, l’altra JSON.
cerca: array json righe espandere elementi unnest jsonb_array_elements text
livello: medio
vedi: pg.array-unnest

È l’equivalente per JSON di `unnest` per gli array.

```sql
SELECT gruppo
FROM jsonb_array_elements_text('["Amici","Lavoro"]'::jsonb) AS gruppo;
```

```uscita
gruppo
Amici
Lavoro
```

## Cercare dentro il JSON con jsonpath {#jsonb-path-query}
sintassi: jsonb_path_query(dati, '$.percorso ? (@ > 6)')
cosa: Applica un’espressione jsonpath: percorso e filtro in una sola stringa, con `@` per l’elemento corrente.
cerca: jsonpath path query filtro json espressione elementi condizione jsonb_path
livello: avanzato
da: PostgreSQL 12

Con `jsonb_path_exists` ottieni solo vero o falso, comodo nel `WHERE`.

```sql
SELECT jsonb_path_query('{"voti":[5,8,9]}', '$.voti[*] ? (@ > 6)') AS voto;
```

```uscita
voto
8
9
```

## Una riga di tabella come JSON {#jsonb-riga}
sintassi: to_jsonb(riga)
cosa: Converte un’intera riga in un oggetto JSON con tutte le colonne: pratico per esportare o registrare i dati.
cerca: riga json to_jsonb row_to_json convertire tabella oggetto esportare log
livello: medio
vedi: pg.jsonb-agg

`to_jsonb(t)` accetta l’alias della tabella come se fosse un valore.

```sql
SELECT to_jsonb(g) AS gruppo
FROM gruppi AS g
WHERE g.id = 1;
```

```uscita
gruppo
{"id":1,"nome":"Famiglia"}
```

## Un indice GIN per i JSONB {#jsonb-indice-gin}
ex: rp:postgresql/7#3
sintassi: CREATE INDEX nome ON tabella USING gin (colonna)
cosa: Un indice GIN rende veloci le ricerche con `@>` e `?` su una colonna `jsonb`, indicizzando ogni chiave e valore.
cerca: indice gin jsonb veloce ricerca contiene performance jsonb_path_ops velocità
livello: avanzato
vedi: pg.indice-gin-array

`USING gin (dati jsonb_path_ops)` è più piccolo e veloce, ma supporta solo `@>`.

```sql prepara
CREATE TABLE preferenze (utente_id INTEGER PRIMARY KEY, dati JSONB NOT NULL);
```

```sql
CREATE INDEX preferenze_dati_idx ON preferenze USING gin (dati);
SELECT indexdef FROM pg_indexes WHERE indexname = 'preferenze_dati_idx';
```

```uscita
indexdef
CREATE INDEX preferenze_dati_idx ON public.preferenze USING gin (dati)
```
