---
argomento: json-ricerca
titolo: JSON e ricerca
intro: Documenti JSON e interrogazioni con filtri, come in un piccolo database a documenti.
---

## Salvare un documento JSON {#json-set}
sintassi: JSON.SET chiave percorso json
cosa: Salva un documento JSON nella chiave; il percorso `$` è la radice del documento.
cerca: json set documento salvare oggetto redisjson percorso radice
livello: medio
da: Redis 8
vedi: redis.json-get, redis.json-set-campo

In Redis 8 il tipo JSON fa parte del server; prima serviva Redis Stack. Il JSON va tra apici singoli, così le virgolette dentro il testo non danno fastidio.

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","cognome":"Bianchi","citta":"Roma","chiamate":3}'
```

```uscita
OK
```

## Leggere un documento JSON o una sua parte {#json-get}
sintassi: JSON.GET chiave [percorso ...]
cosa: Restituisce il documento intero o i campi indicati dal percorso; con i percorsi che iniziano per `$` la risposta è sempre un array JSON.
cerca: json get leggere campo percorso jsonpath documento redisjson
livello: medio
da: Redis 8
vedi: redis.json-set, redis.json-set-campo

Per ottenere un solo campo scrivi `$.nome`: la risposta è `["Anna"]`, un array con un elemento.

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","citta":"Roma"}'
JSON.GET contatto:1 $.nome
JSON.GET contatto:1
```

```uscita
OK
"[\"Anna\"]"
"{\"nome\":\"Anna\",\"citta\":\"Roma\"}"
```

## Modificare un campo di un documento JSON {#json-set-campo}
sintassi: JSON.SET chiave $.campo valoreJson
cosa: Con un percorso interno sostituisce solo quel campo e lascia intatto il resto; il valore va scritto in JSON, quindi un testo ha le virgolette.
cerca: json set modificare aggiornare campo percorso sostituire valore annidato
livello: medio
da: Redis 8
vedi: redis.json-set, redis.json-numincrby

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","citta":"Roma"}'
JSON.SET contatto:1 $.citta '"Milano"'
JSON.GET contatto:1 $.citta
```

```uscita
OK
OK
"[\"Milano\"]"
```

## Incrementare un numero in un documento JSON {#json-numincrby}
sintassi: JSON.NUMINCRBY chiave percorso incremento
cosa: Somma un numero al campo numerico indicato e restituisce il nuovo valore dentro un array.
cerca: json incrementare numero contatore numincrby campo numerico somma
livello: medio
da: Redis 8
vedi: redis.json-set-campo, redis.hincrby

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","chiamate":3}'
JSON.NUMINCRBY contatto:1 $.chiamate 1
```

```uscita
OK
"[4]"
```

## Creare un indice di ricerca sui documenti JSON {#ft-create}
sintassi: FT.CREATE indice ON JSON PREFIX 1 prefisso SCHEMA percorso AS nome TIPO
cosa: Indicizza i campi dei documenti JSON le cui chiavi iniziano per il prefisso; i tipi più usati sono `TEXT`, `TAG` e `NUMERIC`.
cerca: indice ricerca ft.create index search schema text tag numeric prefix query
livello: avanzato
da: Redis 8
vedi: redis.ft-search, redis.ft-dropindex

I documenti già presenti con quel prefisso vengono indicizzati in automatico, quelli nuovi appena li scrivi. Usa `TAG` per valori esatti come una città, `TEXT` per testo da cercare per parole.

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","citta":"Roma","chiamate":3}'
FT.CREATE idx:contatti ON JSON PREFIX 1 contatto: SCHEMA $.nome AS nome TEXT $.citta AS citta TAG $.chiamate AS chiamate NUMERIC
```

```uscita
OK
OK
```

## Cercare documenti con FT.SEARCH {#ft-search}
sintassi: FT.SEARCH indice query
cosa: Cerca nell’indice i documenti che rispettano la query; restituisce il numero di risultati e per ognuno la chiave e il documento.
cerca: cercare ft.search query ricerca testo campo indice documenti risultati
livello: avanzato
da: Redis 8
vedi: redis.ft-create, redis.ft-search-tag

`@nome:Anna` cerca la parola nel campo `nome`. Con `*` al posto della query ottieni tutti i documenti.

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","citta":"Roma"}'
FT.CREATE idx:contatti ON JSON PREFIX 1 contatto: SCHEMA $.nome AS nome TEXT $.citta AS citta TAG
FT.SEARCH idx:contatti "@nome:Anna"
```

```uscita
OK
OK
1) (integer) 1
2) "contatto:1"
3) 1) "$"
   2) "{\"nome\":\"Anna\",\"citta\":\"Roma\"}"
```

## Filtrare per valore esatto e scegliere i campi {#ft-search-tag}
sintassi: FT.SEARCH indice "@campo:{valore}" RETURN n campo
cosa: Un campo `TAG` si interroga con le graffe e cerca il valore intero; `RETURN` limita la risposta ai campi che servono.
cerca: filtro tag return campi ft.search esatto città graffe proiezione
livello: avanzato
da: Redis 8
vedi: redis.ft-search, redis.ft-create

Un campo `TAG` non divide il testo in parole: il valore cercato deve corrispondere per intero.

```redis
JSON.SET contatto:1 $ '{"nome":"Anna","citta":"Roma"}'
JSON.SET contatto:2 $ '{"nome":"Marco","citta":"Milano"}'
FT.CREATE idx:contatti ON JSON PREFIX 1 contatto: SCHEMA $.nome AS nome TEXT $.citta AS citta TAG
FT.SEARCH idx:contatti "@citta:{Milano}" RETURN 1 nome
```

```uscita
OK
OK
OK
1) (integer) 1
2) "contatto:2"
3) 1) "nome"
   2) "Marco"
```

## Eliminare un indice di ricerca {#ft-dropindex}
sintassi: FT.DROPINDEX indice [DD]
cosa: Cancella l’indice senza toccare i documenti; con `DD` cancella anche i documenti indicizzati.
cerca: eliminare indice ft.dropindex cancellare rimuovere ricerca dd
livello: avanzato
da: Redis 8
vedi: redis.ft-create

Attenzione: con `DD` i documenti vengono cancellati davvero.

```redis
FT.DROPINDEX idx:contatti
```

```uscita
OK
```
