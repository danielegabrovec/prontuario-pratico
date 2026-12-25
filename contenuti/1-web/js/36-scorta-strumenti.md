---
argomento: scorta-strumenti
titolo: Magazzino · Operazioni e promesse
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Raggruppare per disponibilità {#scorta-gruppi}
sintassi: Object.groupBy
cosa: Separa le righe in gruppi.
cerca: javascript js magazzino gruppi Object groupBy strumenti
livello: medio
prova: esegui

Usa un array vuoto se manca il gruppo richiesto.

```js
export function caso_gruppi(righe) {
  const gruppi = Object.groupBy(righe,p => p.pezzi ? "ok" : "fine")
  return String(gruppi.fine?.length ?? 0)
}
```

```uscita
1
```

## Trovare il prezzo massimo {#scorta-massimo}
sintassi: Math.max
cosa: Estrai i prezzi prima del confronto.
cerca: javascript js magazzino massimo Math max strumenti
livello: medio
prova: esegui

Includi zero per gestire un inventario vuoto con prezzi non negativi.

```js
export function caso_massimo(righe) {
  const prezzi = righe.map(p => p.centesimi)
  return String(Math.max(0,...prezzi))
}
```

```uscita
250
```

## Prendere l’ultimo nome {#scorta-ultimo}
sintassi: at
cosa: Leggi dalla fine senza calcolare la lunghezza.
cerca: javascript js magazzino ultimo at strumenti
livello: medio
prova: esegui

Verifica il caso della lista vuota.

```js
export function caso_ultimo(righe) {
  const ultimo = lista => lista.at(-1)
  return ultimo(righe)?.nome ?? "assente"
}
```

```uscita
Gomma
```

## Paginare una lista {#scorta-pagina}
sintassi: slice
cosa: Salta il primo articolo ed estrai i due successivi.
cerca: javascript js magazzino pagina slice strumenti
livello: medio
prova: esegui

L’indice finale è escluso.

```js
export function caso_pagina(righe) {
  const limiti = [1,3]
  return righe.slice(...limiti).map(p=>p.nome).join(", ")
}
```

```uscita
Penna, Gomma
```

## Costruire una tabella di nomi {#scorta-tabella}
sintassi: Object.fromEntries
cosa: Costruisci un oggetto dalle coppie codice e nome.
cerca: javascript js magazzino tabella Object fromEntries strumenti
livello: medio
prova: esegui

Le chiavi numeriche vengono convertite in stringhe.

```js
export function caso_tabella(righe) {
  const nomi = Object.fromEntries(righe.map(p => [p.id,p.nome]))
  return nomi[2]
}
```

```uscita
Penna
```

## Appiattire due consegne {#scorta-unisci}
sintassi: flatMap
cosa: Unisci due lotti di prodotti e ricava i nomi.
cerca: javascript js magazzino unisci flatMap strumenti
livello: medio
prova: esegui

flatMap rimuove un solo livello.

```js
export function caso_unisci(righe) {
  const lotti = [righe.slice(0,1),righe.slice(1)]
  return lotti.flatMap(l => l.map(p=>p.nome)).join(" / ")
}
```

```uscita
Quaderno / Penna / Gomma
```

## Attendere più letture {#scorta-promesse}
sintassi: Promise.all
cosa: Raccogli in ordine i risultati delle letture.
cerca: javascript js magazzino promesse Promise all strumenti
livello: medio
prova: esegui

Qui i dati sono già in memoria.

```js
export async function caso_promesse(righe) {
  const leggi = async p => p.nome
  const nomi = await Promise.all(righe.map(leggi))
  return nomi[1]
}
```

```uscita
Penna
```

## Gestire una lettura fallita {#scorta-esiti}
sintassi: Promise.allSettled
cosa: Attendi anche le operazioni rifiutate.
cerca: javascript js magazzino esiti Promise allSettled strumenti
livello: medio
prova: esegui

Leggi il valore solo se lo stato indica successo.

```js
export async function caso_esiti(righe) {
  const richieste = [Promise.resolve(righe[0]),Promise.reject(new Error("assente"))]
  const esiti = await Promise.allSettled(richieste)
  return esiti.map(r=>r.status==="fulfilled"?r.value.nome:"errore").join(", ")
}
```

```uscita
Quaderno, errore
```

## Serializzare un filtro URL {#scorta-parametri}
sintassi: URLSearchParams
cosa: Trasforma il filtro in una query.
cerca: javascript js magazzino parametri URLSearchParams strumenti
livello: medio
prova: esegui

Gli spazi vengono codificati per il trasporto.

```js
export function caso_parametri(righe) {
  const parametri = {q:"penna blu",minimo:"2"}
  return new URLSearchParams(parametri).toString()
}
```

```uscita
q=penna+blu&minimo=2
```

## Sommare importi senza arrotondare {#scorta-centesimi}
sintassi: BigInt
cosa: Moltiplica usando interi a precisione arbitraria.
cerca: javascript js magazzino centesimi BigInt strumenti
livello: medio
prova: esegui

Converti il risultato in testo prima della serializzazione JSON.

```js
export function caso_centesimi(righe) {
  const importo = p => BigInt(p.pezzi) * BigInt(p.centesimi)
  return String(righe.reduce((s,p) => s + importo(p),0n))
}
```

```uscita
1240
```
