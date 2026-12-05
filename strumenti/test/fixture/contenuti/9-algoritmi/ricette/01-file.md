---
argomento: file
titolo: File
---

## Contare i contatti di un file {#conta-contatti}
tipo: ricetta
cosa: Legge un file di contatti, li conta per gruppo e stampa il riepilogo.
cerca: csv gruppi contare riepilogo leggere righe
livello: medio
vedi: algoritmi.ricerca-binaria

### 1. Leggere il file
cosa: `readFileSync` restituisce tutto il testo; lo dividi in righe.

```js
const righe = readFileSync('contatti.csv', 'utf8').trim().split('\n')
```

### 2. Contare per gruppo
cosa: Un oggetto fa da contatore: la chiave è il gruppo.

```js
const conta = {}
```

### 3. Stampare
cosa: Mostra il risultato con `console.log`.

### Completo

```bash prepara
printf 'Anna,Famiglia\nMarco,Lavoro\nGiulia,Famiglia\n' > contatti.csv
```

```js
import { readFileSync } from 'node:fs'

const righe = readFileSync('contatti.csv', 'utf8').trim().split('\n')
const conta = {}
for (const riga of righe) {
  const gruppo = riga.split(',')[1]
  conta[gruppo] = (conta[gruppo] ?? 0) + 1
}
console.log(conta)
```

```uscita
{ Famiglia: 2, Lavoro: 1 }
```
