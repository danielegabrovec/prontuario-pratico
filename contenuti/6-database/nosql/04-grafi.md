---
argomento: grafi
titolo: Grafi con Neo4j e Cypher
intro: La rubrica come grafo: i contatti sono nodi `Contatto`, le relazioni sono `CONOSCE` e `HA_CHIAMATO`. Query in Cypher (Neo4j 5).
---

## Creare un nodo {#cy-create-nodo}
sintassi: CREATE (variabile:Etichetta {proprietà})
cosa: Crea un nodo con un’etichetta e delle proprietà. L’etichetta somiglia al nome di una tabella, ma le proprietà non sono fisse: ogni nodo può averne di diverse.
cerca: cypher create nodo node label etichetta proprietà neo4j inserire
concetto: sql.inserisci
livello: base
vedi: nosql.cy-create-rel, nosql.cy-merge

Per creare più nodi nella stessa istruzione separali con la virgola. Un nodo può avere più etichette: `(:Contatto:Preferito)`.

```cypher
CREATE (a:Contatto {nome: 'Anna', cognome: 'Bianchi', citta: 'Roma'})
RETURN a.nome
```

## Collegare due nodi con una relazione {#cy-create-rel}
sintassi: CREATE (a)-[:TIPO {proprietà}]->(b)
cosa: Cerca i due nodi con `MATCH` e crea tra loro una relazione con un tipo, una direzione e, se vuoi, delle proprietà.
cerca: cypher relazione arco edge relationship create tipo direzione proprietà collegare
livello: base
vedi: nosql.cy-create-nodo, nosql.cy-relazione

La relazione ha sempre una direzione e un solo tipo; nelle query puoi ignorare la direzione, nella creazione no.

```cypher
MATCH (a:Contatto {nome: 'Anna'}), (m:Contatto {nome: 'Marco'})
CREATE (a)-[:HA_CHIAMATO {giorno: date('2027-05-04'), minuti: 4}]->(m)
```

## Leggere tutti i nodi di un tipo {#cy-match-tutti}
sintassi: MATCH (c:Etichetta) RETURN c.proprietà
cosa: `MATCH` descrive il disegno da cercare, `RETURN` dice che cosa restituire. Così ottieni una colonna per ogni proprietà richiesta.
cerca: cypher match return leggere tutti nodi select etichetta proprietà
concetto: sql.leggi-tutto
livello: base
vedi: nosql.cy-where

`RETURN c` restituisce l’intero nodo con tutte le proprietà.

```cypher
MATCH (c:Contatto)
RETURN c.nome, c.cognome
```

## Filtrare con WHERE {#cy-where}
sintassi: MATCH (c:Etichetta) WHERE condizione RETURN …
cosa: Tiene solo i nodi che soddisfano la condizione. Gli operatori sono quelli usuali: `=`, `<>`, `<`, `AND`, `OR`, `NOT`, `IN`, `IS NULL`.
cerca: cypher where filtrare condizione and or not in null confronto
concetto: sql.filtra
livello: base
vedi: nosql.cy-testo

Per un confronto di uguaglianza puoi scrivere le proprietà nel disegno: `(c:Contatto {citta: 'Milano'})`.

```cypher
MATCH (c:Contatto)
WHERE c.citta = 'Milano' AND c.preferito = false
RETURN c.nome, c.cognome
```

## Cercare per testo parziale {#cy-testo}
sintassi: WHERE proprietà STARTS WITH 'testo' | ENDS WITH | CONTAINS | =~ 'regex'
cosa: Confronta una parte del testo: inizio, fine, contenuto o espressione regolare. Il confronto distingue maiuscole e minuscole.
cerca: cypher starts with ends with contains regex like testo parziale ricerca stringa
concetto: sql.filtra-testo
livello: base
vedi: nosql.cy-where

Per ignorare le maiuscole confronta `toLower(c.cognome)` con un testo in minuscolo.

```cypher
MATCH (c:Contatto)
WHERE c.cognome STARTS WITH 'B'
RETURN c.nome, c.cognome
```

## Ordinare e prendere una pagina di risultati {#cy-ordine-limite}
sintassi: RETURN … ORDER BY espressione [DESC] SKIP n LIMIT m
cosa: `ORDER BY` ordina, `SKIP` salta le prime righe e `LIMIT` ne tiene un numero: l’ordine delle tre parole è fisso.
cerca: cypher order by skip limit paginazione ordinare pagina top
concetto: sql.ordina
livello: base
vedi: nosql.cy-match-tutti

