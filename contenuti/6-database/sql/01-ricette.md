---
argomento: ricette
titolo: Ricette pronte
intro: Le richieste più comuni sulla rubrica, ognuna completa e da copiare.
---

## Preferiti in ordine alfabetico {#ricetta-preferiti-alfabetico}
sintassi: SELECT colonne FROM tabella WHERE preferito = TRUE ORDER BY cognome, nome
cosa: Elenca i contatti segnati come preferiti, ordinati per cognome e, a parità, per nome.
cerca: preferiti favoriti stella lista ordinata alfabetico cognome booleano vero
livello: base
vedi: sql.where-uguale, sql.order-by-piu-colonne

Il confronto `preferito = TRUE` funziona sia in SQLite sia in PostgreSQL.

```sql
SELECT nome, cognome
FROM contatti
WHERE preferito = TRUE
ORDER BY cognome, nome;
```

```uscita
nome   | cognome
Giulia | Amato
Anna   | Bianchi
Paolo  | Galli
```

## Contare i contatti per città {#ricetta-contatti-per-citta}
sintassi: SELECT citta, COUNT(*) AS quanti FROM contatti GROUP BY citta
cosa: Raggruppa i contatti per città e conta quanti ce ne sono in ognuna, dalla più popolata.
cerca: raggruppare conteggio group by count quanti per città statistica classifica
livello: base
vedi: sql.agg-group-by

Le righe senza città formerebbero un gruppo con `NULL`: il filtro `IS NOT NULL` le esclude.

```sql
SELECT citta, COUNT(*) AS quanti
FROM contatti
WHERE citta IS NOT NULL
GROUP BY citta
ORDER BY quanti DESC, citta;
```

```uscita
citta   | quanti
Milano  | 2
Roma    | 2
Bologna | 1
Napoli  | 1
Torino  | 1
```

## Il contatto con più minuti di chiamata {#ricetta-piu-minuti}
sintassi: SELECT … SUM(minuti) AS totale … GROUP BY contatto ORDER BY totale DESC LIMIT 1
cosa: Somma i minuti delle chiamate di ogni contatto e tiene solo quello con il totale più alto.
cerca: massimo somma sum join classifica top primo chiamate durata maggiore
livello: avanzato

Con `LIMIT 1` un eventuale pareggio mostra un solo contatto: aggiungi un secondo criterio in `ORDER BY` per scegliere.

```sql
SELECT c.nome, c.cognome, SUM(h.minuti) AS totale
FROM contatti AS c
JOIN chiamate AS h ON h.contatto_id = c.id
GROUP BY c.id, c.nome, c.cognome
ORDER BY totale DESC
LIMIT 1;
```

```uscita
nome   | cognome | totale
Giulia | Amato   | 25
```

## Cercare per inizio del nome {#ricetta-inizio-nome}
sintassi: SELECT … WHERE nome LIKE 'Ma%'
cosa: Trova i contatti il cui nome comincia con certe lettere: il segno `%` sta per «qualsiasi seguito di caratteri».
cerca: ricerca prefisso inizia con autocompletamento like cercare lettere
livello: base
vedi: sql.where-like

SQLite ignora le maiuscole nel `LIKE`, PostgreSQL no: scrivi il prefisso con la maiuscola giusta.

```sql
SELECT nome, cognome
FROM contatti
WHERE nome LIKE 'Ma%'
ORDER BY nome;
```

```uscita
nome  | cognome
Marco | Conti
```

## Contatti senza email {#ricetta-senza-email}
sintassi: SELECT … WHERE email IS NULL
cosa: Elenca i contatti per cui l’email non è stata inserita, cioè vale `NULL`.
cerca: mancante vuoto null dati incompleti controllo qualità email assente
livello: base
vedi: sql.where-is-null

```sql
SELECT nome, cognome
FROM contatti
WHERE email IS NULL
ORDER BY nome;
```

```uscita
nome   | cognome
Davide | Marini
```

## Aggiornare il telefono di un contatto {#ricetta-aggiorna-telefono}
sintassi: UPDATE contatti SET telefono = 'numero' WHERE id = n
cosa: Cambia il numero di un solo contatto, scelto con la chiave primaria, e lo rilegge per controllare.
cerca: modificare cambiare numero update where id correggere recapito
livello: base
vedi: sql.update-where

Senza `WHERE` il nuovo numero finirebbe su tutti i contatti.

