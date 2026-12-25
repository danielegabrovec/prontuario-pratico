---
argomento: servizi-browser
titolo: API · Client web
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs django e apri il collegamento locale mostrato nella console.
---

## Chiamare una API con fetch ed ETag {#servizi-fetch}
sintassi: fetch
cosa: Invia If-Match soltanto quando possiedi una versione.
cerca: client web js api backend fetch sqlite crud database scorte
livello: medio
prova: esegui

Gestisci esplicitamente la risposta 204, che non contiene JSON da decodificare.

```js
async function richiesta(metodo,percorso,dati,versione){
  const headers={'X-Vista':'scorte','Content-Type':'application/json'}
  if(versione)headers['If-Match']=versione
  const r=await fetch(percorso,{method:metodo,headers,body:JSON.stringify(dati),redirect:'error'})
  const linea=metodo+' '+percorso+' → '+r.status
  el('log').textContent=(linea+'\n'+el('log').textContent).split('\n').slice(0,10).join('\n')
  if(!r.ok)throw Error(problemi[r.status]||'Richiesta non confermata. Rileggi i dati.')
  if(r.status===204)return null
  return {dati:await r.json(),versione:r.headers.get('etag')}
}
```

## Evitare il doppio invio di un modulo {#servizi-attesa}
sintassi: fieldset.disabled
cosa: Blocca i controlli durante la richiesta e ripristinali nel blocco finally.
cerca: client web js api backend fieldset disabled attesa sqlite crud database scorte
livello: medio
prova: esegui

Se la riga attiva è stata rimossa sposta il focus sul campo del nome.

```js
async function esegui(azione){
  if(el('comandi').disabled)return
  el('comandi').disabled=true
  avviso('Operazione in corso…')
  const attivo=document.activeElement
  try{await azione()}
  catch(e){avviso(e.message,true)}
  finally{
    el('comandi').disabled=false
    if(attivo?.isConnected && !attivo.disabled)attivo.focus({preventScroll:true})
    else el('nome').focus({preventScroll:true})
  }
}
```

## Riempire il modulo e conservare la versione {#servizi-bozza}
sintassi: copia
cosa: Memorizza il token insieme al prodotto, separatamente dai campi editabili.
cerca: client web js api backend copia bozza sqlite crud database scorte
livello: medio
prova: esegui

Un articolo esistente conserva lo stesso ID durante la modifica.

```js
function copia(r){
  corrente=r?.dati??null
  etag=r?.versione??null
  el('titolo').textContent=corrente?'Modifica articolo':'Nuovo articolo'
  el('id').readOnly=!!corrente
  el('id').value=corrente?.id??''
  el('nome').value=corrente?.nome??''
  el('pezzi').value=corrente?.pezzi??0
  el('euro').value=euro(corrente?.centesimi??0)
  el('elimina').disabled=!corrente
  disegna()
}
```

## Avvertire prima di perdere una bozza {#servizi-conferma}
sintassi: confirm
cosa: Confronta il testo visualizzato con la copia originale prima di cambiare riga.
cerca: client web js api backend confirm conferma sqlite crud database scorte
livello: medio
prova: esegui

Annullando la conferma la bozza rimane nel modulo.

```js
function lascia(){
  const originale=[corrente?.id??'',corrente?.nome??'',corrente?.pezzi??0,euro(corrente?.centesimi??0)]
  const sporco=['id','nome','pezzi','euro'].some((k,i)=>el(k).value!==String(originale[i]))
  return !sporco||confirm('Scartare le modifiche non salvate?')
}
```

## Rendere una tabella con dati JSON {#servizi-tabella}
sintassi: insertRow
cosa: Inserisci il nome come testo e assegna a ogni pulsante il codice del prodotto.
cerca: client web js api backend insertrow tabella sqlite crud database scorte
livello: medio
prova: esegui

L’attributo aria-pressed identifica l’articolo selezionato.

```js
function disegna(){
  const corpo=el('elenco')
  corpo.replaceChildren()
  for(const p of righe.slice(0,dimensione)){
    const r=corpo.insertRow()
    const b=document.createElement('button')
    b.textContent=p.nome
    b.setAttribute('aria-pressed',String(corrente?.id===p.id))
    b.onclick=()=>{if(lascia())esegui(()=>apri(p.id))}
    r.insertCell().append(b)
    r.insertCell().textContent=p.pezzi
    r.insertCell().textContent=euro(p.centesimi)+' €'
  }
```

## Caricare la versione quando si sceglie la riga {#servizi-dettaglio}
sintassi: GET /articoli
cosa: Richiedi la singola risorsa quando l’utente seleziona il prodotto.
cerca: client web js api backend get articoli dettaglio sqlite crud database scorte
livello: medio
prova: esegui

