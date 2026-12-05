---
argomento: funzioni
titolo: Funzioni di SQLite
intro: Date, JSON, testi e le altre funzioni che SQLite ha già dentro.
---

## Aggiungere giorni, mesi e anni a una data {#data-modificatori}
sintassi: date(data, '+N days', '-N months', '+N years')
cosa: Dopo la data si possono mettere uno o più modificatori testuali, applicati da sinistra a destra.
cerca: aggiungere sottrarre giorni mesi anni modificatore date add interval
concetto: data.aggiungi
livello: base
vedi: sqlite.data-inizio-fine, sqlite.data-differenza
ex: rp:sqlite/3#3

Aggiungere un mese al 31 gennaio dà il 3 marzo, perché il giorno inesistente trabocca nel mese dopo.

```sql
SELECT date('2027-05-28', '+7 days') AS dopo,
  date('2027-05-28', '-1 month') AS mese_prima,
  date('2027-05-28', '+1 year') AS anno_dopo;
```

```uscita
dopo       | mese_prima | anno_dopo
2027-06-04 | 2027-04-28 | 2028-05-28
```

## Primo e ultimo giorno del mese {#data-inizio-fine}
sintassi: date(data, 'start of month', '+1 month', '-1 day')
cosa: `start of month` e `start of year` portano al primo giorno; per l’ultimo giorno del mese vai al mese dopo e torna indietro di uno.
cerca: inizio fine mese anno start of month ultimo giorno calendario
livello: base
vedi: sqlite.data-modificatori

```sql
SELECT date('2027-05-12', 'start of month') AS primo,
  date('2027-05-12', 'start of month', '+1 month', '-1 day') AS ultimo,
  date('2027-05-12', 'start of year') AS anno;
```

```uscita
primo      | ultimo     | anno
2027-05-01 | 2027-05-31 | 2027-01-01
```

## Giorno della settimana {#data-giorno-settimana}
sintassi: strftime('%w', data) · date(data, 'weekday N')
cosa: `%w` dà il numero del giorno (0 domenica, 1 lunedì…); `weekday N` sposta in avanti fino al prossimo giorno N, restando se è già quello.
cerca: weekday lunedì domenica settimana giorno numero prossimo
concetto: data.giorno-settimana
livello: medio
vedi: sqlite.data-formato-it

```sql
SELECT strftime('%w', '2027-05-12') AS numero,
  date('2027-05-12', 'weekday 1') AS prossimo_lunedi;
```

```uscita
numero | prossimo_lunedi
3      | 2027-05-17
```

## Giorni tra due date {#data-differenza}
sintassi: julianday(data1) - julianday(data2)
cosa: `julianday()` converte una data in un numero di giorni: sottraendo due valori si ottiene la distanza in giorni.
cerca: differenza giorni tra date julianday intervallo datediff durata
concetto: data.differenza
livello: base
vedi: sqlite.eta-da-nascita
ex: rp:sqlite/3#4

Moltiplica per 24 per le ore e per 86400 per i secondi.

```sql
SELECT CAST(julianday('2027-05-12')
  - julianday('2027-05-01') AS INTEGER) AS giorni;
```

```uscita
giorni
11
```

## Data all’italiana {#data-formato-it}
sintassi: strftime('%d/%m/%Y', data)
cosa: `strftime` compone un testo con i pezzi della data: `%d` giorno, `%m` mese, `%Y` anno, `%H` ore, `%M` minuti, `%S` secondi.
cerca: formato data italiana format giorno mese anno ora strftime
concetto: data.formatta
livello: base
vedi: sqlite.data-giorno-settimana
ex: rp:sqlite/3#2

```sql
SELECT strftime('%d/%m/%Y', '2027-05-12') AS giorno,
  strftime('%H:%M', '2027-05-12 10:30:45') AS ora;
```

```uscita
giorno     | ora
12/05/2027 | 10:30
```

