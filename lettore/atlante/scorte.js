// I 24 passaggi sono riletti dall'esecuzione SQLite. Nessun programma nativo gira nella pagina.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import registro from '../../registro/scorte.json' with {type:'json'}
import traccia from '../../registro/gesti-gui.json' with {type:'json'}
import dati from '../../registro/viste-gui.json' with {type:'json'}

const {nomi,passi,comuni}=dati
const gruppi={...nomi,...comuni}
const zip='<a href="moduli/laboratori-gui.zip" download>Scarica i sorgenti</a>'
const rotta=(k,a='tkinter',b='pyside')=>'#confronta/gui.'+[k,a,b].join('.')
const idVista=(n,k)=>(n==='quick'?'qt.scorte-quick-':n+'.scorte-')+k
const percorso=({db,k,via})=>via==='motore'?'#confronta/gui.base.'+db+'.'+k:rotta(k,db,db==='pyside'?'qml':'pyside')
const voce=id=>ctx.D.perId.get(id)
export const diScorte=v=>Object.hasOwn(registro,v.id)
export function titoloGui(k){
  if(!k?.startsWith('gui.'))return null
  const p=k.split('.')[1]
  return Object.hasOwn(passi,p)||p==='prova'||p==='base'?'Scorte desktop':null
}
export function linkGui(c){
  const prima=Object.keys(registro).find(id=>id.startsWith(c.id+'.'))
  return prima?`<nav class="modi" aria-label="Scorte desktop"><a href="${percorso(registro[prima])}">Scorte desktop</a>${zip}</nav>`:''
}
function esempio(v,figura){
  const {db,file,da,a,via}=registro[v.id]
  const comando=via==='motore'?'python -B prove/modello.py':'python avvia.py '+db
  return `<p>Apri AVVIO.md e prepara l’ambiente. Dalla radice del progetto esegui <code>${e(comando)}</code></p>
  ${figura(v.k.t,v.k.l,{titolo:file+' · '+da+'–'+a})}`
}
export function dettaglioGui(v,figura){
  return `<div class="modi"><a href="${percorso(registro[v.id])}">Scorte desktop</a>${zip}</div>${esempio(v,figura)}`
}
function colonna(id,{figura,badge}){
  const v=voce(id)
  return `<article class="lab-col" data-fonte="${id}">
    <header><h2>${e(gruppi[registro[id].db])}</h2>${badge(v.st)}</header>
    <h3>${e(v.t)}</h3><p>${e(v.c)}</p><p class="nota">${v.n}</p>${esempio(v,figura)}
    <div class="modi"><a href="#v/${id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${id}">Note e codice</button></div></article>`
}
function menu(nome,etichetta,scelte,attiva,url){
  return `<label class="scelta"><span>${etichetta}</span><select data-dati-vai="${nome}">${Object.entries(scelte).map(([k,t])=>
    `<option value="${e(url(k))}" ${k===attiva?'selected':''}>${e(t)}</option>`).join('')}</select></label>`
}
const scelte=n=>Object.fromEntries(Object.entries(registro).filter(([,f])=>f.db===n).map(([id,f])=>[f.k,voce(id).t]))
const base=(n,k=Object.keys(scelte(n))[0])=>'#confronta/gui.base.'+n+'.'+k
const prova=i=>'#confronta/gui.prova.'+i
const azioni={avvio:'Apri',cerca:'Cerca',tutti:'Tutti',precedente:'Precedente',successivo:'Successivo',seleziona:'Seleziona Penna',salva:'Salva',rileggi:'Rileggi',annulla:'Annulla'}
const etichette={nome:'Nome',filtro:'Filtro',prezzo:'Prezzo',pezzi:'Pezzi'}
// Ogni spiegazione rimanda alla regola responsabile del risultato registrato.
function spiegazione(s){
  if(s.esito==='invalido')return [
    {nome:'Il nome contiene solo spazi. La riga in archivio conserva il nome Penna.',
     pezzi:'La quantità negativa resta nella bozza. In archivio ci sono ancora due penne.',
     prezzo:'Il prezzo ha tre cifre decimali. Il programma rifiuta il valore senza arrotondarlo.'}[Object.keys(s.campi)[0]],
    base('py',s.campi.prezzo?'prezzo':'valida')]
  if(s.esito==='bozza')return ['Cambiare riga farebbe perdere la correzione in corso. La selezione resta su Penna.',base('py','bozza')]
  if(s.esito==='annullato')return ['La bozza torna ai valori letti all’apertura della riga. L’archivio non riceve scritture.',base('py','bozza')]
  if(s.esito==='vuoto')return ['Il filtro nasconde tutte le righe. I tre articoli esistono ancora e Tutti li rende di nuovo visibili.',base('py','totale')]
  if(s.azione==='rileggi')return [s.campi.pezzi?'La quantità 99 non è mai stata salvata. Rileggi la sostituisce con i 2 pezzi presenti in archivio.':'Una nuova lettura conferma tre pezzi a 1,50 euro.',base('dbcodice','lettura')]
  if(s.azione==='salva'){
    if(s.nome==='Penna'&&s.pezzi==='3')return ['Tre penne a 1,50 euro valgono 4,50 euro. Il totale sale di 2,10 euro e la riga riceve una nuova versione.',base('dbcodice','versione')]
    if(s.nome==='Penna')return ['Il salvataggio ripristina i dati iniziali e assegna una nuova versione alla riga.',base('dbcodice','versione')]
    return ['Il nuovo nome non contiene più “pen”. Il filtro si azzera per mantenere visibile il prodotto salvato.',base('py','salva')]
  }
  if(s.azione==='cerca')return [s.applicato==='caffe'?'Il confronto ignora l’accento. Il nome in archivio conserva la grafia originale.':'La ricerca ignora maiuscole e minuscole. Il totale considera solo il prodotto visibile.',base('py','accenti')]
  if(s.azione==='avvio')return ['Quattro quaderni a 2,50 euro e due penne a 1,20 euro. La gomma ha giacenza zero.',base('dbcodice','origine')]
  if(s.azione==='tutti')return ['Rimuovi il filtro. Se il codice selezionato esiste ancora, rimane attivo.',base('py','totale')]
  return [s.azione==='seleziona'?'Il modulo riceve i valori dell’articolo con codice 2. La selezione non cambia la giacenza.':'La navigazione è circolare. Dopo l’ultimo prodotto si torna al primo e viceversa.',base('py','ciclo')]
}
function riproduci(i){
  const s=traccia[i-1]
  const [nota,url]=spiegazione(s)
  const valori=Object.entries(s.campi).map(([k,v])=>etichette[k]+' → '+(v.trim()||'solo spazi')).join(' · ')
  const modificata=s.righe.find(r=>r.id===s.id)
  const esito={invalido:'Dato non valido',bozza:'Modifica in sospeso',vuoto:'Elenco vuoto',salvato:'Scrittura confermata',annullato:'Ripristino locale'}
  const righe=s.righe.map(r=>`<tr class="${s.id===r.id?'gui-attiva':''}"><th scope="row">${s.id===r.id?'● ':''}${e(r.nome)}</th><td>${r.pezzi}</td><td>${r.prezzo} €</td></tr>`).join('')
  return `<div class="lab-coppia gui-traccia"><article class="lab-col">
    <p class="occhiello">Archivio SQLite · ${s.applicato?'Filtro '+e(s.applicato):'Tutti i prodotti'}</p>
    <h2>${e(s.totale)}</h2>
    <table><thead><tr><th>Prodotto</th><th>Pezzi</th><th>Prezzo</th></tr></thead><tbody>${righe||'<tr><td colspan="3">Nessun prodotto</td></tr>'}</tbody></table>
    </article><article class="lab-col"><p class="occhiello">Passaggio ${i} di ${traccia.length}</p>
    <h2>${valori?e(valori)+' · ':''}${azioni[s.azione]}</h2>
    <dl>${['nome','pezzi','prezzo'].map(k=>`<div><dt>${etichette[k]}</dt><dd>${modificata&&modificata[k]!==s[k]?`<del>${e(modificata[k])}</del> `:''}${e(s[k].trim()||'—')}</dd></div>`).join('')}</dl>
    <strong>${esito[s.esito]||'Stato corrente'}</strong>
    <p class="nota">${e(s.messaggio)}</p><p>${e(nota)}</p>
    <div class="modi"><a href="${url}">Vedi la regola nel codice</a></div></article></div>`
}

