---
argomento: avvio
titolo: Archiviazione di oggetti
intro: Python con azure-storage-blob. Passa alla funzione un ContainerClient di prova.
---

## Elencare blob per prefisso {#esempio}
sintassi: container.list_blobs(name_starts_with=prefisso)
cosa: Restringi la scansione ai nomi di blob con un determinato prefisso.
cerca: Azure Blob Storage Elencare blob per prefisso Archiviazione di oggetti
livello: base

Con un contenitore simulato che rispetta il filtro, documenti/a.txt compare e foto/b.jpg resta fuori. Un client reale richiede accesso al contenitore.

```python
def documenti(container):
    return [blob.name for blob in container.list_blobs(
        name_starts_with="documenti/"
    )]
```
