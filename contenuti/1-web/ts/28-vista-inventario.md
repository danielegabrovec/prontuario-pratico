---
argomento: vista-inventario
titolo: Inventario · Sessione TypeScript
intro: Estrai i due progetti Frontend e Backend. Segui AVVIO.md e prova il client con node avvia.mjs vue django.
---

## Preparare la bozza senza mutare il prodotto {#vista-bozza}
sintassi: bozza
cosa: Trasforma i dati ricevuti in stringhe adatte al modulo.
cerca: typescript ts frontend bozza inventario componenti api web
livello: medio
prova: esegui

Il prezzo nasce dai centesimi e la riga originale resta separata.

```ts
export const bozza=(p?:Prodotto):Bozza=>({
  id:p?String(p.id):'', nome:p?.nome??'', pezzi:String(p?.pezzi??0), euro:euro(p?.centesimi??0)
})
```

## Rilevare modifiche in sospeso nel form {#vista-modifiche}
sintassi: cambiata
cosa: Confronta ogni campo con la sua rappresentazione originale.
cerca: typescript ts frontend cambiata modifiche inventario componenti api web
livello: medio
prova: esegui

Anche una variazione soltanto nella formattazione del prezzo richiede conferma.

```ts
export function cambiata(b:Bozza,p?:Prodotto){
  const prima=bozza(p)
  return b.nome!==prima.nome||b.pezzi!==prima.pezzi||b.euro!==prima.euro||b.id!==prima.id
}
```

## Convalidare il prezzo e calcolare i centesimi {#vista-valida}
sintassi: articolo
cosa: Accetta al massimo due decimali e costruisci i centesimi dalle cifre.
cerca: typescript ts frontend articolo valida prezzo centesimi inventario componenti api web
livello: medio
prova: esegui

La versione viene inviata nella richiesta HTTP e rimane fuori dal corpo.

```ts
export function articolo(b:Bozza){
  const id=intero(b.id,1,2147483647,'Il codice')
  const nome=b.nome.trim()
  if(!nome||Array.from(nome).length>80)throw Error('Indica un nome fra 1 e 80 caratteri.')
  const pezzi=intero(b.pezzi,0,1000000,'La quantità')
  const m=/^([0-9]{1,7})(?:[,.]([0-9]{1,2}))?$/.exec(b.euro.trim())
  if(!m)throw Error('Il prezzo ammette al massimo due decimali.')
  const centesimi=Number(m[1])*100+Number((m[2]??'').padEnd(2,'0'))
  if(centesimi>100000000)throw Error('Prezzo oltre il limite di un milione di euro.')
  return {id,nome,pezzi,centesimi}
}
```

## Costruire il percorso di ricerca {#vista-percorso}
sintassi: URLSearchParams
cosa: Codifica il filtro con URLSearchParams per preservare percentuali, spazi e simboli.
cerca: typescript ts frontend urlsearchparams percorso inventario componenti api web
livello: medio
prova: esegui

Controlla che il minimo non superi il massimo.

```ts
export function percorso(f:Ricerca,dopo:number){
  const min=intero(f.minimo,0,1000000,'Il minimo')
  const max=intero(f.massimo,0,1000000,'Il massimo')
  if(min>max)throw Error('Il minimo deve essere minore o uguale al massimo.')
  const parametri=new URLSearchParams({...f,dopo:String(dopo),limite:String(dimensione+1)})
  return '/articoli?'+parametri
}
```

## Sommare il valore delle sole righe visibili {#vista-somma}
sintassi: reduce
cosa: Moltiplica quantità per centesimi su ciascuna riga e formatta soltanto alla fine.
cerca: typescript ts frontend reduce somma inventario componenti api web
livello: medio
prova: esegui

Il limite di cinque prodotti e le soglie del dominio mantengono il totale entro gli interi esatti.

```ts
export function totale(righe:Prodotto[]){
  const somma=righe.reduce((n,p)=>n+p.pezzi*p.centesimi,0)
  return euro(somma)+' €'
}
```

## Inviare If-Match e leggere ETag con fetch {#vista-http}
sintassi: fetch
cosa: Unisci token e richiesta senza passare al browser la chiave del servizio.
cerca: typescript ts frontend fetch http inventario componenti api web
livello: medio
prova: esegui

Una risposta 204 non ha un corpo da convertire in JSON.

