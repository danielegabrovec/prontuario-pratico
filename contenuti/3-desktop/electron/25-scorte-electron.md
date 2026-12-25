---
argomento: scorte-electron
titolo: Scorte · Electron
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py electron. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Creare una BrowserWindow isolata {#scorte-avvio}
sintassi: BrowserWindow
cosa: Disabilita Node nella pagina e mantieni il preload in un contesto separato.
cerca: electron js scorte browserwindow avvio desktop database inventario gui
livello: medio
prova: esegui

Blocca aperture e navigazioni esterne.

```js
app.whenReady().then(()=>{
  session.defaultSession.setPermissionRequestHandler((_w,_p,rispondi)=>rispondi(false))
  finestra=new BrowserWindow({width:1060,height:800,minWidth:380,minHeight:510,
    autoHideMenuBar:true,show:process.env.SCORTE_PROVA!=='1',
    webPreferences:{preload:join(__dirname,'ponte.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
  finestra.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  finestra.webContents.on('will-navigate',e=>e.preventDefault())
  finestra.loadFile(pagina)
})
```

## Separare la ricerca dal modulo di modifica {#scorte-cerca}
sintassi: role="search"
cosa: Invio dalla ricerca esegue il filtro.
cerca: electron html scorte role search cerca desktop database inventario gui
livello: medio
prova: esegui

Il pulsante Tutti ha tipo button per evitare un secondo invio.

```html
<form id="ricerca" role="search">
  <label>Nome prodotto<input id="filtro" type="search" maxlength="80" placeholder="Cerca per nome"></label>
  <button type="submit">Cerca</button>
  <button type="button" data-op="tutti">Tutti</button>
</form>
```

## Riempire la tabella senza inserire HTML {#scorte-elenco}
sintassi: replaceChildren
cosa: Usa textContent anche per nomi provenienti dall’archivio.
cerca: electron ts scorte replacechildren elenco desktop database inventario gui
livello: medio
prova: esegui

Segnala al lettore di schermo quale pulsante è selezionato.

```ts
const elenco=elemento('elenco')
elenco.replaceChildren(...s.righe.map(p=>{
  const tr=document.createElement('tr')
  const tasto=document.createElement('button')
  tasto.type='button'
  tasto.textContent=p.nome
  tasto.setAttribute('aria-pressed',String(s.id===p.id))
  tasto.dataset.id=String(p.id)
  tr.insertCell().append(tasto)
  tr.insertCell().textContent=p.pezzi
  tr.insertCell().textContent=p.prezzo
  return tr
}))
```

## Impostare un editor di prezzi in Electron {#scorte-editor}
sintassi: inputmode
cosa: Indica la tastiera desiderata e mantieni il valore testuale.
cerca: electron html scorte inputmode editor desktop database inventario gui
livello: medio
prova: esegui

Il controllo finale dei centesimi avviene nel processo applicativo.

```html
<form id="editor">
  <h2>Modifica articolo</h2>
  <label>Nome<input id="nome" maxlength="80"></label>
  <label>Pezzi<input id="pezzi" inputmode="numeric" maxlength="15"></label>
  <label>Prezzo unitario in euro<input id="prezzo" inputmode="decimal" maxlength="15"></label>
  <div class="azioni">
    <button type="button" data-op="annulla">Annulla</button>
    <button type="submit">Salva</button>
  </div>
  <button type="button" data-op="rileggi">Rileggi e scarta la bozza</button>
</form>
```

## Verificare il mittente di un comando IPC {#scorte-azioni}
sintassi: ipcMain.handle
cosa: Controlla finestra, frame principale e URL prima di eseguire il comando.
cerca: electron js scorte ipcmain handle azioni desktop database inventario gui
livello: medio
prova: esegui

Un secondo invio attende lo sblocco dei controlli.

```js
ipcMain.handle('scorte:invia',async (evento,comando)=>{
  if(!finestra||finestra.isDestroyed()||evento.sender!==finestra.webContents||
     evento.senderFrame!==evento.sender.mainFrame||evento.senderFrame.url!==pathToFileURL(pagina).href)
    throw Error('Mittente non autorizzato')
  if(attesa)throw Error('Operazione in corso')
  attesa=true
  try{return await richiesta(comando)}
  finally{attesa=false}
})
```

## Inviare JSON al processo senza una shell {#scorte-attesa}
sintassi: execFile
cosa: Usa argomenti distinti e passa i dati tramite lo standard input.
cerca: electron js scorte execfile attesa desktop database inventario gui
livello: medio
prova: esegui

Limita tempo e dimensione della risposta e controlla il JSON.

```js
function richiesta(comando){
  return new Promise((ok,no)=>{
    const processo=execFile(process.env.SCORTE_PYTHON||'python',['-B','motore/sessione.py'],
      {cwd:cartella,windowsHide:true,timeout:16000,maxBuffer:2_097_152,encoding:'utf8'},
      (errore,testo)=>{
        if(errore)return no(Error('Processo non disponibile'))
        try{ok(JSON.parse(testo))}catch{no(Error('Risposta non valida'))}
      })
    processo.stdin.on('error',()=>no(Error('Canale chiuso')))
    processo.stdin.end(JSON.stringify(comando),'utf8')
  })
}
```

## Ripristinare il focus dopo una risposta {#scorte-test}
sintassi: HTMLElement.focus
cosa: Torna al campo da correggere o alla riga selezionata.
cerca: electron ts scorte htmlelement focus test desktop database inventario gui
livello: medio
prova: esegui

Dopo un prezzo con tre decimali controlla la posizione del cursore.

```ts
}finally{
  occupato=blocco.disabled=false
  if(stato?.campo)campo(stato.campo).focus()
  else if(azione==='seleziona')document.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
  else if(attivo instanceof HTMLElement)attivo.focus({preventScroll:true})
}
```
