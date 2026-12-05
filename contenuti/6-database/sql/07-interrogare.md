---
argomento: interrogare
titolo: Leggere i dati con SELECT
intro: Scegliere le colonne, dare loro un nome, calcolare valori e togliere i doppioni.
---

## SELECT di alcune colonne {#select-colonne}
sintassi: SELECT colonna1, colonna2 FROM tabella
cosa: Legge solo le colonne indicate, nell’ordine in cui le scrivi, per tutte le righe della tabella.
cerca: leggere interrogare query proiezione colonne scegliere campi estrarre
livello: base
vedi: sql.select-tutto

Senza `ORDER BY` l’ordine delle righe non è garantito: qui è fissato con `id`.

```sql
SELECT nome, cognome FROM contatti ORDER BY id;
```

```uscita
nome   | cognome
Anna   | Bianchi
Marco  | Conti
Giulia | Amato
Luca   | Ferri
Sara   | Bruni
Paolo  | Galli
Elena  | Costa
Davide | Marini
```

## SELECT di tutte le colonne {#select-tutto}
sintassi: SELECT * FROM tabella
cosa: L’asterisco legge tutte le colonne, nell’ordine in cui la tabella le ha definite.
cerca: asterisco star tutto tutte le colonne contenuto completo leggere tabella
concetto: sql.leggi-tutto
livello: base

Va bene per guardare i dati; nel codice dei programmi elenca le colonne, così una colonna aggiunta domani non cambia il risultato.

```sql
SELECT * FROM chiamate ORDER BY id;
```

```uscita
id | contatto_id | giorno     | minuti
1  | 1           | 2027-05-03 | 12
2  | 2           | 2027-05-04 | 4
3  | 1           | 2027-06-10 | 7
4  | 3           | 2027-06-11 | 25
5  | 6           | 2027-06-12 | 3
6  | 2           | 2027-07-01 | 18
7  | 4           | 2027-07-02 | 9
```

## Rinominare una colonna nel risultato {#select-alias-colonna}
sintassi: SELECT colonna AS nuovo_nome FROM tabella
cosa: `AS` dà un nome diverso alla colonna del risultato, senza cambiare la tabella.
cerca: alias rinominare intestazione etichetta as nome colonna risultato
concetto: sql.alias
livello: base

```sql
SELECT nome AS prenome, cognome AS famiglia
FROM contatti
WHERE id = 1;
```

```uscita
prenome | famiglia
Anna    | Bianchi
```

## Dare un alias a una tabella {#select-alias-tabella}
sintassi: SELECT alias.colonna FROM tabella AS alias
cosa: Un nome breve per la tabella rende le query più corte e serve a distinguere le colonne quando le tabelle sono più di una.
cerca: alias tabella prefisso nome qualificato scorciatoia qualificare colonna
livello: medio
vedi: sql.ricetta-con-gruppo

```sql
SELECT c.nome, c.citta
FROM contatti AS c
WHERE c.id <= 2
ORDER BY c.id;
```

```uscita
nome  | citta
Anna  | Roma
Marco | Milano
```

## Alias con spazi o maiuscole {#select-alias-spazi}
sintassi: SELECT colonna AS "nome con spazi"
cosa: Le virgolette doppie permettono un alias con spazi, maiuscole o caratteri speciali.
cerca: virgolette doppie identificatore quotato spazio maiuscole intestazione alias
livello: medio

Le virgolette doppie delimitano i nomi, quelle singole i testi: non vanno confuse.

```sql
SELECT nome AS "nome di battesimo" FROM contatti WHERE id = 1;
```

```uscita
nome di battesimo
Anna
```

## Colonne calcolate {#select-espressione}
sintassi: SELECT colonna * 60 AS risultato FROM tabella
cosa: Nella lista delle colonne puoi scrivere calcoli sui valori della riga; dai sempre un alias al risultato.
cerca: espressione calcolo aritmetica colonna calcolata operazioni formula derivata
livello: base

Senza alias, ogni motore sceglie un nome diverso per la colonna calcolata.

