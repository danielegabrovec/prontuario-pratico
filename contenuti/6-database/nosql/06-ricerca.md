---
argomento: ricerca
titolo: Ricerca con Elasticsearch e OpenSearch
intro: Indicizzare, cercare e aggregare via HTTP. Gli esempi mostrano il corpo JSON della richiesta; la riga «sintassi» dà metodo e percorso.
---

## Creare un indice con il mapping {#es-mapping}
sintassi: PUT /indice con { "mappings": { "properties": { … } } }
cosa: Il mapping dichiara il tipo di ogni campo. Un campo `text` si cerca per parole, un campo `keyword` si tiene intero per filtri, ordinamenti e aggregazioni.
cerca: elasticsearch opensearch mapping indice create index text keyword tipi campi schema
concetto: sql.crea-tabella
livello: base
vedi: nosql.es-index-doc
prova: sintassi

Il campo `cognome` ha un sotto-campo `cognome.keyword`: lo usi per ordinare, mentre `cognome` serve per cercare.

```json
{
  "mappings": {
    "properties": {
      "nome": { "type": "text" },
      "cognome": { "type": "text", "fields": { "keyword": { "type": "keyword" } } },
      "citta": { "type": "keyword" },
      "preferito": { "type": "boolean" },
      "nato": { "type": "date" }
    }
  }
}
```

## Indicizzare un documento {#es-index-doc}
sintassi: PUT /indice/_doc/id · POST /indice/_doc
cosa: Salva un documento JSON nell’indice con l’id indicato, sostituendo quello esistente. Con `POST` e senza id lo sceglie Elasticsearch.
cerca: elasticsearch opensearch index documento indicizzare _doc put post salvare inserire
concetto: sql.inserisci
livello: base
vedi: nosql.es-get, nosql.es-bulk
prova: sintassi

Un documento nuovo diventa ricercabile dopo il refresh dell’indice, di solito entro un secondo.

```json
{
  "nome": "Anna",
  "cognome": "Bianchi",
  "citta": "Roma",
  "preferito": true,
  "nato": "1990-05-12"
}
```

## Leggere un documento per id {#es-get}
sintassi: GET /indice/_doc/id
cosa: Restituisce il documento nel campo `_source`, insieme a `_id` e `_version`. La lettura per id è immediata, non aspetta il refresh.
cerca: elasticsearch opensearch get documento id _source leggere curl pretty
concetto: mappa.leggi
livello: base
vedi: nosql.es-index-doc
prova: fermo

Gli esempi usano `http://localhost:9200`, valido solo con la sicurezza disattivata. Elasticsearch 8 e OpenSearch recente abilitano di serie HTTPS e password: usa `https://`, `-u utente` e `--cacert` con il certificato.

```bash
curl 'http://localhost:9200/contatti/_doc/1?pretty'
```

## Inviare molti documenti con _bulk {#es-bulk}
sintassi: POST /_bulk con righe JSON alternate: azione e documento
cosa: Il corpo è in formato NDJSON: una riga di azione, poi una riga con il documento. Un solo invio indicizza migliaia di documenti.
cerca: elasticsearch opensearch bulk ndjson indicizzare molti documenti batch import caricare
concetto: sql.inserisci-molte
livello: medio
vedi: nosql.es-index-doc
prova: fermo

Il file deve finire con un a capo e va inviato con `--data-binary`, altrimenti `curl` toglie gli a capo.

```text prepara
file: contatti.ndjson
{ "index": { "_index": "contatti", "_id": "2" } }
{ "nome": "Marco", "cognome": "Conti", "citta": "Milano", "preferito": false }
{ "index": { "_index": "contatti", "_id": "3" } }
{ "nome": "Giulia", "cognome": "Amato", "citta": "Torino", "preferito": true }
```

```bash
curl -X POST 'http://localhost:9200/_bulk' \
  -H 'Content-Type: application/x-ndjson' \
  --data-binary @contatti.ndjson
```

## Cercare parole con match {#es-match}
sintassi: GET /indice/_search con { "query": { "match": { campo: testo } } }
cosa: `match` analizza il testo cercato come quello indicizzato, cioè minuscole e parole separate, e ordina i risultati per pertinenza.
cerca: elasticsearch opensearch match query dsl full text cercare testo pertinenza score
concetto: sql.filtra-testo
livello: base
vedi: nosql.es-term, nosql.es-analyze
prova: sintassi

Con più parole `match` cerca documenti che ne contengono almeno una; con `"operator": "and"` le vuole tutte.

```json
{
  "query": {
    "match": { "cognome": "bianchi" }
  }
}
```

## Cercare un valore esatto con term {#es-term}
sintassi: GET /indice/_search con { "query": { "term": { campo: valore } } }
cosa: `term` confronta il valore così com’è, senza analizzarlo. Va usato sui campi `keyword`, sui numeri e sulle date.
cerca: elasticsearch opensearch term query esatto keyword filtro valore terms
concetto: sql.filtra
livello: base
vedi: nosql.es-match, nosql.es-bool
prova: sintassi

