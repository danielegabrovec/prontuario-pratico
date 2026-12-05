---
argomento: case-null
titolo: CASE, NULL e valori mancanti
intro: Scegliere un valore con CASE e gestire i valori mancanti con IS NULL, COALESCE e NULLIF.
---

## Scegliere un valore con CASE WHEN {#case-cercato}
sintassi: CASE WHEN condizione THEN valore … ELSE valore END
cosa: `CASE` prova le condizioni in ordine e restituisce il valore della prima vera; `ELSE` copre tutti gli altri casi.
cerca: case when then else condizione if else fascia categoria classificare
concetto: sql.condizionale
livello: base
vedi: sql.case-semplice, sql.case-senza-else

```sql
SELECT id, minuti,
  CASE
    WHEN minuti >= 20 THEN 'lunga'
    WHEN minuti >= 8 THEN 'media'
    ELSE 'breve'
  END AS durata
FROM chiamate
ORDER BY id;
```

```uscita
id | minuti | durata
1  | 12     | media
2  | 4      | breve
3  | 7      | breve
4  | 25     | lunga
5  | 3      | breve
6  | 18     | media
7  | 9      | media
```

## Confrontare una colonna con più valori {#case-semplice}
sintassi: CASE colonna WHEN valore THEN risultato … ELSE risultato END
cosa: La forma semplice di `CASE` confronta una colonna con una serie di valori: più corta quando il test è sempre un’uguaglianza.
cerca: case semplice switch decodifica codice etichetta valori uguali traduzione
livello: base
vedi: sql.case-cercato

Un contatto con `gruppo_id` a `NULL` non è uguale a nessun valore: finisce nell’`ELSE`.

```sql
SELECT nome,
  CASE gruppo_id
    WHEN 1 THEN 'famiglia'
    WHEN 2 THEN 'amici'
    WHEN 3 THEN 'lavoro'
    ELSE 'nessuno'
  END AS tipo
FROM contatti
ORDER BY id;
```

```uscita
nome   | tipo
Anna   | famiglia
Marco  | lavoro
Giulia | amici
Luca   | lavoro
Sara   | amici
Paolo  | famiglia
Elena  | amici
Davide | nessuno
```

## CASE senza ELSE {#case-senza-else}
sintassi: CASE WHEN condizione THEN valore END
cosa: Se nessuna condizione è vera e manca `ELSE`, il risultato è `NULL`.
cerca: case senza else null dimenticato risultato mancante
livello: medio
vedi: sql.case-cercato

```sql
SELECT nome,
  CASE WHEN preferito = TRUE THEN 'preferito' END AS etichetta
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
nome   | etichetta
Anna   | preferito
Marco  | NULL
Giulia | preferito
```

## Mostrare un booleano come testo {#case-booleano}
sintassi: CASE WHEN colonna = TRUE THEN 'si' ELSE 'no' END
cosa: SQLite stampa i booleani come 1 e 0, PostgreSQL come true e false: con `CASE` ottieni lo stesso testo ovunque.
cerca: booleano vero falso true false si no testo preferito portabile
livello: base
vedi: sql.case-cercato

```sql
SELECT nome,
  CASE WHEN preferito = TRUE THEN 'si' ELSE 'no' END AS e_preferito
FROM contatti
WHERE id <= 3
ORDER BY id;
```

```uscita
nome   | e_preferito
Anna   | si
Marco  | no
Giulia | si
```

## Ordinare con un ordine personalizzato {#case-order-by}
sintassi: ORDER BY CASE colonna WHEN 'a' THEN 1 WHEN 'b' THEN 2 ELSE 3 END
cosa: Un `CASE` nell’`ORDER BY` assegna un numero a ogni valore e ordina secondo quello, non in ordine alfabetico.
cerca: order by case ordine personalizzato priorità ordinamento manuale
livello: medio
vedi: sql.case-cercato

```sql
SELECT nome
FROM gruppi
ORDER BY CASE nome
  WHEN 'Lavoro' THEN 1
  WHEN 'Famiglia' THEN 2
  ELSE 3
END;
```

```uscita
nome
Lavoro
Famiglia
Amici
```

