---
argomento: prove
titolo: Prove dell’adattatore JavaScript
---

## Ordinare in Node {#t-node-ok}
cosa: Deve passare: modulo ES con await in cima.
cerca: prova collaudo node modulo

```js
const nomi = await Promise.resolve(['Marco', 'Anna'])
console.log(nomi.toSorted().join(', '))
```

```uscita
Anna, Marco
```

## Errore in Node {#t-node-ko}
cosa: Deve fallire: proprietà di undefined.
cerca: prova collaudo node errore

```js
const contatto = undefined
console.log(contatto.nome)
```

## Pacchetto pg {#t-pg-ok}
cosa: Deve passare: riceve DATABASE_URL e legge la rubrica.
cerca: prova collaudo node postgres database

```js
import pg from 'pg'

const client = new pg.Client(process.env.DATABASE_URL)
await client.connect()
const { rows } = await client.query('SELECT nome FROM contatti WHERE id = 1')
console.log(rows[0].nome)
await client.end()
```

```uscita
Anna
```

## Controllo dei tipi in JavaScript {#t-compila-ko}
cosa: Deve fallire: metodo scritto male, trovato dal controllo dei tipi.
cerca: prova collaudo checkjs compila
prova: compila

```js
const nomi = ['Anna']
nomi.pussh('Marco')
```
