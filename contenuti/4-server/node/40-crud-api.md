---
argomento: crud-api
titolo: Dati · CRUD e concorrenza
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Proteggere le operazioni HTTP {#crud-autorizza}
sintassi: X-Laboratorio
cosa: Invia la chiave temporanea in ogni richiesta.
cerca: node ts crud api autorizza x laboratorio
livello: medio
prova: esegui

Il confronto avviene solo fra buffer della stessa lunghezza. Ferma la richiesta prima di scegliere la rotta.

```ts
const server=createServer({requestTimeout:10000},async (req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  function invia(stato:number,dati?:Articolo|Articolo[]){
    if(dati&&!Array.isArray(dati))res.setHeader('ETag','"'+dati.versione+'"')
    res.writeHead(stato).end(JSON.stringify(dati))
  }
  try{
    const chiave=Buffer.from(String(req.headers['x-laboratorio']??''))
    if(chiave.length!==segreto.length||!timingSafeEqual(chiave,segreto))throw new Errore(401)
```

## Rifiutare i campi non ammessi {#crud-valida}
sintassi: 422
cosa: Rifiuta un campo aggiunto dal chiamante e una quantità negativa.
cerca: node ts crud api valida 422
livello: medio
prova: esegui

Il tipo TypeScript non controlla il JSON ricevuto. Verifica le chiavi e usa Number.isInteger prima della scrittura.

```ts
  let dati
  try {dati=JSON.parse(Buffer.concat(parti).toString('utf8'))}
  catch {throw new Errore(422)}
  if(!dati||Object.keys(dati).sort().join()!=='centesimi,id,nome,pezzi')throw new Errore(422)
  const {id,pezzi,centesimi}=dati
  const nome=typeof dati.nome==='string'?dati.nome.trim():''
  if(![id,pezzi,centesimi].every(Number.isInteger)||id<1||id>2147483647||pezzi<0||pezzi>1000000||
    centesimi<0||centesimi>100000000||!nome||[...nome].length>80||/\p{Cc}/u.test(nome))throw new Errore(422)
  return {id,nome,pezzi,centesimi,versione:randomUUID().replaceAll('-','')}
}
```

## Creare un prodotto con versione {#crud-crea}
sintassi: POST /articoli
cosa: Crea il prodotto 4 per 333 centesimi.
cerca: node ts crud api crea post articoli
livello: medio
prova: esegui

La richiesta senza ID nel percorso va al ramo POST. Il driver decide se il vincolo di unicità è rispettato.

```ts
if(!id && req.method==='POST'){
  const p=await corpo(req)
  return await esegui('crea',p)?invia(201,p):invia(409)
}
```

## Leggere la riga con il suo ETag {#crud-leggi}
sintassi: GET /articoli/4
cosa: Recupera la versione corrente prima della modifica.
cerca: node ts crud api leggi get articoli 4
livello: medio
prova: esegui

Il percorso decide se cercare un elemento o applicare i filtri alla lista. Per la richiesta singola restituisci 404 se il codice non esiste.

```ts
if(req.method==='GET'){
  const righe=await esegui('lista') as Articolo[]
  if(!id)return invia(200,filtra(righe,url.searchParams))
  const trovato=righe.find(p=>p.id===id)
  return trovato?invia(200,trovato):invia(404)
}
```

## Restituire una versione al client {#crud-etag}
sintassi: ETag
cosa: Restituisci la versione fra virgolette nella risposta.
cerca: node ts crud api etag
livello: medio
prova: esegui

Il gestore allega ETag solo alle risposte con una singola riga. La versione della lista non è quella del singolo elemento.

```ts
function invia(stato:number,dati?:Articolo|Articolo[]){
  if(dati&&!Array.isArray(dati))res.setHeader('ETag','"'+dati.versione+'"')
  res.writeHead(stato).end(JSON.stringify(dati))
}
```

## Verificare la versione in ingresso {#crud-condizione}
sintassi: If-Match
cosa: Richiedi l’intestazione prima di aggiornare o eliminare.
cerca: node ts crud api condizione if match
livello: medio
prova: esegui

Valida il formato prima di rimuovere le virgolette. Non accettare una lista di valori se il contratto ne ammette uno solo.

```ts
function versione(req:IncomingMessage){
  const valore=req.headers['if-match']
  if(!valore)throw new Errore(428)
  if(!/^"[a-f0-9]{32}"$/.test(valore))throw new Errore(400)
  return valore.slice(1,-1)
}
```

## Aggiornare solo la versione letta {#crud-modifica}
sintassi: PUT /articoli/4
cosa: Invia insieme il nuovo contenuto e la versione precedente.
cerca: node ts crud api modifica put articoli 4
livello: medio
prova: esegui

Il corpo deve riportare lo stesso codice del percorso. Inoltra la versione letta dal client separatamente dal nuovo record.

```ts
if(id && req.method==='PUT'){
  const p=await corpo(req)
  if(id!==p.id)throw new Errore(400)
  return await esegui('modifica',p,versione(req))?invia(200,p):invia(412)
}
```

## Eliminare senza cancellare dati nuovi {#crud-elimina}
sintassi: DELETE /articoli/4
cosa: Confronta anche la versione prima di cancellare.
cerca: node ts crud api elimina delete articoli 4
livello: medio
prova: esegui

La DELETE richiede un ID e la versione. Una riga già modificata da un’altra richiesta resta nell’archivio.

```ts
  if(id && req.method==='DELETE')
    return invia(await esegui('elimina',{id},versione(req))?204:412)
  invia(405)
}catch(e){invia(e instanceof Errore?e.stato:503)}
```
