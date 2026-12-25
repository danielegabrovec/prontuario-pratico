---
argomento: avvio
titolo: Espressioni HCL
intro: File main.tf in una cartella di prova senza risorse né provider esterni.
---

## Esporre una stringa calcolata {#esempio}
sintassi: output "nome" { value = espressione }
cosa: Definisci un valore locale e rendilo visibile come output del modulo.
cerca: Terraform Esporre una stringa calcolata Espressioni HCL
livello: base

Con terraform console valuta local.ambiente. Il valore è prova, il nome composto nell’output è app-prova.

```text
locals {
  ambiente = "prova"
}

output "nome" {
  value = "app-${local.ambiente}"
}
```
