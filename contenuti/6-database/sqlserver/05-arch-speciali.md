---
argomento: arch-speciali
titolo: Atlante dati · Indici e funzioni
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Indicizzare solo gli esauriti {#arch-filtrato}
sintassi: CREATE INDEX INCLUDE
cosa: Crea un indice filtrato sulle quantità a zero.
cerca: sqlserver database filtrato create index include speciali
livello: medio
prova: esegui

La colonna inclusa permette di leggere il nome nell’indice. Valuta se la frazione di prodotti esauriti è abbastanza piccola.

```sql
CREATE INDEX ix_atlante_esauriti ON atlante_prodotti (id) INCLUDE(nome) WHERE pezzi = 0;
```

## Cercare un prefisso Unicode {#arch-testo}
sintassi: LIKE Unicode
cosa: Cerca la radice pen nel campione.
cerca: sqlserver database testo like unicode speciali
livello: medio
prova: esegui

La N indica una costante Unicode. Questo esempio verifica un prefisso del campo e non richiede il servizio Full-Text Search.

```sql
SELECT id, nome FROM atlante_prodotti WHERE nome LIKE N'Pen%' ORDER BY id;
```

## Creare una procedura parametrica {#arch-procedura}
sintassi: CREATE PROCEDURE
cosa: Incapsula il filtro sulla quantità in una procedura.
cerca: sqlserver database procedura create procedure speciali
livello: medio
prova: esegui

Esegui il blocco come comando autonomo. I parametri sono valori e non nomi di tabella.

```sql
CREATE PROCEDURE dbo.scorte_minime @soglia int AS
BEGIN
  SET NOCOUNT ON;
  SELECT id, nome FROM dbo.atlante_prodotti WHERE pezzi <= @soglia ORDER BY id;
END;
```

## Richiamare la ricerca sotto soglia {#arch-richiama}
sintassi: scorte_minime
cosa: Passa zero alla routine appena creata.
cerca: sqlserver database richiama scorte_minime speciali
livello: medio
prova: esegui

La gomma è l’unico elemento esaurito. Prova anche la soglia 2 per includere la penna.

```sql
EXEC dbo.scorte_minime @soglia = 0;
```

## Confrontare prima e dopo una modifica {#arch-output}
sintassi: OUTPUT
cosa: Restituisci i valori precedente e successivo all’aggiornamento.
cerca: sqlserver database output speciali
livello: medio
prova: esegui

Il collaudo annulla questa modifica con rollback. Nella console eseguila solo in una transazione di prova.

```sql
UPDATE atlante_prodotti SET pezzi = pezzi + 1
OUTPUT deleted.pezzi, inserted.pezzi WHERE id = 3;
```

## Saltare una riga e leggere la successiva {#arch-paginaoffset}
sintassi: OFFSET FETCH
cosa: Ordina per nome e usa il codice per risolvere le parità.
cerca: sqlserver database paginaoffset offset fetch speciali
livello: medio
prova: esegui

Gli inserimenti fra due pagine possono cambiare gli offset. Per una scansione crescente preferisci la paginazione per chiave.

```sql
SELECT id, nome FROM atlante_prodotti ORDER BY nome, id
OFFSET 1 ROWS FETCH NEXT 2 ROWS ONLY;
```
