---
argomento: prove
titolo: Prove dell’adattatore dei formati
---

## YAML con due documenti {#t-yaml-ok}
cosa: Deve passare.
cerca: prova collaudo yaml documenti

```yaml
nome: Anna
gruppi:
  - Famiglia
---
nome: Marco
```

## TOML con tabella aperta {#t-toml-ko}
cosa: Deve fallire.
cerca: prova collaudo toml errore

```toml
[contatto
nome = "Anna"
```

## XML ben formato {#t-xml-ok}
cosa: Deve passare.
cerca: prova collaudo xml formato

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rubrica><contatto nome="Anna"/></rubrica>
```

## XML con tag incrociati {#t-xml-ko}
cosa: Deve fallire.
cerca: prova collaudo xml errore

```xml
<rubrica><contatto></rubrica></contatto>
```