```ts
export async function invia<T=Prodotto>(metodo:string,path:string,corpo?:unknown,etag?:string){
  const headers:Record<string,string>={'X-Vista':'scorte','Content-Type':'application/json'}
  if(etag)headers['If-Match']=etag
  const r=await fetch(path,{method:metodo,headers,body:JSON.stringify(corpo),
    redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!r.ok)throw new ErroreHttp(r.status,spiegazioni[r.status]??'Operazione non confermata. Rileggi i dati.')
  const dati:T|null=r.status===204?null:await r.json()
  return {dati,etag:r.headers.get('etag')??'',stato:r.status}
}
```

## Pubblicare lo stato alle tre viste {#vista-stato}
sintassi: mostra
cosa: Crea ogni volta un oggetto nuovo e consegnalo alla funzione della vista.
cerca: typescript ts frontend mostra stato inventario componenti api web
livello: medio
prova: esegui

Vue, Angular e Svelte possono rilevare la sostituzione del riferimento.

```ts
private mostra(p:Partial<Stato>){
  this.s={...this.s,...p}
  this.pubblica(this.s)
}
```

## Bloccare il doppio invio e sbloccare il form {#vista-attesa}
sintassi: finally
cosa: Controlla attesa prima di avviare il lavoro e azzerala anche dopo un errore.
cerca: typescript ts frontend finally attesa inventario componenti api web
livello: medio
prova: esegui

Un problema di rete lascia disponibile la bozza.

```ts
private async azione(f:()=>Promise<void>){
  if(this.s.attesa)return
  this.mostra({attesa:true,errore:false,messaggio:'Operazione in corso…',stato:0})
  try{await f()}
  catch(e){
    const stato=e instanceof ErroreHttp?e.stato:0
    const testo=e instanceof Error&&e.name==='Error'?e.message:'Risposta mancante. Rileggi prima di riprovare.'
    this.mostra({messaggio:testo,errore:true,stato})
  }finally{this.mostra({attesa:false})}
}
```

## Chiedere conferma prima di cambiare riga {#vista-conferma}
sintassi: lascia
cosa: Se ci sono modifiche, usa la funzione di conferma fornita dalla vista.
cerca: typescript ts frontend lascia conferma inventario componenti api web
livello: medio
prova: esegui

Nel test puoi sostituirla con una scelta ripetibile.

```ts
private lascia(){
  return !this.s.attesa&&(!cambiata(this.s.bozza,this.s.corrente)||this.conferma('Scartare la bozza non salvata?'))
}
private seleziona(p?:Prodotto,etag=''){
  this.mostra({corrente:p,etag,bozza:bozza(p)})
}
```

## Annullare senza interrogare il server {#vista-annulla}
sintassi: annulla
cosa: Ripristina l’ultima copia letta e cancella il messaggio di errore.
cerca: typescript ts frontend annulla inventario componenti api web
livello: medio
prova: esegui

Dopo una modifica esterna serve Rileggi per ottenere i dati correnti.

```ts
annulla(){
  if(this.s.attesa)return
  this.mostra({bozza:bozza(this.s.corrente),messaggio:'Bozza annullata.',errore:false,stato:0})
}
```

## Richiedere un articolo con la versione {#vista-dettaglio}
sintassi: leggi
cosa: La sessione conserva separatamente il corpo e il valore completo dell’intestazione ETag.
cerca: typescript ts frontend leggi dettaglio inventario componenti api web
livello: medio
prova: esegui

Senza token interrompe la selezione.

```ts
private async leggi(id:number){
  const r=await invia('GET','/articoli/'+id)
  if(!r.dati||!r.etag)throw Error('Riga priva di versione.')
  return {p:r.dati,etag:r.etag}
}
```

## Riconoscere la sesta riga di una pagina {#vista-sesta}
sintassi: slice
cosa: Chiedi una riga di controllo in più ma presenta solo cinque articoli.
cerca: typescript ts frontend slice sesta inventario componenti api web
livello: medio
prova: esegui

Calcola il totale e lo stato del pulsante Successiva su due insiemi distinti.

```ts
private async elenco(f:Ricerca,cursori:number[]){
  const r=await invia<Prodotto[]>('GET',percorso(f,cursori[cursori.length-1]))
  if(!Array.isArray(r.dati))throw Error('Elenco non valido.')
  const righe=r.dati.slice(0,dimensione)
  return {righe,totale:totale(righe),avanti:r.dati.length>dimensione,cursori,applicati:f,filtri:f}
}
```

