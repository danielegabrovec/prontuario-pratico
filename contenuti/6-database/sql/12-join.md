---
argomento: join
titolo: Unire più tabelle
intro: INNER, LEFT, RIGHT, FULL e CROSS JOIN, self-join, più tabelle insieme e righe senza corrispondenza.
---

## Unire due tabelle {#join-interno}
sintassi: SELECT … FROM a INNER JOIN b ON a.chiave = b.chiave
cosa: `INNER JOIN` abbina le righe delle due tabelle con una condizione e tiene solo le coppie che si corrispondono.
cerca: inner join unire collegare tabelle chiave esterna on abbinare
concetto: sql.unisci-tabelle
livello: base
vedi: sql.join-alias, sql.join-sinistro

`JOIN` da solo vuol dire `INNER JOIN`. I contatti senza chiamate non compaiono nel risultato.

```sql
SELECT c.nome, h.minuti
FROM contatti c
INNER JOIN chiamate h ON h.contatto_id = c.id
ORDER BY h.id;
```

```uscita
nome   | minuti
Anna   | 12
Marco  | 4
Anna   | 7
Giulia | 25
Paolo  | 3
Marco  | 18
Luca   | 9
```

## Distinguere colonne con lo stesso nome {#join-alias}
sintassi: SELECT c.id, h.id FROM contatti AS c JOIN chiamate AS h …
cosa: Quando due tabelle hanno una colonna con lo stesso nome, il prefisso dell’alias (`c.id`, `h.id`) dice di quale parli.
cerca: alias ambigua colonna ambiguous column name reference is ambiguous prefisso qualificare
livello: base
vedi: sql.join-interno, sql.select-alias-tabella

Senza prefisso ottieni un errore di colonna ambigua: «ambiguous column name» in SQLite, «column reference is ambiguous» in PostgreSQL.

```sql
SELECT c.id AS contatto, h.id AS chiamata
FROM contatti AS c
JOIN chiamate AS h ON h.contatto_id = c.id
WHERE c.nome = 'Luca';
```

```uscita
contatto | chiamata
4        | 7
```

## Tenere le righe senza corrispondenza {#join-sinistro}
sintassi: FROM a LEFT JOIN b ON a.chiave = b.chiave
cosa: `LEFT JOIN` tiene tutte le righe della tabella di sinistra; dove manca la corrispondenza le colonne di destra sono `NULL`.
cerca: left join outer esterno sinistra null senza corrispondenza
concetto: sql.unisci-esterno
livello: base
vedi: sql.join-sinistro-conta, sql.join-senza-corrispondenza

Sara non ha chiamate: compare lo stesso, con i minuti a `NULL`.

```sql
SELECT c.nome, h.minuti
FROM contatti c
LEFT JOIN chiamate h ON h.contatto_id = c.id
WHERE c.id IN (3, 5)
ORDER BY c.id, h.id;
```

```uscita
nome   | minuti
Giulia | 25
Sara   | NULL
```

## Contare con un LEFT JOIN {#join-sinistro-conta}
sintassi: COUNT(b.id) … LEFT JOIN b … GROUP BY a.id
cosa: Conta le righe di destra con `COUNT(b.id)`: dove non c’è corrispondenza il risultato è 0, non 1.
cerca: left join count zero conteggio per contatto quante chiamate
livello: medio
vedi: sql.join-sinistro

`COUNT(*)` conterebbe anche la riga vuota creata dal `LEFT JOIN` e darebbe 1.

```sql
SELECT c.nome, COUNT(h.id) AS chiamate
FROM contatti c
LEFT JOIN chiamate h ON h.contatto_id = c.id
GROUP BY c.id, c.nome
ORDER BY c.id;
```

```uscita
nome   | chiamate
Anna   | 2
Marco  | 2
Giulia | 1
Luca   | 1
Sara   | 0
Paolo  | 1
Elena  | 0
Davide | 0
```

## Mostrare un valore al posto di NULL {#join-sinistro-coalesce}
sintassi: COALESCE(b.colonna, 'valore') … LEFT JOIN
cosa: Dopo un `LEFT JOIN` le colonne senza corrispondenza sono `NULL`: `COALESCE` mette un testo al loro posto.
cerca: left join coalesce null sostituire predefinito gruppo mancante
livello: base
vedi: sql.join-sinistro

```sql
SELECT c.nome, COALESCE(g.nome, 'nessuno') AS gruppo
FROM contatti c
LEFT JOIN gruppi g ON g.id = c.gruppo_id
ORDER BY c.id;
```

```uscita
nome   | gruppo
Anna   | Famiglia
Marco  | Lavoro
Giulia | Amici
Luca   | Lavoro
Sara   | Amici
Paolo  | Famiglia
Elena  | Amici
Davide | nessuno
```

## Trovare le righe senza corrispondenza {#join-senza-corrispondenza}
sintassi: LEFT JOIN b ON … WHERE b.id IS NULL
cosa: Un `LEFT JOIN` seguito da `WHERE … IS NULL` sulla tabella di destra isola le righe che non hanno nessuna corrispondenza.
cerca: anti join mai chiamati senza chiamate non hanno is null orfani
livello: medio
vedi: sql.join-sinistro, sql.sottoquery-not-exists

