---
argomento: crud-contratto
titolo: Dati · Verifiche fra servizi
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Preparare il client del contratto HTTP {#crud-client}
sintassi: fetch
cosa: Contatta esclusivamente il server locale e limita il tempo di attesa.
cerca: dbcodice js crud contratto client fetch
livello: medio
prova: esegui

Le risposte devono impedire il riuso da una cache.

```js
export function client(base,chiave,riscontri){
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Solo loopback')
  return async (metodo,percorso,stato,body,etag,accesso=true)=>{
    const headers={}
    if(accesso)headers['X-Laboratorio']=chiave
    if(body)headers['Content-Type']='application/json'
    if(etag)headers['If-Match']=etag
    const r=await fetch(base+percorso,{method:metodo,headers,body:JSON.stringify(body),
      redirect:'error',signal:AbortSignal.timeout(15000)})
    const testo=await r.text()
    assert.equal(r.headers.get('cache-control'),'no-store',percorso)
    if(stato)assert.equal(r.status,stato,metodo+' '+percorso+' atteso '+stato+' ricevuto '+r.status)
    const p=r.ok&&testo?JSON.parse(testo):null
```

## Provare input errati e duplicati {#crud-dati}
sintassi: 401 422 409
cosa: Prima dell’inserimento prova la richiesta senza chiave e due corpi non validi.
cerca: dbcodice js crud contratto dati 401 422 409
livello: medio
prova: esegui

Verifica che il duplicato non abbia cambiato la versione.

```js
await api('GET',elenco,401,undefined,undefined,false)
await api('GET',path,404)
await cerca('',[1,2,3])
const p={id:4,nome:"Caffè 50%_d'oro",pezzi:4,centesimi:333}
await api('POST',elenco,422,{...p,pezzi:-1})
await api('POST',elenco,422,{...p,ignoto:1})
const nuovo=await api('POST',elenco,201,p)
assert.equal(nuovo.p.nome,p.nome)
await api('POST',elenco,409,p)
assert.equal((await api('GET',path,200)).etag,nuovo.etag)
```

## Provare accenti, simboli e paginazione {#crud-ricerca}
sintassi: ricerca avanzata
cosa: Controlla la sequenza precisa dei codici.
cerca: dbcodice js crud contratto ricerca avanzata
livello: medio
prova: esegui

Prova anche modalità inesistenti, limiti e intervalli non validi.

```js
await cerca('q=CAFFE',[4])
await cerca('q=50%25_&modo=contiene',[4])
await cerca('q=pena&modo=simile',[2])
await cerca('q=penna&modo=parole',[2])
await cerca('minimo=2&massimo=4&dopo=1&limite=1',[2])
await cerca('minimo=2&massimo=4&dopo=2&limite=1',[4])
await cerca('minimo=5',[])
await api('GET',elenco+'?minimo=4&massimo=2',422)
await api('GET',elenco+'?modo=ignoto',422)
await api('GET',elenco+'?limite=101',422)
```

## Simulare due modifiche dalla stessa versione {#crud-gara}
sintassi: Promise.all
cosa: Invia in parallelo due richieste con lo stesso ETag.
cerca: dbcodice js crud contratto gara promise all
livello: medio
prova: esegui

Richiedi un successo e un conflitto, quindi rileggi il record vincente.

```js
await api('PUT',path,428,p)
await api('PUT',path,400,p,'senza-virgolette')
const aggiorna=n=>api('PUT',path,0,{...p,pezzi:n},nuovo.etag)
const esiti=await Promise.all([aggiorna(8),aggiorna(9)])
assert.deepEqual(esiti.map(x=>x.stato).sort(),[200,412])
const valido=esiti.find(x=>x.stato===200)
assert.notEqual(valido.etag,nuovo.etag)
assert.deepEqual((await api('GET',path,200)).p,valido.p)
```

## Evitare il riuso di una versione eliminata {#crud-riuso}
sintassi: 412
cosa: Cancella, ricrea lo stesso codice e prova a inviare il vecchio token.
cerca: dbcodice js crud contratto riuso 412
livello: medio
prova: esegui

Deve essere rifiutato anche se il numero del prodotto è identico.

```js
await api('DELETE',path,412,undefined,nuovo.etag)
await api('DELETE',path,204,undefined,valido.etag)
await api('GET',path,404)
const secondo=await api('POST',elenco,201,p)
await api('PUT',path,412,p,valido.etag)
await api('DELETE',path,204,undefined,secondo.etag)
await cerca('',[1,2,3])
```

## Verificare le modifiche fra quattro backend {#crud-interoperabile}
sintassi: interoperabilità
cosa: FastAPI crea la riga.
cerca: dbcodice js crud contratto interoperabile interoperabilit
livello: medio
prova: esegui

Node e ASP.NET Core competono per aggiornarla e Axum controlla la versione risultante prima di eliminare.

```js
if(attivi.length===4){
  const v={id:7,nome:'Penna blu',pezzi:5,centesimi:180}
  const r=await attivi[0].api('POST','/articoli',201,v)
  const cambia=s=>s.api('PUT','/articoli/7',0,{...v,pezzi:s.nome==='cs'?7:9},r.etag)
  const scritti=await Promise.all(attivi.slice(1,3).map(cambia))
  assert.deepEqual(scritti.map(x=>x.stato).sort(),[200,412])
  const attuale=await attivi[3].api('GET','/articoli/7',200)
  assert.equal(attuale.etag,scritti.find(x=>x.stato===200).etag)
  await attivi[3].api('DELETE','/articoli/7',204,undefined,attuale.etag)
  await attivi[0].api('GET','/articoli/7',404)
  esiti.incrocate=6
```

## Seguire un esempio completo da terminale {#crud-percorso}
sintassi: percorso.mjs
cosa: Ripeti la sequenza con un file SQLite temporaneo e il server Node.
cerca: dbcodice js crud contratto percorso mjs
livello: medio
prova: esegui

La stampa evidenzia quali richieste cambiano i dati.

```js
const ordine={id:7,nome:'Penna blu',pezzi:4,centesimi:125}
const a=await api('POST','/articoli',201,ordine)
console.log('Creato',a.p.nome,'·',a.p.pezzi,'pezzi')
const b=await api('GET','/articoli/7',200)
const modifica={...ordine,pezzi:3}
const c=await api('PUT','/articoli/7',200,modifica,b.etag)
console.log('Modificato',c.p.pezzi,'pezzi')
const obsoleto=await api('PUT','/articoli/7',412,ordine,a.etag)
console.log('Versione precedente rifiutata',obsoleto.stato)
const filtro=await api('GET','/articoli?q=pena&modo=simile',200)
console.log('Ricerca simile',filtro.p.map(p=>p.nome).join(', '))
await api('DELETE','/articoli/7',204,undefined,c.etag)
await api('GET','/articoli/7',404)
console.log('Cancellazione verificata')
```