```sql
UPDATE contatti SET telefono = '333 000 0199' WHERE id = 5;
SELECT nome, telefono FROM contatti WHERE id = 5;
```

```uscita
nome | telefono
Sara | 333 000 0199
```

## Contatti con il nome del gruppo {#ricetta-con-gruppo}
sintassi: SELECT … FROM contatti LEFT JOIN gruppi ON gruppi.id = contatti.gruppo_id
cosa: Affianca a ogni contatto il nome del suo gruppo; chi non ha gruppo resta nell’elenco con `NULL`.
cerca: join unire tabelle left chiave esterna gruppo nome categoria
livello: medio
vedi: sql.join-sinistro

`LEFT JOIN` conserva Davide, che non ha un gruppo; con un `JOIN` semplice sparirebbe.

```sql
SELECT c.nome, c.cognome, g.nome AS gruppo
FROM contatti AS c
LEFT JOIN gruppi AS g ON g.id = c.gruppo_id
ORDER BY c.id;
```

```uscita
nome   | cognome | gruppo
Anna   | Bianchi | Famiglia
Marco  | Conti   | Lavoro
Giulia | Amato   | Amici
Luca   | Ferri   | Lavoro
Sara   | Bruni   | Amici
Paolo  | Galli   | Famiglia
Elena  | Costa   | Amici
Davide | Marini  | NULL
```

## Contatti che non hanno mai chiamato {#ricetta-senza-chiamate}
sintassi: SELECT … WHERE id NOT IN (SELECT contatto_id FROM chiamate)
cosa: Trova i contatti che non compaiono in nessuna riga della tabella `chiamate`.
cerca: assenti mai chiamati not in sottoquery non presenti anti join
livello: avanzato
vedi: sql.sottoquery-not-exists, sql.join-senza-corrispondenza

`NOT IN` dà risultati sbagliati se la sottoquery restituisce un `NULL`; qui `contatto_id` è obbligatoria, quindi è sicuro.

```sql
SELECT nome, cognome
FROM contatti
WHERE id NOT IN (SELECT contatto_id FROM chiamate)
ORDER BY id;
```

```uscita
nome   | cognome
Sara   | Bruni
Elena  | Costa
Davide | Marini
```

## Mostrare «Cognome Nome» in una colonna {#ricetta-nomi-completi}
sintassi: SELECT cognome || ' ' || nome AS nominativo FROM contatti
cosa: Unisce cognome e nome in un solo testo con l’operatore `||`, utile per elenchi e rubriche.
cerca: concatenare unire testi nome completo nominativo etichetta visualizzazione
livello: base
vedi: sql.select-concatena

Se uno dei due valori è `NULL`, il risultato intero è `NULL`. In MySQL e MariaDB `||` non concatena: lì si usa `CONCAT()`.

```sql
SELECT cognome || ' ' || nome AS nominativo
FROM contatti
ORDER BY cognome, nome;
```

```uscita
nominativo
Amato Giulia
Bianchi Anna
Bruni Sara
Conti Marco
Costa Elena
Ferri Luca
Galli Paolo
Marini Davide
```

## Le tre chiamate più recenti {#ricetta-ultime-chiamate}
sintassi: SELECT … ORDER BY giorno DESC LIMIT 3
cosa: Ordina le chiamate dalla più recente e ne tiene soltanto tre.
cerca: ultime recenti cronologia storico limit ordine data decrescente
livello: base

Le date scritte come `AAAA-MM-GG` si ordinano correttamente anche come testo.

```sql
SELECT giorno, contatto_id, minuti
FROM chiamate
ORDER BY giorno DESC
LIMIT 3;
```

```uscita
giorno     | contatto_id | minuti
2027-07-02 | 4           | 9
2027-07-01 | 2           | 18
2027-06-12 | 6           | 3
```

## Le chiamate di un mese con il nome {#ricetta-chiamate-giugno}
sintassi: SELECT … FROM chiamate JOIN contatti … WHERE giorno BETWEEN 'inizio' AND 'fine'
cosa: Unisce le chiamate ai contatti e tiene solo quelle di un intervallo di date, qui giugno 2027.
cerca: periodo mese intervallo date between join chiamate registro nome
livello: medio

`BETWEEN` include entrambi gli estremi.