Il controllo `IS NULL` va fatto su una colonna che nella tabella di destra non è mai `NULL`, di solito la chiave.

```sql
SELECT c.nome
FROM contatti c
LEFT JOIN chiamate h ON h.contatto_id = c.id
WHERE h.id IS NULL
ORDER BY c.id;
```

```uscita
nome
Sara
Elena
Davide
```

## Filtrare nel ON di un LEFT JOIN {#join-on-condizione}
sintassi: LEFT JOIN b ON a.chiave = b.chiave AND condizione
cosa: Una condizione nel `ON` limita le righe di destra ma lascia tutte quelle di sinistra; nel `WHERE` le scarterebbe.
cerca: left join on where filtro condizione aggiuntiva trappola righe perse
livello: medio
vedi: sql.join-sinistro-conta

Se mettessi `h.minuti >= 10` nel `WHERE`, Luca sparirebbe e il `LEFT JOIN` si comporterebbe come un `INNER JOIN`.

```sql
SELECT c.nome, COUNT(h.id) AS lunghe
FROM contatti c
LEFT JOIN chiamate h ON h.contatto_id = c.id AND h.minuti >= 10
WHERE c.id <= 4
GROUP BY c.id, c.nome
ORDER BY c.id;
```

```uscita
nome   | lunghe
Anna   | 1
Marco  | 1
Giulia | 1
Luca   | 0
```

## Tenere le righe della tabella di destra {#join-destro}
sintassi: FROM a RIGHT JOIN b ON a.chiave = b.chiave
cosa: `RIGHT JOIN` è il `LEFT JOIN` rovesciato: tiene tutte le righe della tabella di destra.
cerca: right join outer destra null versione sqlite 3.39
livello: medio
vedi: sql.join-sinistro

SQLite lo supporta dalla versione 3.39. Molti preferiscono scambiare le tabelle e usare sempre `LEFT JOIN`.

```sql
SELECT h.id AS chiamata, c.nome
FROM chiamate h
RIGHT JOIN contatti c ON h.contatto_id = c.id
WHERE c.id >= 5
ORDER BY c.id, h.id;
```

```uscita
chiamata | nome
NULL     | Sara
5        | Paolo
NULL     | Elena
NULL     | Davide
```

## Tenere le righe di entrambe le tabelle {#join-completo}
sintassi: FROM a FULL JOIN b ON a.chiave = b.chiave
cosa: `FULL JOIN` tiene tutte le righe di entrambe le tabelle, anche quelle senza corrispondenza dall’altra parte.
cerca: full outer join entrambe righe senza coppia null due lati
livello: avanzato
vedi: sql.join-destro

Qui la tabella `gruppi` ha un gruppo vuoto (`Palestra`) e `contatti` ha un contatto senza gruppo (Davide). SQLite lo supporta dalla 3.39; MySQL e MariaDB non hanno `FULL JOIN`.

```sql prepara
INSERT INTO gruppi (nome) VALUES ('Palestra');
```

```sql
SELECT g.nome AS gruppo, c.nome
FROM gruppi g
FULL JOIN contatti c ON c.gruppo_id = g.id
WHERE g.id IS NULL OR c.id IS NULL
ORDER BY g.nome NULLS LAST;
```

```uscita
gruppo   | nome
Palestra | NULL
NULL     | Davide
```

## Combinare ogni riga con ogni riga {#join-incrociato}
sintassi: FROM a CROSS JOIN b
cosa: `CROSS JOIN` produce il prodotto cartesiano: ogni riga della prima tabella abbinata a ogni riga della seconda.
cerca: cross join prodotto cartesiano combinazioni tutte le coppie
livello: medio

Il numero di righe è il prodotto dei due conteggi: attenzione con tabelle grandi.

```sql
SELECT g.nome, f.fascia
FROM gruppi g
CROSS JOIN (SELECT 'mattina' AS fascia
  UNION ALL SELECT 'sera') f
ORDER BY g.id, f.fascia;
```

```uscita
nome     | fascia
Famiglia | mattina
Famiglia | sera
Amici    | mattina
Amici    | sera
Lavoro   | mattina
Lavoro   | sera
```

## Unire una tabella con se stessa {#join-self}
sintassi: FROM tabella a JOIN tabella b ON … AND a.id < b.id
cosa: Un self-join usa due alias della stessa tabella; `a.id < b.id` evita di ripetere ogni coppia due volte.
cerca: self join stessa tabella coppie stessa città duplicati alias
livello: medio
vedi: sql.join-self-confronto

```sql
SELECT a.nome AS primo, b.nome AS secondo, a.citta
FROM contatti a
JOIN contatti b ON a.citta = b.citta AND a.id < b.id
ORDER BY a.id;
```

```uscita
primo | secondo | citta
Anna  | Davide  | Roma
Marco | Luca    | Milano
```

