---
argomento: cte
titolo: CTE (WITH)
intro: Dare un nome a una query con WITH, concatenarne più di una e usare le CTE ricorsive per numeri e gerarchie.
---

## Dare un nome a una query {#cte-base}
sintassi: WITH nome AS (SELECT …) SELECT … FROM nome
cosa: `WITH` definisce una CTE: una query con un nome, usabile come una tabella nell’istruzione che segue.
cerca: with cte common table expression nome temporaneo leggibile query annidate
concetto: sql.cte
livello: base
vedi: sql.cte-piu, sql.sottoquery-from

La CTE esiste solo per quell’istruzione: non crea nessuna tabella.

```sql
WITH totali AS (
  SELECT contatto_id, SUM(minuti) AS minuti
  FROM chiamate
  GROUP BY contatto_id
)
SELECT c.nome, t.minuti
FROM totali t
JOIN contatti c ON c.id = t.contatto_id
ORDER BY t.minuti DESC, c.nome;
```

```uscita
nome   | minuti
Giulia | 25
Marco  | 22
Anna   | 19
Luca   | 9
Paolo  | 3
```

## Concatenare più CTE {#cte-piu}
sintassi: WITH a AS (…), b AS (SELECT … FROM a) SELECT …
cosa: Separa più CTE con la virgola, un solo `WITH`: ognuna può usare quelle scritte prima.
cerca: più cte virgola concatenare passi multipli step intermedi
livello: medio
vedi: sql.cte-base

Qui i contatti il cui totale supera la media dei totali.

```sql
WITH totali AS (
  SELECT contatto_id, SUM(minuti) AS minuti
  FROM chiamate GROUP BY contatto_id
), sopra_media AS (
  SELECT contatto_id, minuti FROM totali
  WHERE minuti > (SELECT AVG(minuti) FROM totali)
)
SELECT contatto_id, minuti
FROM sopra_media
ORDER BY contatto_id;
```

```uscita
contatto_id | minuti
1           | 19
2           | 22
3           | 25
```

## Usare la stessa CTE più volte {#cte-riuso}
sintassi: WITH nome AS (…) SELECT … FROM nome … (SELECT … FROM nome)
cosa: Una CTE si può citare più volte nella query: il calcolo si scrive una volta sola.
cerca: riuso cte più volte stessa query evitare duplicazione distanza dal massimo
livello: medio
vedi: sql.cte-base

La distanza di ogni contatto dal totale più alto.

```sql
WITH totali AS (
  SELECT contatto_id, SUM(minuti) AS minuti
  FROM chiamate GROUP BY contatto_id
)
SELECT t.contatto_id, t.minuti,
  (SELECT MAX(minuti) FROM totali) - t.minuti AS distanza_dal_primo
FROM totali t
ORDER BY t.contatto_id;
```

```uscita
contatto_id | minuti | distanza_dal_primo
1           | 19     | 6
2           | 22     | 3
3           | 25     | 0
4           | 9      | 16
6           | 3      | 22
```

## Aggregare un risultato già aggregato {#cte-aggregato}
sintassi: WITH t AS (SELECT … GROUP BY …) SELECT AVG(colonna) FROM t
cosa: Per fare la media di una somma per gruppo servono due passi: la CTE calcola i totali, la query esterna li media.
cerca: media dei totali aggregato di aggregato due livelli annidato
livello: medio
vedi: sql.cte-base, sql.sottoquery-from

Non puoi scrivere `AVG(SUM(…))`: le funzioni di aggregazione non si annidano.

```sql
WITH totali AS (
  SELECT contatto_id, SUM(minuti) AS minuti
  FROM chiamate GROUP BY contatto_id
)
SELECT ROUND(AVG(minuti), 1) AS media_totali
FROM totali;
```

```uscita
media_totali
15.6
```

## Dare nomi alle colonne di una CTE {#cte-colonne}
sintassi: WITH nome (colonna1, colonna2) AS (SELECT …)
cosa: L’elenco di nomi dopo la CTE rinomina le colonne della sua query: comodo con espressioni senza alias.
cerca: cte nomi colonne rinominare elenco alias parentesi anno nascita
livello: medio
vedi: sql.cte-base

```sql
WITH nascite (persona, anno) AS (
  SELECT nome, SUBSTR(CAST(nato AS TEXT), 1, 4)
  FROM contatti
  WHERE nato IS NOT NULL
)
SELECT anno, persona
FROM nascite
WHERE anno < '1990'
ORDER BY anno;
```

```uscita
anno | persona
1965 | Paolo
1979 | Luca
1985 | Marco
```

## Creare dati al volo con VALUES {#cte-values}
sintassi: WITH nome (colonne) AS (VALUES (…), (…))
cosa: Una CTE con `VALUES` crea una tabella temporanea di prova senza `CREATE TABLE`.
cerca: values dati inline righe costanti tabella temporanea prova esempio
livello: base
vedi: sql.cte-base

```sql
WITH voti (nome, voto) AS (
  VALUES ('Anna', 8), ('Luca', 7)
)
SELECT nome, voto
FROM voti
ORDER BY voto DESC;
```