## Conservare la cronologia dei cursori {#vista-cronologia}
sintassi: cursori
cosa: Per avanzare aggiungi l’ultimo ID visibile e per tornare rimuovi l’ultimo cursore.
cerca: typescript ts frontend cursori cronologia inventario componenti api web
livello: medio
prova: esegui

Una nuova ricerca riparte dal codice zero.

```ts
pagina(modo:'cerca'|'tutti'|'prima'|'avanti'|'indietro'='cerca'){
  if(!this.lascia())return
  const f=modo==='tutti'?filtri():modo==='cerca'?this.s.filtri:this.s.applicati
  const c=this.s.cursori
  const cursori=modo==='avanti'&&this.s.avanti?[...c,this.s.righe[dimensione-1].id]:
    modo==='indietro'&&c.length>1?c.slice(0,-1):[0]
  return this.azione(async()=>{
    const lista=await this.elenco(f,cursori)
    const prima=lista.righe[0]
    const r=prima?await this.leggi(prima.id):null
    this.mostra({...lista,stato:200,messaggio:prima?'Articolo '+prima.id+' caricato.':'Nessun risultato.'})
    this.seleziona(r?.p,r?.etag)
  })
}
```

## Rileggere la bozza dopo un conflitto HTTP {#vista-rileggi}
sintassi: rileggi
cosa: Aggiorna elenco e dettaglio soltanto dopo la conferma.
cerca: typescript ts frontend rileggi inventario componenti api web
livello: medio
prova: esegui

Se l’utente rifiuta, il valore digitato resta disponibile.

```ts
rileggi(){
  const id=this.s.corrente?.id
  if(!id)return this.pagina('prima')
  if(!this.lascia())return
  return this.azione(async()=>{
    const lista=await this.elenco(this.s.applicati,this.s.cursori)
    const r=await this.leggi(id)
    this.mostra({...lista,stato:200,messaggio:'Articolo '+id+' caricato.'})
    this.seleziona(r.p,r.etag)
  })
}
```

## Gestire una scrittura seguita da errore di rete {#vista-interruzione}
sintassi: confermata
cosa: Se la scrittura è riuscita ma il caricamento fallisce, mantieni il token ricevuto.
cerca: typescript ts frontend confermata interruzione inventario componenti api web
livello: medio
prova: esegui

Indica che la lista è da aggiornare senza ripetere il salvataggio.

```ts
private async confermata(stato:number,messaggio:string){
  try{
    const lista=await this.elenco(filtri(),[0])
    this.mostra({...lista,messaggio,stato})
  }catch{
    this.mostra({stato,messaggio:messaggio+' Elenco da aggiornare.',errore:true})
  }
}
```

## Creare o modificare con una sola azione {#vista-salva}
sintassi: salva
cosa: Seleziona POST o PUT a partire dall’ID della riga corrente.
cerca: typescript ts frontend salva inventario componenti api web
livello: medio
prova: esegui

Conserva subito la nuova versione prima di ricaricare la lista.

```ts
salva(){
  return this.azione(async()=>{
    const p=articolo(this.s.bozza)
    const id=this.s.corrente?.id
    const r=await invia(id?'PUT':'POST',id?'/articoli/'+id:'/articoli',p,this.s.etag)
    if(!r.dati||!r.etag)throw Error('Risposta senza versione. Rileggi prima di riprovare.')
    this.seleziona(r.dati,r.etag)
    await this.confermata(r.stato,'Articolo '+p.id+' salvato.')
  })
}
```

## Eliminare con conferma e versione {#vista-elimina}
sintassi: elimina
cosa: Chiedi una decisione esplicita sul nome selezionato.
cerca: typescript ts frontend elimina inventario componenti api web
livello: medio
prova: esegui

Dopo la conferma del server azzera la selezione e aggiorna la prima pagina.

```ts
elimina(){
  const p=this.s.corrente
  if(!p||this.s.attesa||!this.conferma('Eliminare '+p.nome+' e la relativa bozza?'))return
  return this.azione(async()=>{
    const r=await invia('DELETE','/articoli/'+p.id,undefined,this.s.etag)
    this.seleziona()
    await this.confermata(r.stato,'Articolo eliminato.')
  })
}
```
