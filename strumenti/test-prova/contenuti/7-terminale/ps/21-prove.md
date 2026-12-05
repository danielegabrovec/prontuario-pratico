---
argomento: prove
titolo: Prove dell’adattatore PowerShell
---

## Filtrare i file {#t-filtro-ok}
cosa: Deve passare il controllo della sintassi.
cerca: prova collaudo powershell sintassi

```powershell
Get-ChildItem | Where-Object { $_.Length -gt 0 }
```

## Parentesi non chiusa {#t-sintassi-ko}
cosa: Deve fallire il controllo della sintassi.
cerca: prova collaudo powershell errore

```powershell
if ($eta -gt 18 {
  'maggiorenne'
}
```

## Maiuscole {#t-esegui-ok}
cosa: Deve passare ed essere eseguito.
cerca: prova collaudo powershell esegui
prova: esegui

```powershell
'Anna', 'Marco' | ForEach-Object { $_.ToUpper() }
```

```uscita
ANNA
MARCO
```
