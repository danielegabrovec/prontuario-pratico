---
argomento: prove
titolo: Prove dell’adattatore cmd
---

## Variabile {#t-variabile-ok}
cosa: Deve passare ed essere eseguito.
cerca: prova collaudo cmd set echo
prova: esegui

```cmd
@echo off
set NOME=Anna
echo Ciao %NOME%
```

```uscita
Ciao Anna
```

## Comando inesistente {#t-errore-ko}
cosa: Deve fallire.
cerca: prova collaudo cmd errore
prova: esegui

```cmd
@echo off
comando-che-non-esiste
```
