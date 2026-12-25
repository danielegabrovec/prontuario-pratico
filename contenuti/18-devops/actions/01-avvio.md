---
argomento: avvio
titolo: Flussi su richiesta
intro: File .github/workflows/verifica.yml in un progetto di prova.
---

## Configurare un avvio manuale {#esempio}
sintassi: workflow_dispatch
cosa: Definisci un flusso eseguibile manualmente e senza autorizzazioni per il token.
cerca: GitHub Actions Configurare un avvio manuale Flussi su richiesta
livello: base

Alla convalida il processo contiene un solo lavoro. L’esecuzione su GitHub è separata e richiede un runner.

```yaml
name: Verifica
on: workflow_dispatch
permissions: {}
jobs:
  prova:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Pronto"
```