## Contare con una condizione {#case-aggregazione}
sintassi: SUM(CASE WHEN condizione THEN 1 ELSE 0 END)
cosa: Dentro un aggregato, `CASE` conta o somma solo le righe che rispettano una condizione.
cerca: conteggio condizionale sum case contare se quante lunghe brevi
livello: medio
vedi: sql.agg-filter

È l’alternativa a `FILTER` che funziona in tutti i database.

```sql
SELECT
  SUM(CASE WHEN minuti >= 10 THEN 1 ELSE 0 END) AS lunghe,
  SUM(CASE WHEN minuti < 10 THEN 1 ELSE 0 END) AS brevi
FROM chiamate;
```

```uscita
lunghe | brevi
3      | 4
```

## Portare i valori di una colonna in colonne {#case-pivot}
sintassi: SUM(CASE WHEN condizione THEN valore ELSE 0 END) … GROUP BY chiave
cosa: Più `SUM(CASE …)` affiancati trasformano i valori di una colonna in colonne separate: una tabella pivot.
cerca: pivot tabella pivot righe in colonne crosstab totali per periodo
livello: avanzato
vedi: sql.case-aggregazione

Qui i minuti di ogni contatto prima e dopo il 1° giugno.

```sql
SELECT contatto_id,
  SUM(CASE WHEN giorno < '2027-06-01' THEN minuti ELSE 0 END) AS prima_giugno,
  SUM(CASE WHEN giorno >= '2027-06-01' THEN minuti ELSE 0 END) AS da_giugno
FROM chiamate
GROUP BY contatto_id
ORDER BY contatto_id;
```

```uscita
contatto_id | prima_giugno | da_giugno
1           | 12           | 7
2           | 4            | 18
3           | 0            | 25
4           | 0            | 9
6           | 0            | 3
```

## Trovare le righe con un dato mancante {#null-is-null}
sintassi: WHERE colonna1 IS NULL OR colonna2 IS NULL
cosa: Unendo più controlli `IS NULL` con `OR` trovi le righe in cui manca almeno uno tra più dati: qui la città o l’email.
cerca: dati incompleti controllo qualità più colonne mancanti vuoti senza email
livello: base
vedi: sql.where-is-null, sql.null-uguale

Con `AND` al posto di `OR` troveresti invece chi non ha né l’una né l’altra.

```sql
SELECT nome
FROM contatti
WHERE citta IS NULL OR email IS NULL
ORDER BY id;
```

```uscita
nome
Sara
Davide
```

## Confrontare con NULL: = contro IS NULL {#null-uguale}
sintassi: colonna = NULL (sbagliato) → colonna IS NULL
cosa: Con `=` o `<>` un confronto con `NULL` non è né vero né falso e la riga non viene mai scelta; solo `IS NULL` la trova.
cerca: uguale null errore comune confronto sconosciuto trappola non trova niente
livello: base
vedi: sql.where-uguale-null, sql.null-is-null, sql.null-tre-valori

Sara ha la città `NULL`: il primo conteggio non la trova, il secondo sì.

```sql
SELECT
  (SELECT COUNT(*) FROM contatti WHERE citta = NULL) AS con_uguale,
  (SELECT COUNT(*) FROM contatti WHERE citta IS NULL) AS con_is_null;
```

```uscita
con_uguale | con_is_null
0          | 1
```

## La logica a tre valori {#null-tre-valori}
sintassi: NULL = NULL → sconosciuto
cosa: Ogni confronto con `NULL` dà «sconosciuto», e anche `NOT` di uno sconosciuto resta sconosciuto: `WHERE` e `CASE` lo trattano come falso.
cerca: null tre valori logica ternaria unknown sconosciuto and or not verità
livello: medio
vedi: sql.null-uguale

Regole utili: `NULL AND FALSE` è falso, `NULL OR TRUE` è vero, tutto il resto con `NULL` è sconosciuto.

```sql
SELECT
  CASE WHEN NULL = NULL THEN 'vero' ELSE 'non vero' END AS uguali,
  CASE WHEN NOT (NULL = NULL) THEN 'vero' ELSE 'non vero' END AS diversi;
```

```uscita
uguali   | diversi
non vero | non vero
```

