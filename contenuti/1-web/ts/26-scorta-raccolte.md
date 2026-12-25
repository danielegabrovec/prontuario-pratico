---
argomento: scorta-raccolte
titolo: Magazzino · Liste e raccolte
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Estrarre i nomi {#scorta-nome}
sintassi: map
cosa: Prepara le etichette del menu.
cerca: typescript ts magazzino nome map raccolte
livello: medio
prova: esegui

In TypeScript il parametro della lambda è dedotto dagli elementi di partenza.

```ts
export function caso_nome(righe: Prodotto[]) {
  const nomi: string[] = righe.map(p => p.nome)
  return nomi.join(", ")
}
```

```uscita
Quaderno, Penna, Gomma
```

## Selezionare le scorte disponibili {#scorta-filtra}
sintassi: filter
cosa: Escludi gli articoli esauriti.
cerca: typescript ts magazzino filtra filter raccolte
livello: medio
prova: esegui

Il risultato mantiene il tipo degli elementi anche se cambia la lunghezza.

```ts
export function caso_filtra(righe: Prodotto[]) {
  const visibili: Prodotto[] = righe.filter(p => p.pezzi > 0)
  return String(visibili.length)
}
```

```uscita
2
```

## Cercare un codice assente {#scorta-cerca}
sintassi: find
cosa: Gestisci anche il codice che non esiste.
cerca: typescript ts magazzino cerca find raccolte
livello: medio
prova: esegui

La firma esplicita obbliga a considerare undefined prima di leggere il nome.

```ts
export function caso_cerca(righe: Prodotto[]) {
  const p: Prodotto | undefined = righe.find(p => p.id === 99)
  return p?.nome ?? "assente"
}
```

```uscita
assente
```

## Sommare le quantità {#scorta-somma}
sintassi: reduce
cosa: Imposta a zero il valore di partenza.
cerca: typescript ts magazzino somma reduce raccolte
livello: medio
prova: esegui

Il parametro generico stabilisce il tipo del valore accumulato.

```ts
export function caso_somma(righe: Prodotto[]) {
  const n = righe.reduce<number>((s,p) => s + p.pezzi, 0)
  return String(n)
}
```

```uscita
6
```

## Individuare una scorta esaurita {#scorta-quale}
sintassi: some
cosa: Verifica se manca almeno un prodotto.
cerca: typescript ts magazzino quale some raccolte
livello: medio
prova: esegui

Un tipo di funzione descrive il controllo riutilizzabile per altre operazioni.

```ts
export function caso_quale(righe: Prodotto[]) {
  const manca: (p: Prodotto) => boolean = p => p.pezzi === 0
  return righe.some(manca) ? "riordina" : "ok"
}
```

```uscita
riordina
```

## Verificare tutte le righe {#scorta-tutti}
sintassi: every
cosa: Controlla le quantità senza scrivere un ciclo.
cerca: typescript ts magazzino tutti every raccolte
livello: medio
prova: esegui

Pick esprime quali campi servono al predicato anche quando il prodotto contiene altri dati.

```ts
export function caso_tutti(righe: Prodotto[]) {
  const valido = (p: Pick<Prodotto,"pezzi">) => p.pezzi >= 0
  return String(righe.every(valido))
}
```

```uscita
true
```

## Ordinare senza mutare la sorgente {#scorta-ordina}
sintassi: toSorted
cosa: Disponi i prodotti in ordine alfabetico.
cerca: typescript ts magazzino ordina toSorted raccolte
livello: medio
prova: esegui

Una firma di confronto accetta due record e restituisce un numero.

```ts
export function caso_ordina(righe: Prodotto[]) {
  const confronta = (a: Prodotto,b: Prodotto) => a.nome.localeCompare(b.nome,"it")
  return righe.toSorted(confronta)[0].nome
}
```

```uscita
Gomma
```

## Indicizzare per codice {#scorta-indice}
sintassi: Map
cosa: Crea una mappa per accessi ripetuti.
cerca: typescript ts magazzino indice Map raccolte
livello: medio
prova: esegui

Il primo parametro generico vincola la chiave e il secondo il tipo restituito.

```ts
export function caso_indice(righe: Prodotto[]) {
  const indice = new Map<number,Prodotto>(righe.map(p => [p.id,p]))
  return indice.get(2)?.nome ?? "assente"
}
```

```uscita
Penna
```

## Eliminare i codici doppi {#scorta-insieme}
sintassi: Set
cosa: Conta i codici distinti.
cerca: typescript ts magazzino insieme Set raccolte
livello: medio
prova: esegui

Il tipo di Set impedisce di aggiungere per errore il testo corrispondente al numero.

```ts
export function caso_insieme(righe: Prodotto[]) {
  const codici = new Set<number>(righe.map(p => p.id))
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
cerca: typescript ts magazzino copia spread raccolte
livello: medio
prova: esegui

Partial ammette una modifica che contiene solo parte dei campi.

```ts
export function caso_copia(righe: Prodotto[]) {
  const modifica: Partial<Prodotto> = {pezzi:8}
  const copia: Prodotto = {...righe[0],...modifica}
  return String(copia.pezzi)
}
```

```uscita
8
```