export function confrontoGui(chiave,ui){
  const [,k,a,b]=chiave.split('.')
  let titolo,filtri,contenuto,info,indietro,avanti
  const sezione=k==='prova'||k==='base'?k:'viste'
  if(k==='prova'){
    const i=Number(a)
    if(!Number.isInteger(i)||i<1||i>traccia.length)return null
    titolo='Dalla bozza al salvataggio'
    info='Ripercorri i risultati registrati su SQLite. Confronta i campi della bozza con i dati salvati. Il passaggio 10 mostra una quantità errata, il 17 aggiorna il totale.'
    filtri=menu('gesto','Operazione',Object.fromEntries(traccia.map((s,j)=>[j+1,(j+1)+' · '+azioni[s.azione]+' · '+({ok:'confermato',invalido:'dato non valido',vuoto:'nessun risultato',bozza:'bozza in sospeso'}[s.esito]||s.esito)])),a,prova)
    indietro=prova(i===1?traccia.length:i-1)
    avanti=prova(i===traccia.length?1:i+1)
    contenuto=riproduci(i)
  }else if(k==='base'){
    if(!Object.hasOwn(comuni,a))return null
    const voci=scelte(a),lista=Object.keys(voci),i=lista.indexOf(b)
    if(i<0)return null
    titolo=voci[b]
    info='Il modello Python applica le stesse regole a tutte le viste. Gli altri linguaggi scambiano comandi JSON con un processo locale.'
    filtri=menu('modulo','Modulo',comuni,a,n=>base(n))+menu('funzione','Passaggio',voci,b,x=>base(a,x))
    indietro=base(a,lista.at(i-1))
    avanti=base(a,lista[(i+1)%lista.length])
    contenuto=`<div class="lab-coppia av-singola">${colonna(a+'.scorte-'+b,ui)}</div>`
  }else{
    if(!Object.hasOwn(nomi,a)||!Object.hasOwn(nomi,b)||a===b||!Object.hasOwn(passi,k))return null
    const lista=Object.keys(passi),i=lista.indexOf(k)
    titolo=passi[k]
    info='Stesso inventario, due interfacce. Tutte le varianti richiedono Python per il modello e usano SQLite oppure una delle quattro API locali.'
    const alternative={...nomi}
    delete alternative[a]
    filtri=menu('passo','Operazione',passi,k,x=>rotta(x,a,b))+menu('primo','Prima vista',nomi,a,x=>rotta(k,x,x===b?a:b))+menu('secondo','Affianca',alternative,b,x=>rotta(k,a,x))
    indietro=rotta(lista.at(i-1),a,b)
    avanti=rotta(lista[(i+1)%lista.length],a,b)
    contenuto=`<div class="lab-coppia">${colonna(idVista(a,k),ui)}${colonna(idVista(b,k),ui)}</div>`
  }
  const link=[['viste',rotta('elenco'),'Confronta 15 viste'],['prova',prova(1),'Esplora i 24 gesti'],['base',base('dbcodice'),'Dal codice ai dati']]
  return `<div class="vista-confronta lab-desktop lab-dati av-lab gui-lab">
  ${ui.briciole([['Confronta','#confronta'],['Scorte desktop']])}
  <header class="testata"><p class="occhiello">Scorte desktop · laboratorio</p><h1>${e(titolo)}</h1>
  <nav class="modi" aria-label="Percorsi del laboratorio">${link.map(([s,url,t])=>`<a href="${url}" ${s===sezione?'aria-current="page"':''}>${t}</a>`).join('')}${zip}</nav>
  <p>${info}</p><div class="modi">${filtri}<a href="${indietro}">Indietro</a><a href="${avanti}">Avanti</a></div></header>
  ${contenuto}
  <nav class="modi"><a href="#confronta/gui.base.dbcodice.versione">Aggiornamento SQLite</a>
  <a href="#confronta/gui.base.dbcodice.invia">Richiesta HTTP</a><a href="#confronta/av.api.modifica.fastapi.axum">Confronta i backend</a>
  <a href="#confronta/av.contratto.gara">Simula un conflitto</a></nav></div>`
}
