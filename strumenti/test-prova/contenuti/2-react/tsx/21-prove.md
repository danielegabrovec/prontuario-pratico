---
argomento: prove
titolo: Prove dell’adattatore TSX
---

## Componente disegnato {#t-disegna-ok}
cosa: Deve passare: tipi giusti e disegno senza errori.
cerca: prova collaudo tsx render componente
prova: esegui

```tsx
type Props = { nome?: string }

export default function Saluto({ nome = 'Anna' }: Props) {
  return <p>Ciao {nome}</p>
}
```

```uscita
<p>Ciao Anna</p>
```

## Prop sbagliata {#t-tipi-ko}
cosa: Deve fallire: una prop numerica riceve un testo.
cerca: prova collaudo tsx prop errore

```tsx
function Eta({ anni }: { anni: number }) {
  return <span>{anni}</span>
}
const elemento = <Eta anni="tre" />
```
