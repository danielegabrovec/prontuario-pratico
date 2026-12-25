const {app,BrowserWindow,ipcMain,session}=require('electron')
const {join,resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {execFile}=require('node:child_process')

const cartella=resolve(process.env.SCORTE_ROOT||join(__dirname,'..'))
const pagina=join(__dirname,'ui','index.html')
let finestra,attesa=false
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

ipcMain.handle('scorte:invia',async (evento,comando)=>{
  if(!finestra||finestra.isDestroyed()||evento.sender!==finestra.webContents||
     evento.senderFrame!==evento.sender.mainFrame||evento.senderFrame.url!==pathToFileURL(pagina).href)
    throw Error('Mittente non autorizzato')
  if(attesa)throw Error('Operazione in corso')
  attesa=true
  try{return await richiesta(comando)}
  finally{attesa=false}
})

app.whenReady().then(()=>{
  session.defaultSession.setPermissionRequestHandler((_w,_p,rispondi)=>rispondi(false))
  finestra=new BrowserWindow({width:1060,height:800,minWidth:380,minHeight:510,
    autoHideMenuBar:true,show:process.env.SCORTE_PROVA!=='1',
    webPreferences:{preload:join(__dirname,'ponte.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
  finestra.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  finestra.webContents.on('will-navigate',e=>e.preventDefault())
  finestra.loadFile(pagina)
})
app.on('window-all-closed',()=>app.quit())
