---
argomento: panoramica
titolo: Panoramica dei NoSQL
intro: I tipi di database non relazionali in breve, e quando conviene restare su SQL.
---

## Che cosa vuol dire NoSQL {#cosa-e-nosql}
cosa: Indica i database che non si basano su tabelle e join: ogni famiglia è pensata per un tipo di dati o di accesso. Il nome si legge «non solo SQL».
cerca: non relazionale alternativa sql famiglie tipi database differenza
livello: base
vedi: nosql.quando-sql, nosql.teorema-cap

Non esiste «il» NoSQL: sono sei o sette famiglie molto diverse. Scegli prima il modo in cui leggerai i dati, poi il database.

```text
tipo             unità di dato        esempio
chiave-valore    coppia chiave/valore Redis, DynamoDB
documenti        documento JSON       MongoDB, CouchDB
colonne larghe   riga in partizione   Cassandra
grafo            nodo e relazione     Neo4j
ricerca          indice di parole     Elasticsearch
```

## Database chiave-valore {#tipo-chiave-valore}
cosa: Salva un valore opaco sotto una chiave e lo restituisce alla stessa chiave: nient’altro. È velocissimo e si scala facilmente, ma non sa cercare dentro i valori.
cerca: key value dizionario hash redis dynamodb memcached lettura veloce
livello: base
vedi: redis.set, redis.get, nosql.dynamodb-chiavi

```text
contatto:1  ->  {"nome":"Anna","citta":"Roma"}
contatto:2  ->  {"nome":"Marco","citta":"Milano"}
contatto:3  ->  {"nome":"Giulia","citta":"Torino"}
```

## Database a documenti {#tipo-documenti}
cosa: Salva documenti JSON interi, anche annidati, raggruppati in collezioni. Un contatto con le sue chiamate sta in un solo documento, senza join.
cerca: document store json collezione mongodb couchdb firestore annidato senza schema
livello: base
vedi: mongo.insert-annidato, nosql.couch-put-doc, nosql.firestore-set-doc
prova: sintassi

Il documento può avere campi diversi dagli altri della stessa collezione.

```json
{
  "_id": "anna",
  "nome": "Anna",
  "cognome": "Bianchi",
  "citta": "Roma",
  "chiamate": [
    { "giorno": "2027-05-03", "minuti": 12 },
    { "giorno": "2027-06-10", "minuti": 7 }
  ]
}
```

## Database a colonne larghe {#tipo-colonne}
cosa: Raggruppa le righe per chiave di partizione e le ordina dentro la partizione. Regge enormi quantità di scritture, ma si legge solo nei modi previsti dalla tabella.
cerca: wide column cassandra scylladb partizione clustering hbase bigtable
livello: medio
vedi: nosql.cql-crea-tabella, nosql.cql-modellare-query

```text
partizione contatto_id = 1
  giorno 2027-05-03   minuti 12
  giorno 2027-06-10   minuti 7
partizione contatto_id = 2
  giorno 2027-05-04   minuti 4
  giorno 2027-07-01   minuti 18
```

## Database a grafo {#tipo-grafo}
cosa: Salva nodi e relazioni come elementi di prima classe. È la scelta giusta quando le domande riguardano i collegamenti: amici di amici, percorsi, raccomandazioni.
cerca: graph neo4j cypher nodi archi relazioni percorso rete sociale
livello: base
vedi: nosql.cy-create-nodo, nosql.cy-percorso-breve

```cypher
CREATE (:Contatto {nome: 'Anna'})-[:HA_CHIAMATO {minuti: 4}]->(:Contatto {nome: 'Marco'})
```

## Database di ricerca {#tipo-ricerca}
cosa: Costruisce un indice invertito, da ogni parola ai documenti che la contengono. Serve per la ricerca di testo con punteggio di pertinenza, filtri e aggregazioni.
cerca: search engine elasticsearch opensearch solr indice invertito full text pertinenza
livello: base
vedi: nosql.es-match, nosql.es-analyze

```text
parola     documenti
roma       1, 8
milano     2, 4
bianchi    1
```

## Database di serie temporali {#tipo-serie-tempo}
cosa: Ottimizza dati che arrivano con un istante: misure, metriche, eventi. Scrive in fretta, comprime bene e sa aggregare per finestre di tempo.
cerca: time series influxdb timescaledb prometheus metriche sensori istante finestra
livello: medio

TimescaleDB è un’estensione di PostgreSQL: usa SQL normale. InfluxDB e Prometheus hanno linguaggi propri.

```text
istante               serie             valore
2027-05-03 10:00:00   temperatura:sala  21.5
2027-05-03 10:01:00   temperatura:sala  21.6
2027-05-03 10:02:00   temperatura:sala  21.6
```

## Database vettoriali {#tipo-vettoriale}
cosa: Salva vettori di numeri (embedding) e trova i più vicini a un vettore dato. Serve per la ricerca per significato e per fornire contesto ai modelli di linguaggio.
cerca: vector embedding similarità vicini pgvector qdrant milvus ai rag semantica
livello: avanzato

Esistono anche estensioni di database già noti, come pgvector per PostgreSQL.

```text
«gatto»   ->  [0.12, -0.80, 0.33, ...]
«felino»  ->  [0.10, -0.77, 0.35, ...]   vicino al primo
«tavolo»  ->  [-0.52, 0.41, 0.08, ...]   lontano
```

## Quando restare su SQL {#quando-sql}
cosa: Un database relazionale va bene quasi sempre all’inizio: ha vincoli, transazioni e query libere. Passa a un NoSQL solo per un bisogno preciso e misurato.
cerca: scegliere database sql o nosql scelta confronto relazionale quando usare
livello: base
vedi: nosql.cosa-e-nosql

Molti compiti oggi coperti da un NoSQL si risolvono con PostgreSQL e una colonna JSON.

```text
Resta su SQL se:
  - i dati hanno relazioni e vincoli
  - servono transazioni su più righe
  - le domande cambiano spesso
Valuta un NoSQL se:
  - l’accesso è uno solo, molto veloce, su moltissimi dati
  - i documenti hanno forme diverse
  - servono ricerca di testo o percorsi su grafi
```

## Il teorema CAP in una riga {#teorema-cap}
cosa: Quando la rete tra i nodi si spezza, un database distribuito deve scegliere tra consistenza e disponibilità: non può garantirle entrambe.
cerca: cap consistency availability partition tolerance sistemi distribuiti compromesso
livello: medio
vedi: nosql.consistenza-eventuale

La partizione di rete prima o poi capita, quindi la scelta vera è tra C e A.

```text
C  consistenza     ogni lettura vede l’ultima scrittura
A  disponibilità   ogni richiesta riceve una risposta
P  partizione      i nodi non riescono a parlarsi
Con la rete che può spezzarsi (P) scegli: C oppure A
```

## Consistenza eventuale {#consistenza-eventuale}
cosa: Dopo una scrittura le copie dei dati si allineano con un po’ di ritardo: per un attimo una lettura può restituire un valore vecchio. Poi tutti i nodi coincidono.
cerca: eventual consistency repliche ritardo lettura vecchia quorum replicazione
livello: medio
vedi: nosql.teorema-cap, nosql.cql-consistenza

```text
t0  scrivi minuti = 15 sul nodo A
t1  leggi dal nodo B        ->  minuti = 12  (valore vecchio)
t2  i nodi si sincronizzano
t3  leggi dal nodo B        ->  minuti = 15
```
