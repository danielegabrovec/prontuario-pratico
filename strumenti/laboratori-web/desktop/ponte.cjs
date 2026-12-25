const {contextBridge,ipcRenderer} = require('electron')

// La pagina riceve tre operazioni specifiche. Nessun accesso generale al filesystem.
contextBridge.exposeInMainWorld('atlante',{
  elenco: () => ipcRenderer.invoke('prodotti:elenco'),
  preferenze: () => ipcRenderer.invoke('filtri:leggi'),
  salva: filtri => ipcRenderer.invoke('filtri:salva',filtri)
})
