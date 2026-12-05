---
argomento: array
titolo: Array
intro: Più valori nella stessa colonna: crearli, cercarci dentro, aggregarli e aprirli in righe.
---

## Creare un array {#array-crea}
ex: rp:postgresql/2#7
sintassi: ARRAY[valore1, valore2]   oppure   '{valore1,valore2}'::tipo[]
cosa: Un array è un elenco ordinato di valori dello stesso tipo, con la sintassi `ARRAY[…]` o come testo tra graffe.
cerca: array lista elenco creare costruttore graffe tipo[] valori multipli
concetto: lista.crea
livello: base
vedi: pg.array-colonna

Un tipo seguito da `[]` è il tipo array: `text[]`, `int[]`.

```sql
SELECT ARRAY['Anna', 'Marco'] AS nomi,
       '{1,2,3}'::int[] AS numeri;
```

```uscita
nomi         | numeri
{Anna,Marco} | {1,2,3}
```

## Una colonna di tipo array {#array-colonna}
sintassi: colonna tipo[]
cosa: Una colonna può contenere un array: comoda per etichette e piccole liste che non meritano una tabella a parte.
cerca: colonna array tag etichette text[] salvare lista campo multivalore
livello: base
vedi: pg.indice-gin-array

Per elenchi grandi o da collegare ad altri dati è meglio una tabella separata con una chiave esterna.

```sql
CREATE TABLE articoli (titolo TEXT, tag TEXT[]);
INSERT INTO articoli VALUES ('Guida', ARRAY['sql', 'pg']), ('Note', '{db}');
SELECT titolo, tag FROM articoli ORDER BY titolo;
```

```uscita
titolo | tag
Guida  | {sql,pg}
Note   | {db}
```

## Leggere un elemento o una fetta {#array-indice}
sintassi: array[posizione]   ·   array[da:a]
cosa: Gli array di PostgreSQL partono da 1: con due posizioni separate da due punti si ottiene una fetta.
cerca: elemento posizione indice fetta slice sottoarray primo array[1] estrarre
concetto: lista.leggi
livello: base

Una posizione fuori dall’array dà `NULL`, non un errore.

```sql
SELECT (ARRAY['a', 'b', 'c'])[1] AS primo,
       (ARRAY['a', 'b', 'c'])[2:3] AS fetta;
```

```uscita
primo | fetta
a     | {b,c}
```

## Filtrare con un elenco di valori {#array-any}
sintassi: colonna = ANY (array)
cosa: È vero se il valore è uguale ad almeno un elemento dell’array: come `IN`, ma accetta un array passato come parametro.
cerca: any in elenco valori filtro where array parametro uguale uno dei
livello: base
vedi: sql.where-in

Con un driver passi un solo parametro array al posto di costruire un `IN (…)` di lunghezza variabile.

```sql
SELECT nome FROM contatti
WHERE citta = ANY (ARRAY['Roma', 'Milano'])
ORDER BY nome;
```

```uscita
nome
Anna
Davide
Luca
Marco
```

## Raccogliere righe in un array {#array-agg}
sintassi: array_agg(espressione ORDER BY …)
cosa: Funzione di aggregazione che unisce i valori di più righe in un solo array: l’opposto di `unnest`.
cerca: aggregare array_agg raccogliere righe elenco group by lista valori
livello: base
vedi: pg.array-unnest, pg.ricetta-nomi-in-riga

Con `ORDER BY` dentro la funzione l’ordine è stabile.

```sql
SELECT g.nome AS gruppo, array_agg(c.nome ORDER BY c.nome) AS persone
FROM gruppi AS g
JOIN contatti AS c ON c.gruppo_id = g.id
GROUP BY g.id
ORDER BY g.nome;
```

```uscita
gruppo   | persone
Amici    | {Elena,Giulia,Sara}
Famiglia | {Anna,Paolo}
Lavoro   | {Luca,Marco}
```