## Ora locale e ora UTC {#data-locale}
sintassi: datetime(data, 'localtime') · datetime(data, 'utc')
cosa: SQLite lavora in UTC; `localtime` converte nel fuso del computer, `utc` fa il percorso inverso.
cerca: fuso orario timezone localtime utc conversione ora legale
concetto: data.fuso-orario
livello: medio
uscita: varia
vedi: sqlite.data-di-oggi

Il risultato dipende dal fuso del computer su cui gira.

```sql
SELECT datetime('2027-05-12 10:00', 'localtime') AS locale,
  datetime('2027-05-12 10:00', 'utc') AS utc;
```

## Righe degli ultimi 30 giorni {#data-ultimi-giorni}
sintassi: WHERE data >= date('now', '-30 days')
cosa: Confronta il testo della data con il risultato di `date()`: funziona perché il formato `AAAA-MM-GG` si ordina come il tempo.
cerca: ultimi giorni recenti filtro intervallo ultimo mese settimana now
livello: base
vedi: sqlite.tipi-date-testo, sql.where-date-intervallo

Qui la data di riferimento è fissa per avere sempre lo stesso risultato: al suo posto metti `'now'`.

```sql
SELECT giorno, minuti FROM chiamate
WHERE giorno >= date('2027-07-02', '-30 days')
ORDER BY giorno;
```

```uscita
giorno     | minuti
2027-06-10 | 7
2027-06-11 | 25
2027-06-12 | 3
2027-07-01 | 18
2027-07-02 | 9
```

## Leggere un valore da un JSON {#json-estrai}
sintassi: json_extract(testo, '$.percorso') · testo -> '$.percorso' · testo ->> '$.percorso'
cosa: `json_extract` e `->>` restituiscono il valore SQL; `->` restituisce un pezzo di JSON, con le virgolette se è un testo.
cerca: json extract freccia percorso path campo leggere oggetto array
concetto: json.leggi-campo
livello: base
da: SQLite 3.38
vedi: sqlite.json-each, sqlite.impostazioni-json
ex: rp:sqlite/5#1

Il percorso parte da `$`: `$.a.b[1]` è il secondo elemento dell’array `b`.

```sql
SELECT json_extract('{"a":{"b":[10,20,30]}}', '$.a.b[1]') AS estratto,
  '{"a":{"b":[10,20,30]}}' -> '$.a.b' AS pezzo,
  '{"a":{"b":[10,20,30]}}' ->> '$.a.b[2]' AS valore;
```

```uscita
estratto | pezzo      | valore
20       | [10,20,30] | 30
```

## Costruire un oggetto o un array JSON {#json-costruisci}
sintassi: json_object(chiave, valore, …) · json_array(valore, …)
cosa: Crea testo JSON da valori SQL; i valori che sono già JSON si annidano con un’altra chiamata a `json_object` o `json_array`.
cerca: json_object json_array creare costruire oggetto elenco serializzare
livello: medio
vedi: sqlite.json-aggrega

```sql
SELECT json_object('nome', nome, 'tag', json_array('a', 1)) AS riga
FROM contatti
WHERE id = 1;
```

```uscita
riga
{"nome":"Anna","tag":["a",1]}
```

## Trasformare un JSON in righe {#json-each}
sintassi: json_each(testo) · json_tree(testo)
cosa: Funzione di tabella: ogni elemento di un array o ogni coppia di un oggetto diventa una riga con `key` e `value`.
cerca: json_each righe espandere unnest array oggetto elenco chiavi
livello: base
vedi: sqlite.json-estrai
ex: rp:sqlite/5#2

Per un array `key` è la posizione, per un oggetto è il nome.

```sql
SELECT j.key AS chiave, j.value AS valore
FROM json_each('{"tema":"scuro","corpo":14}') AS j
ORDER BY j.key;
```

```uscita
chiave | valore
corpo  | 14
tema   | scuro
```

