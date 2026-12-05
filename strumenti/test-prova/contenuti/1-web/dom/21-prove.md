---
argomento: prove
titolo: Prove dell’adattatore del browser
---

## Riempire un elenco {#t-dom-ok}
cosa: Deve passare: crea gli elementi e usa localStorage su https://prova.locale/.
cerca: prova collaudo dom elenco localstorage

```html prepara
<ul id="elenco"></ul>
```

```js
const elenco = document.querySelector('#elenco')
for (const nome of ['Anna', 'Marco']) {
  const voce = document.createElement('li')
  voce.textContent = nome
  elenco.append(voce)
}
localStorage.setItem('ultimo', 'Marco')
console.log(elenco.children.length, localStorage.getItem('ultimo'))
```

```uscita
2 Marco
```

## Funzione che non esiste {#t-dom-ko}
cosa: Deve fallire: eccezione non gestita.
cerca: prova collaudo dom eccezione

```js
document.querySelector('#elenco').append('x')
```

## Fetch di un file preparato {#t-fetch-ok}
cosa: Deve passare: il blocco prepara con «file:» viene servito a quel percorso.
cerca: prova collaudo dom fetch json

```json prepara
file: contatti.json
[{ "nome": "Anna" }]
```

```js
const risposta = await fetch('contatti.json')
const contatti = await risposta.json()
console.log(contatti[0].nome)
```

```uscita
Anna
```