## Trasformare un array in righe {#array-unnest}
sintassi: unnest(array)   ·   unnest(array) WITH ORDINALITY
cosa: Restituisce una riga per ogni elemento; con `WITH ORDINALITY` aggiunge anche la posizione.
cerca: unnest espandere array righe elementi ordinality posizione scomporre
livello: medio
vedi: pg.array-agg

`WITH ORDINALITY` numera da 1.

```sql
SELECT t.lettera, t.posto
FROM unnest(ARRAY['x', 'y', 'z']) WITH ORDINALITY AS t(lettera, posto);
```

```uscita
lettera | posto
x       | 1
y       | 2
z       | 3
```

## Contenimento e sovrapposizione {#array-contiene}
sintassi: a @> b   ·   a <@ b   ·   a && b
cosa: `@>` dice se a contiene tutti gli elementi di b, `<@` il contrario, `&&` se hanno almeno un elemento in comune.
cerca: contiene sovrapposti intersezione array operatori in comune tag cerca @> &&
livello: medio
vedi: pg.indice-gin-array

L’ordine e i duplicati non contano.

```sql
SELECT ARRAY[1, 2, 3] @> ARRAY[2, 3] AS contiene,
       ARRAY[1, 2] <@ ARRAY[1, 2, 3] AS dentro,
       ARRAY[1, 2] && ARRAY[2, 9] AS in_comune;
```

```uscita
contiene | dentro | in_comune
true     | true   | true
```

## Contare gli elementi e trovarne uno {#array-lunghezza}
sintassi: array_length(array, 1)   ·   cardinality(array)   ·   array_position(array, valore)
cosa: `array_length` e `cardinality` danno il numero di elementi; `array_position` la posizione della prima occorrenza.
cerca: lunghezza conta elementi array_length cardinality posizione indice trovare
concetto: lista.lunghezza
livello: base

Il secondo argomento di `array_length` è la dimensione: negli array semplici è sempre 1.

```sql
SELECT array_length(ARRAY[10, 20, 30], 1) AS lunghezza,
       cardinality(ARRAY[10, 20, 30]) AS totale,
       array_position(ARRAY['a', 'b', 'c'], 'b') AS posizione;
```

```uscita
lunghezza | totale | posizione
3         | 3      | 2
```

## Aggiungere e togliere elementi {#array-aggiungi}
sintassi: array_append(a, x)   ·   a || b   ·   array_remove(a, x)
cosa: Le funzioni sugli array restituiscono un nuovo array: `array_append` aggiunge in fondo, `||` unisce, `array_remove` toglie ogni occorrenza.
cerca: aggiungere append push togliere remove unire array concatenare elemento
concetto: lista.aggiungi-fondo
livello: base

Per salvare il cambiamento serve un `UPDATE … SET tag = array_append(tag, 'nuovo')`.

```sql
SELECT array_append(ARRAY[1, 2], 3) AS fondo,
       ARRAY[0] || ARRAY[1, 2] AS unione,
       array_remove(ARRAY[1, 2, 3, 2], 2) AS senza;
```

```uscita
fondo   | unione  | senza
{1,2,3} | {0,1,2} | {1,3}
```

## Da array a testo e da testo ad array {#array-testo}
sintassi: array_to_string(array, separatore)   ·   string_to_array(testo, separatore)
cosa: Unisce gli elementi in un testo con un separatore, oppure divide un testo in un array.
cerca: array testo join split dividere unire separatore stringa implode explode
concetto: testo.unisci-lista
livello: base
vedi: sql.select-concatena

Elementi `NULL` vengono saltati da `array_to_string`, a meno che indichi un terzo argomento da usare al loro posto.

```sql
SELECT array_to_string(ARRAY['Anna', 'Marco'], ', ') AS testo,
       string_to_array('a,b,c', ',') AS elenco;
```

```uscita
testo       | elenco
Anna, Marco | {a,b,c}
```
