---
argomento: scorta-finestra
titolo: Magazzino · Finestra e canali IPC
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Avviare la finestra dopo app ready {#scorta-avvio}
sintassi: whenReady
cosa: Configura prima i permessi e i gestori.
cerca: electron desktop magazzino avvio whenReady finestra
livello: medio
prova: compila

Alla chiusura attendi il completamento delle scritture locali.

```js
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc,_permesso,rispondi) => rispondi(false))
  collega()
  apri()
})
app.on('window-all-closed',() => { coda.finally(() => app.quit()) })
```

## Creare una finestra isolata {#scorta-finestra}
sintassi: BrowserWindow
cosa: Attiva isolamento del contesto e sandbox.
cerca: electron desktop magazzino finestra BrowserWindow finestra
livello: medio
prova: compila

La pagina comunica con il processo principale attraverso il preload.

```js
function apri() {
  finestra = new BrowserWindow({
    width:1100,height:800,minWidth:380,minHeight:520,
    show:false,autoHideMenuBar:true,backgroundColor:'#f2f6fa',
    webPreferences:{
      preload:join(__dirname,'ponte.cjs'),
      contextIsolation:true,nodeIntegration:false,sandbox:true
    }
  })
```

## Limitare la navigazione della finestra {#scorta-navigazione}
sintassi: setWindowOpenHandler
cosa: Rifiuta le richieste di nuove finestre e la navigazione fuori dalla pagina.
cerca: electron desktop magazzino navigazione setWindowOpenHandler finestra
livello: medio
prova: compila

Il processo principale apre il file locale.

```js
  finestra.webContents.setWindowOpenHandler(() => ({action:'deny'}))
  finestra.webContents.on('will-navigate',evento => evento.preventDefault())
  finestra.once('ready-to-show',() => {
    if (process.env.ATLANTE_PROVA !== '1') finestra.show()
  })
  finestra.loadFile(file)
}
```

## Esporre comandi attraverso il preload {#scorta-ponte}
sintassi: contextBridge
cosa: Esporre tre funzioni specifiche limita le operazioni disponibili alla vista.
cerca: electron desktop magazzino ponte contextBridge finestra
livello: medio
prova: compila

Il renderer non riceve direttamente ipcRenderer.

```js
const {contextBridge,ipcRenderer} = require('electron')

// La pagina riceve tre operazioni specifiche. Nessun accesso generale al filesystem.
contextBridge.exposeInMainWorld('atlante',{
  elenco: () => ipcRenderer.invoke('prodotti:elenco'),
  preferenze: () => ipcRenderer.invoke('filtri:leggi'),
  salva: filtri => ipcRenderer.invoke('filtri:salva',filtri)
})
```

## Verificare il mittente dei messaggi {#scorta-mittente}
sintassi: ipcMain.handle
cosa: Verifica finestra, frame principale e indirizzo della vista.
cerca: electron desktop magazzino mittente ipcMain handle finestra
livello: medio
prova: compila

Un messaggio da un frame diverso viene rifiutato.

```js
function canale(nome,operazione) {
  ipcMain.handle(nome,(evento,...argomenti) => {
    const frame = evento.senderFrame
    if (!finestra || finestra.isDestroyed() || evento.sender !== finestra.webContents ||
        frame !== evento.sender.mainFrame || frame.url !== url)
      throw new Error('Mittente non autorizzato')
    return operazione(...argomenti)
  })
}
```

## Caricare le preferenze locali {#scorta-lettura}
sintassi: getPath
cosa: Conserva i filtri nella cartella userData.
cerca: electron desktop magazzino lettura getPath finestra
livello: medio
prova: compila

Un file assente o non leggibile riporta ai valori iniziali.

```js
function collega() {
  const archivio = join(app.getPath('userData'),'filtri.json')
  canale('prodotti:elenco',() => leggiPorta(process.env.LETTURA_PORTA ?? '5190'))
  canale('filtri:leggi',async () => {
    await coda
    try { return filtroSicuro(JSON.parse(await fs.readFile(archivio,'utf8'))) }
    catch { return iniziale }
  })
```

## Serializzare i salvataggi su disco {#scorta-scrittura}
sintassi: Promise.then
cosa: Accoda le scritture per conservare l’ordine dei gesti.
cerca: electron desktop magazzino scrittura Promise then finestra
livello: medio
prova: compila

Sostituisci il file solo dopo aver scritto la nuova copia.

```js
canale('filtri:salva',dati => {
  const testo = JSON.stringify(filtroSicuro(dati))
  const scrittura = coda.then(async () => {
    await fs.writeFile(archivio+'.tmp',testo,'utf8')
    await fs.rename(archivio+'.tmp',archivio)
  })
  coda = scrittura.catch(() => {})
  return scrittura
})
```

## Convalidare i filtri salvati {#scorta-filtri}
sintassi: includes
cosa: Accetta solo le opzioni presenti nei menu.
cerca: electron desktop magazzino filtri includes finestra
livello: medio
prova: compila

Una preferenza malformata non deve bloccare la riapertura.

```js
export function filtroSicuro(f) {
  return {
    testo: typeof f?.testo === 'string' ? f.testo.slice(0, 80) : '',
    stato: ['tutti','presenti','esauriti'].includes(f?.stato) ? f.stato : 'tutti',
    ordine: ['id','nome','valore'].includes(f?.ordine) ? f.ordine : 'id'
  }
}
```

## Ripristinare la vista all’avvio {#scorta-ripristino}
sintassi: ipcRenderer.invoke
cosa: Carica le preferenze prima dei prodotti.
cerca: electron desktop magazzino ripristino ipcRenderer invoke finestra
livello: medio
prova: compila

L’interfaccia riusa il codice JavaScript della variante web.

```js
async function avvio() {
  if (desktop) {
    scrivi('tecnologia','Atlante / Electron')
    const salvati = await desktop.preferenze().catch(() => iniziale)
    filtri = filtroSicuro(salvati)
    for (const [k,v] of Object.entries(filtri)) campo(k).value = v
  }
  await carica()
}
avvio()
```

## Preparare i moduli per Electron {#scorta-prepara}
sintassi: esbuild
cosa: Copia il programma della vista e converti gli adattatori server in CommonJS.
cerca: electron desktop magazzino prepara esbuild finestra
livello: medio
prova: compila

Il processo principale li importa dal pacchetto.

```js
await copyFile('viste/react.html','dist/react.html')
await copyFile('dist/vista.js','desktop/vista/vista.js')
await build({entryPoints:['server/esterno.mjs','dominio/inventario.mjs'],
  bundle:true,platform:'node',format:'cjs',outdir:'desktop/generati',outExtension:{'.js':'.cjs'}})
```

## Creare il pacchetto Windows x64 {#scorta-pacchetto}
sintassi: packager
cosa: Indica la cartella desktop e la versione Electron fissata.
cerca: electron desktop magazzino pacchetto packager finestra
livello: medio
prova: compila

Il risultato è una cartella avviabile senza installer.

```js
const pacchetto = JSON.parse(await readFile('./package.json','utf8'))
const percorsi = await packager({
  dir:'desktop', out:'pacchetti', name:'MagazzinoAtlante',
  platform:'win32', arch:'x64', asar:true,
  electronVersion:pacchetto.devDependencies.electron,
  prune:false, overwrite:false
})
console.log(percorsi.join('\n'))
```