```sql
SELECT id, minuti, minuti * 60 AS secondi
FROM chiamate
ORDER BY id
LIMIT 3;
```

```uscita
id | minuti | secondi
1  | 12     | 720
2  | 4      | 240
3  | 7      | 420
```

## DISTINCT: togliere i doppioni {#select-distinct}
sintassi: SELECT DISTINCT colonna FROM tabella
cosa: Restituisce ogni valore una volta sola, anche se la tabella lo contiene in più righe.
cerca: distinct doppioni duplicati valori unici univoci elenco senza ripetizioni
concetto: sql.distinti
livello: base

`DISTINCT` considera `NULL` come un valore: il filtro `IS NOT NULL` lo toglie.

```sql
SELECT DISTINCT citta
FROM contatti
WHERE citta IS NOT NULL
ORDER BY citta;
```

```uscita
citta
Bologna
Milano
Napoli
Roma
Torino
```

## DISTINCT su più colonne {#select-distinct-colonne}
sintassi: SELECT DISTINCT colonna1, colonna2 FROM tabella
cosa: Toglie i doppioni considerando le colonne insieme: sparisce solo la riga uguale a un’altra in ogni colonna.
cerca: distinct coppie combinazioni uniche più colonne doppioni righe
livello: avanzato

Marco e Luca sono entrambi di Milano nel gruppo 3, quindi compaiono una volta. `NULLS LAST` mette `NULL` in fondo in entrambi i motori.

```sql
SELECT DISTINCT citta, gruppo_id
FROM contatti
WHERE citta IN ('Roma', 'Milano')
ORDER BY citta, gruppo_id NULLS LAST;
```

```uscita
citta  | gruppo_id
Milano | 3
Roma   | 1
Roma   | NULL
```

## Concatenare testi con || {#select-concatena}
sintassi: SELECT testo1 || ' ' || testo2 AS risultato
cosa: L’operatore `||` unisce due testi in uno; i pezzi fissi si scrivono tra apici.
cerca: concatenare unire testi stringhe nome completo operatore pipe giuntura
concetto: testo.concatena
livello: base
vedi: mysql.differenza-concat

In MySQL e MariaDB `||` è di norma un `OR`: lì si scrive `CONCAT(nome, ' ', cognome)`.

```sql
SELECT nome || ' ' || cognome AS nominativo
FROM contatti
ORDER BY id
LIMIT 3;
```

```uscita
nominativo
Anna Bianchi
Marco Conti
Giulia Amato
```

## Concatenare con un NULL {#select-concatena-null}
sintassi: testo || NULL → NULL
cosa: Se un solo pezzo è `NULL`, l’intera concatenazione diventa `NULL`.
cerca: null concatenazione risultato vuoto sparisce valore mancante testo unito
livello: medio
vedi: sql.funzione-coalesce

Per evitarlo sostituisci il `NULL` con `COALESCE(colonna, '')`.

```sql
SELECT nome, nome || ' - ' || citta AS riga
FROM contatti
WHERE id IN (4, 5)
ORDER BY id;
```

```uscita
nome | riga
Luca | Luca - Milano
Sara | NULL
```

## SELECT senza FROM {#select-senza-from}
sintassi: SELECT espressione
cosa: Una `SELECT` può calcolare valori senza leggere nessuna tabella: serve a provare un calcolo o una funzione.
cerca: calcolatrice prova espressione costante valore senza tabella test funzione
livello: base

```sql
SELECT 2 + 3 AS somma, 'ciao' AS saluto;
```

```uscita
somma | saluto
5     | ciao
```

## Commenti nel codice SQL {#select-commenti}
sintassi: -- commento di riga · /* commento su più righe */
cosa: Il testo dopo `--` fino a fine riga, o tra `/*` e `*/`, viene ignorato dal database.
cerca: commento note spiegazione documentare disattivare codice trattini
livello: base

Un commento davanti a una riga è anche il modo più veloce per disattivarla mentre provi una query.

```sql
-- elenco dei gruppi
SELECT nome /* solo il nome */ FROM gruppi ORDER BY nome;
```

```uscita
nome
Amici
Famiglia
Lavoro
```