## Confrontare includendo i NULL {#null-distinct-from}
sintassi: colonna IS DISTINCT FROM valore
cosa: `IS DISTINCT FROM` confronta come `<>` ma tratta `NULL` come un valore: due `NULL` sono uguali, `NULL` e un testo sono diversi.
cerca: is distinct from is not distinct null safe confronto differente nulli
livello: avanzato
vedi: sql.null-uguale

Con `citta <> 'Roma'` Sara sparirebbe; con `IS DISTINCT FROM` resta nel risultato. SQLite lo supporta dalla 3.39, mentre MySQL e MariaDB usano l’operatore `<=>`.

```sql
SELECT nome
FROM contatti
WHERE citta IS DISTINCT FROM 'Roma'
ORDER BY id;
```

```uscita
nome
Marco
Giulia
Luca
Sara
Paolo
Elena
```

## Sostituire NULL con un valore {#coalesce-valore-predefinito}
sintassi: COALESCE(colonna, valore_predefinito)
cosa: `COALESCE` restituisce il primo argomento che non è `NULL`: un valore di ripiego quando il dato manca.
cerca: coalesce valore predefinito default sostituire null ifnull nvl primo non nullo
concetto: sql.sostituisci-null
livello: base
vedi: sql.coalesce-primo, sql.coalesce-somma

```sql
SELECT nome, COALESCE(citta, 'sconosciuta') AS citta
FROM contatti
WHERE id IN (4, 5)
ORDER BY id;
```

```uscita
nome | citta
Luca | Milano
Sara | sconosciuta
```

## Usare il primo valore disponibile {#coalesce-primo}
sintassi: COALESCE(a, b, c, …)
cosa: `COALESCE` accetta quanti argomenti vuoi e prova in ordine: qui l’email se c’è, altrimenti il telefono.
cerca: coalesce più argomenti ripiego recapito alternativa catena primo disponibile
livello: base
vedi: sql.coalesce-valore-predefinito

```sql
SELECT nome, COALESCE(email, telefono) AS recapito
FROM contatti
WHERE id IN (1, 8)
ORDER BY id;
```

```uscita
nome   | recapito
Anna   | anna@example.com
Davide | 333 000 0108
```

## Avere 0 invece di NULL in una somma {#coalesce-somma}
sintassi: COALESCE(SUM(colonna), 0)
cosa: Dopo un `LEFT JOIN`, chi non ha righe collegate ha `SUM` uguale a `NULL`: `COALESCE` lo trasforma in 0.
cerca: coalesce sum zero left join totale mancante null in zero
livello: medio
vedi: sql.coalesce-valore-predefinito, sql.join-sinistro-conta

```sql
SELECT c.nome, COALESCE(SUM(h.minuti), 0) AS minuti
FROM contatti c
LEFT JOIN chiamate h ON h.contatto_id = c.id
GROUP BY c.id, c.nome
ORDER BY c.id;
```

```uscita
nome   | minuti
Anna   | 19
Marco  | 22
Giulia | 25
Luca   | 9
Sara   | 0
Paolo  | 3
Elena  | 0
Davide | 0
```

## Evitare la divisione per zero {#nullif-zero}
sintassi: valore / NULLIF(divisore, 0)
cosa: `NULLIF(a, b)` restituisce `NULL` se i due valori sono uguali: dividere per `NULL` dà `NULL` e non un errore.
cerca: nullif divisione per zero division by zero errore evitare divisore
livello: medio
vedi: sql.nullif-vuoto

PostgreSQL dà errore con `10 / 0`; SQLite restituisce `NULL`. Con `NULLIF` il risultato è lo stesso in entrambi.

```sql
SELECT 10 / NULLIF(0, 0) AS rapporto;
```

```uscita
rapporto
NULL
```

## Trasformare un testo vuoto in NULL {#nullif-vuoto}
sintassi: NULLIF(colonna, '')
cosa: `NULLIF(colonna, '')` trasforma la stringa vuota in `NULL`; combinato con `COALESCE` dà un valore di ripiego anche ai testi vuoti.
cerca: nullif stringa vuota empty string testo vuoto pulire dati coalesce
livello: medio
vedi: sql.nullif-zero, sql.coalesce-valore-predefinito

```sql
SELECT COALESCE(NULLIF('', ''), 'senza nome') AS nome;
```

```uscita
nome
senza nome
```
