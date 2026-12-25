---
argomento: scorta-raccolte
titolo: Magazzino · Liste e raccolte
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Estrarre i nomi {#scorta-nome}
sintassi: map
cosa: Prepara le etichette del menu.
cerca: javascript js magazzino nome map raccolte
livello: medio
prova: esegui

Il metodo crea un array nuovo lasciando intatte le righe.

```js
export function caso_nome(righe) {
  const nomi = righe.map(p => p.nome)
  return nomi.join(", ")
}
```

```uscita
Quaderno, Penna, Gomma
```

## Selezionare le scorte con filter {#scorta-filtra}
sintassi: filter
cosa: Escludi gli articoli esauriti.
cerca: javascript js magazzino filtra filter raccolte
livello: medio
prova: esegui

Il predicato deve essere vero per conservare la riga.

```js
export function caso_filtra(righe) {
  const visibili = righe.filter(p => p.pezzi > 0)
  return String(visibili.length)
}
```

```uscita
2
```

## Cercare un codice assente {#scorta-cerca}
sintassi: find
cosa: Gestisci anche il codice che non esiste.
cerca: javascript js magazzino cerca find raccolte
livello: medio
prova: esegui

Il valore di riserva viene usato quando manca la riga.

```js
export function caso_cerca(righe) {
  const p = righe.find(p => p.id === 99)
  return p?.nome ?? "assente"
}
```

```uscita
assente
```

## Sommare le quantità {#scorta-somma}
sintassi: reduce
cosa: Imposta a zero il valore di partenza.
cerca: javascript js magazzino somma reduce raccolte
livello: medio
prova: esegui

Una lista vuota produce un totale nullo.

```js
export function caso_somma(righe) {
  const n = righe.reduce((s,p) => s + p.pezzi, 0)
  return String(n)
}
```

```uscita
6
```

## Individuare una scorta esaurita {#scorta-quale}
sintassi: some
cosa: Verifica se manca almeno un prodotto.
cerca: javascript js magazzino quale some raccolte
livello: medio
prova: esegui

La ricerca si ferma al primo riscontro.

```js
export function caso_quale(righe) {
  const manca = p => p.pezzi === 0
  return righe.some(manca) ? "riordina" : "ok"
}
```

```uscita
riordina
```

## Verificare tutte le righe {#scorta-tutti}
sintassi: every
cosa: Controlla le quantità senza scrivere un ciclo.
cerca: javascript js magazzino tutti every raccolte
livello: medio
prova: esegui

Su una raccolta vuota every restituisce true.

```js
export function caso_tutti(righe) {
  const valido = p => p.pezzi >= 0
  return String(righe.every(valido))
}
```

```uscita
true
```

## Ordinare senza mutare la sorgente {#scorta-ordina}
sintassi: toSorted
cosa: Disponi i prodotti in ordine alfabetico.
cerca: javascript js magazzino ordina toSorted raccolte
livello: medio
prova: esegui

Il primo elemento della sorgente resta Quaderno.

```js
export function caso_ordina(righe) {
  const nuovi = righe.toSorted((a,b) => a.nome.localeCompare(b.nome,"it"))
  return nuovi[0].nome
}
```

```uscita
Gomma
```

## Indicizzare per codice {#scorta-indice}
sintassi: Map
cosa: Crea una mappa per accessi ripetuti.
cerca: javascript js magazzino indice Map raccolte
livello: medio
prova: esegui

Una chiave duplicata sovrascriverebbe il valore precedente.

```js
export function caso_indice(righe) {
  const indice = new Map(righe.map(p => [p.id,p]))
  return indice.get(2)?.nome ?? "assente"
}
```

```uscita
Penna
```

## Eliminare i codici doppi {#scorta-insieme}
sintassi: Set
cosa: Conta i codici distinti.
cerca: javascript js magazzino insieme Set raccolte
livello: medio
prova: esegui

L’inserimento ripetuto di 1 non aumenta la dimensione.

```js
export function caso_insieme(righe) {
  const codici = new Set(righe.map(p => p.id))
  codici.add(1)
  return String(codici.size)
}
```

```uscita
3
```

## Modificare una copia del prodotto {#scorta-copia}
sintassi: spread
cosa: Sostituisci i pezzi nella copia.
cerca: javascript js magazzino copia spread raccolte
livello: medio
prova: esegui

Le eventuali proprietà annidate rimangono condivise.

```js
export function caso_copia(righe) {
  const modifica = {pezzi:8}
  const copia = {...righe[0],...modifica}
  return String(copia.pezzi)
}
```

```uscita
8
```
