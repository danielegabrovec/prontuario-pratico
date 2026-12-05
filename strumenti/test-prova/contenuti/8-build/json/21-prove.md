---
argomento: prove
titolo: Prove dell’adattatore JSON
---

## Oggetto {#t-oggetto-ok}
cosa: Deve passare il controllo della sintassi.
cerca: prova collaudo json oggetto

```json
{ "nome": "Anna", "gruppi": ["Famiglia"] }
```

## Virgola finale {#t-virgola-ko}
cosa: Deve fallire: JSON non ammette la virgola finale.
cerca: prova collaudo json errore

```json
{ "nome": "Anna", }
```
