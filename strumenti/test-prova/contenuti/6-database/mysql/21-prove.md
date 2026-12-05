---
argomento: prove
titolo: Prove dell’adattatore MariaDB
---

## Procedura con DELIMITER {#t-procedura-ok}
cosa: Deve passare: DELIMITER è gestito come nel client mariadb.
cerca: prova collaudo mariadb procedura delimiter
prova: esegui

```sql
DELIMITER //
CREATE PROCEDURE conta_citta(IN c VARCHAR(100))
BEGIN
  SELECT COUNT(*) AS totale FROM contatti WHERE citta = c;
END //
DELIMITER ;
CALL conta_citta('Milano');
```

```uscita
totale
2
```

## Tabella che non esiste {#t-errore-ko}
cosa: Deve fallire.
cerca: prova collaudo mariadb errore
prova: esegui

```sql
SELECT * FROM rubrica;
```
