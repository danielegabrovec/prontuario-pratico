---
argomento: arch-speciali
titolo: Atlante dati · Indici e funzioni
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Aggiungere un indice FULLTEXT {#arch-fulltext}
sintassi: FULLTEXT
cosa: Indicizza la colonna nome per la ricerca in modalità booleana.
cerca: mysql database fulltext speciali
livello: medio
prova: esegui

Verifica lunghezza minima dei termini e parole ignorate. La ricerca MATCH usa le stesse colonne dell’indice.

```sql
CREATE FULLTEXT INDEX ft_atlante ON atlante_prodotti (nome);
```

## Cercare nel testo per radice {#arch-testo}
sintassi: ricerca testuale
cosa: Cerca la radice pen nel campione.
cerca: mysql database testo ricerca testuale speciali
livello: medio
prova: esegui

Verifica la sintassi specifica del motore. Una ricerca sul prefisso di una parola può differire dalla ricerca sul prefisso di tutto il campo.

```sql
SELECT id, nome FROM atlante_prodotti
WHERE MATCH(nome) AGAINST ('pen*' IN BOOLEAN MODE) ORDER BY id;
```

## Creare una procedura parametrica {#arch-procedura}
sintassi: CREATE PROCEDURE
cosa: Incapsula il filtro sulla quantità in una procedura.
cerca: mysql database procedura create procedure speciali
livello: medio
prova: esegui

Esegui il blocco come comando autonomo. I parametri sono valori e non nomi di tabella.

```sql
CREATE PROCEDURE scorte_minime(IN soglia INT)
SQL SECURITY INVOKER
SELECT id, nome FROM atlante_prodotti WHERE pezzi <= soglia ORDER BY id;
```

## Richiamare la ricerca sotto soglia {#arch-richiama}
sintassi: scorte_minime
cosa: Passa zero alla routine appena creata.
cerca: mysql database richiama scorte_minime speciali
livello: medio
prova: esegui

La gomma è l’unico elemento esaurito. In MySQL consuma anche gli eventuali risultati successivi prima della prossima query.

```sql
CALL scorte_minime(0);
```

## Leggere il piano di esecuzione {#arch-piano}
sintassi: EXPLAIN
cosa: Esamina come viene cercato il reparto in base alla quantità.
cerca: mysql database piano explain speciali
livello: medio
prova: esegui

Nel campione piccolo la scansione può costare meno dell’indice. Ripeti il confronto con prove/indice.py su un archivio dedicato.

```sql
EXPLAIN SELECT id FROM atlante_prodotti WHERE reparto = 'Scrittura' AND pezzi > 0;
```
