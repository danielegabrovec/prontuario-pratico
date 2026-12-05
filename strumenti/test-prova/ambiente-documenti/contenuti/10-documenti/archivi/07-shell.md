---
argomento: 07-shell
titolo: Prova 07-shell
---

## bash tar unzip {#b-tar}
cosa: Archivi.
cerca: tar

```bash
tar -tzf archivio.tar.gz | wc -l
unzip -l archivio.zip | tail -1
```

## PowerShell Expand-Archive {#p-expand}
cosa: Zip.
cerca: expand-archive

```powershell
Expand-Archive archivio.zip -DestinationPath fuori
Get-ChildItem fuori -Recurse -File | Measure-Object | Select-Object -ExpandProperty Count
```
