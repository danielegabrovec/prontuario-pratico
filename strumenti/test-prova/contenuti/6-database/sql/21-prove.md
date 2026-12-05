---
argomento: prove
titolo: Prove dell’adattatore SQL (SQLite e PostgreSQL)
---

## Filtrare per città {#t-dove-ok}
cosa: Deve passare: stesso risultato in SQLite e PostgreSQL.
cerca: prova collaudo sql where entrambi

```sql
SELECT nome, citta
FROM contatti
WHERE citta = 'Roma'
ORDER BY nome;
```

```uscita
nome   | citta
Anna   | Roma
Davide | Roma
```

## COUNT senza alias {#t-conta-ko}
cosa: Deve fallire: il nome della colonna è diverso nei due motori.
cerca: prova collaudo sql count alias

```sql
SELECT COUNT(*) FROM contatti;
```

## Nome obbligatorio {#t-vincolo-ok}
cosa: Deve passare: fallisce come previsto in entrambi i motori.
cerca: prova collaudo sql not null errore
atteso: errore

```sql
INSERT INTO contatti (cognome) VALUES ('Senza nome');
```