## Confrontare una riga con le altre {#join-self-confronto}
sintassi: FROM tabella a JOIN tabella b ON b.colonna < a.colonna WHERE a.id = …
cosa: Un self-join con una disuguaglianza trova le righe «prima» o «dopo» una riga data.
cerca: self join disuguaglianza confronto nati prima più vecchi
livello: medio
vedi: sql.join-self

I contatti nati prima di Anna, dal più anziano.

```sql
SELECT b.nome
FROM contatti a
JOIN contatti b ON b.nato < a.nato
WHERE a.nome = 'Anna'
ORDER BY b.nato;
```

```uscita
nome
Paolo
Luca
Marco
```

## Unire tre tabelle {#join-tre-tabelle}
sintassi: FROM a JOIN b ON … JOIN c ON …
cosa: Si concatenano più `JOIN`: ognuno aggiunge una tabella usando le colonne già disponibili.
cerca: join multipli più tabelle tre catena collegare
livello: base
vedi: sql.join-interno

```sql
SELECT c.nome, g.nome AS gruppo, h.minuti
FROM chiamate h
JOIN contatti c ON c.id = h.contatto_id
JOIN gruppi g ON g.id = c.gruppo_id
ORDER BY h.id;
```

```uscita
nome   | gruppo   | minuti
Anna   | Famiglia | 12
Marco  | Lavoro   | 4
Anna   | Famiglia | 7
Giulia | Amici    | 25
Paolo  | Famiglia | 3
Marco  | Lavoro   | 18
Luca   | Lavoro   | 9
```

## Evitare i doppioni dopo un JOIN {#join-distinct}
sintassi: SELECT DISTINCT … FROM a JOIN b …
cosa: In un join uno-a-molti la riga del lato «uno» si ripete per ogni riga collegata: `DISTINCT` toglie le ripetizioni.
cerca: distinct doppioni righe ripetute uno a molti duplicati join
livello: base
vedi: sql.join-interno

Marco e Anna hanno due chiamate ciascuno e senza `DISTINCT` comparirebbero due volte.

```sql
SELECT DISTINCT c.nome
FROM contatti c
JOIN chiamate h ON h.contatto_id = c.id
ORDER BY c.nome;
```

```uscita
nome
Anna
Giulia
Luca
Marco
Paolo
```

## Unire con USING {#join-using}
sintassi: FROM a JOIN b USING (colonna)
cosa: `USING` è una scorciatoia di `ON` quando le due tabelle hanno una colonna con lo stesso nome; la colonna compare una volta sola.
cerca: using colonna comune stesso nome join abbreviato
livello: medio
vedi: sql.join-interno

Funziona solo con colonne dal nome identico: qui `profili.id` è la chiave dello stesso contatto.

```sql prepara
CREATE TABLE profili (id INTEGER PRIMARY KEY, colore TEXT);
INSERT INTO profili VALUES (1, 'blu'), (2, 'verde');
```

```sql
SELECT nome, colore
FROM contatti
JOIN profili USING (id)
ORDER BY id;
```

```uscita
nome  | colore
Anna  | blu
Marco | verde
```

## Unire attraverso una tabella ponte {#join-tabella-ponte}
sintassi: FROM ponte p JOIN altra ON altra.id = p.altra_id WHERE p.id = …
cosa: In una relazione molti-a-molti una tabella ponte con due chiavi esterne collega le due tabelle.
cerca: molti a molti tabella ponte associativa relazione appartenenze
livello: medio
vedi: sql.join-tre-tabelle

Qui Anna appartiene a due gruppi.

```sql prepara
CREATE TABLE appartenenze (
  contatto_id INTEGER NOT NULL REFERENCES contatti (id),
  gruppo_id INTEGER NOT NULL REFERENCES gruppi (id),
  PRIMARY KEY (contatto_id, gruppo_id)
);
INSERT INTO appartenenze VALUES (1, 1), (1, 2);
```

```sql
SELECT g.nome
FROM appartenenze a
JOIN gruppi g ON g.id = a.gruppo_id
WHERE a.contatto_id = 1
ORDER BY g.nome;
```

```uscita
nome
Amici
Famiglia
```

## Unire con una condizione su un intervallo {#join-intervallo}
sintassi: FROM a JOIN b ON a.valore BETWEEN b.da AND b.fino
cosa: Il `ON` non deve essere un’uguaglianza: con `BETWEEN` abbini ogni riga alla fascia che la contiene.
cerca: join non equi fasce intervallo between range classificare
livello: avanzato
vedi: sql.join-interno

```sql prepara
CREATE TABLE fasce (nome TEXT, da INTEGER, fino INTEGER);
INSERT INTO fasce VALUES ('breve', 0, 5), ('media', 6, 15), ('lunga', 16, 999);
```

```sql
SELECT f.nome AS fascia, COUNT(*) AS quante
FROM chiamate h
JOIN fasce f ON h.minuti BETWEEN f.da AND f.fino
GROUP BY f.nome, f.da
ORDER BY f.da;
```

```uscita
fascia | quante
breve  | 2
media  | 3
lunga  | 2
```
