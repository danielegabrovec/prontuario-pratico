---
argomento: avvio
titolo: Manifesti
intro: Terminale con kubectl. Genera localmente una descrizione YAML.
---

## Preparare un Pod in modalità locale {#esempio}
sintassi: kubectl run --dry-run=client -o yaml
cosa: Produci un manifesto di Pod senza inviarlo al cluster.
cerca: Kubernetes Preparare un Pod in modalità locale Manifesti
livello: base

Nell’output controlla kind e metadata.name. La generazione locale non verifica le regole del cluster.

```bash
kubectl run esempio --image=nginx:alpine --dry-run=client -o yaml
```
