---
argomento: prove
titolo: Prove dell’adattatore React
---

## Elenco senza key {#t-chiave-ko}
cosa: Deve fallire: React avvisa in console che manca la key.
cerca: prova collaudo react key elenco
prova: esegui

```jsx
const nomi = ['Anna', 'Marco']

export default function Elenco() {
  return <ul>{nomi.map((n) => <li>{n}</li>)}</ul>
}
```

## Elenco con key {#t-chiave-ok}
cosa: Deve passare: ogni elemento ha la sua key.
cerca: prova collaudo react key elenco
prova: esegui

```jsx
const nomi = ['Anna', 'Marco']

export default function Elenco() {
  return <ul>{nomi.map((n) => <li key={n}>{n}</li>)}</ul>
}
```

```uscita
<ul><li>Anna</li><li>Marco</li></ul>
```
