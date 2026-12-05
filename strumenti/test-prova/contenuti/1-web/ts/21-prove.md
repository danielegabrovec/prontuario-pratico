---
argomento: prove
titolo: Prove dell’adattatore TypeScript
---

## Interfaccia {#t-tipi-ok}
cosa: Deve passare il controllo dei tipi.
cerca: prova collaudo typescript interfaccia

```ts
interface Contatto { nome: string; citta?: string }
const anna: Contatto = { nome: 'Anna' }
console.log(anna.citta ?? 'sconosciuta')
```

## Tipo sbagliato {#t-tipi-ko}
cosa: Deve fallire il controllo dei tipi.
cerca: prova collaudo typescript errore

```ts
const eta: number = 'trentacinque'
console.log(eta)
```

## Enum eseguito {#t-esegui-ok}
cosa: Deve passare: controllo dei tipi e poi esecuzione con Node.
cerca: prova collaudo typescript enum esegui
prova: esegui

```ts
enum Gruppo { Famiglia, Amici, Lavoro }
const g: Gruppo = Gruppo.Lavoro
console.log(Gruppo[g])
```

```uscita
Lavoro
```
