const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('scorte',{
  invia:comando=>ipcRenderer.invoke('scorte:invia',comando)
})
