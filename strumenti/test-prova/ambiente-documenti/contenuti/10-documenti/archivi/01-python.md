---
argomento: 01-python
titolo: Prova 01-python
---

## zipfile {#c-zip}
cosa: Zip e tar.
cerca: zip

```python
import tarfile
import zipfile

with zipfile.ZipFile('archivio.zip') as z:
    print(z.namelist()[2:4])
with tarfile.open('archivio.tar.gz') as t:
    print(len(t.getmembers()))
```
