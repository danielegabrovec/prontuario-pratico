---
argomento: scorta-rotte
titolo: Magazzino · Contratto REST
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Filtrare i prodotti {#scorta-lista}
sintassi: GET /prodotti
cosa: Interpreta la soglia e il testo di ricerca.
cerca: node nodejs magazzino lista GET prodotti rotte
livello: medio
prova: compila

Sul campione il filtro PEN restituisce la penna.

```js
if (pathname === '/prodotti') {
  const q = (searchParams.get('q') ?? '').trim().toLowerCase()
  const minimo = Number(searchParams.get('minimo') ?? 0)
  if (!Number.isSafeInteger(minimo)) throw new Problema(400,'Soglia non valida')
  return [200,db.elenco(minimo).filter(p => p.nome.toLowerCase().includes(q))]
}
```

## Leggere un solo articolo {#scorta-cerca}
sintassi: GET /prodotti/2
cosa: Estrai il codice dal percorso.
cerca: node nodejs magazzino cerca GET prodotti 2 rotte
livello: medio
prova: compila

La stessa rotta distingue il dettaglio dal riepilogo.

```js
export async function rotta(req,url,db,chiavi) {
  const {pathname,searchParams} = url
  const metodo = req.method
  const match = pathname.match(/^\/prodotti\/(\d+)(\/prelievo)?$/)
  const id = Number(match?.[1])
  if (match && !Number.isSafeInteger(id)) throw new Problema(400,'Codice non valido')
  if (metodo === 'GET') {
    if (pathname === '/stato') return [200,{pronto:true}]
    if (pathname === '/riepilogo') return [200,riepilogo(db.elenco())]
    if (match && !match[2]) return [200,db.cerca(id)]
```

## Inserire un prodotto {#scorta-crea}
sintassi: POST /prodotti
cosa: Leggi e valida la richiesta prima di inserirla.
cerca: node nodejs magazzino crea POST prodotti rotte
livello: medio
prova: compila

Il codice 201 indica la creazione della risorsa.

```js
if (metodo === 'POST' && pathname === '/prodotti') {
  const p = valida(await corpo(req))
  db.inserisci(p)
  return [201,p]
}
```

## Sostituire un prodotto {#scorta-modifica}
sintassi: PUT /prodotti/4
cosa: Confronta gli identificativi della richiesta.
cerca: node nodejs magazzino modifica PUT prodotti 4 rotte
livello: medio
prova: compila

Una discordanza non modifica il database.

```js
if (metodo === 'PUT' && match && !match[2]) {
  const p = valida(await corpo(req))
  if (p.id !== id) throw new Problema(400,'Codici diversi')
  db.aggiorna(p)
  return [200,p]
}
```

## Eliminare per codice {#scorta-elimina}
sintassi: DELETE /prodotti/4
cosa: Richiedi il ruolo gestore per le scritture.
cerca: node nodejs magazzino elimina DELETE prodotti 4 rotte
livello: medio
prova: compila

Restituisci una risposta priva di corpo dopo la cancellazione.

```js
autorizza(req,chiavi)
if (metodo === 'DELETE' && match && !match[2]) {
  db.elimina(id)
  return [204]
}
```

## Prelevare senza perdere aggiornamenti {#scorta-prelievo}
sintassi: POST /prodotti/1/prelievo
cosa: Accetta un solo campo pezzi positivo e intero.
cerca: node nodejs magazzino prelievo POST prodotti 1 prelievo rotte
livello: medio
prova: compila

La transazione protegge la quantità residua.

```js
if (metodo === 'POST' && match?.[2]) {
  const dati = await corpo(req)
  if (!dati || Object.keys(dati).join() !== 'pezzi' || !Number.isSafeInteger(dati.pezzi) || dati.pezzi < 1)
    throw new Problema(422,'Quantità non valida')
  return [200,db.preleva(id,dati.pezzi)]
}
```

## Importare più articoli insieme {#scorta-lotto}
sintassi: POST /importa
cosa: Controlla la dimensione del lotto prima della scrittura.
cerca: node nodejs magazzino lotto POST importa rotte
livello: medio
prova: compila

La funzione importa racchiude le operazioni in una transazione.

```js
if (metodo === 'POST' && pathname === '/importa') {
  const righe = await corpo(req)
  if (!Array.isArray(righe) || !righe.length || righe.length > 100)
    throw new Problema(400,'Inserisci da 1 a 100 prodotti')
  db.importa(righe.map(valida))
  return [201,{inseriti:righe.length}]
}
```

## Calcolare il totale del magazzino {#scorta-riepilogo}
sintassi: GET /riepilogo
cosa: Somma gli importi in centesimi con BigInt.
cerca: node nodejs magazzino riepilogo GET riepilogo rotte
livello: medio
prova: compila

La conversione finale in testo conserva i decimali anche per importi elevati.

```js
/** @param {Prodotto[]} righe */
export function riepilogo(righe) {
  const pezzi = righe.reduce((n,p) => n + p.pezzi, 0)
  const importo = righe.reduce((n,p) => n + valore(p), 0n)
  return {articoli:righe.length, pezzi, valore:euro(importo)}
}
```

## Impedire il riuso delle risposte {#scorta-middleware}
sintassi: Cache-Control
cosa: Imposta no-store nel gestore HTTP.
cerca: node nodejs magazzino middleware Cache Control rotte
livello: medio
prova: compila

Il comando eseguito prima delle rotte vale anche sulle risposte di errore.

```js
const server = createServer({requestTimeout:10000},async (req,res) => {
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'")
```

## Riconoscere una violazione di unicità {#scorta-conflitto}
sintassi: 409 Conflict
cosa: Verifica i codici di conflitto della chiave primaria e del nome univoco.
cerca: node nodejs magazzino conflitto 409 Conflict rotte
livello: medio
prova: compila

Il client può distinguere il conflitto da un guasto generico.

```js
} catch (e) {
  const duplicato = e.errcode === 1555 || e.errcode === 2067
  res.statusCode = e instanceof Problema ? e.stato : duplicato ? 409 : 500
  const errore = e instanceof Problema ? e.message :
    duplicato ? 'Codice o nome già presente' : 'Servizio non disponibile'
  res.end(JSON.stringify({errore}))
```
