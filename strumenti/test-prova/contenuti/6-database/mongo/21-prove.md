---
argomento: prove
titolo: Prove dell’adattatore MongoDB
---

## Cercare e ordinare {#t-trova-ok}
cosa: Deve passare: use e show sono comandi della shell, il resto è JavaScript.
cerca: prova collaudo mongo find sort

```mongo
use rubrica
show collections
db.contatti.find({ citta: 'Roma' }).sort({ nome: 1 })
```

## Parentesi sbagliata {#t-errore-ko}
cosa: Deve fallire il controllo della sintassi.
cerca: prova collaudo mongo errore

```mongo
db.contatti.find({ citta: 'Roma' )
```
