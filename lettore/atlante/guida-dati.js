// I comandi leggono dati statici del progetto e non acquisiscono credenziali dal browser.
import {e} from '../util.js'
import info from '../../strumenti/laboratori-dati/percorsi.json' with {type:'json'}

export const motori=Object.keys(info.motori)
export const lingue=Object.keys(info.lingue)
export const servizi=Object.keys(info.backend)
export const nomeDb=db=>info.motori[db].titolo
export const nomeLingua=k=>info.lingue[k].titolo
export const driver=(db,k)=>info.driver[k][motori.indexOf(db)]
export const titoloServizio=k=>info.backend[k].titolo
export const codiciServizio={fastapi:'lettura',node:'node',aspnet:'aspnet',axum:'axum'}
export const zipDati='<a download href="moduli/laboratori-dati.zip">Scarica il repository</a>'

function blocco(titolo,testo){
  return `<details class="guida-desktop"><summary>${titolo}</summary>${testo}</details>`
}
const comandi=(figura,testo,titolo)=>figura(testo,'powershell',{titolo})
const primoAvvio=`npm ci --ignore-scripts
python -m venv .venv
.\\.venv\\Scripts\\python.exe -m pip install -r python/requirements.txt`

export function guidaDati(db,lingua,figura,servizio){
  const qt=servizio==='fastapi'?blocco('Client PySide6 · ricerca con Invio',
    '<p>Prima avvia FastAPI come al punto 3. Nel terminale padre usa la stessa chiave HTTP e apri la finestra. Digita PEN e premi Invio. Il client non deve conoscere la password del database.</p>'+
    comandi(figura,'.\\.venv\\Scripts\\python.exe -m pip install PySide6==6.12.1\n.\\.venv\\Scripts\\python.exe python/finestra.py','Vista Qt Designer')):''
  const dati=info.motori[db]
  const l=info.lingue[lingua]
  const app=servizio&&info.backend[servizio]
  const descrizione=app?(db==='supabase'?app.nota:app.nota.split(' La sessione Supabase')[0]):dati.prerequisiti
  const base=`Estrai lo ZIP in una cartella nuova. Apri PowerShell dove trovi percorso.mjs. Per il lanciatore e il campione servono Node 24 e Python 3.13. La prima installazione richiede rete o pacchetti già in cache.`
  let installazione=primoAvvio
  if(!['js','py'].includes(lingua))installazione+='\n'+l.installa.replace('npm ci --ignore-scripts\n','')
  if(lingua==='cpp'&&['mongo','redis'].includes(db))installazione+='\n'+l.nosql
  const nuovo=!['sqlite','supabase'].includes(db)
  const comando='node percorso.mjs '+db+' '+(servizio||lingua)
  const prepara=nuovo?`$env:ATLANTE_PREPARA='campione'
node percorso.mjs ${db} py
Remove-Item Env:ATLANTE_PREPARA`:''
  const test=servizio==='fastapi'
    ?`$h=@{'X-Laboratorio'=$env:ATLANTE_API_KEY}
Invoke-RestMethod 'http://127.0.0.1:58530/ricerca?q=PEN' -Headers $h`
    :app?`Invoke-RestMethod http://127.0.0.1:${app.porta}/prodotti/2`:''
  const avvio=servizio==='fastapi'
    ?`$env:ATLANTE_API_KEY=[guid]::NewGuid().ToString()
Start-Process powershell.exe -WorkingDirectory $PWD -ArgumentList '-NoExit','-Command','${comando}'`
    :comando
  const nota=servizio?servizio==='fastapi'?'Attendi che il server sia pronto. Esegui la verifica nel terminale padre, che conserva la chiave temporanea.':'Apri un secondo terminale per la verifica. Ferma il servizio con Ctrl+C.':'La ricerca per codice 2 deve stampare Penna.'
  return `<section class="lab-col guida-dati"><header><h2>Dal progetto al risultato</h2></header>
    <p class="nota">${e(descrizione)}</p>
    ${blocco('1 · Installa e compila',`<p>${base}</p><p>${e(l.requisiti)}</p>${comandi(figura,installazione,'Preparazione comune e driver')}`)}
    ${blocco('2 · Configura '+e(dati.titolo),`<p>${e(dati.prerequisiti)}</p><p>${e(dati.prepara)}</p>
      ${comandi(figura,dati.variabili,'Variabili della sessione')}<p>${e(dati.nota)}</p>
      ${nuovo?`<p>Solo la prima volta in un archivio vuoto e sacrificabile. Il programma crea strutture e dati di prova.</p>${comandi(figura,prepara,'Inizializzazione una tantum')}`:''}`)}
    ${blocco('3 · Avvia e verifica',`<p>Completa i due passaggi precedenti nello stesso terminale.</p>
      ${comandi(figura,avvio,'Avvio')}<p>${e(nota)}</p>${test?comandi(figura,test,'Verifica HTTP'):''}`)}
    ${blocco('4 · Chiudi e diagnostica',`<p>${e(l.nota)}</p><p>${e(dati.errore)}</p><p>Nel LEGGIMI trovi arresto, limiti e procedura di pulizia.</p>`)}
    ${servizio==='fastapi'?blocco('Crea e cerca · prova HTTP', '<p>Usa un campione vuoto di modifiche. Ripetendo il POST sullo stesso codice ottieni 409.</p>'+comandi(figura,`$h=@{'X-Laboratorio'=$env:ATLANTE_API_KEY}
$base='http://127.0.0.1:58530'
$dati=@{id=4;nome="50%_d'oro";pezzi=3;centesimi=125} | ConvertTo-Json
Invoke-RestMethod "$base/prodotti" -Method Post -Headers $h -ContentType application/json -Body $dati
Invoke-RestMethod "$base/ricerca?q=50%25_" -Headers $h`,'Inserimento e ricerca letterale')):''}
    ${qt}<div class="mag-esito"><small>Risultato verificato · codice 2</small><b>Penna</b></div>
    <p>${zipDati} · LEGGIMI.md, CONNESSIONI.md e ALGORITMI.md</p></section>`
}
