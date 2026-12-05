---
argomento: ordinare-limitare
titolo: Ordinare e limitare i risultati
intro: ORDER BY, LIMIT e OFFSET: l’ordine delle righe e quante ne vuoi vedere.
---

## ORDER BY: ordinare i risultati {#order-by-asc}
sintassi: SELECT … FROM tabella ORDER BY colonna [ASC | DESC]
cosa: Ordina le righe del risultato per una colonna; senza `ASC` né `DESC` l’ordine è crescente.
cerca: ordinare sort ordine alfabetico crescente asc order by
concetto: sql.ordina
livello: base

Senza `ORDER BY` l’ordine delle righe non è garantito: può cambiare da un motore all’altro e anche tra due esecuzioni.

```sql
SELECT nome, cognome FROM contatti ORDER BY cognome;
```

```uscita
nome   | cognome
Giulia | Amato
Anna   | Bianchi
Sara   | Bruni
Marco  | Conti
Elena  | Costa
Luca   | Ferri
Paolo  | Galli
Davide | Marini
```

## Ordine decrescente: DESC {#order-by-desc}
sintassi: ORDER BY colonna DESC
cosa: Inverte l’ordine: dal valore più alto al più basso, dalla data più recente alla più vecchia.
cerca: decrescente inverso dal più recente dal più grande classifica desc
livello: base

Le righe con `NULL` nella colonna di ordinamento sono state tolte con `IS NOT NULL`: vedi `NULLS LAST` per tenerle.

```sql
SELECT nome, nato
FROM contatti
WHERE nato IS NOT NULL
ORDER BY nato DESC;
```

```uscita
nome   | nato
Elena  | 2001-09-15
Giulia | 1998-02-21
Davide | 1993-04-08
Anna   | 1990-05-12
Marco  | 1985-11-03
Luca   | 1979-07-30
Paolo  | 1965-12-01
```

## Ordinare per più colonne {#order-by-piu-colonne}
sintassi: ORDER BY colonna1, colonna2
cosa: Ordina per la prima colonna e, quando due righe hanno lo stesso valore, per la seconda.
cerca: ordinamento multiplo criteri secondari parità spareggio più colonne
livello: base

Qui le righe con la stessa città si ordinano per cognome.

```sql
SELECT citta, cognome
FROM contatti
WHERE citta IS NOT NULL
ORDER BY citta, cognome;
```

```uscita
citta   | cognome
Bologna | Costa
Milano  | Conti
Milano  | Ferri
Napoli  | Galli
Roma    | Bianchi
Roma    | Marini
Torino  | Amato
```

## Ordinare con direzioni diverse {#order-by-misto}
sintassi: ORDER BY colonna1 ASC, colonna2 DESC
cosa: Ogni colonna ha la sua direzione: la prima in modo crescente, la seconda decrescente.
cerca: asc desc misto direzioni diverse ordinamento combinato gruppo nome
livello: medio

`DESC` vale solo per la colonna che lo precede.

```sql
SELECT nome, gruppo_id
FROM contatti
WHERE gruppo_id IS NOT NULL
ORDER BY gruppo_id, nome DESC;
```

```uscita
nome   | gruppo_id
Paolo  | 1
Anna   | 1
Sara   | 2
Giulia | 2
Elena  | 2
Marco  | 3
Luca   | 3
```

## Ordinare per alias {#order-by-alias}
sintassi: SELECT espressione AS alias … ORDER BY alias
cosa: In `ORDER BY` puoi usare il nome dato con `AS` a una colonna calcolata.
cerca: alias colonna calcolata ordinare per espressione nome assegnato lunghezza
livello: medio

L’alias funziona in `ORDER BY` ma non in `WHERE`.

```sql
SELECT nome, LENGTH(nome) AS lunghezza
FROM contatti
ORDER BY lunghezza DESC, nome;
```

```uscita
nome   | lunghezza
Davide | 6
Giulia | 6
Elena  | 5
Marco  | 5
Paolo  | 5
Anna   | 4
Luca   | 4
Sara   | 4
```

## Ordinare per un calcolo {#order-by-espressione}
sintassi: ORDER BY funzione(colonna)
cosa: `ORDER BY` accetta qualsiasi espressione, anche se non compare nella lista delle colonne.
cerca: ordinare per funzione calcolo lunghezza espressione criterio derivato
livello: medio

Qui i cognomi più lunghi vengono per primi; a parità, l’ordine è alfabetico.

```sql
SELECT cognome
FROM contatti
ORDER BY LENGTH(cognome) DESC, cognome
LIMIT 3;
```

```uscita
cognome
Bianchi
Marini
Amato
```

## Ordinare per posizione della colonna {#order-by-posizione}
sintassi: ORDER BY 2
cosa: Un numero in `ORDER BY` indica la colonna per posizione nell’elenco della `SELECT`, partendo da 1.
cerca: numero colonna posizione indice ordinamento scorciatoia ordinal
livello: medio

È comodo in una query provvisoria, ma fragile: se cambi l’ordine delle colonne, cambia anche l’ordinamento.

```sql
SELECT nome, cognome
FROM contatti
ORDER BY 2 DESC
LIMIT 3;
```

```uscita
nome   | cognome
Davide | Marini
Paolo  | Galli
Luca   | Ferri
```

## NULL all’inizio o alla fine {#order-by-nulls}
sintassi: ORDER BY colonna NULLS FIRST | NULLS LAST
cosa: Decide dove stanno le righe con `NULL`: in cima o in fondo, qualunque sia la direzione.
cerca: null ordine fine inizio valori mancanti nulls last first posizione
livello: avanzato
vedi: mysql.ricetta-null-in-fondo

In ordine crescente senza questa clausola SQLite mette i `NULL` all’inizio e PostgreSQL alla fine. MySQL e MariaDB non la conoscono: lì si scrive `ORDER BY colonna IS NULL, colonna`.

```sql
SELECT nome, citta
FROM contatti
ORDER BY citta NULLS LAST, nome;
```

```uscita
nome   | citta
Elena  | Bologna
Luca   | Milano
Marco  | Milano
Paolo  | Napoli
Anna   | Roma
Davide | Roma
Giulia | Torino
Sara   | NULL
```

## LIMIT: le prime righe {#limit-n}
sintassi: SELECT … ORDER BY … LIMIT n
cosa: Restituisce al massimo `n` righe, le prime secondo l’ordine richiesto.
cerca: prime righe top n massimo righe limitare quante classifica anteprima
concetto: sql.limita
livello: base
vedi: sql.limit-offset

Senza `ORDER BY` «le prime» non vuol dire niente. Lo standard SQL ha anche `FETCH FIRST n ROWS ONLY`, che PostgreSQL accetta e SQLite no.

```sql
SELECT nome FROM contatti ORDER BY id LIMIT 3;
```

```uscita
nome
Anna
Marco
Giulia
```

## OFFSET: saltare le prime righe {#limit-offset}
sintassi: LIMIT n OFFSET m
cosa: Salta le prime `m` righe e poi ne restituisce al massimo `n`: serve per l’impaginazione.
cerca: paginazione pagina successiva saltare skip offset limit scorrimento
concetto: sql.impagina
livello: medio

La pagina `p` (da 0) di dimensione `n` usa `OFFSET p * n`. Con tabelle molto grandi gli `OFFSET` alti sono lenti.

```sql
SELECT id, nome FROM contatti ORDER BY id LIMIT 2 OFFSET 6;
```

```uscita
id | nome
7  | Elena
8  | Davide
```