```sql
SELECT c.nome, h.giorno, h.minuti
FROM chiamate AS h
JOIN contatti AS c ON c.id = h.contatto_id
WHERE h.giorno BETWEEN '2027-06-01' AND '2027-06-30'
ORDER BY h.giorno;
```

```uscita
nome   | giorno     | minuti
Anna   | 2027-06-10 | 7
Giulia | 2027-06-11 | 25
Paolo  | 2027-06-12 | 3
```

## Chi è nato negli anni Novanta {#ricetta-nati-anni-novanta}
sintassi: SELECT … WHERE nato >= 'inizio' AND nato < 'fine'
cosa: Seleziona i contatti con la data di nascita in un decennio, con un intervallo chiuso a sinistra e aperto a destra.
cerca: decennio anno nascita età intervallo date compleanno periodo
livello: medio

Usare `< '2000-01-01'` invece di `<= '1999-12-31'` evita errori se la colonna contiene anche un orario.

```sql
SELECT nome, cognome, nato
FROM contatti
WHERE nato >= '1990-01-01' AND nato < '2000-01-01'
ORDER BY nato;
```

```uscita
nome   | cognome | nato
Anna   | Bianchi | 1990-05-12
Davide | Marini  | 1993-04-08
Giulia | Amato   | 1998-02-21
```

## Aggiungere un contatto e leggere il suo id {#ricetta-inserisci-id}
sintassi: INSERT INTO tabella (colonne) VALUES (valori) RETURNING id
cosa: Inserisce un contatto senza indicare l’`id` e si fa restituire quello che il database ha assegnato.
cerca: nuovo contatto aggiungere id generato returning ultimo inserito autoincrement
livello: medio
vedi: sql.insert-returning

`RETURNING` non esiste in MySQL; MariaDB lo ha solo per `INSERT` e `DELETE`.

```sql
INSERT INTO contatti (nome, cognome, citta)
VALUES ('Irene', 'Rossi', 'Roma')
RETURNING id, nome;
```

```uscita
id | nome
9  | Irene
```

## Eliminare un contatto con le sue chiamate {#ricetta-elimina-contatto}
sintassi: DELETE FROM chiamate WHERE contatto_id = n; DELETE FROM contatti WHERE id = n
cosa: Toglie prima le righe che puntano al contatto e poi il contatto stesso, per non violare la chiave esterna.
cerca: cancellare rimuovere dipendenze figli padre chiave esterna delete ordine
livello: medio
vedi: sql.delete-where

Cancellando prima il contatto, PostgreSQL rifiuta l’operazione finché esistono chiamate collegate; SQLite fa lo stesso solo con `PRAGMA foreign_keys = ON`.

```sql
DELETE FROM chiamate WHERE contatto_id = 4;
DELETE FROM contatti WHERE id = 4;
SELECT COUNT(*) AS rimasti FROM contatti;
```

```uscita
rimasti
7
```

## Il gruppo con più persone {#ricetta-gruppo-piu-persone}
sintassi: SELECT g.nome, COUNT(c.id) … FROM gruppi LEFT JOIN contatti … GROUP BY g.id
cosa: Conta i contatti di ogni gruppo, anche dei gruppi vuoti, e li mette in ordine dal più numeroso.
cerca: dimensione gruppo conteggio persone join left group by classifica membri
livello: avanzato

`COUNT(c.id)` non conta i `NULL`, quindi un gruppo senza contatti vale 0.

```sql
SELECT g.nome, COUNT(c.id) AS persone
FROM gruppi AS g
LEFT JOIN contatti AS c ON c.gruppo_id = g.id
GROUP BY g.id, g.nome
ORDER BY persone DESC, g.nome;
```

```uscita
nome     | persone
Amici    | 3
Famiglia | 2
Lavoro   | 2
```

## Mostrare la rubrica a pagine {#ricetta-pagina-contatti}
sintassi: SELECT … ORDER BY colonna LIMIT dimensione OFFSET saltate
cosa: Restituisce una pagina di righe alla volta: `LIMIT` dice quante, `OFFSET` quante saltarne.
cerca: paginazione pagina successiva scorrere offset limit elenco lungo
livello: base
vedi: sql.limit-offset

Senza `ORDER BY` le pagine non hanno un ordine garantito e possono ripetere o perdere righe.

```sql
SELECT id, nome
FROM contatti
ORDER BY id
LIMIT 3 OFFSET 3;
```

```uscita
id | nome
4  | Luca
5  | Sara
6  | Paolo
```