```cypher
MATCH (c:Contatto)
RETURN c.nome, c.cognome
ORDER BY c.cognome DESC
SKIP 2
LIMIT 3
```

## Seguire una relazione {#cy-relazione}
sintassi: MATCH (a)-[:TIPO]->(b) RETURN b
cosa: Il disegno con la freccia sostituisce il join: cerca i nodi collegati da una relazione di quel tipo. Qui gli amici di Anna.
cerca: cypher relazione traversal join collegati vicini amici freccia pattern
concetto: sql.unisci-tabelle
livello: base
vedi: nosql.cy-lunghezza-variabile, nosql.cy-create-rel

Senza la punta della freccia, `-[:CONOSCE]-`, la direzione viene ignorata.

```cypher
MATCH (:Contatto {nome: 'Anna'})-[:CONOSCE]->(amico:Contatto)
RETURN amico.nome
```

## Seguire una catena di relazioni {#cy-lunghezza-variabile}
sintassi: -[:TIPO*min..max]->
cosa: L’asterisco ripete la relazione da `min` a `max` volte: trova gli amici degli amici e così via, senza scrivere un join per ogni salto.
cerca: cypher percorso variabile asterisco amici di amici profondità cammino ricorsione
livello: medio
vedi: nosql.cy-percorso-breve

Metti sempre un limite massimo: `*` senza limiti su un grafo grande può esplorare milioni di percorsi.

```cypher
MATCH (:Contatto {nome: 'Anna'})-[:CONOSCE*1..3]->(b:Contatto)
RETURN DISTINCT b.nome
```

## Trovare il percorso più breve {#cy-percorso-breve}
sintassi: shortestPath((a)-[:TIPO*]-(b))
cosa: Cerca il collegamento con meno relazioni tra due nodi. `nodes(p)` elenca i nodi del percorso e `length(p)` conta i passi.
cerca: cypher shortestpath percorso più breve cammino minimo distanza gradi separazione
livello: medio
vedi: nosql.cy-lunghezza-variabile

Se non esiste alcun percorso la query non restituisce righe. Dalla versione 5.21 di Neo4j esiste anche la sintassi `SHORTEST`, che estende `shortestPath`.

```cypher
MATCH (a:Contatto {nome: 'Anna'}), (e:Contatto {nome: 'Elena'})
MATCH p = shortestPath((a)-[:CONOSCE*]-(e))
RETURN [n IN nodes(p) | n.nome] AS persone, length(p) AS passi
```

## Contare e raggruppare {#cy-conta-raggruppa}
sintassi: RETURN chiave, count(*) AS totale
cosa: In Cypher non esiste `GROUP BY`: le colonne non aggregate del `RETURN` fanno da chiave di raggruppamento, e le funzioni `count`, `sum`, `avg` calcolano il resto.
cerca: cypher count group by raggruppare contare aggregazione totale per città
concetto: sql.raggruppa
livello: base
vedi: nosql.cy-somma-media

I contatti senza città finiscono in un gruppo con `citta` nulla.

```cypher
MATCH (c:Contatto)
RETURN c.citta AS citta, count(*) AS totale
ORDER BY totale DESC
```

## Sommare le proprietà delle relazioni {#cy-somma-media}
sintassi: RETURN sum(r.proprietà), avg(r.proprietà)
cosa: Le aggregazioni lavorano anche sulle proprietà delle relazioni: qui i minuti totali e la durata media delle chiamate.
cerca: cypher sum avg min max aggregazione relazione minuti media somma totale
concetto: sql.somma
livello: medio
vedi: nosql.cy-conta-raggruppa

```cypher
MATCH (:Contatto)-[h:HA_CHIAMATO]->(:Contatto)
RETURN sum(h.minuti) AS totale, avg(h.minuti) AS media
```

## Creare solo se non esiste con MERGE {#cy-merge}
sintassi: MERGE (c:Etichetta {chiave}) ON CREATE SET … ON MATCH SET …
cosa: Cerca il disegno e, se non lo trova, lo crea. `ON CREATE` e `ON MATCH` impostano proprietà diverse nei due casi.
cerca: cypher merge upsert crea se non esiste on create on match duplicati
concetto: sql.inserisci-o-aggiorna
livello: medio
vedi: nosql.cy-vincolo-unico, nosql.cy-create-nodo

