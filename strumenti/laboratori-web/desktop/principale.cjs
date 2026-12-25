const {app,BrowserWindow,ipcMain,session} = require('electron')
const {join} = require('node:path')
const {pathToFileURL} = require('node:url')
const fs = require('node:fs/promises')
const {leggiPorta} = require('./generati/server/esterno.cjs')
const {iniziale,filtroSicuro} = require('./generati/dominio/inventario.cjs')

const file = join(__dirname,'vista','index.html')
const url = pathToFileURL(file).href
let finestra
let coda = Promise.resolve()

function canale(nome,operazione) {
  ipcMain.handle(nome,(evento,...argomenti) => {
    const frame = evento.senderFrame
    if (!finestra || finestra.isDestroyed() || evento.sender !== finestra.webContents ||
        frame !== evento.sender.mainFrame || frame.url !== url)
      throw new Error('Mittente non autorizzato')
    return operazione(...argomenti)
  })
}

function collega() {
  const archivio = join(app.getPath('userData'),'filtri.json')
  canale('prodotti:elenco',() => leggiPorta(process.env.LETTURA_PORTA ?? '5190'))
  canale('filtri:leggi',async () => {
    await coda
    try { return filtroSicuro(JSON.parse(await fs.readFile(archivio,'utf8'))) }
    catch { return iniziale }
  })
  canale('filtri:salva',dati => {
    const testo = JSON.stringify(filtroSicuro(dati))
    const scrittura = coda.then(async () => {
      await fs.writeFile(archivio+'.tmp',testo,'utf8')
      await fs.rename(archivio+'.tmp',archivio)
    })
    coda = scrittura.catch(() => {})
    return scrittura
  })
}

function apri() {
  finestra = new BrowserWindow({
    width:1100,height:800,minWidth:380,minHeight:520,
    show:false,autoHideMenuBar:true,backgroundColor:'#f2f6fa',
    webPreferences:{
      preload:join(__dirname,'ponte.cjs'),
      contextIsolation:true,nodeIntegration:false,sandbox:true
    }
  })
  finestra.webContents.setWindowOpenHandler(() => ({action:'deny'}))
  finestra.webContents.on('will-navigate',evento => evento.preventDefault())
  finestra.once('ready-to-show',() => {
    if (process.env.ATLANTE_PROVA !== '1') finestra.show()
  })
  finestra.loadFile(file)
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc,_permesso,rispondi) => rispondi(false))
  collega()
  apri()
})
app.on('window-all-closed',() => { coda.finally(() => app.quit()) })
