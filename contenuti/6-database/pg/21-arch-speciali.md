---
argomento: arch-speciali
titolo: Atlante dati · Indici e funzioni
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Indicizzare un campo JSONB {#arch-gin}
sintassi: GIN jsonb_path_ops
cosa: Crea un indice GIN per le verifiche di contenimento.
cerca: pg database gin jsonb_path_ops speciali
livello: medio
prova: esegui

L’operatore di contenimento sfrutta una classe diversa dalla ricerca su una proprietà estratta come testo. Valuta il costo delle scritture.

```sql
CREATE INDEX ix_atlante_extra ON atlante_prodotti USING gin (extra jsonb_path_ops);
```

## Cercare per contenimento JSONB {#arch-contiene}
sintassi: jsonb
cosa: Verifica la presenza della proprietà colore nel documento.
cerca: pg database contiene jsonb speciali
livello: medio
prova: esegui

La ricerca richiede l’uguaglianza del valore JSON e conserva gli altri attributi del documento.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE extra @> '{"colore":"blu"}'::jsonb ORDER BY id;
```

## Cercare nel testo per radice {#arch-testo}
sintassi: ricerca testuale
cosa: Cerca la radice pen nel campione.
cerca: pg database testo ricerca testuale speciali
livello: medio
prova: esegui

Verifica la sintassi specifica del motore. Una ricerca sul prefisso di una parola può differire dalla ricerca sul prefisso di tutto il campo.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE to_tsvector('simple', nome) @@ to_tsquery('simple', 'pen:*')
ORDER BY id;
```

## Creare una funzione di ricerca {#arch-funzione}
sintassi: CREATE FUNCTION
cosa: Restituisci le scorte sotto una soglia inclusiva.
cerca: pg database funzione create function speciali
livello: medio
prova: esegui

La funzione opera con i permessi del chiamante. Il nome della tabella è qualificato per non dipendere dal percorso di ricerca.

```sql
CREATE FUNCTION scorte_minime(soglia integer)
RETURNS TABLE(codice integer, descrizione varchar)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  SELECT id, nome FROM public.atlante_prodotti WHERE pezzi <= soglia ORDER BY id
$$;
```

## Richiamare la ricerca sotto soglia {#arch-richiama}
sintassi: scorte_minime
cosa: Passa zero alla routine appena creata.
cerca: pg database richiama scorte_minime speciali
livello: medio
prova: esegui

La gomma è l’unico elemento esaurito. Prova anche la soglia 2 per includere la penna.

```sql
SELECT * FROM scorte_minime(0);
```

## Leggere il piano di esecuzione {#arch-piano}
sintassi: EXPLAIN
cosa: Esamina come viene cercato il reparto in base alla quantità.
cerca: pg database piano explain speciali
livello: medio
prova: esegui

Nel campione piccolo la scansione può costare meno dell’indice. Ripeti il confronto con prove/indice.py su un archivio dedicato.

```sql
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM atlante_prodotti
WHERE reparto = 'Scrittura' AND pezzi > 0;
```
