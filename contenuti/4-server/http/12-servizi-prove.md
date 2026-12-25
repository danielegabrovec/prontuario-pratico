---
argomento: servizi-prove
titolo: API · Test di integrazione
intro: Estrai il laboratorio Backend e segui AVVIO.md. Esegui node prove.mjs dopo aver preparato le cinque configurazioni.
---

## Applicare lo stesso contratto a cinque servizi {#servizi-contratto}
sintassi: verifica
cosa: Crea lo schema una volta e avvia i servizi sullo stesso file temporaneo.
cerca: test di integrazione js api backend verifica contratto sqlite crud database scorte
livello: medio
prova: esegui

Ogni variante deve superare la sequenza di trenta richieste di base.

```js
const file=join(dir,'inventario.sqlite')
crea(file)
for(const nome of scelte.length?scelte:varianti){
  const servizio=await avvia(nome,file,chiave)
  server.push(servizio)
  const riscontri=[]
  const api=client(servizio.url,chiave,riscontri)
  servizio.api=api
  await verifica(api)
  assert.equal(riscontri.length,30)
```

## Verificare il rifiuto di dati non validi {#servizi-rifiuto}
sintassi: assert.deepEqual
cosa: Prova campi di tipo errato, codice fuori intervallo e prezzo frazionario in centesimi.
cerca: test di integrazione js api backend assert deepequal rifiuto sqlite crud database
livello: medio
prova: esegui

Controlla che la lettura dopo i rifiuti restituisca il record iniziale.

```js
const costanti={id:7,nome:'Quaderno',pezzi:4,centesimi:250}
for(const dati of [{pezzi:true},{pezzi:'5'},{centesimi:1.9},{nome:'   '},{nome:'a'.repeat(81)},{id:0}]){
  await api('POST','/articoli',422,{...costanti,...dati})
}
const r=await api('GET','/articoli/1',200)
await api('PUT','/articoli/1',400,costanti,r.etag)
await api('DELETE','/articoli/1',428)
await api('GET','/articoli?limite=0',422)
const lettura=await api('GET','/articoli/1',200)
assert.deepEqual(lettura.p,r.p)
```

## Verificare una cancellazione con chiave errata {#servizi-chiave}
sintassi: 401
cosa: Invia la versione corretta ma una chiave diversa.
cerca: test di integrazione js api backend 401 chiave sqlite crud database scorte
livello: medio
prova: esegui

Il servizio deve rispondere 401 e l’articolo deve essere ancora leggibile.

```js
// Una credenziale presente ma sbagliata non deve mutare lo stato.
const negata=client(servizio.url,randomBytes(32).toString('hex'),riscontri)
await negata('DELETE','/articoli/1',401,undefined,r.etag)
await api('GET','/articoli/1',200)
```

## Collegare PySide6 ai backend di prova {#servizi-desktop}
sintassi: SCORTE_PROVA
cosa: Trasferisci porta e chiave al client di laboratorio.
cerca: test di integrazione js api backend scorte_prova desktop sqlite crud database scorte
livello: medio
prova: esegui

Esegui le stesse operazioni con il modello e con la vista Qt in modalità fuori schermo.

```js
if(process.argv.includes('--gui')){
  const env={...process.env,ATLANTE_API_KEY:chiave,ATLANTE_HTTP:String(servizio.porta),SCORTE_PROVA:'1',
             QT_QPA_PLATFORM:'offscreen',QT_QUICK_BACKEND:'software',QT_QUICK_CONTROLS_STYLE:'Basic'}
  for(const args of [['prove/modello.py','--api-di-prova'],['python/qt.py','--prova']]){
    const testo=execFileSync(python,['-B',...args],{cwd:gui,env,windowsHide:true,timeout:60000,encoding:'utf8'})
    assert.match(testo,/24 gesti OK/)
  }
```

## Provare cinque scritture simultanee {#servizi-conflitto}
sintassi: Promise.all
cosa: Ogni processo tenta di modificare lo stesso articolo con la medesima versione.
cerca: test di integrazione js api backend promise all conflitto sqlite crud database
livello: medio
prova: esegui

Una sola scrittura è ammessa e tutte le letture successive devono concordare.

```js
if(server.length>=2){
  const p={id:9,nome:'Agenda',pezzi:4,centesimi:200}
  const {etag}=await server[0].api('POST','/articoli',201,p)
  const tentativi=await Promise.all(server.map((s,i)=>s.api('PUT','/articoli/9',0,{...p,pezzi:8+i},etag)))
  const vincente=tentativi.find(x=>x.stato===200)
  assert.equal(tentativi.filter(x=>x.stato===412).length,server.length-1)
  assert.ok(vincente)
  for(const s of server)assert.deepEqual((await s.api('GET','/articoli/9',200)).p,vincente.p)
  await server.at(-1).api('DELETE','/articoli/9',204,undefined,vincente.etag)
  esiti.concorrenza=tentativi.map(x=>x.stato).sort()
}
```

## Verificare e chiudere l’archivio temporaneo {#servizi-chiusura}
sintassi: finally
cosa: Controlla l’integrità dello schema e dell’indice di ricerca.
cerca: test di integrazione js api backend finally chiusura sqlite crud database scorte
livello: medio
prova: esegui

Chiudi i processi creati per la prova prima di rimuovere la cartella temporanea.

```js
  execFileSync(python,['-B',join(comune,'python/manutenzione.py'),'verifica',file],{windowsHide:true})
  console.log(JSON.stringify(esiti))
}finally{
  await Promise.all(server.map(s=>s.chiudi()))
  rmSync(dir,{recursive:true,force:true,maxRetries:5})
}
```