```uscita
nome | voto
Anna | 8
Luca | 7
```

## Generare una sequenza di numeri {#cte-ricorsiva-numeri}
sintassi: WITH RECURSIVE nome (n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nome WHERE n < 5)
cosa: Una CTE ricorsiva parte da una riga iniziale e ne aggiunge una a ogni giro finché la condizione del `WHERE` è vera.
cerca: recursive ricorsiva sequenza numeri 1 a n generare serie ciclo
concetto: sql.cte-ricorsiva
livello: medio
vedi: sql.cte-ricorsiva-fattoriale, sql.cte-buchi

Senza `WHERE n < 5` la ricorsione non finisce mai: la condizione di arresto è obbligatoria.

```sql
WITH RECURSIVE numeri (n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM numeri WHERE n < 5
)
SELECT n FROM numeri;
```

```uscita
n
1
2
3
4
5
```

## Calcolare una serie con la ricorsione {#cte-ricorsiva-fattoriale}
sintassi: WITH RECURSIVE nome (n, valore) AS (SELECT … UNION ALL SELECT … FROM nome WHERE …)
cosa: Ogni giro può portare con sé più colonne: qui il numero e il suo fattoriale, calcolato dal giro precedente.
cerca: fattoriale ricorsiva accumulatore serie calcolo passo precedente
livello: avanzato
vedi: sql.cte-ricorsiva-numeri

```sql
WITH RECURSIVE f (n, fatt) AS (
  SELECT 1, 1
  UNION ALL
  SELECT n + 1, fatt * (n + 1) FROM f WHERE n < 6
)
SELECT n, fatt FROM f;
```

```uscita
n | fatt
1 | 1
2 | 2
3 | 6
4 | 24
5 | 120
6 | 720
```

## Trovare i valori mancanti in una sequenza {#cte-buchi}
sintassi: WITH RECURSIVE numeri … SELECT n FROM numeri WHERE n NOT IN (SELECT …)
cosa: Genera tutti i numeri attesi e toglie quelli presenti nei dati: restano i buchi.
cerca: buchi mancanti sequenza gap id assenti numeri non presenti
livello: avanzato
vedi: sql.cte-ricorsiva-numeri

I contatti che non hanno mai telefonato.

```sql
WITH RECURSIVE numeri (n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM numeri WHERE n < 8
)
SELECT n
FROM numeri
WHERE n NOT IN (SELECT contatto_id FROM chiamate)
ORDER BY n;
```

```uscita
n
5
7
8
```

## Percorrere una gerarchia {#cte-ricorsiva-gerarchia}
sintassi: WITH RECURSIVE albero AS (radice UNION ALL figli JOIN albero ON figlio.padre_id = albero.id)
cosa: Una CTE ricorsiva parte dalla radice (`padre_id IS NULL`) e a ogni giro aggiunge i figli, con il livello di profondità.
cerca: gerarchia albero ricorsiva padre figlio organigramma livello profondità
livello: avanzato
vedi: sql.cte-ricorsiva-percorso

Il blocco di preparazione crea la tabella `reparti`, dove ogni riga indica il proprio padre.

```sql prepara
CREATE TABLE reparti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, padre_id INTEGER);
INSERT INTO reparti VALUES (1, 'Azienda', NULL), (2, 'Vendite', 1),
  (3, 'Tecnico', 1), (4, 'Italia', 2), (5, 'Estero', 2);
```

```sql
WITH RECURSIVE albero (id, nome, livello) AS (
  SELECT id, nome, 0 FROM reparti WHERE padre_id IS NULL
  UNION ALL
  SELECT r.id, r.nome, a.livello + 1
  FROM reparti r JOIN albero a ON r.padre_id = a.id
)
SELECT nome, livello FROM albero
ORDER BY livello, id;
```

```uscita
nome    | livello
Azienda | 0
Vendite | 1
Tecnico | 1
Italia  | 2
Estero  | 2
```

## Costruire il percorso di ogni nodo {#cte-ricorsiva-percorso}
sintassi: a.percorso || ' > ' || r.nome
cosa: In una CTE ricorsiva puoi accumulare un testo: a ogni livello aggiungi il nome del figlio al percorso del padre.
cerca: percorso path breadcrumb gerarchia concatenare ricorsiva albero
livello: avanzato
vedi: sql.cte-ricorsiva-gerarchia

```sql prepara
CREATE TABLE reparti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, padre_id INTEGER);
INSERT INTO reparti VALUES (1, 'Azienda', NULL), (2, 'Vendite', 1),
  (3, 'Tecnico', 1), (4, 'Italia', 2), (5, 'Estero', 2);
```

```sql
WITH RECURSIVE albero (id, percorso) AS (
  SELECT id, nome FROM reparti WHERE padre_id IS NULL
  UNION ALL
  SELECT r.id, a.percorso || ' > ' || r.nome
  FROM reparti r JOIN albero a ON r.padre_id = a.id
)
SELECT percorso FROM albero
ORDER BY id;
```

```uscita
percorso
Azienda
Azienda > Vendite
Azienda > Tecnico
Azienda > Vendite > Italia
Azienda > Vendite > Estero
```
