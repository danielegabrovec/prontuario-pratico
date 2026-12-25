---
argomento: scorta-strumenti
titolo: Magazzino · Operazioni e promesse
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Raggruppare per disponibilità {#scorta-gruppi}
sintassi: Object.groupBy
cosa: Separa le righe in gruppi.
cerca: typescript ts magazzino gruppi Object groupBy strumenti
livello: medio
prova: esegui

La chiave può assumere due valori e ogni gruppo può mancare.

```ts
export function caso_gruppi(righe: Prodotto[]) {
  type Stato = "ok" | "fine"
  const stato = (p: Prodotto): Stato => p.pezzi ? "ok" : "fine"
  return String(Object.groupBy(righe,stato).fine?.length ?? 0)
}
```

```uscita
1
```

## Trovare il prezzo massimo {#scorta-massimo}
sintassi: Math.max
cosa: Estrai i prezzi prima del confronto.
cerca: typescript ts magazzino massimo Math max strumenti
livello: medio
prova: esegui

Il tipo indicizzato segue le modifiche della proprietà centesimi.

```ts
export function caso_massimo(righe: Prodotto[]) {
  const prezzi: Prodotto["centesimi"][] = righe.map(p => p.centesimi)
  return String(Math.max(0,...prezzi))
}
```

```uscita
250
```

## Prendere l’ultimo nome {#scorta-ultimo}
sintassi: at
cosa: Leggi dalla fine senza calcolare la lunghezza.
cerca: typescript ts magazzino ultimo at strumenti
livello: medio
prova: esegui

La funzione generica accetta anche una raccolta in sola lettura.

```ts
export function caso_ultimo(righe: Prodotto[]) {
  function ultimo<T>(lista: readonly T[]): T | undefined {
    return lista.at(-1)
  }
  return ultimo(righe)?.nome ?? "assente"
}
```

```uscita
Gomma
```

## Paginare una lista {#scorta-pagina}
sintassi: slice
cosa: Salta il primo articolo ed estrai i due successivi.
cerca: typescript ts magazzino pagina slice strumenti
livello: medio
prova: esegui

Usa una tupla per rappresentare esattamente due limiti.

```ts
export function caso_pagina(righe: Prodotto[]) {
  const limiti: [number,number] = [1,3]
  return righe.slice(...limiti).map(p=>p.nome).join(", ")
}
```

```uscita
Penna, Gomma
```

## Costruire una tabella di nomi {#scorta-tabella}
sintassi: Object.fromEntries
cosa: Costruisci un oggetto dalle coppie codice e nome.
cerca: typescript ts magazzino tabella Object fromEntries strumenti
livello: medio
prova: esegui

Record esprime la corrispondenza tra tipo di chiave e valore.

```ts
export function caso_tabella(righe: Prodotto[]) {
  const nomi: Record<number,string> = Object.fromEntries(righe.map(p => [p.id,p.nome]))
  return nomi[2]
}
```

```uscita
Penna
```

## Appiattire due consegne {#scorta-unisci}
sintassi: flatMap
cosa: Unisci due lotti di prodotti e ricava i nomi.
cerca: typescript ts magazzino unisci flatMap strumenti
livello: medio
prova: esegui

La firma distingue la raccolta dei lotti dalla singola riga.

```ts
export function caso_unisci(righe: Prodotto[]) {
  const lotti: Prodotto[][] = [righe.slice(0,1),righe.slice(1)]
  return lotti.flatMap(l => l.map(p=>p.nome)).join(" / ")
}
```

```uscita
Quaderno / Penna / Gomma
```

## Attendere più letture {#scorta-promesse}
sintassi: Promise.all
cosa: Raccogli in ordine i risultati delle letture.
cerca: typescript ts magazzino promesse Promise all strumenti
livello: medio
prova: esegui

Il risultato atteso può essere ricavato da una funzione asincrona con Awaited.

```ts
export async function caso_promesse(righe: Prodotto[]) {
  const leggi = async (p:Prodotto) => p.nome
  type Nome = Awaited<ReturnType<typeof leggi>>
  const nomi: Nome[] = await Promise.all(righe.map(leggi))
  return nomi[1]
}
```

```uscita
Penna
```

## Gestire una lettura fallita {#scorta-esiti}
sintassi: Promise.allSettled
cosa: Attendi anche le operazioni rifiutate.
cerca: typescript ts magazzino esiti Promise allSettled strumenti
livello: medio
prova: esegui

Il controllo di status distingue le varianti del risultato.

```ts
export async function caso_esiti(righe: Prodotto[]) {
  const richieste: Promise<Prodotto>[] = [Promise.resolve(righe[0]),Promise.reject(new Error("assente"))]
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
cerca: typescript ts magazzino parametri URLSearchParams strumenti
livello: medio
prova: esegui

Il tipo delle chiavi ammesse impedisce errori nel nome del filtro.

```ts
export function caso_parametri(righe: Prodotto[]) {
  const parametri: Record<"q" | "minimo",string> = {q:"penna blu",minimo:"2"}
  return new URLSearchParams(parametri).toString()
}
```

```uscita
q=penna+blu&minimo=2
```

## Sommare importi senza arrotondare {#scorta-centesimi}
sintassi: BigInt
cosa: Moltiplica usando interi a precisione arbitraria.
cerca: typescript ts magazzino centesimi BigInt strumenti
livello: medio
prova: esegui

Il tipo bigint non si mescola a number nelle operazioni aritmetiche.

```ts
export function caso_centesimi(righe: Prodotto[]) {
  const importo = (p:Prodotto): bigint => BigInt(p.pezzi) * BigInt(p.centesimi)
  return String(righe.reduce((s,p) => s + importo(p),0n))
}
```

```uscita
1240
```