Metti dentro `MERGE` solo le proprietà che identificano il nodo, come l’email. Il resto va in `SET`.

```cypher
MERGE (c:Contatto {email: 'anna@example.com'})
ON CREATE SET c.nome = 'Anna', c.creato = date('2027-05-03')
ON MATCH SET c.visto = true
RETURN c.nome
```

## Modificare le proprietà di un nodo {#cy-set}
sintassi: SET c.proprietà = valore
cosa: Imposta o cambia una o più proprietà dei nodi trovati da `MATCH`. Se la proprietà non c’è viene aggiunta.
cerca: cypher set modificare aggiornare proprietà nodo update remove null
concetto: sql.aggiorna
livello: base
vedi: nosql.cy-match-tutti

`SET c += {citta: 'Torino', preferito: true}` unisce una mappa; `SET c.citta = null` toglie la proprietà.

```cypher
MATCH (c:Contatto {nome: 'Marco'})
SET c.citta = 'Torino', c.preferito = true
RETURN c.citta
```

## Eliminare un nodo con le sue relazioni {#cy-detach-delete}
sintassi: MATCH (c) DETACH DELETE c
cosa: `DETACH DELETE` elimina il nodo e prima tutte le sue relazioni. Il solo `DELETE` dà errore se il nodo ha ancora relazioni.
cerca: cypher delete detach eliminare nodo cancellare relazione remove
concetto: sql.elimina
livello: base
vedi: nosql.cy-match-tutti

Per togliere solo una relazione dai un nome alla relazione nel disegno, `-[r:CONOSCE]->`, e scrivi `DELETE r`.

```cypher
MATCH (c:Contatto {nome: 'Davide'})
DETACH DELETE c
```

## Impedire i doppioni con un vincolo di unicità {#cy-vincolo-unico}
sintassi: CREATE CONSTRAINT nome IF NOT EXISTS FOR (n:Etichetta) REQUIRE n.proprietà IS UNIQUE
cosa: Il vincolo rifiuta due nodi con la stessa etichetta e lo stesso valore della proprietà, e crea in automatico l’indice per cercarli in fretta.
cerca: cypher constraint unique vincolo unicità indice email duplicati require
concetto: sql.vincolo-unico
livello: medio
vedi: nosql.cy-merge

I nodi senza la proprietà, come Davide che non ha l’email, non violano il vincolo.

```cypher
CREATE CONSTRAINT contatto_email IF NOT EXISTS
FOR (c:Contatto) REQUIRE c.email IS UNIQUE
```

## Tenere anche i nodi senza relazione {#cy-optional-match}
sintassi: MATCH (a) OPTIONAL MATCH (a)-[r]->(b) RETURN …
cosa: `OPTIONAL MATCH` cerca un disegno ma, se non lo trova, restituisce comunque la riga con valori nulli: è il `LEFT JOIN` di Cypher.
cerca: cypher optional match left join senza relazione nulli contatti senza chiamate
concetto: sql.unisci-esterno
livello: medio
vedi: nosql.cy-relazione

Qui i contatti senza chiamate compaiono con zero, perché `count(h)` non conta i nulli.

```cypher
MATCH (c:Contatto)
OPTIONAL MATCH (c)-[h:HA_CHIAMATO]->()
RETURN c.nome, count(h) AS chiamate
```

## Eseguire una query Cypher da Node.js {#cy-driver-js}
sintassi: driver.executeQuery(testo, parametri)
cosa: Il driver `neo4j-driver` apre la connessione Bolt ed esegue una query con parametri; le righe sono in `records` e ogni valore si legge con `get`.
cerca: neo4j driver node javascript executequery bolt records parametri connessione
concetto: dbcodice.parametri
livello: medio
vedi: nosql.cy-where

Passa i valori come parametri (`$citta`), mai incollati nel testo della query: eviti le iniezioni e Neo4j riusa il piano.

```js
import neo4j from 'neo4j-driver'

const driver = neo4j.driver('neo4j://localhost:7687', neo4j.auth.basic('neo4j', 'segreta'))

const { records } = await driver.executeQuery(
  'MATCH (c:Contatto {citta: $citta}) RETURN c.nome AS nome',
  { citta: 'Roma' },
)
console.log(records.map((r) => r.get('nome')))

await driver.close()
```
