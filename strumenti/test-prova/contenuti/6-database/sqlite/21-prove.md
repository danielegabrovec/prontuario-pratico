---
argomento: prove
titolo: Prove dell’adattatore SQLite
---

## Trigger {#t-trigger-ok}
cosa: Deve passare: il corpo BEGIN … END del trigger resta un comando solo.
cerca: prova collaudo sqlite trigger

```sql prepara
CREATE TABLE registro (testo TEXT);
```

```sql
CREATE TRIGGER dopo_inserimento AFTER INSERT ON contatti
BEGIN
  INSERT INTO registro VALUES ('nuovo: ' || NEW.nome);
END;
INSERT INTO contatti (nome) VALUES ('Zoe');
SELECT testo FROM registro;
```

```uscita
testo
nuovo: Zoe
```

## Tabella che non esiste {#t-errore-ko}
cosa: Deve fallire.
cerca: prova collaudo sqlite errore

```sql
SELECT * FROM rubrica;
```