Su un campo `text` il confronto fallisce spesso, perché nell’indice le parole sono in minuscolo: «Roma» non corrisponde a `roma`.

```json
{
  "query": {
    "term": { "citta": "Roma" }
  }
}
```

## Combinare condizioni con bool {#es-bool}
sintassi: { "query": { "bool": { "must": [], "filter": [], "should": [], "must_not": [] } } }
cosa: `must` e `filter` sono in AND, `should` è in OR e `must_not` esclude. `filter` non calcola il punteggio ed è più veloce.
cerca: elasticsearch opensearch bool query must filter should must_not and or not combinare
livello: medio
vedi: nosql.es-term, nosql.es-range
prova: sintassi

Metti in `filter` tutto ciò che non serve al punteggio, come città e date; in `must` solo la ricerca di testo.

```json
{
  "query": {
    "bool": {
      "must": [{ "match": { "nome": "anna" } }],
      "filter": [{ "term": { "citta": "Roma" } }],
      "must_not": [{ "term": { "preferito": false } }]
    }
  }
}
```

## Cercare in un intervallo con range {#es-range}
sintassi: { "query": { "range": { campo: { "gte": a, "lt": b } } } }
cosa: Seleziona i documenti con un valore tra due estremi. Gli operatori sono `gt`, `gte`, `lt` e `lte`, e valgono per numeri e date.
cerca: elasticsearch opensearch range query intervallo date numeri gte lte maggiore minore
livello: base
vedi: nosql.es-bool
prova: sintassi

Nelle date puoi usare anche espressioni come `now-30d`.

```json
{
  "query": {
    "range": {
      "nato": { "gte": "1990-01-01", "lt": "2000-01-01" }
    }
  }
}
```

## Ordinare e paginare i risultati {#es-ordina}
sintassi: { "sort": [{ campo: "asc" }], "from": n, "size": m }
cosa: `sort` ordina per un campo (di tipo `keyword`, numero o data), `from` salta i primi risultati e `size` ne restituisce un numero.
cerca: elasticsearch opensearch sort from size paginazione ordinamento search_after pagina
concetto: sql.ordina
livello: medio
vedi: nosql.es-mapping
prova: sintassi

`from` più `size` non può superare 10.000 risultati: per andare oltre usa `search_after`.

```json
{
  "query": { "match_all": {} },
  "sort": [{ "cognome.keyword": "asc" }],
  "from": 0,
  "size": 3
}
```

## Contare per gruppo con le aggregazioni {#es-agg-terms}
sintassi: { "size": 0, "aggs": { nome: { "terms": { "field": campo } } } }
cosa: L’aggregazione `terms` crea un gruppo per ogni valore del campo e conta i documenti. Con `size: 0` non restituisce i documenti, solo i gruppi.
cerca: elasticsearch opensearch aggregations aggs terms bucket group by conteggio per città
concetto: sql.raggruppa
livello: medio
vedi: nosql.es-agg-avg
prova: sintassi

I gruppi sono in `aggregations.per_citta.buckets`, ognuno con `key` e `doc_count`.

```json
{
  "size": 0,
  "aggs": {
    "per_citta": { "terms": { "field": "citta" } }
  }
}
```

## Calcolare media e somma con le aggregazioni {#es-agg-avg}
sintassi: { "aggs": { nome: { "avg": { "field": campo } } } }
cosa: Le aggregazioni di metrica `avg`, `sum`, `min`, `max` calcolano un valore su tutti i documenti trovati. Qui sull’indice delle chiamate.
cerca: elasticsearch opensearch aggregations avg sum min max stats media somma metrica
concetto: sql.media
livello: medio
vedi: nosql.es-agg-terms
prova: sintassi

Puoi annidare una metrica dentro `terms` per avere, per esempio, la media dei minuti di ogni gruppo.

```json
{
  "size": 0,
  "aggs": {
    "media_minuti": { "avg": { "field": "minuti" } },
    "totale_minuti": { "sum": { "field": "minuti" } }
  }
}
```

## Vedere come viene analizzato un testo {#es-analyze}
sintassi: POST /_analyze con { "analyzer": nome, "text": testo }
cosa: Un analizzatore divide il testo in token e li normalizza: con `standard` «Anna Bianchi di Roma» diventa `anna`, `bianchi`, `di`, `roma`.
cerca: elasticsearch opensearch analyzer analizzatore token tokenizer stemming italiano stopword
livello: avanzato
vedi: nosql.es-match
prova: sintassi

L’analizzatore `italian` toglie anche parole come «di» e riduce le parole alla radice. Si sceglie per campo nel mapping con `"analyzer": "italian"`.

```json
{
  "analyzer": "standard",
  "text": "Anna Bianchi di Roma"
}
```