La risposta contiene l’ETag che servirà a modificare o cancellare.

```js
async function apri(id){
  const r=await richiesta('GET','/articoli/'+id)
  copia(r)
  avviso('Articolo '+id+' caricato.')
}
```

## Verificare se esiste una pagina successiva {#servizi-cursore}
sintassi: limite e dopo
cosa: Chiedi sei righe per mostrarne cinque.
cerca: client web js api backend limite e dopo cursore sqlite crud database
livello: medio
prova: esegui

La sesta segnala che si può continuare e il nuovo cursore è l’ID della quinta, non quello della sesta.

```js
async function pagina(cursore,filtri=parametri){
  const path='/articoli?'+filtri+'&limite='+(dimensione+1)+'&dopo='+cursore
  const {dati}=await richiesta('GET',path)
  righe=dati
  parametri=filtri
  dopo=cursore
  disegna()
}
```

## Convertire il prezzo del form in centesimi {#servizi-centesimi}
sintassi: padEnd
cosa: Separa parte intera e decimale e completa con uno zero la cifra singola.
cerca: client web js api backend padend centesimi sqlite crud database scorte
livello: medio
prova: esegui

Sia 1.9 sia 1,90 diventano 190 e tre decimali bloccano l’invio.

```js
function dati(){
  const parti=/^([0-9]{1,7})(?:[,.]([0-9]{1,2}))?$/.exec(el('euro').value.trim())
  if(!parti)throw Error('Indica un prezzo con al massimo due decimali.')
  const centesimi=Number(parti[1])*100+Number((parti[2]||'').padEnd(2,'0'))
  return {id:Number(el('id').value),nome:el('nome').value,pezzi:Number(el('pezzi').value),centesimi}
}
```

## Aggiornare l’elenco dopo il salvataggio {#servizi-aggiorna}
sintassi: pagina
cosa: Azzera i filtri dopo una scrittura.
cerca: client web js api backend pagina aggiorna sqlite crud database scorte
livello: medio
prova: esegui

Se il caricamento fallisce segnala che la riga è già stata salvata e che va aggiornata solo la lista.

```js
async function aggiorna(messaggio){
  try{
    el('filtri').reset()
    await pagina(0,new URLSearchParams(new FormData(el('filtri'))).toString())
    avviso(messaggio)
  }catch{avviso(messaggio+' Elenco da aggiornare.',true)}
}
```

## Scegliere POST o PUT dal modulo {#servizi-salva}
sintassi: onsubmit
cosa: Con una riga attiva invia la bozza come PUT e allega la versione.
cerca: client web js api backend onsubmit salva sqlite crud database scorte
livello: medio
prova: esegui

Per un codice nuovo invia POST e conserva la risorsa ricevuta.

```js
el('editor').onsubmit=e=>{
  e.preventDefault()
  esegui(async()=>{
    const p=dati()
    const r=await richiesta(corrente?'PUT':'POST',corrente?'/articoli/'+p.id:'/articoli',p,etag)
    copia(r)
    await aggiorna('Articolo '+p.id+' salvato.')
  })
}
```

## Confermare la cancellazione dal browser {#servizi-elimina}
sintassi: DELETE
cosa: Mostra il nome dell’articolo prima della richiesta.
cerca: client web js api backend delete elimina sqlite crud database scorte
livello: medio
prova: esegui

Cancella la selezione solo dopo una risposta positiva del server.

```js
el('elimina').onclick=()=>{
  if(!corrente||!confirm('Eliminare '+corrente.nome+' e la sua bozza?'))return
  esegui(async()=>{
    await richiesta('DELETE','/articoli/'+corrente.id,undefined,etag)
    copia(null)
    await aggiorna('Articolo eliminato.')
  })
}
```

## Codificare i filtri e avanzare con il cursore {#servizi-filtri}
sintassi: URLSearchParams
cosa: Costruisci la query dai campi e riavvia dalla prima pagina quando cambiano i filtri.
cerca: client web js api backend urlsearchparams filtri sqlite crud database scorte
livello: medio
prova: esegui

Usa il codice dell’ultima riga visibile per avanzare.

```js
el('filtri').onsubmit=e=>{
  e.preventDefault()
  const filtri=new URLSearchParams(new FormData(e.target)).toString()
  if(lascia())esegui(()=>seleziona(0,filtri))
}
el('nuovo').onclick=()=>{if(lascia()){copia(null);el('id').focus();avviso('Scegli un codice libero.')}}
el('prima').onclick=()=>{if(lascia())esegui(()=>seleziona(0))}
el('avanti').onclick=()=>{if(lascia())esegui(()=>seleziona(righe[dimensione-1].id))}
```
