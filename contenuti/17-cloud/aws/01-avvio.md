---
argomento: avvio
titolo: Archiviazione di oggetti
intro: Python con Boto3. Usa una risposta sintetica di list_objects_v2.
---

## Leggere le chiavi di una pagina S3 {#esempio}
sintassi: pagina.get("Contents", [])
cosa: Estrai le chiavi da una pagina S3 gestendo anche un risultato vuoto.
cerca: AWS S3 Leggere le chiavi di una pagina S3 Archiviazione di
livello: base

Ottieni una lista con demo/a.txt. Per una lettura reale verifica anche le pagine successive con il paginatore del client. Questa prova non accede ad AWS.

```python
pagina = {"Contents": [{"Key": "demo/a.txt"}]}
nomi = [x["Key"] for x in pagina.get("Contents", [])]
print(nomi)
```

```uscita
['demo/a.txt']
```
