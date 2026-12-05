---
argomento: prove
titolo: Prove dell’adattatore PostgreSQL
---

## Inserire e restituire {#t-returning-ok}
cosa: Deve passare: le sequenze sono riallineate dopo il caricamento della rubrica.
cerca: prova collaudo postgresql returning sequenza

```sql
DO $$ BEGIN RAISE NOTICE 'gruppi: %', (SELECT count(*) FROM gruppi); END $$;
INSERT INTO gruppi (nome) VALUES ('Sport') RETURNING id, nome;
```

```uscita
NOTICE:  gruppi: 3
id | nome
4  | Sport
```

## Errore di sintassi {#t-errore-ko}
cosa: Deve fallire.
cerca: prova collaudo postgresql errore

```sql
SELECT nome FROM contatti WHER id = 1;
```