## Modificare un JSON {#json-modifica}
sintassi: json_set · json_insert · json_replace · json_remove (testo, '$.percorso', valore)
cosa: `json_set` scrive sempre, `json_insert` solo se manca, `json_replace` solo se esiste, `json_remove` toglie il campo.
cerca: json_set json_insert json_replace json_remove modificare aggiornare campo patch
livello: medio
vedi: sqlite.impostazioni-json
ex: rp:sqlite/5#4

Nessuna di queste funzioni cambia il testo originale: restituiscono un testo nuovo da salvare con `UPDATE`.

```sql
SELECT json_set('{"a":1}', '$.a', 9, '$.b', 2) AS imposta,
  json_insert('{"a":1}', '$.a', 9, '$.b', 2) AS inserisci,
  json_replace('{"a":1}', '$.a', 9, '$.b', 2) AS sostituisci,
  json_remove('{"a":1,"b":2}', '$.a') AS rimuovi;
```

```uscita
imposta       | inserisci     | sostituisci | rimuovi
{"a":9,"b":2} | {"a":1,"b":2} | {"a":9}     | {"b":2}
```

## Righe in un unico JSON {#json-aggrega}
sintassi: json_group_array(valore) · json_group_object(chiave, valore)
cosa: Funzioni di aggregazione: mettono i valori di un gruppo in un array JSON o le coppie in un oggetto JSON.
cerca: json_group_array json_group_object aggregare raggruppare mappa dizionario
livello: medio
vedi: sqlite.esporta-json, sqlite.json-costruisci

```sql
SELECT json_group_object(nome, citta) AS mappa
FROM (SELECT nome, citta FROM contatti WHERE id <= 3 ORDER BY id);
```

```uscita
mappa
{"Anna":"Roma","Marco":"Milano","Giulia":"Torino"}
```

## Controllare un JSON {#json-controlla}
sintassi: json_valid(testo) · json_type(testo, percorso) · json_array_length(testo)
cosa: Dicono se un testo è un JSON corretto, di che tipo è un suo pezzo e quanti elementi ha un array.
cerca: json_valid validare json_type tipo lunghezza array controllo errore
concetto: json.valida
livello: medio
vedi: sqlite.json-estrai

Con `CHECK (json_valid(colonna))` una colonna rifiuta i JSON rotti.

```sql
SELECT json_valid('{"a":1}') AS valido,
  json_valid('{') AS rotto,
  json_type('{"a":[1,2]}', '$.a') AS tipo,
  json_array_length('[1,2,3]') AS lunghezza;
```

```uscita
valido | rotto | tipo  | lunghezza
1      | 0     | array | 3
```

## Comporre un testo con printf {#testo-printf}
sintassi: printf(formato, valori…) · format(formato, valori…)
cosa: Come `printf` del C: `%d` interi, `%f` reali, `%s` testi, con larghezza e zeri; `format` è lo stesso con un altro nome.
cerca: printf format formattare numeri riempire zeri allineare stringa
livello: medio
da: SQLite 3.38
vedi: sqlite.testo-instr

```sql
SELECT printf('%08.3f', 3.14159) AS reale,
  printf('%5d|%-5d|', 42, 42) AS interi,
  format('%s ha %d anni', 'Anna', 37) AS frase;
```

```uscita
reale    | interi       | frase
0003.142 |    42|42   | | Anna ha 37 anni
```

## Cercare dentro un testo {#testo-instr}
sintassi: instr(testo, cercato) · substr(testo, inizio, lunghezza)
cosa: `instr` dà la posizione (da 1) della prima occorrenza, 0 se manca; con `substr` si ritaglia la parte che segue.
cerca: instr substr posizione sottostringa cercare indexof estrarre email dominio
livello: base
vedi: sqlite.testo-printf, sql.funzione-substr

```sql
SELECT instr(email, '@') AS posizione,
  substr(email, 1, instr(email, '@') - 1) AS utente,
  substr(email, instr(email, '@') + 1) AS dominio
FROM contatti
WHERE id = 1;
```

