---
argomento: avvio
titolo: Archiviazione di oggetti
intro: Python con google-cloud-storage. Passa un client simulato alla funzione.
---

## Filtrare gli oggetti di un bucket {#esempio}
sintassi: client.list_blobs(bucket, prefix=prefisso)
cosa: Estrai i nomi degli oggetti con un prefisso da un bucket di prova.
cerca: Google Cloud Storage Filtrare gli oggetti di un bucket Archiviazione di
livello: base

Il risultato deve contenere solo nomi che iniziano con copie/. La chiamata a un client reale può effettuare richieste durante l’iterazione.

```python
def copie(client, bucket):
    return [b.name for b in client.list_blobs(bucket, prefix="copie/")]
```
