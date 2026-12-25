// I servizi girano in cartelle temporanee. Per la parte nativa compila prima le viste.
import {execFileSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {base,firma} from './manifesto.mjs'
import {libro} from '../schede.mjs'

const impronta=firma()
const esiti={}
const python=process.env.SCORTE_PYTHON||'python'
function esegui(k,exe,args,atteso){
  const prima=performance.now()
  const risultato=execFileSync(exe,args,{cwd:base,windowsHide:true,encoding:'utf8',timeout:180000})
  if(!risultato.includes(atteso))throw Error(k+' · prova incompleta '+risultato)
  const ms=Math.round(performance.now()-prima)
  console.log(k,atteso,ms+' ms')
  esiti[k]={esito:atteso,ms}
}
esegui('modello',python,['-B','prove/modello.py'],'Riapertura e limiti OK')
for(const k of ['tkinter','pyside','qml','qt','quick','wpf','avalonia','winui','maui','egui','iced','gpui','slint','tauri']){
  esegui(k,python,['-B','avvia.py',k,'--prova'],['egui','iced','gpui','slint'].includes(k)?'1 passed':'24 gesti OK')
}
esegui('backend',python,['-B','prove/backend.py'],'Axum OK')
esegui('electron',process.execPath,[join(import.meta.dirname,'electron.mjs')],'Tastiera, conflitto e riapertura OK')
if(firma()!==impronta)throw Error('Sorgenti modificati nel frattempo')
writeFileSync(join(libro,'verifiche/gui.json'),JSON.stringify({firma:impronta,esiti},null,2)+'\n')
