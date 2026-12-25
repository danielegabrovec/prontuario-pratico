---
argomento: arch-movimenti
titolo: Atlante dati · Movimenti e transazioni
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Cercare una proprietà JSON {#arch-json}
sintassi: JSON
cosa: Trova i documenti con colore blu.
cerca: sqlserver database json movimenti
livello: medio
prova: esegui

Confronta il testo estratto dalla proprietà. Prima di scegliere l’indice osserva l’espressione effettivamente usata dal filtro.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE JSON_VALUE(extra, '$.colore') = 'blu'
ORDER BY id;
```

## Numerare i prodotti per reparto {#arch-classifica}
sintassi: ROW_NUMBER
cosa: Ordina ogni reparto per quantità decrescente.
cerca: sqlserver database classifica row_number movimenti
livello: medio
prova: esegui

Il codice risolve le parità. La numerazione riparte da uno per ciascun reparto senza aggregare le righe.

```sql
SELECT id, nome,
       ROW_NUMBER() OVER (PARTITION BY reparto ORDER BY pezzi DESC, id) AS posto
FROM atlante_prodotti ORDER BY id;
```

## Creare la vista delle disponibilità {#arch-vista}
sintassi: CREATE VIEW
cosa: Memorizza una query per gli articoli disponibili.
cerca: sqlserver database vista create view movimenti
livello: medio
prova: esegui

La vista viene interrogata come una tabella. Esegui CREATE VIEW come comando separato dopo la creazione del campione.

```sql
CREATE VIEW scorte_disponibili AS
SELECT id, nome, pezzi FROM atlante_prodotti WHERE pezzi > 0;
```

## Evitare il doppio prelievo {#arch-preleva}
sintassi: UPDATE condizionale
cosa: Sottrai tre quaderni solo quando la quantità è sufficiente.
cerca: sqlserver database preleva update condizionale movimenti
livello: medio
prova: esegui

La disponibilità è controllata nella stessa istruzione che modifica la riga. Due richieste concorrenti sul campione aggiornano una riga e zero righe.

```sql
UPDATE atlante_prodotti SET pezzi = pezzi - 3
WHERE id = 1 AND pezzi >= 3;
```

## Ripristinare la quantità del campione {#arch-ripristina}
sintassi: UPDATE
cosa: Ripristina i quattro pezzi solo se il saldo è uno.
cerca: sqlserver database ripristina update movimenti
livello: medio
prova: esegui

Questa istruzione è destinata al campione dopo il collaudo di concorrenza. In un gestionale registra un movimento di rettifica con causale.

```sql
UPDATE atlante_prodotti SET pezzi = 4 WHERE id = 1 AND pezzi = 1;
```

## Creare il registro dei movimenti {#arch-movimenti}
sintassi: FOREIGN KEY
cosa: Collega le variazioni alla tabella prodotti.
cerca: sqlserver database movimenti foreign key
livello: medio
prova: esegui

Ogni movimento ha il proprio codice. Il vincolo impedisce riferimenti a prodotti sconosciuti quando le chiavi esterne sono attive.

```sql
CREATE TABLE movimenti_atlante (
  id INTEGER PRIMARY KEY, prodotto INTEGER NOT NULL,
  delta INTEGER NOT NULL CHECK (delta <> 0),
  FOREIGN KEY (prodotto) REFERENCES atlante_prodotti(id)
);
```

## Inserire entrate e uscite {#arch-registra}
sintassi: INSERT
cosa: Registra cinque quaderni in entrata, uno in uscita e due penne.
cerca: sqlserver database registra insert movimenti
livello: medio
prova: esegui

Il delta è positivo per un ingresso e negativo per un’uscita. Il registro del laboratorio è un esempio separato e non aggiorna automaticamente la tabella prodotti.

```sql
INSERT INTO movimenti_atlante (id, prodotto, delta)
VALUES (1, 1, 5), (2, 1, -1), (3, 2, 2);
```

## Riconciliare prodotti e movimenti {#arch-join}
sintassi: LEFT JOIN COALESCE
cosa: Calcola la giacenza anche per gli articoli senza movimenti.
cerca: sqlserver database join left coalesce movimenti
livello: medio
prova: esegui

Usa LEFT JOIN partendo dai prodotti. COALESCE assegna zero alla gomma che non ha righe nel registro.

```sql
SELECT p.id, p.nome, COALESCE(SUM(m.delta), 0) AS saldo
FROM atlante_prodotti p
LEFT JOIN movimenti_atlante m ON p.id = m.prodotto
GROUP BY p.id, p.nome ORDER BY p.id;
```

## Trovare prodotti senza movimenti {#arch-mancanti}
sintassi: NOT EXISTS
cosa: Seleziona gli articoli privi di corrispondenze nel registro.
cerca: sqlserver database mancanti not exists movimenti
livello: medio
prova: esegui

La sottoquery è correlata al codice. NOT EXISTS evita le ambiguità di NOT IN quando una colonna può contenere valori nulli.

```sql
SELECT p.id, p.nome FROM atlante_prodotti p
WHERE NOT EXISTS (
  SELECT 1 FROM movimenti_atlante m WHERE m.prodotto = p.id
) ORDER BY p.id;
```

## Ricostruire il saldo progressivo {#arch-progressivo}
sintassi: SUM OVER
cosa: Mostra il saldo dopo ogni movimento.
cerca: sqlserver database progressivo sum over movimenti
livello: medio
prova: esegui

Il frame ROWS include le righe fino a quella corrente. Qui l’identificativo rappresenta l’ordine di registrazione del campione.

```sql
SELECT prodotto, id,
       SUM(delta) OVER (PARTITION BY prodotto ORDER BY id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS saldo
FROM movimenti_atlante ORDER BY prodotto, id;
```