```uscita
posizione | utente | dominio
5         | anna   | example.com
```

## Gestire i valori mancanti {#nulli-iif}
sintassi: coalesce(a, b, …) · iif(condizione, se_vero, se_falso) · nullif(a, b)
cosa: `coalesce` sceglie il primo valore non `NULL`, `iif` è un `CASE` in versione corta, `nullif` restituisce `NULL` quando i due valori sono uguali.
cerca: coalesce ifnull iif null valore predefinito condizionale case
concetto: sql.sostituisci-null
livello: base
da: SQLite 3.32
vedi: sqlite.tipi-confronto, sql.funzione-coalesce, sql.case-cercato

`ifnull(a, b)` è la forma a due argomenti di `coalesce`.

```sql
SELECT nome,
  coalesce(citta, 'sconosciuta') AS citta,
  iif(email IS NULL, 'manca', 'ok') AS email
FROM contatti
WHERE id IN (1, 5, 8)
ORDER BY id;
```

```uscita
nome   | citta       | email
Anna   | Roma        | ok
Sara   | sconosciuta | ok
Davide | Roma        | manca
```

## Unire i valori di un gruppo in un testo {#aggrega-group-concat}
sintassi: group_concat(valore, separatore ORDER BY valore)
cosa: Aggregazione che incolla i valori di un gruppo in un solo testo; con `ORDER BY` dentro la funzione decidi l’ordine.
cerca: group_concat concatenare gruppo elenco virgola raggruppare string_agg
livello: medio
da: SQLite 3.44
vedi: sqlite.json-aggrega
ex: rp:sqlite/4#5

Senza `ORDER BY` dentro la funzione l’ordine dei valori non è garantito.

```sql
SELECT g.nome AS gruppo,
  group_concat(c.nome, ', ' ORDER BY c.nome) AS persone
FROM gruppi AS g
JOIN contatti AS c ON c.gruppo_id = g.id
GROUP BY g.id
ORDER BY g.id;
```

```uscita
gruppo   | persone
Famiglia | Anna, Paolo
Amici    | Elena, Giulia, Sara
Lavoro   | Luca, Marco
```

## Arrotondare e fare i calcoli {#matematica}
sintassi: round(numero, cifre) · abs(n) · max(a, b, …) · min(a, b, …)
cosa: Con due interi `/` fa la divisione intera: per il risultato decimale uno dei due deve essere reale. `max` e `min` con più argomenti scelgono tra i valori.
cerca: round abs max min divisione intera resto modulo calcoli numeri sqrt
livello: base
vedi: sqlite.riga-casuale, sql.funzione-round

Le funzioni `sqrt`, `pow`, `ceil`, `floor` e simili esistono se la build include le funzioni matematiche.

```sql
SELECT round(2.567, 1) AS arrotondato,
  max(3, 9, 5) AS massimo,
  7 / 2 AS intero,
  7 / 2.0 AS reale,
  7 % 3 AS resto;
```

```uscita
arrotondato | massimo | intero | reale | resto
2.6         | 9       | 3      | 3.5   | 1
```

## LIKE e GLOB {#like-glob}
sintassi: testo LIKE 'a%' · testo GLOB 'A*'
cosa: `LIKE` usa `%` e `_` e ignora le maiuscole ASCII; `GLOB` usa `*`, `?` e `[…]` e distingue le maiuscole.
cerca: like glob jolly wildcard cercare pattern maiuscole minuscole
concetto: sql.filtra-testo
livello: base
vedi: sqlite.cerca-senza-maiuscole, sql.where-like
ex: rp:sqlite/4#3

```sql
SELECT 'Anna' LIKE 'anna' AS come,
  'Anna' GLOB 'anna' AS glob_minuscolo,
  'Anna' GLOB 'A*' AS glob_stella;
```

```uscita
come | glob_minuscolo | glob_stella
1    | 0              | 1
```
